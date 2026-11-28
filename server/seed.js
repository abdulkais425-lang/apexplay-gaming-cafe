import { getDb, run, exec, persist } from './db.js';
import bcrypt from 'bcryptjs';

export async function seedDatabase() {
  const db = await getDb();
  
  // Check if already seeded
  const checkBiz = db.prepare("SELECT COUNT(*) as count FROM businesses");
  checkBiz.step();
  const count = checkBiz.getAsObject().count;
  checkBiz.free();

  if (count > 0) {
    console.log('Database already has data. Skipping seed.');
    return;
  }

  console.log('Seeding ApexPlay Gaming Café database with initial data...');

  const bizId = 'biz_apex_main';
  const kaisPass = bcrypt.hashSync('kais123', 10);
  const ownerPass = bcrypt.hashSync('apex2026', 10);
  const managerPass = bcrypt.hashSync('apex2026', 10);
  const cashierPass = bcrypt.hashSync('apex2026', 10);

  // Business profile
  await run(
    `INSERT OR IGNORE INTO businesses (id, name, slug, logo_url, address, contact_phone, email, gstin, currency, timezone, invoice_prefix, tax_inclusive, default_tax_rate, pause_billable_default, min_session_minutes, rounding_interval_minutes)
     VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`,
    [
      bizId,
      'Gaming Café',
      'gaming-cafe',
      '/logo.svg',
      'Plot 42, 100 Feet Road, Indiranagar, Bengaluru, Karnataka 560038',
      '+91 98765 43210',
      'contact@apexplay.in',
      '29AABCU9603R1ZX',
      '₹',
      'Asia/Kolkata',
      'APEX',
      0, // Tax exclusive by default (can be toggled in settings)
      18.0, // 18% GST (9% CGST + 9% SGST)
      0, // Pauses excluded from billing by default
      15, // 15 min minimum billing
      1   // 1 min rounding interval
    ]
  );

  // Users
  await run(
    `INSERT OR IGNORE INTO users (id, business_id, name, email, phone, role, pin_code, password_hash)
     VALUES 
     ('user_kais', ?, 'Kais', 'kais@gmail.com', '+91 98765 43210', 'owner', '1234', ?),
     ('user_owner', ?, 'Vikram Malhotra', 'owner@apexplay.in', '+91 98765 00001', 'owner', '1111', ?),
     ('user_manager', ?, 'Rahul Sharma', 'manager@apexplay.in', '+91 98765 00002', 'admin', '2222', ?),
     ('user_cashier', ?, 'Ananya Roy', 'cashier@apexplay.in', '+91 98765 00003', 'cashier', '3333', ?)`,
    [bizId, kaisPass, bizId, ownerPass, bizId, managerPass, bizId, cashierPass]
  );

  // Station Categories (Configured: Pool, Snooker, PS5)
  const categories = [
    { id: 'cat_pool', name: 'Pool Table', rate: 150, color: '#10b981', icon: 'CircleDot' },
    { id: 'cat_snooker', name: 'Snooker Table', rate: 200, color: '#14b8a6', icon: 'Target' },
    { id: 'cat_ps5', name: 'PlayStation 5', rate: 120, color: '#38bdf8', icon: 'Gamepad2' }
  ];

  for (const c of categories) {
    await run(
      `INSERT OR IGNORE INTO station_categories (id, business_id, name, default_hourly_rate, color, icon)
       VALUES (?, ?, ?, ?, ?, ?)`,
      [c.id, bizId, c.name, c.rate, c.color, c.icon]
    );
  }

  // Stations: Exactly 3 Pool Tables, 1 Snooker Table, 3 PS5s
  const stations = [
    // 3 Pool Tables
    { id: 'stn_pool_01', name: 'Pool Table 01', cat: 'cat_pool', rate: 150, status: 'available', maxP: 4, acc: '8-Ball English Pool Slate Table + Aramith Tournament Balls + 4x Ash Cues + Triangle' },
    { id: 'stn_pool_02', name: 'Pool Table 02', cat: 'cat_pool', rate: 150, status: 'available', maxP: 4, acc: '8-Ball English Pool Slate Table + Aramith Tournament Balls + 4x Ash Cues + Triangle' },
    { id: 'stn_pool_03', name: 'Pool Table 03', cat: 'cat_pool', rate: 150, status: 'available', maxP: 4, acc: '8-Ball English Pool Slate Table + Aramith Tournament Balls + 4x Ash Cues + Triangle' },
    // 1 Snooker Table
    { id: 'stn_snooker_01', name: 'Snooker Table 01', cat: 'cat_snooker', rate: 200, status: 'available', maxP: 4, acc: '12ft Tournament Slate Bed + Strachan 6811 Cloth + Riley Master Cues + Aramith 1G Balls' },
    // 3 PS5s
    { id: 'stn_ps5_01', name: 'PS5 Station 01', cat: 'cat_ps5', rate: 120, status: 'available', maxP: 2, acc: '2x DualSense Wireless Controllers + 55" 4K TV' },
    { id: 'stn_ps5_02', name: 'PS5 Station 02', cat: 'cat_ps5', rate: 120, status: 'available', maxP: 2, acc: '2x DualSense Wireless Controllers + 55" 4K TV' },
    { id: 'stn_ps5_03', name: 'PS5 Station 03', cat: 'cat_ps5', rate: 120, status: 'available', maxP: 4, acc: '4x DualSense Wireless Controllers (Party / Co-op) + 65" 4K TV' }
  ];

  for (const s of stations) {
    await run(
      `INSERT OR IGNORE INTO stations (id, business_id, name, category_id, hourly_rate, status, max_players, accessories, maintenance_notes)
       VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?)`,
      [s.id, bizId, s.name, s.cat, s.rate, s.status, s.maxP, s.acc, 'Verified & Certified Ready for Live Players']
    );
  }

  // Rate Cards & Packages
  const packages = [
    { id: 'pkg_30m', name: '30 Minutes Quick Play', duration: 30, price: 60, method: 'package' },
    { id: 'pkg_1h', name: '1 Hour Standard Session', duration: 60, price: 100, method: 'package' },
    { id: 'pkg_2h', name: '2 Hours Gamer Duo', duration: 120, price: 180, method: 'package' },
    { id: 'pkg_3h', name: '3 Hours LAN Squad', duration: 180, price: 250, method: 'package' },
    { id: 'pkg_5h', name: '5 Hours Gaming Marathon', duration: 300, price: 400, method: 'package' },
    { id: 'pkg_allnight', name: 'All-Night LAN Grind (00:00 - 06:00)', duration: 360, price: 700, method: 'package' }
  ];

  for (const p of packages) {
    await run(
      `INSERT OR IGNORE INTO rate_cards (id, business_id, name, duration_minutes, price, pricing_method, min_duration_minutes, round_minutes)
       VALUES (?, ?, ?, ?, ?, ?, 15, 1)`,
      [p.id, bizId, p.name, p.duration, p.price, p.method]
    );
  }

  // Membership Plans
  await run(
    `INSERT OR IGNORE INTO membership_plans (id, business_id, name, plan_type, price, total_hours, discount_percent, validity_days)
     VALUES 
     ('plan_silver', ?, 'Silver Pass - 10 Hours', 'hours', 900, 10, 5, 30),
     ('plan_gold', ?, 'Gold Pro - 25 Hours', 'hours', 2000, 25, 10, 60),
     ('plan_plat', ?, 'Platinum VIP - 50 Hours', 'hours', 3500, 50, 15, 90)`
    , [bizId, bizId, bizId]
  );

  // Customers
  const customers = [
    { id: 'cust_01', name: 'Rohit Verma', mobile: '+91 98200 12345', email: 'rohit.verma@gmail.com', visits: 18, hrs: 28800, spent: 3450, wallet: 450, vip: 1, notes: 'Prefers PS5 Station 02 for FC 24' },
    { id: 'cust_02', name: 'Priya Nair', mobile: '+91 98450 67890', email: 'priya.nair@outlook.com', visits: 12, hrs: 18000, spent: 2200, wallet: 200, vip: 0, notes: 'Sim racing enthusiast, loves F1 and GT7' },
    { id: 'cust_03', name: 'Sameer Khan', mobile: '+91 99110 54321', email: 'sameer.k@gmail.com', visits: 8, hrs: 14400, spent: 1400, wallet: 0, vip: 0, notes: 'Competitive Valorant PC player' },
    { id: 'cust_04', name: 'Aditya Rao', mobile: '+91 98888 77777', email: 'aditya.rao@yahoo.com', visits: 5, hrs: 7200, spent: 850, wallet: 100, vip: 0, notes: 'Regular weekend visitor with squad' },
    { id: 'cust_walkin', name: 'Walk-in Guest', mobile: '+91 99999 00000', email: '', visits: 1, hrs: 0, spent: 0, wallet: 0, vip: 0, notes: 'Default profile for unregistered walk-ins' }
  ];

  for (const cu of customers) {
    await run(
      `INSERT OR IGNORE INTO customers (id, business_id, full_name, mobile, email, total_visits, total_gaming_seconds, total_spent, wallet_balance, is_vip, notes)
       VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`,
      [cu.id, bizId, cu.name, cu.mobile, cu.email, cu.visits, cu.hrs, cu.spent, cu.wallet, cu.vip, cu.notes]
    );
  }

  // F&B & Accessories Products
  const products = [
    { id: 'prod_redbull', name: 'Red Bull Energy Drink (250ml)', cat: 'beverage', buy: 95, sell: 125, stock: 48, low: 10 },
    { id: 'prod_monster', name: 'Monster Energy Ultra (350ml)', cat: 'beverage', buy: 100, sell: 135, stock: 36, low: 8 },
    { id: 'prod_thumsup', name: 'Thums Up Charged Can (250ml)', cat: 'beverage', buy: 25, sell: 40, stock: 60, low: 12 },
    { id: 'prod_dew', name: 'Mountain Dew Can (250ml)', cat: 'beverage', buy: 25, sell: 40, stock: 50, low: 12 },
    { id: 'prod_water', name: 'Aquafina Mineral Water (500ml)', cat: 'beverage', buy: 10, sell: 20, stock: 80, low: 15 },
    { id: 'prod_lays', name: "Lays India's Magic Masala (50g)", cat: 'snack', buy: 15, sell: 25, stock: 45, low: 10 },
    { id: 'prod_doritos', name: 'Doritos Nacho Cheese (60g)', cat: 'snack', buy: 20, sell: 35, stock: 40, low: 10 },
    { id: 'prod_maggi', name: 'Maggi Cheese Masala Instant Bowl', cat: 'instant_food', buy: 22, sell: 50, stock: 70, low: 15 },
    { id: 'prod_fries', name: 'Crispy Peri Peri French Fries', cat: 'instant_food', buy: 35, sell: 80, stock: 30, low: 8 },
    { id: 'prod_grips', name: 'PS5 DualSense Silicone Thumb Grips', cat: 'accessory', buy: 60, sell: 120, stock: 25, low: 5 },
    { id: 'prod_cable', name: 'Braided Type-C Fast Charge Cable (2m)', cat: 'accessory', buy: 80, sell: 150, stock: 15, low: 3 }
  ];

  for (const pr of products) {
    await run(
      `INSERT OR IGNORE INTO products (id, business_id, name, category, purchase_price, selling_price, current_stock, low_stock_threshold)
       VALUES (?, ?, ?, ?, ?, ?, ?, ?)`,
      [pr.id, bizId, pr.name, pr.cat, pr.buy, pr.sell, pr.stock, pr.low]
    );
  }

  // All stations initialized as available and ready for live customers
  const todayStr = new Date().toISOString().split('T')[0];
  await run(
    `INSERT OR IGNORE INTO invoices (id, business_id, invoice_number, customer_id, customer_name, customer_phone, station_name, category_name, player_count, duration_seconds, gaming_amount, fnb_amount, discount_amount, subtotal, tax_rate, cgst_amount, sgst_amount, total_amount, paid_amount, payment_status, staff_name, created_at)
     VALUES 
     ('inv_001', ?, 'APEX-2026-0001', 'cust_04', 'Aditya Rao', '+91 98888 77777', 'PS5 Station 01', 'PlayStation 5', 2, 5400, 180.0, 110.0, 20.0, 270.0, 18.0, 24.3, 24.3, 318.6, 318.6, 'paid', 'Rahul Sharma', datetime('now', '-3 hours')),
     ('inv_002', ?, 'APEX-2026-0002', 'cust_01', 'Rohit Verma', '+91 98200 12345', 'Xbox Series X 01', 'Xbox Series X', 1, 7200, 240.0, 80.0, 0.0, 320.0, 18.0, 28.8, 28.8, 377.6, 377.6, 'paid', 'Rahul Sharma', datetime('now', '-2 hours'))`,
    [bizId, bizId]
  );

  // Payments for invoices
  await run(
    `INSERT OR IGNORE INTO payments (id, invoice_id, business_id, payment_method, amount, transaction_reference, staff_id)
     VALUES 
     ('pay_001', 'inv_001', ?, 'upi', 318.6, 'UPI/6123456789/GPay', 'user_manager'),
     ('pay_002', 'inv_002', ?, 'cash', 377.6, 'Cash collected', 'user_manager')`,
    [bizId, bizId]
  );

  // Active Staff Shift
  await run(
    `INSERT OR IGNORE INTO staff_shifts (id, business_id, staff_id, staff_name, start_time, opening_cash, total_cash_sales, total_upi_sales, status)
     VALUES ('shift_active_01', ?, 'user_manager', 'Rahul Sharma', datetime('now', '-4 hours'), 2500.0, 377.6, 318.6, 'active')`,
    [bizId]
  );

  // Reservations
  await run(
    `INSERT OR IGNORE INTO reservations (id, business_id, station_id, category_id, customer_name, customer_phone, date, start_time, duration_minutes, player_count, advance_deposit, deposit_status, status, special_requests)
     VALUES 
     ('res_001', ?, 'stn_ps5_03', 'cat_ps5', 'Aditya Rao', '+91 98888 77777', ?, '20:30', 120, 4, 200.0, 'paid', 'confirmed', 'Need 4 controllers for Mortal Kombat tournament warm-up')`,
    [bizId, todayStr]
  );

  // Tournaments
  await run(
    `INSERT OR IGNORE INTO tournaments (id, business_id, name, game_name, entry_fee, max_participants, prize_pool, first_prize, second_prize, third_prize, status, start_date)
     VALUES 
     ('tourn_fc24', ?, 'Apex Champions Trophy: EA SPORTS FC 24', 'EA SPORTS FC 24', 250, 16, 3200, 2000, 800, 400, 'in_progress', ?),
     ('tourn_tk8', ?, 'Iron Fist Sunday: Tekken 8 Knockout', 'Tekken 8', 200, 8, 1400, 900, 350, 150, 'upcoming', datetime('now', '+2 days'))`,
    [bizId, todayStr, bizId]
  );

  // Tournament participants for FC 24
  const fcPlayers = [
    'Rohit Verma', 'Sameer Khan', 'Karthik Raja', 'Arjun Mehta',
    'Devansh Gupta', 'Varun Reddy', 'Nikhil Joshi', 'Akash Sen',
    'Faiz Ali', 'Gaurav Nair', 'Pranav K', 'Tanmay Roy',
    'Siddharth S', 'Dhruv Patel', 'Mohit Sharma', 'Kabir Bedi'
  ];

  for (let i = 0; i < fcPlayers.length; i++) {
    await run(
      `INSERT OR IGNORE INTO tournament_participants (id, tournament_id, player_name, seed_number, fee_paid, fee_amount)
       VALUES (?, 'tourn_fc24', ?, ?, 1, 250.0)`,
      ['tp_fc_' + (i + 1), fcPlayers[i], i + 1]
    );
  }

  // Knockout Matches for FC 24 (Round 1: 8 matches)
  for (let m = 1; m <= 8; m++) {
    const p1 = fcPlayers[(m - 1) * 2];
    const p2 = fcPlayers[(m - 1) * 2 + 1];
    // mark match 1 and 2 as completed
    const isDone = m <= 2;
    const winner = isDone ? p1 : null;
    await run(
      `INSERT OR IGNORE INTO tournament_matches (id, tournament_id, round_number, match_number, player1_name, player2_name, player1_score, player2_score, winner_name, status)
       VALUES (?, 'tourn_fc24', 1, ?, ?, ?, ?, ?, ?, ?)`,
      ['tm_fc_r1_' + m, m, p1, p2, isDone ? 3 : 0, isDone ? 1 : 0, winner, isDone ? 'completed' : 'scheduled']
    );
  }

  // Expenses
  await run(
    `INSERT OR IGNORE INTO expenses (id, business_id, category, title, amount, payment_method, date, notes)
     VALUES 
     ('exp_001', ?, 'Electricity', 'BESCOM Commercial Power Bill (Nov 2026)', 14250, 'bank_transfer', ?, 'Monthly electricity payment'),
     ('exp_002', ?, 'High-Speed Internet', 'Airtel Fibrenet 1Gbps Dedicated Leased Line', 3500, 'upi', ?, 'Monthly high speed bandwidth'),
     ('exp_003', ?, 'Game Subscriptions & PS Plus', 'PlayStation Plus Deluxe 12-Month Renewal', 7599, 'card', ?, 'Annual renewal for 4 consoles'),
     ('exp_004', ?, 'Snacks & Beverage Stock', 'Metro Cash & Carry Restock (Drinks & Chips)', 4800, 'upi', ?, 'Weekly pantry restock')`,
    [bizId, todayStr, bizId, todayStr, bizId, todayStr, bizId, todayStr]
  );

  // Additional Income
  await run(
    `INSERT OR IGNORE INTO additional_income (id, business_id, category, title, amount, payment_method, date, notes)
     VALUES 
     ('inc_001', ?, 'Console Repair Services', 'PS5 HDMI Port Replacement & Thermal Paste Service', 1800, 'upi', ?, 'Customer repair order completed')`,
    [bizId, todayStr]
  );

  // Activity logs
  await run(
    `INSERT OR IGNORE INTO activity_logs (id, business_id, staff_name, action_type, entity_type, entity_id, description, created_at)
     VALUES 
     ('log_001', ?, 'System', 'SYSTEM_INIT', 'DATABASE', 'biz_apex_main', 'ApexPlay Gaming Café Management System initialized', datetime('now', '-5 hours')),
     ('log_002', ?, 'Rahul Sharma', 'SHIFT_START', 'STAFF_SHIFT', 'shift_active_01', 'Rahul Sharma clocked in with ₹2,500 opening cash', datetime('now', '-4 hours')),
     ('log_003', ?, 'Rahul Sharma', 'SESSION_START', 'GAMING_SESSION', 'sess_demo_01', 'Started 2-Player session on PS5 Station 02 for Rohit Verma', datetime('now', '-45 minutes'))`,
    [bizId, bizId, bizId]
  );

  persist();
  console.log('Seeding completed successfully!');
}
