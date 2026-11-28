-- ApexPlay Gaming Café Management System Database Schema

CREATE TABLE IF NOT EXISTS businesses (
  id TEXT PRIMARY KEY,
  name TEXT NOT NULL,
  slug TEXT UNIQUE NOT NULL,
  logo_url TEXT,
  address TEXT,
  contact_phone TEXT,
  email TEXT,
  gstin TEXT,
  currency TEXT DEFAULT '₹',
  timezone TEXT DEFAULT 'Asia/Kolkata',
  invoice_prefix TEXT DEFAULT 'APEX',
  tax_inclusive INTEGER DEFAULT 0,
  default_tax_rate REAL DEFAULT 18.0,
  pause_billable_default INTEGER DEFAULT 0,
  min_session_minutes INTEGER DEFAULT 15,
  rounding_interval_minutes INTEGER DEFAULT 5,
  subscription_plan TEXT DEFAULT 'annual_pro',
  subscription_price REAL DEFAULT 10000.0,
  subscription_status TEXT DEFAULT 'active',
  subscription_start DATETIME DEFAULT CURRENT_TIMESTAMP,
  subscription_expires_at DATETIME,
  license_key TEXT DEFAULT 'APEX-2026-ANNUAL-PRO',
  vendor_upi_id TEXT DEFAULT 'apexplay.vendor@okaxis',
  vendor_name TEXT DEFAULT 'ApexPlay Technologies India',
  vendor_phone TEXT DEFAULT '+91 98765 00001',
  created_at DATETIME DEFAULT CURRENT_TIMESTAMP,
  updated_at DATETIME DEFAULT CURRENT_TIMESTAMP
);

CREATE TABLE IF NOT EXISTS users (
  id TEXT PRIMARY KEY,
  business_id TEXT NOT NULL,
  name TEXT NOT NULL,
  email TEXT UNIQUE,
  phone TEXT,
  role TEXT CHECK(role IN ('owner', 'admin', 'cashier')) DEFAULT 'cashier',
  pin_code TEXT NOT NULL,
  password_hash TEXT,
  is_active INTEGER DEFAULT 1,
  created_at DATETIME DEFAULT CURRENT_TIMESTAMP
);

CREATE TABLE IF NOT EXISTS station_categories (
  id TEXT PRIMARY KEY,
  business_id TEXT NOT NULL,
  name TEXT NOT NULL,
  default_hourly_rate REAL NOT NULL,
  color TEXT,
  icon TEXT,
  created_at DATETIME DEFAULT CURRENT_TIMESTAMP
);

CREATE TABLE IF NOT EXISTS stations (
  id TEXT PRIMARY KEY,
  business_id TEXT NOT NULL,
  name TEXT NOT NULL,
  category_id TEXT NOT NULL,
  hourly_rate REAL NOT NULL,
  status TEXT CHECK(status IN ('available', 'playing', 'reserved', 'paused', 'billing_required', 'maintenance')) DEFAULT 'available',
  max_players INTEGER DEFAULT 2,
  accessories TEXT,
  maintenance_notes TEXT,
  current_session_id TEXT,
  pc_ip_or_id TEXT,
  smart_plug_id TEXT,
  is_active INTEGER DEFAULT 1,
  created_at DATETIME DEFAULT CURRENT_TIMESTAMP
);

CREATE TABLE IF NOT EXISTS rate_cards (
  id TEXT PRIMARY KEY,
  business_id TEXT NOT NULL,
  name TEXT NOT NULL,
  category_id TEXT,
  duration_minutes INTEGER,
  price REAL NOT NULL,
  pricing_method TEXT CHECK(pricing_method IN ('hourly', 'package', 'per_minute', 'fixed')) DEFAULT 'hourly',
  min_duration_minutes INTEGER DEFAULT 15,
  round_minutes INTEGER DEFAULT 1,
  pause_billable INTEGER DEFAULT 0,
  player_multiplier REAL DEFAULT 0.0,
  is_active INTEGER DEFAULT 1,
  created_at DATETIME DEFAULT CURRENT_TIMESTAMP
);

CREATE TABLE IF NOT EXISTS customers (
  id TEXT PRIMARY KEY,
  business_id TEXT NOT NULL,
  full_name TEXT NOT NULL,
  mobile TEXT NOT NULL,
  email TEXT,
  registration_date DATETIME DEFAULT CURRENT_TIMESTAMP,
  total_visits INTEGER DEFAULT 0,
  total_gaming_seconds INTEGER DEFAULT 0,
  total_spent REAL DEFAULT 0.0,
  wallet_balance REAL DEFAULT 0.0,
  loyalty_points INTEGER DEFAULT 0,
  pending_credit REAL DEFAULT 0.0,
  is_vip INTEGER DEFAULT 0,
  notes TEXT,
  created_at DATETIME DEFAULT CURRENT_TIMESTAMP
);

