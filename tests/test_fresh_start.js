import initSqlJs from 'sql.js';
import fs from 'fs';
import bcrypt from 'bcryptjs';

async function testFresh() {
  console.log('Testing fresh database initialization...');
  const SQL = await initSqlJs();
  const db = new SQL.Database();
  const schemaSql = fs.readFileSync('server/schema.sql', 'utf8');
  db.exec(schemaSql);

  console.log('1. ensureKaisUser simulation:');
  const kaisPass = bcrypt.hashSync('kais123', 10);
  db.run(
    `INSERT OR IGNORE INTO users (id, business_id, name, email, phone, role, pin_code, password_hash)
     VALUES ('user_kais', 'biz_apex_main', 'Kais (Owner)', 'kais@gmail.com', '+91 98765 43210', 'owner', '1234', ?)`,
    [kaisPass]
  );
  console.log('User kais inserted successfully.');

  console.log('2. seedDatabase simulation (with duplicate user_kais and businesses):');
  const ownerPass = bcrypt.hashSync('apex2026', 10);
  const managerPass = bcrypt.hashSync('apex2026', 10);
  const cashierPass = bcrypt.hashSync('apex2026', 10);

  db.run(
    `INSERT OR IGNORE INTO users (id, business_id, name, email, phone, role, pin_code, password_hash)
     VALUES 
     ('user_kais', 'biz_apex_main', 'Kais', 'kais@gmail.com', '+91 98765 43210', 'owner', '1234', ?),
     ('user_owner', 'biz_apex_main', 'Vikram Malhotra', 'owner@apexplay.in', '+91 98765 00001', 'owner', '1111', ?),
     ('user_manager', 'biz_apex_main', 'Rahul Sharma', 'manager@apexplay.in', '+91 98765 00002', 'admin', '2222', ?),
     ('user_cashier', 'biz_apex_main', 'Ananya Roy', 'cashier@apexplay.in', '+91 98765 00003', 'cashier', '3333', ?)`,
    [kaisPass, ownerPass, managerPass, cashierPass]
  );
  console.log('Seed users completed with 0 errors (idempotent)!');

  // Verify kais can be queried and password matches
  const res = db.exec("SELECT email, password_hash FROM users WHERE email = 'kais@gmail.com'");
  const hash = res[0].values[0][1];
  const match = bcrypt.compareSync('kais123', hash);
  if (match) {
    console.log('✅ Kais password verification PASSED: kais123 matches hash');
  } else {
    throw new Error('Password mismatch');
  }
}

testFresh();
