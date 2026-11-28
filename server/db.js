import initSqlJs from 'sql.js';
import fs from 'fs';
import path from 'path';
import bcrypt from 'bcryptjs';
import { fileURLToPath } from 'url';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

const DATA_DIR = path.join(__dirname, '..', 'data');
const DB_PATH = path.join(DATA_DIR, 'apexplay.sqlite');
const SCHEMA_PATH = path.join(__dirname, 'schema.sql');

if (!fs.existsSync(DATA_DIR)) {
  fs.mkdirSync(DATA_DIR, { recursive: true });
}

let dbInstance = null;
let SQL = null;

export async function getDb() {
  if (dbInstance) return dbInstance;

  SQL = await initSqlJs();

  if (fs.existsSync(DB_PATH)) {
    const fileBuffer = fs.readFileSync(DB_PATH);
    dbInstance = new SQL.Database(fileBuffer);
  } else {
    dbInstance = new SQL.Database();
    // Run schema
    const schemaSql = fs.readFileSync(SCHEMA_PATH, 'utf8');
    dbInstance.exec(schemaSql);
    persist();
  }

  // Ensure tables exist
  const schemaSql = fs.readFileSync(SCHEMA_PATH, 'utf8');
  dbInstance.exec(schemaSql);
  migrateSubscription(dbInstance);
  ensureKaisUser(dbInstance);
  try {
    dbInstance.run("UPDATE businesses SET name = 'Gaming Café' WHERE id = 'biz_apex_main'");
  } catch (e) {}
  persist();

  return dbInstance;
}

function ensureKaisUser(db) {
  try {
    const res = db.exec("SELECT id FROM users WHERE email = 'kais@gmail.com'");
    if (!res || !res[0]?.values?.length) {
      const kaisPass = bcrypt.hashSync('kais123', 10);
      db.run(
        `INSERT OR IGNORE INTO users (id, business_id, name, email, phone, role, pin_code, password_hash)
         VALUES ('user_kais', 'biz_apex_main', 'Kais (Owner)', 'kais@gmail.com', '+91 98765 43210', 'owner', '1234', ?)`,
        [kaisPass]
      );
    }
  } catch (err) {
    console.error('Error ensuring kais user:', err);
  }
}