CREATE TABLE IF NOT EXISTS membership_plans (
  id TEXT PRIMARY KEY,
  business_id TEXT NOT NULL,
  name TEXT NOT NULL,
  plan_type TEXT CHECK(plan_type IN ('hours', 'wallet', 'discount_tier')) DEFAULT 'hours',
  price REAL NOT NULL,
  total_hours REAL DEFAULT 0,
  discount_percent REAL DEFAULT 0,
  validity_days INTEGER DEFAULT 30,
  is_active INTEGER DEFAULT 1,
  created_at DATETIME DEFAULT CURRENT_TIMESTAMP
);

CREATE TABLE IF NOT EXISTS customer_memberships (
  id TEXT PRIMARY KEY,
  customer_id TEXT NOT NULL,
  plan_id TEXT NOT NULL,
  hours_remaining REAL DEFAULT 0,
  expires_at DATETIME NOT NULL,
  is_active INTEGER DEFAULT 1,
  created_at DATETIME DEFAULT CURRENT_TIMESTAMP
);

CREATE TABLE IF NOT EXISTS gaming_sessions (
  id TEXT PRIMARY KEY,
  business_id TEXT NOT NULL,
  station_id TEXT NOT NULL,
  customer_id TEXT,
  customer_name TEXT NOT NULL,
  customer_phone TEXT,
  player_count INTEGER DEFAULT 1,
  rate_card_id TEXT,
  hourly_rate REAL NOT NULL,
  pricing_mode TEXT DEFAULT 'hourly',
  start_time DATETIME NOT NULL,
  end_time DATETIME,
  total_playing_seconds INTEGER DEFAULT 0,
  total_paused_seconds INTEGER DEFAULT 0,
  is_paused INTEGER DEFAULT 0,
  last_pause_time DATETIME,
  current_status TEXT CHECK(current_status IN ('active', 'paused', 'completed', 'billed', 'cancelled')) DEFAULT 'active',
  gaming_charge REAL DEFAULT 0.0,
  accessories_charge REAL DEFAULT 0.0,
  fnb_charge REAL DEFAULT 0.0,
  discount_amount REAL DEFAULT 0.0,
  tax_amount REAL DEFAULT 0.0,
  total_amount REAL DEFAULT 0.0,
  staff_id TEXT,
  qr_token TEXT NOT NULL,
  notes TEXT,
  created_at DATETIME DEFAULT CURRENT_TIMESTAMP
);

CREATE TABLE IF NOT EXISTS session_events (
  id TEXT PRIMARY KEY,
  session_id TEXT NOT NULL,
  event_type TEXT NOT NULL,
  details_json TEXT,
  created_at DATETIME DEFAULT CURRENT_TIMESTAMP,
  staff_id TEXT
);

CREATE TABLE IF NOT EXISTS products (
  id TEXT PRIMARY KEY,
  business_id TEXT NOT NULL,
  name TEXT NOT NULL,
  category TEXT CHECK(category IN ('beverage', 'snack', 'instant_food', 'accessory', 'other')) DEFAULT 'snack',
  purchase_price REAL NOT NULL,
  selling_price REAL NOT NULL,
  current_stock INTEGER DEFAULT 0,
  low_stock_threshold INTEGER DEFAULT 5,
  sku TEXT,
  image_url TEXT,
  is_active INTEGER DEFAULT 1,
  created_at DATETIME DEFAULT CURRENT_TIMESTAMP
);

CREATE TABLE IF NOT EXISTS inventory_movements (
  id TEXT PRIMARY KEY,
  business_id TEXT NOT NULL,
  product_id TEXT NOT NULL,
  change_type TEXT CHECK(change_type IN ('purchase_in', 'sale_out', 'session_fnb', 'damaged', 'adjustment')) NOT NULL,
  quantity INTEGER NOT NULL,
  unit_cost REAL DEFAULT 0.0,
  reference_id TEXT,
  notes TEXT,
  staff_id TEXT,
  created_at DATETIME DEFAULT CURRENT_TIMESTAMP
);

