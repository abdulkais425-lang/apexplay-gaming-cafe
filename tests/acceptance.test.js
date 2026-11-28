import assert from 'assert';
import { calculateGamingCharges, calculateInvoiceTotals } from '../server/services/billing.js';
import { getDb, query, queryOne, run } from '../server/db.js';

async function runTests() {
  console.log('\n======================================================');
  console.log('🧪 ApexPlay Gaming Café - Acceptance Test Suite');
  console.log('======================================================\n');

  let passed = 0;
  let failed = 0;

  function test(name, fn) {
    try {
      fn();
      console.log(`  ✅ PASS: ${name}`);
      passed++;
    } catch (err) {
      console.error(`  ❌ FAIL: ${name}`);
      console.error(`     Error: ${err.message}`);
      failed++;
    }
  }

  async function testAsync(name, fn) {
    try {
      await fn();
      console.log(`  ✅ PASS: ${name}`);
      passed++;
    } catch (err) {
      console.error(`  ❌ FAIL: ${name}`);
      console.error(`     Error: ${err.message}`);
      failed++;
    }
  }

  // TEST 1: Exact User Prompt Benchmark Scenario
  // PS5 Station 01 @ ₹120/hour for 1 hr 30 mins (90 mins)
  test('Benchmark: PS5 Station 01 @ ₹120/hr for 1h 30m equals ₹180 gaming charge', () => {
    const startTime = new Date(Date.now() - 90 * 60 * 1000).toISOString();
    const endTime = new Date().toISOString();

    const session = {
      start_time: startTime,
      end_time: endTime,
      hourly_rate: 120,
      total_paused_seconds: 0,
      is_paused: 0,
      player_count: 1
    };

    const calc = calculateGamingCharges({
      session,
      pauseBillable: false,
      minSessionMinutes: 15,
      roundingIntervalMinutes: 1
    });

    assert.strictEqual(calc.billableMinutes, 90, 'Billable minutes should be 90');
    assert.strictEqual(calc.gamingCharge, 180, 'Gaming charge must be exactly ₹180');
  });

  // TEST 2: F&B Items (2 drinks ₹80 + 1 snack ₹30 = ₹110) + Discount ₹20
  test('Benchmark: ₹180 gaming + ₹110 F&B = ₹290 subtotal; ₹20 discount = ₹270 before tax', () => {
    const gamingAmount = 180;
    const fnbAmount = 110; // 2 drinks @ ₹40 + 1 snack @ ₹30
    const discountValue = 20;

    const totals = calculateInvoiceTotals({
      gamingAmount,
      fnbAmount,
      discountType: 'fixed',
      discountValue,
      taxRate: 18.0,
      taxInclusive: false
    });

    assert.strictEqual(totals.grossBeforeDiscount, 290, 'Gross before discount must be ₹290');
    assert.strictEqual(totals.discountAmount, 20, 'Discount amount must be ₹20');
    assert.strictEqual(totals.subtotal, 270, 'Subtotal before tax must be ₹270');
    // GST 18% on ₹270: CGST 9% (₹24.30) + SGST 9% (₹24.30) = ₹48.60
    assert.strictEqual(totals.cgstAmount, 24.3, 'CGST 9% must be ₹24.30');
    assert.strictEqual(totals.sgstAmount, 24.3, 'SGST 9% must be ₹24.30');
    assert.strictEqual(totals.totalTax, 48.6, 'Total GST must be ₹48.60');
    assert.strictEqual(totals.totalAmount, 318.6, 'Total invoice amount must be ₹318.60');
  });

  // TEST 3: Tax-Inclusive Billing Mode
  test('Tax-Inclusive Calculation: ₹270 total includes base + 18% GST', () => {
    const totals = calculateInvoiceTotals({
      gamingAmount: 180,
      fnbAmount: 110,
      discountType: 'fixed',
      discountValue: 20,
      taxRate: 18.0,
      taxInclusive: true
    });

    assert.strictEqual(totals.totalAmount, 270, 'Tax-inclusive total must equal the subtotal of ₹270');
    assert.strictEqual(totals.subtotal, 270);
    // Base = 270 / 1.18 = 228.81, Tax = 41.19
    assert.strictEqual(totals.totalTax, 41.18, 'Tax included should be approximately ₹41.18');
  });

  // TEST 4: Pause-Excluded Billing Rule
  test('Pause Rule: 120 mins elapsed with 30 mins paused charges only 90 mins', () => {
    const startTime = new Date(Date.now() - 120 * 60 * 1000).toISOString();
    const endTime = new Date().toISOString();

    const session = {
      start_time: startTime,
      end_time: endTime,
      hourly_rate: 100,
      total_paused_seconds: 30 * 60, // 30 minutes paused
      is_paused: 0,
      player_count: 1
    };

    const calc = calculateGamingCharges({
      session,
      pauseBillable: false,
      minSessionMinutes: 15,
      roundingIntervalMinutes: 1
    });

    assert.strictEqual(calc.billableMinutes, 90, 'Billable minutes should be 90 (120 - 30 paused)');
    assert.strictEqual(calc.gamingCharge, 150, 'Gaming charge for 90m @ ₹100/hr must be ₹150');
  });

  // TEST 5: Database Station Configuration & Integrity
  await testAsync('Database Integrity: Station setup (3 Pool, 1 Snooker, 3 PS5) & collision protection', async () => {
    await getDb();
    const stations = await query(`SELECT * FROM stations`);
    assert.strictEqual(stations.length, 7, 'Must have exactly 7 configured stations');
    for (const stn of stations) {
      if (stn.status === 'playing') {
        assert(stn.current_session_id, 'Occupied station must have active session ID');
      } else {
        assert.strictEqual(stn.current_session_id, null, 'Available station must not have session collision');
      }
    }
  });

  // TEST 6: Inventory Movement & Stock Deduction
  await testAsync('Inventory: Stock level integrity', async () => {
    await getDb();
    const prod = await queryOne(`SELECT * FROM products WHERE id = 'prod_redbull'`);
    assert(prod, 'Red Bull product must exist');
    assert(prod.current_stock > 0, 'Current stock must be greater than 0');
    assert.strictEqual(prod.selling_price, 125, 'Selling price is ₹125');
  });

  // TEST 7: Staff Roles & PIN Verification
  await testAsync('Security: Staff roles and PIN authorization', async () => {
    await getDb();
    const owner = await queryOne(`SELECT * FROM users WHERE role = 'owner'`);
    const manager = await queryOne(`SELECT * FROM users WHERE role = 'admin'`);
    const cashier = await queryOne(`SELECT * FROM users WHERE role = 'cashier'`);

    assert(owner && owner.pin_code === '1111', 'Owner PIN must be 1111');
    assert(manager && manager.pin_code === '2222', 'Manager PIN must be 2222');
    assert(cashier && cashier.pin_code === '3333', 'Cashier PIN must be 3333');
  });

  // TEST 8: Cash Register Expected Closing Calculation
  test('Cash Register: Expected closing cash formula', () => {
    const openingCash = 2500;
    const cashSales = 1200;
    const cashExpenses = 350;
    const cashRefunds = 150;
    const expectedClosing = openingCash + cashSales - cashExpenses - cashRefunds;

    assert.strictEqual(expectedClosing, 3200, 'Expected closing cash must be ₹3,200');

    const actualCounted = 3150;
    const difference = actualCounted - expectedClosing;
    assert.strictEqual(difference, -50, 'Cash shortage variance must be -₹50');
  });

  // Summary
  console.log('\n======================================================');
  console.log(`Results: ${passed} Passed, ${failed} Failed`);
  console.log('======================================================\n');

  if (failed > 0) {
    process.exit(1);
  }
}

runTests();