function migrateSubscription(db) {
  try {
    const res = db.exec("PRAGMA table_info(businesses)");
    const cols = (res[0]?.values || []).map(v => v[1]);
    
    if (!cols.includes('subscription_plan')) {
      db.run("ALTER TABLE businesses ADD COLUMN subscription_plan TEXT DEFAULT 'annual_pro'");
    }
    if (!cols.includes('subscription_price')) {
      db.run("ALTER TABLE businesses ADD COLUMN subscription_price REAL DEFAULT 10000.0");
    }
    if (!cols.includes('subscription_status')) {
      db.run("ALTER TABLE businesses ADD COLUMN subscription_status TEXT DEFAULT 'active'");
    }
    if (!cols.includes('subscription_start')) {
      db.run("ALTER TABLE businesses ADD COLUMN subscription_start DATETIME");
      db.run("UPDATE businesses SET subscription_start = datetime('now') WHERE subscription_start IS NULL");
    }
    if (!cols.includes('subscription_expires_at')) {
      db.run("ALTER TABLE businesses ADD COLUMN subscription_expires_at DATETIME");
      const oneYearAhead = new Date(Date.now() + 365 * 24 * 60 * 60 * 1000).toISOString();
      db.run("UPDATE businesses SET subscription_expires_at = ? WHERE subscription_expires_at IS NULL", [oneYearAhead]);
    }
    if (!cols.includes('license_key')) {
      db.run("ALTER TABLE businesses ADD COLUMN license_key TEXT DEFAULT 'APEX-2026-ANNUAL-PRO'");
    }
    if (!cols.includes('vendor_upi_id')) {
      db.run("ALTER TABLE businesses ADD COLUMN vendor_upi_id TEXT DEFAULT 'apexplay.vendor@okaxis'");
    }
    if (!cols.includes('vendor_name')) {
      db.run("ALTER TABLE businesses ADD COLUMN vendor_name TEXT DEFAULT 'ApexPlay Technologies India'");
    }
    if (!cols.includes('vendor_phone')) {
      db.run("ALTER TABLE businesses ADD COLUMN vendor_phone TEXT DEFAULT '+91 98765 00001'");
    }
    if (!cols.includes('is_trial')) {
      db.run("ALTER TABLE businesses ADD COLUMN is_trial INTEGER DEFAULT 1");
    }
    if (!cols.includes('trial_ends_at')) {
      db.run("ALTER TABLE businesses ADD COLUMN trial_ends_at DATETIME");
      const sevenDaysAhead = new Date(Date.now() + 7 * 24 * 60 * 60 * 1000).toISOString();
      db.run("UPDATE businesses SET trial_ends_at = ? WHERE trial_ends_at IS NULL", [sevenDaysAhead]);
    }

    db.run(`
      CREATE TABLE IF NOT EXISTS subscription_history (
        id TEXT PRIMARY KEY,
        business_id TEXT NOT NULL,
        plan_name TEXT NOT NULL,
        amount REAL NOT NULL,
        payment_method TEXT NOT NULL,
        payment_reference TEXT,
        duration_days INTEGER NOT NULL,
        start_date DATETIME NOT NULL,
        end_date DATETIME NOT NULL,
        invoice_number TEXT,
        created_at DATETIME DEFAULT CURRENT_TIMESTAMP
      )
    `);

    const histRes = db.exec("SELECT COUNT(*) as count FROM subscription_history");
    const count = histRes[0]?.values[0][0] || 0;
    if (count === 0) {
      const now = new Date();
      const expires = new Date(now.getTime() + 365 * 24 * 60 * 60 * 1000);
      db.run(`
        INSERT INTO subscription_history (id, business_id, plan_name, amount, payment_method, payment_reference, duration_days, start_date, end_date, invoice_number, created_at)
        VALUES ('sub_init_01', 'biz_apex_main', 'ApexPlay Annual Commercial Pro License', 10000.0, 'upi', 'UPI/COMMERCIAL/INITIAL', 365, ?, ?, 'SUB-2026-0001', datetime('now'))
      `, [now.toISOString(), expires.toISOString()]);
    }
  } catch (err) {
    console.error('Subscription migration warning in db.js:', err);
  }
}

export function persist() {
  if (!dbInstance) return;
  try {
    const data = dbInstance.export();
    const buffer = Buffer.from(data);
    fs.writeFileSync(DB_PATH, buffer);
  } catch (err) {
    console.error('Failed to persist SQLite DB:', err);
  }
}

export async function query(sql, params = []) {
  const db = await getDb();
  const stmt = db.prepare(sql);
  if (params && params.length) {
    stmt.bind(params);
  }
  const results = [];
  while (stmt.step()) {
    results.push(stmt.getAsObject());
  }
  stmt.free();
  return results;
}

export async function queryOne(sql, params = []) {
  const rows = await query(sql, params);
  return rows.length > 0 ? rows[0] : null;
}

export async function run(sql, params = []) {
  const db = await getDb();
  db.run(sql, params);
  persist();
  return { changes: db.getRowsModified() };
}

export async function exec(sql) {
  const db = await getDb();
  db.exec(sql);
  persist();
}

export async function logActivity({ businessId = 'biz_apex_main', staffId, staffName, actionType, entityType, entityId, description, oldValue, newValue, reason }) {
  const id = 'act_' + Date.now() + '_' + Math.random().toString(36).substring(2, 7);
  await run(
    `INSERT INTO activity_logs (id, business_id, staff_id, staff_name, action_type, entity_type, entity_id, description, old_value, new_value, reason, created_at)
     VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, datetime('now'))`,
    [
      id,
      businessId,
      staffId || 'system',
      staffName || 'System',
      actionType,
      entityType,
      entityId || '',
      description,
      oldValue ? JSON.stringify(oldValue) : null,
      newValue ? JSON.stringify(newValue) : null,
      reason || null
    ]
  );
}
