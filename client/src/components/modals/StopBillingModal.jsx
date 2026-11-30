import React, { useState, useEffect, useMemo } from 'react';
import { useApp } from '../../context/AppContext';
import { formatINR, formatDuration } from '../../utils/formatters';
import { Receipt, CheckCircle, Plus, Trash2, X, Banknote, QrCode } from 'lucide-react';

export default function StopBillingModal() {
  const { modalState, closeModals, refreshAll, addToast, openThermalReceipt, currentUser, settings } = useApp();
  const sessionData = modalState.stopSessionSession;

  const [discountType, setDiscountType] = useState('fixed');
  const [discountValue, setDiscountValue] = useState('');
  const [manualCharge, setManualCharge] = useState('');
  const [manualReason, setManualReason] = useState('');
  const [paymentMethod, setPaymentMethod] = useState('upi');
  const [splitCash, setSplitCash] = useState(0);
  const [splitUpi, setSplitUpi] = useState(0);
  const [isSplit, setIsSplit] = useState(false);
  const [txnRef, setTxnRef] = useState('');
  const [notes, setNotes] = useState('');
  const [loading, setLoading] = useState(false);

  const gamingAmount = Number(sessionData?.gamingCharge) || 0;
  const fnbAmount = Number(sessionData?.fnbCharge) || 0;

  // Real-time calculation (Zero tax / GST per business requirements)
  const calculations = useMemo(() => {
    const gross = gamingAmount + fnbAmount + Number(manualCharge || 0);

    let discount = 0;
    if (discountType === 'percent') {
      discount = gross * (Number(discountValue || 0) / 100);
    } else {
      discount = Math.min(gross, Number(discountValue || 0));
    }
    discount = Math.round(discount * 100) / 100;

    const subtotal = Math.max(0, gross - discount);
    const total = subtotal;

    return {
      gross,
      discount,
      subtotal,
      total
    };
  }, [gamingAmount, fnbAmount, manualCharge, discountType, discountValue]);

  useEffect(() => {
    if (isSplit) {
      setSplitCash(Math.floor(calculations.total / 2));
      setSplitUpi(calculations.total - Math.floor(calculations.total / 2));
    }
  }, [isSplit, calculations.total]);

  if (!sessionData) return null;

  const station = sessionData.station || {};

  const handleCheckout = async (e) => {
    e.preventDefault();
    setLoading(true);

    try {
      let payments = [];
      if (isSplit) {
        if (Number(splitCash) > 0) payments.push({ method: 'cash', amount: Number(splitCash), ref: 'Split Cash' });
        if (Number(splitUpi) > 0) payments.push({ method: 'upi', amount: Number(splitUpi), ref: txnRef || 'Split UPI' });
      } else {
        payments.push({ method: paymentMethod, amount: calculations.total, ref: txnRef });
      }

      // Prepare line items
      const items = [
        {
          type: 'gaming',
          name: `${station.name || 'Station'} Gaming (${sessionData.billableMinutes || 0} mins)`,
          quantity: 1,
          unit_price: gamingAmount,
          total_price: gamingAmount
        }
      ];

      if (sessionData.fnbItems && sessionData.fnbItems.length > 0) {
        sessionData.fnbItems.forEach(item => {
          items.push({
            type: 'fnb',
            name: item.product_name,
            quantity: item.quantity,
            unit_price: item.selling_price,
            total_price: item.quantity * item.selling_price
          });
        });
      }

      const res = await fetch('/api/invoices/generate', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          session_id: sessionData.sessionId,
          customer_id: station.customer_id || null,
          customer_name: station.customer_name || 'Walk-in Guest',
          customer_phone: station.customer_phone || '',
          station_name: station.name,
          category_name: station.category_name,
          player_count: station.session_player_count || 1,
          duration_seconds: sessionData.playingSeconds || 0,
          gaming_amount: gamingAmount,
          fnb_amount: fnbAmount,
          manual_charge: Number(manualCharge || 0),
          manual_charge_reason: manualReason,
          discount_type: discountType,
          discount_value: Number(discountValue || 0),
          tax_rate: 0,
          tax_inclusive: 0,
          items,
          payments,
          staff_id: currentUser?.id,
          staff_name: currentUser?.name,
          notes
        })
      }).then(r => r.json());

      if (res.success) {
        addToast(`Invoice #${res.data.invoiceNumber} created successfully!`, 'success');
        refreshAll();
        closeModals();

        // Fetch invoice details and open thermal receipt
        fetch(`/api/invoices/${res.data.invoiceId}`)
          .then(r => r.json())
          .then(invRes => {
            if (invRes.success) {
              openThermalReceipt(invRes.data);
            }
          });
      } else {
        addToast(res.error || 'Failed to generate invoice.', 'error');
      }
    } catch (err) {
      addToast(err.message, 'error');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-3 sm:p-4 bg-black/80 backdrop-blur-sm animate-fadeIn">
      <div className="dark:bg-dark-850 bg-white border dark:border-slate-800 border-slate-200 rounded-2xl w-full max-w-2xl shadow-2xl overflow-hidden flex flex-col max-h-[92vh]">
        {/* Header */}
        <div className="flex items-center justify-between px-5 sm:px-6 py-4 border-b dark:border-slate-800 border-slate-200 dark:bg-dark-800 bg-slate-50">
          <div className="flex items-center gap-3">
            <div className="p-2.5 rounded-xl bg-blue-500/10 text-blue-600 dark:text-cyan-400 border border-blue-500/20">
              <Receipt className="w-5 h-5" />
            </div>
            <div>
              <h2 className="text-base sm:text-lg font-bold dark:text-white text-slate-900">Finalize Bill & Checkout</h2>
              <p className="text-xs dark:text-slate-400 text-slate-500">
                {station.name} &bull; Customer: <span className="font-bold dark:text-white text-slate-900">{station.customer_name || 'Walk-in Guest'}</span>
              </p>
            </div>
          </div>
          <button
            onClick={closeModals}
            className="p-1.5 rounded-lg text-slate-400 hover:text-slate-700 dark:hover:text-white hover:bg-slate-200 dark:hover:bg-slate-700 transition"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Content */}
        <div className="p-4 sm:p-6 overflow-y-auto space-y-4 sm:space-y-5">
          {/* Summary Box */}
          <div className="grid grid-cols-3 gap-2 sm:gap-3 p-3.5 sm:p-4 rounded-xl dark:bg-dark-900 bg-slate-50 border dark:border-slate-800 border-slate-200 text-center">
            <div>
              <span className="text-[11px] font-semibold dark:text-slate-400 text-slate-500 uppercase tracking-wider block mb-0.5">Duration</span>
              <span className="text-base sm:text-lg font-black dark:text-white text-slate-900 font-mono tracking-tight block">
                {formatDuration(sessionData.playingSeconds || 0)}
              </span>
              <span className="text-[10px] font-medium text-slate-500 block">
                ({sessionData.billableMinutes || 0} billable mins)
              </span>
            </div>
            <div>
              <span className="text-[11px] font-semibold dark:text-slate-400 text-slate-500 uppercase tracking-wider block mb-0.5">Gaming Charges</span>
              <span className="text-base sm:text-lg font-black text-blue-600 dark:text-cyan-400 font-mono tracking-tight block">
                {formatINR(gamingAmount)}
              </span>
              <span className="text-[10px] font-medium text-slate-500 block">
                Rate: {formatINR(station.hourly_rate || 120)}/hr
              </span>
            </div>
            <div>
              <span className="text-[11px] font-semibold dark:text-slate-400 text-slate-500 uppercase tracking-wider block mb-0.5">F&B Snacks</span>
              <span className="text-base sm:text-lg font-black text-amber-600 dark:text-amber-400 font-mono tracking-tight block">
                {formatINR(fnbAmount)}
              </span>
              <span className="text-[10px] font-medium text-slate-500 block">
                {sessionData.fnbItems?.length || 0} items
              </span>
            </div>
          </div>

          {/* Attached items breakdown */}
          {sessionData.fnbItems && sessionData.fnbItems.length > 0 && (
            <div className="p-3.5 rounded-xl dark:bg-dark-900 bg-slate-50 border dark:border-slate-800 border-slate-200">
              <h4 className="text-xs font-bold dark:text-slate-300 text-slate-700 uppercase tracking-wider mb-2">
                Attached Food & Beverages
              </h4>
              <div className="space-y-1.5 text-xs">
                {sessionData.fnbItems.map(item => (
                  <div key={item.id} className="flex justify-between items-center dark:text-slate-300 text-slate-700">
                    <span>{item.quantity}x {item.product_name}</span>
                    <span className="font-mono font-bold dark:text-white text-slate-900">{formatINR(item.quantity * item.selling_price)}</span>
                  </div>
                ))}
              </div>
            </div>
          )}

          {/* Adjustments: Discount & Manual Charges */}
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5">
            <div>
              <div className="flex items-center justify-between mb-1.5">
                <label className="text-xs font-bold dark:text-slate-300 text-slate-700 uppercase tracking-wider">
                  Discount (Optional)
                </label>
                {Number(discountValue || 0) > 0 && (
                  <button
                    type="button"
                    onClick={() => setDiscountValue('')}
                    className="text-[11px] text-rose-500 hover:underline font-semibold"
                  >
                    Clear
                  </button>
                )}
              </div>
              <div className="flex gap-2">
                <select
                  value={discountType}
                  onChange={e => setDiscountType(e.target.value)}
                  className="px-3 py-2 dark:bg-dark-900 bg-slate-50 border dark:border-slate-700 border-slate-300 rounded-xl dark:text-white text-slate-900 text-xs font-semibold"
                >
                  <option value="fixed">Fixed ₹</option>
                  <option value="percent">% Off</option>
                </select>
                <input
                  type="number"
                  min="0"
                  step="any"
                  value={discountValue}
                  onChange={e => {
                    const val = e.target.value;
                    setDiscountValue(val === '' ? '' : Math.max(0, parseFloat(val) || 0));
                  }}
                  placeholder="0 (No discount)"
                  className="flex-1 px-3 py-2 dark:bg-dark-900 bg-slate-50 border dark:border-slate-700 border-slate-300 rounded-xl dark:text-white text-slate-900 text-sm focus:border-blue-500 focus:outline-none placeholder-slate-400"
                />
              </div>
            </div>

            <div>
              <div className="flex items-center justify-between mb-1.5">
                <label className="text-xs font-bold dark:text-slate-300 text-slate-700 uppercase tracking-wider">
                  Manual Charges (Optional)
                </label>
                {Number(manualCharge || 0) > 0 && (
                  <button
                    type="button"
                    onClick={() => setManualCharge('')}
                    className="text-[11px] text-rose-500 hover:underline font-semibold"
                  >
                    Clear
                  </button>
                )}
              </div>
              <input
                type="number"
                min="0"
                step="any"
                value={manualCharge}
                onChange={e => {
                  const val = e.target.value;
                  setManualCharge(val === '' ? '' : Math.max(0, parseFloat(val) || 0));
                }}
                placeholder="₹ Extra fee (Optional)"
                className="w-full px-3 py-2 dark:bg-dark-900 bg-slate-50 border dark:border-slate-700 border-slate-300 rounded-xl dark:text-white text-slate-900 text-sm focus:border-blue-500 focus:outline-none placeholder-slate-400"
              />
            </div>
          </div>

          {/* Payment Method Selector (Only Cash and UPI, Debit card & Wallet removed) */}
          <div>
            <div className="flex items-center justify-between mb-2">
              <label className="text-xs font-bold dark:text-slate-300 text-slate-700 uppercase tracking-wider">
                Payment Method
              </label>
              <label className="flex items-center gap-2 cursor-pointer text-xs font-semibold text-blue-600 dark:text-cyan-400">
                <input
                  type="checkbox"
                  checked={isSplit}
                  onChange={e => setIsSplit(e.target.checked)}
                  className="rounded dark:bg-dark-900 bg-slate-100 border-slate-400 dark:border-slate-700 text-blue-600 focus:ring-0"
                />
                Split Payment (Cash + UPI)
              </label>
            </div>

            {!isSplit ? (
              <div className="grid grid-cols-2 gap-3">
                {[
                  { id: 'cash', label: 'Cash', icon: Banknote },
                  { id: 'upi', label: 'UPI / QR', icon: QrCode }
                ].map(m => {
                  const Icon = m.icon;
                  const isSelected = paymentMethod === m.id;
                  return (
                    <button
                      key={m.id}
                      type="button"
                      onClick={() => setPaymentMethod(m.id)}
                      className={`flex flex-col items-center justify-center py-3 px-4 rounded-xl border text-xs font-bold transition active:scale-98 cursor-pointer ${
                        isSelected
                          ? 'border-blue-600 bg-blue-50 dark:bg-blue-600/10 text-blue-600 dark:text-cyan-400 shadow-md ring-1 ring-blue-500/30'
                          : 'dark:border-slate-800 border-slate-200 dark:bg-dark-900 bg-slate-50 dark:text-slate-400 text-slate-600 hover:border-slate-400 hover:text-slate-900 dark:hover:text-white'
                      }`}
                    >
                      <Icon className="w-5 h-5 mb-1" />
                      <span>{m.label}</span>
                    </button>
                  );
                })}
              </div>
            ) : (
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 p-3.5 rounded-xl dark:bg-dark-900 bg-slate-50 border dark:border-slate-800 border-slate-200">
                <div>
                  <label className="block text-xs font-semibold dark:text-slate-400 text-slate-600 mb-1">Cash Part (₹)</label>
                  <input
                    type="number"
                    value={splitCash}
                    onChange={e => {
                      const c = Number(e.target.value);
                      setSplitCash(c);
                      setSplitUpi(Math.max(0, calculations.total - c));
                    }}
                    className="w-full px-3 py-2 dark:bg-dark-850 bg-white border dark:border-slate-700 border-slate-300 rounded-lg dark:text-white text-slate-900 text-sm font-bold"
                  />
                </div>
                <div>
                  <label className="block text-xs font-semibold dark:text-slate-400 text-slate-600 mb-1">UPI Part (₹)</label>
                  <input
                    type="number"
                    value={splitUpi}
                    onChange={e => {
                      const u = Number(e.target.value);
                      setSplitUpi(u);
                      setSplitCash(Math.max(0, calculations.total - u));
                    }}
                    className="w-full px-3 py-2 dark:bg-dark-850 bg-white border dark:border-slate-700 border-slate-300 rounded-lg dark:text-white text-slate-900 text-sm font-bold"
                  />
                </div>
              </div>
            )}
          </div>

          {/* Reference code / Notes */}
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            <input
              type="text"
              value={txnRef}
              onChange={e => setTxnRef(e.target.value)}
              placeholder="UPI Ref / Txn ID (Optional)"
              className="px-3.5 py-2 dark:bg-dark-900 bg-slate-50 border dark:border-slate-700 border-slate-300 rounded-xl dark:text-white text-slate-900 text-xs placeholder-slate-400"
            />
            <input
              type="text"
              value={notes}
              onChange={e => setNotes(e.target.value)}
              placeholder="Invoice Notes (Optional)"
              className="px-3.5 py-2 dark:bg-dark-900 bg-slate-50 border dark:border-slate-700 border-slate-300 rounded-xl dark:text-white text-slate-900 text-xs placeholder-slate-400"
            />
          </div>

          {/* Total Payable breakdown (Pure charges - discounts, Zero GST/Tax) */}
          <div className="p-4 rounded-xl dark:bg-dark-900 bg-slate-50 border dark:border-slate-800 border-slate-200 space-y-2">
            <div className="flex justify-between text-xs dark:text-slate-400 text-slate-600">
              <span>Gross Amount</span>
              <span className="font-mono font-bold dark:text-white text-slate-900">{formatINR(calculations.gross)}</span>
            </div>
            {calculations.discount > 0 && (
              <div className="flex justify-between text-xs text-rose-500 font-semibold">
                <span>Discount Applied</span>
                <span className="font-mono">-{formatINR(calculations.discount)}</span>
              </div>
            )}
            <div className="pt-2 border-t dark:border-slate-800 border-slate-200 flex items-center justify-between">
              <div>
                <span className="text-xs uppercase tracking-wider dark:text-slate-400 text-slate-500 block">Total Payable</span>
                <span className="text-2xl font-black text-blue-600 dark:text-cyan-400 font-mono tracking-tight">
                  {formatINR(calculations.total)}
                </span>
              </div>
              <button
                type="button"
                onClick={handleCheckout}
                disabled={loading}
                className="px-6 py-3 rounded-xl bg-gradient-to-r from-emerald-600 to-teal-600 hover:from-emerald-500 hover:to-teal-500 text-white font-bold text-sm shadow-lg shadow-emerald-600/25 transition disabled:opacity-50 flex items-center gap-2 cursor-pointer active:scale-95"
              >
                <CheckCircle className="w-5 h-5" />
                {loading ? 'Processing...' : 'Collect Payment & Print'}
              </button>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
