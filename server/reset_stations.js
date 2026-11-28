import { getDb, run, persist, query } from './db.js';

export async function resetToUserStations() {
  console.log('Resetting database to 3 Pool Tables, 1 Snooker Table, and 3 PS5s...');
  const db = await getDb();
  const bizId = 'biz_apex_main';

  // 1. Clear active & demo sessions
  await run(`DELETE FROM customer_live_orders`);
  await run(`DELETE FROM session_events`);
  await run(`DELETE FROM gaming_sessions`);
  await run(`DELETE FROM invoice_items`);
  await run(`DELETE FROM payments`);
  await run(`DELETE FROM invoices`);
  await run(`DELETE FROM reservations`);

  // 2. Clear stations & categories
  await run(`DELETE FROM stations`);
  await run(`DELETE FROM station_categories`);

  // 3. Insert the 3 required categories
  const categories = [
    { id: 'cat_pool', name: 'Pool Table', rate: 150, color: '#10b981', icon: 'CircleDot' },
    { id: 'cat_snooker', name: 'Snooker Table', rate: 200, color: '#14b8a6', icon: 'Target' },
    { id: 'cat_ps5', name: 'PlayStation 5', rate: 120, color: '#38bdf8', icon: 'Gamepad2' }
  ];

  for (const c of categories) {
    await run(
      `INSERT INTO station_categories (id, business_id, name, default_hourly_rate, color, icon)
       VALUES (?, ?, ?, ?, ?, ?)`,
      [c.id, bizId, c.name, c.rate, c.color, c.icon]
    );
  }

  // 4. Insert exactly: 3 Pool Tables, 1 Snooker Table, 3 PS5s
  const stations = [
    // 3 Pool Tables
    {
      id: 'stn_pool_01',
      name: 'Pool Table 01',
      cat: 'cat_pool',
      rate: 150,
      maxP: 4,
      acc: '8-Ball English Pool Slate Table + Aramith Tournament Balls + 4x Ash Cues + Triangle'
    },
    {
      id: 'stn_pool_02',
      name: 'Pool Table 02',
      cat: 'cat_pool',
      rate: 150,
      maxP: 4,
      acc: '8-Ball English Pool Slate Table + Aramith Tournament Balls + 4x Ash Cues + Triangle'
    },
    {
      id: 'stn_pool_03',
      name: 'Pool Table 03',
      cat: 'cat_pool',
      rate: 150,
      maxP: 4,
      acc: '8-Ball English Pool Slate Table + Aramith Tournament Balls + 4x Ash Cues + Triangle'
    },
    // 1 Snooker Table
    {
      id: 'stn_snooker_01',
      name: 'Snooker Table 01',
      cat: 'cat_snooker',
      rate: 200,
      maxP: 4,
      acc: '12ft Tournament Slate Bed + Strachan 6811 Cloth + Riley Master Cues + Aramith 1G Balls'
    },
    // 3 PS5s
    {
      id: 'stn_ps5_01',
      name: 'PS5 Station 01',
      cat: 'cat_ps5',
      rate: 120,
      maxP: 2,
      acc: '2x DualSense Wireless Controllers + 55" 4K Gaming TV'
    },
    {
      id: 'stn_ps5_02',
      name: 'PS5 Station 02',
      cat: 'cat_ps5',
      rate: 120,
      maxP: 2,
      acc: '2x DualSense Wireless Controllers + 55" 4K Gaming TV'
    },
    {
      id: 'stn_ps5_03',
      name: 'PS5 Station 03',
      cat: 'cat_ps5',
      rate: 120,
      maxP: 4,
      acc: '4x DualSense Wireless Controllers (Party / Co-op) + 65" 4K TV'
    }
  ];

  for (const s of stations) {
    await run(
      `INSERT INTO stations (id, business_id, name, category_id, hourly_rate, status, current_session_id, max_players, accessories, maintenance_notes)
       VALUES (?, ?, ?, ?, ?, 'available', NULL, ?, ?, 'Verified & Ready for Live Players')`,
      [s.id, bizId, s.name, s.cat, s.rate, s.maxP, s.acc]
    );
  }

  // 5. Reset shift totals to start clean
  await run(`UPDATE staff_shifts SET total_cash_sales = 0, total_upi_sales = 0, total_card_sales = 0 WHERE status = 'active'`);

  // 6. Log activity
  await run(
    `INSERT INTO activity_logs (id, business_id, staff_name, action_type, entity_type, entity_id, description, created_at)
     VALUES ('log_custom_reset', ?, 'System', 'CUSTOM_CONFIG', 'STATIONS', '7_STATIONS', 'Configured café stations: 3 Pool Tables, 1 Snooker Table, 3 PS5s (all ready & available)', datetime('now'))`,
    [bizId]
  );

  persist();
  const allStations = await query(`SELECT id, name, hourly_rate, status FROM stations`);
  console.log(`Success! Total configured stations: ${allStations.length}`);
  console.table(allStations);
}

// Run if directly executed
if (process.argv[1]?.endsWith('reset_stations.js')) {
  resetToUserStations().then(() => process.exit(0)).catch(err => {
    console.error(err);
    process.exit(1);
  });
}