CREATE TABLE IF NOT EXISTS invoices (
  id TEXT PRIMARY KEY,
  business_id TEXT NOT NULL,
  invoice_number TEXT NOT NULL,
  session_id TEXT,
  customer_id TEXT,
  customer_name TEXT NOT NULL,
  customer_phone TEXT,
  station_name TEXT,
  category_name TEXT,
  player_count INTEGER DEFAULT 1,
  start_time DATETIME,
  end_time DATETIME,
  duration_seconds INTEGER DEFAULT 0,
  gaming_amount REAL DEFAULT 0.0,
  accessories_amount REAL DEFAULT 0.0,
  fnb_amount REAL DEFAULT 0.0,
  manual_charge REAL DEFAULT 0.0,
  manual_charge_reason TEXT,
  discount_type TEXT CHECK(discount_type IN ('fixed', 'percent')) DEFAULT 'fixed',
  discount_value REAL DEFAULT 0.0,
  discount_amount REAL DEFAULT 0.0,
  subtotal REAL NOT NULL,
  tax_rate REAL DEFAULT 18.0,
  tax_inclusive INTEGER DEFAULT 0,
  cgst_amount REAL DEFAULT 0.0,
  sgst_amount REAL DEFAULT 0.0,
  igst_amount REAL DEFAULT 0.0,
  total_amount REAL NOT NULL,
  paid_amount REAL DEFAULT 0.0,
  balance_amount REAL DEFAULT 0.0,
  payment_status TEXT CHECK(payment_status IN ('paid', 'partial', 'pending', 'refunded', 'cancelled')) DEFAULT 'paid',
  refund_amount REAL DEFAULT 0.0,
  refund_reason TEXT,
  staff_id TEXT,
  staff_name TEXT,
  notes TEXT,
  created_at DATETIME DEFAULT CURRENT_TIMESTAMP
);

CREATE TABLE IF NOT EXISTS invoice_items (
  id TEXT PRIMARY KEY,
  invoice_id TEXT NOT NULL,
  item_type TEXT CHECK(item_type IN ('gaming', 'fnb', 'accessory', 'custom')) NOT NULL,
  item_name TEXT NOT NULL,
  quantity INTEGER DEFAULT 1,
  unit_price REAL NOT NULL,
  total_price REAL NOT NULL
);

CREATE TABLE IF NOT EXISTS payments (
  id TEXT PRIMARY KEY,
  invoice_id TEXT NOT NULL,
  business_id TEXT NOT NULL,
  payment_method TEXT CHECK(payment_method IN ('cash', 'upi', 'card', 'bank_transfer', 'wallet')) NOT NULL,
  amount REAL NOT NULL,
  transaction_reference TEXT,
  notes TEXT,
  staff_id TEXT,
  created_at DATETIME DEFAULT CURRENT_TIMESTAMP
);

CREATE TABLE IF NOT EXISTS customer_live_orders (
  id TEXT PRIMARY KEY,
  session_id TEXT NOT NULL,
  product_id TEXT NOT NULL,
  quantity INTEGER NOT NULL,
  status TEXT CHECK(status IN ('pending', 'approved', 'rejected')) DEFAULT 'pending',
  requested_at DATETIME DEFAULT CURRENT_TIMESTAMP,
  reviewed_by TEXT,
  reviewed_at DATETIME
);

CREATE TABLE IF NOT EXISTS reservations (
  id TEXT PRIMARY KEY,
  business_id TEXT NOT NULL,
  station_id TEXT,
  category_id TEXT,
  customer_name TEXT NOT NULL,
  customer_phone TEXT NOT NULL,
  date TEXT NOT NULL,
  start_time TEXT NOT NULL,
  duration_minutes INTEGER DEFAULT 60,
  player_count INTEGER DEFAULT 1,
  advance_deposit REAL DEFAULT 0.0,
  deposit_status TEXT CHECK(deposit_status IN ('unpaid', 'paid', 'refunded')) DEFAULT 'unpaid',
  status TEXT CHECK(status IN ('pending', 'confirmed', 'converted_to_session', 'cancelled')) DEFAULT 'confirmed',
  special_requests TEXT,
  created_at DATETIME DEFAULT CURRENT_TIMESTAMP
);

CREATE TABLE IF NOT EXISTS tournaments (
  id TEXT PRIMARY KEY,
  business_id TEXT NOT NULL,
  name TEXT NOT NULL,
  game_name TEXT NOT NULL,
  entry_fee REAL DEFAULT 0.0,
  max_participants INTEGER DEFAULT 16,
  prize_pool REAL DEFAULT 0.0,
  first_prize REAL DEFAULT 0.0,
  second_prize REAL DEFAULT 0.0,
  third_prize REAL DEFAULT 0.0,
  status TEXT CHECK(status IN ('upcoming', 'in_progress', 'completed', 'cancelled')) DEFAULT 'upcoming',
  start_date TEXT,
  winner_name TEXT,
  runner_up_name TEXT,
  notes TEXT,
  created_at DATETIME DEFAULT CURRENT_TIMESTAMP
);

CREATE TABLE IF NOT EXISTS tournament_participants (
  id TEXT PRIMARY KEY,
  tournament_id TEXT NOT NULL,
  player_name TEXT NOT NULL,
  player_phone TEXT,
  seed_number INTEGER,
  fee_paid INTEGER DEFAULT 1,
  fee_amount REAL DEFAULT 0.0,
  created_at DATETIME DEFAULT CURRENT_TIMESTAMP
);

CREATE TABLE IF NOT EXISTS tournament_matches (
  id TEXT PRIMARY KEY,
  tournament_id TEXT NOT NULL,
  round_number INTEGER NOT NULL,
  match_number INTEGER NOT NULL,
  player1_name TEXT,
  player2_name TEXT,
  player1_score INTEGER DEFAULT 0,
  player2_score INTEGER DEFAULT 0,
  winner_name TEXT,
  status TEXT CHECK(status IN ('scheduled', 'playing', 'completed')) DEFAULT 'scheduled',
  station_id TEXT,
  created_at DATETIME DEFAULT CURRENT_TIMESTAMP
);

CREATE TABLE IF NOT EXISTS expenses (
  id TEXT PRIMARY KEY,
  business_id TEXT NOT NULL,
  category TEXT NOT NULL,
  title TEXT NOT NULL,
  amount REAL NOT NULL,
  payment_method TEXT CHECK(payment_method IN ('cash', 'upi', 'bank_transfer', 'card')) DEFAULT 'cash',
  date TEXT NOT NULL,
  receipt_url TEXT,
  notes TEXT,
  staff_id TEXT,
  created_at DATETIME DEFAULT CURRENT_TIMESTAMP
);

CREATE TABLE IF NOT EXISTS additional_income (
  id TEXT PRIMARY KEY,
  business_id TEXT NOT NULL,
  category TEXT NOT NULL,
  title TEXT NOT NULL,
  amount REAL NOT NULL,
  payment_method TEXT DEFAULT 'cash',
  date TEXT NOT NULL,
  notes TEXT,
  staff_id TEXT,
  created_at DATETIME DEFAULT CURRENT_TIMESTAMP
);

CREATE TABLE IF NOT EXISTS staff_shifts (
  id TEXT PRIMARY KEY,
  business_id TEXT NOT NULL,
  staff_id TEXT NOT NULL,
  staff_name TEXT NOT NULL,
  start_time DATETIME NOT NULL,
  end_time DATETIME,
  opening_cash REAL NOT NULL,
  expected_closing_cash REAL DEFAULT 0.0,
  actual_closing_cash REAL DEFAULT 0.0,
  difference REAL DEFAULT 0.0,
  total_cash_sales REAL DEFAULT 0.0,
  total_upi_sales REAL DEFAULT 0.0,
  total_card_sales REAL DEFAULT 0.0,
  total_expenses REAL DEFAULT 0.0,
  notes TEXT,
  status TEXT CHECK(status IN ('active', 'closed')) DEFAULT 'active',
  approved_by_owner INTEGER DEFAULT 0,
  created_at DATETIME DEFAULT CURRENT_TIMESTAMP
);

CREATE TABLE IF NOT EXISTS activity_logs (
  id TEXT PRIMARY KEY,
  business_id TEXT NOT NULL,
  staff_id TEXT,
  staff_name TEXT,
  action_type TEXT NOT NULL,
  entity_type TEXT NOT NULL,
  entity_id TEXT,
  description TEXT NOT NULL,
  old_value TEXT,
  new_value TEXT,
  reason TEXT,
  created_at DATETIME DEFAULT CURRENT_TIMESTAMP
);

CREATE INDEX IF NOT EXISTS idx_stations_status ON stations(status);
CREATE INDEX IF NOT EXISTS idx_sessions_status ON gaming_sessions(current_status);
CREATE INDEX IF NOT EXISTS idx_invoices_date ON invoices(created_at);
CREATE INDEX IF NOT EXISTS idx_customers_phone ON customers(mobile);
CREATE INDEX IF NOT EXISTS idx_activity_logs_date ON activity_logs(created_at);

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
);
