import React, { useState } from 'react';
import { useApp } from '../../context/AppContext';
import { formatINR } from '../../utils/formatters';
import { Banknote, CheckCircle, AlertTriangle, X } from 'lucide-react';

export default function ShiftCloseModal() {
  const { modalState, closeModals, activeShift, refreshAll, addToast, currentUser } = useApp();
  const [actualCash, setActualCash] = useState('');
  const [notes, setNotes] = useState('');
  const [loading, setLoading] = useState(false);

  if (!modalState.shiftModalOpen || !activeShift) return null;

  const expectedCash = activeShift.expectedClosingCash || 0;
  const counted = Number(actualCash) || 0;
  const difference = Math.round((counted - expectedCash) * 100) / 100;

  const handleCloseShift = async (e) => {
    e.preventDefault();
    if (actualCash === '') {
      addToast('Please enter the actual cash count.', 'error');
      return;
    }

    setLoading(true);
    try {
      const res = await fetch('/api/shifts/end', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          actual_closing_cash: counted,
          notes,
          staff_id: currentUser?.id,
          staff_name: currentUser?.name
        })
      }).then(r => r.json());

      if (res.success) {
        addToast(`Shift closed! Cash variance: ${formatINR(res.data.difference)}`, 'success');
        refreshAll();
        closeModals();
      } else {
        addToast(res.error || 'Failed to close shift.', 'error');
      }
    } catch (err) {
      addToast(err.message, 'error');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/85 backdrop-blur-sm animate-fadeIn">
      <div className="bg-dark-850 border border-slate-700/80 rounded-2xl w-full max-w-md shadow-2xl overflow-hidden">
        <div className="flex items-center justify-between px-6 py-4 border-b border-slate-700/60 bg-dark-800">
          <div className="flex items-center gap-3">
            <div className="p-2 rounded-xl bg-amber-500/10 text-amber-400 border border-amber-500/20">
              <Banknote className="w-5 h-5" />
            </div>
            <div>
              <h2 className="text-base font-bold text-white">Daily Cash Register Closing</h2>
              <p className="text-xs text-slate-400">Shift Cashier: {activeShift.staff_name}</p>
            </div>
          </div>
          <button onClick={closeModals} className="p-1.5 rounded-lg text-slate-400 hover:text-white">
            <X className="w-5 h-5" />
          </button>
        </div>

        <form onSubmit={handleCloseShift} className="p-6 space-y-4">
          <div className="space-y-2 p-3.5 rounded-xl bg-dark-900 border border-slate-800 text-xs">
            <div className="flex justify-between text-slate-400">
              <span>Opening Cash:</span>
              <span className="font-mono text-white">{formatINR(activeShift.opening_cash)}</span>
            </div>
            <div className="flex justify-between text-slate-400">
              <span>Cash Sales Collected:</span>
              <span className="font-mono text-emerald-400">+{formatINR(activeShift.liveCashSales || 0)}</span>
            </div>
            <div className="flex justify-between text-slate-400">
              <span>Cash Expenses / Withdrawals:</span>
              <span className="font-mono text-rose-400">-{formatINR(activeShift.liveCashExpenses || 0)}</span>
            </div>
            <div className="pt-2 border-t border-slate-700 flex justify-between font-bold text-sm text-cyan-400">
              <span>Expected Cash in Drawer:</span>
              <span className="font-mono">{formatINR(expectedCash)}</span>
            </div>
          </div>

          <div>
            <label className="block text-xs font-semibold text-slate-300 uppercase tracking-wider mb-1.5">
              Actual Counted Cash (₹)
            </label>
            <input
              type="number"
              step="any"
              value={actualCash}
              onChange={e => setActualCash(e.target.value)}
              placeholder="Enter physical cash count"
              className="w-full px-3.5 py-2.5 bg-dark-900 border border-slate-700 rounded-xl text-white font-mono text-base focus:border-cyan-500 focus:outline-none"
              required
            />
          </div>

          {actualCash !== '' && (
            <div className={`p-3 rounded-xl border flex items-center justify-between text-xs ${
              difference === 0
                ? 'bg-emerald-500/10 border-emerald-500/30 text-emerald-400'
                : difference > 0
                ? 'bg-cyan-500/10 border-cyan-500/30 text-cyan-400'
                : 'bg-rose-500/10 border-rose-500/30 text-rose-400'
            }`}>
              <div className="flex items-center gap-2">
                {difference === 0 ? <CheckCircle className="w-4 h-4" /> : <AlertTriangle className="w-4 h-4" />}
                <span className="font-semibold">
                  {difference === 0 ? 'Exact Match' : difference > 0 ? 'Cash Surplus (Over)' : 'Cash Shortage (Short)'}
                </span>
              </div>
              <span className="font-mono font-bold text-sm">
                {difference > 0 ? '+' : ''}{formatINR(difference)}
              </span>
            </div>
          )}

          <div>
            <label className="block text-xs font-semibold text-slate-300 uppercase tracking-wider mb-1.5">
              Closing Handover Notes
            </label>
            <textarea
              rows={2}
              value={notes}
              onChange={e => setNotes(e.target.value)}
              placeholder="Reason for discrepancy, notes for next cashier..."
              className="w-full px-3 py-2 bg-dark-900 border border-slate-700 rounded-xl text-white text-xs placeholder-slate-500 focus:outline-none"
            />
          </div>

          <div className="flex justify-end gap-3 pt-3 border-t border-slate-700/60">
            <button type="button" onClick={closeModals} className="px-4 py-2 rounded-xl border border-slate-700 text-slate-300 text-xs font-medium">
              Cancel
            </button>
            <button
              type="submit"
              disabled={loading}
              className="px-5 py-2 rounded-xl bg-amber-500 hover:bg-amber-400 text-black font-bold text-xs shadow-lg shadow-amber-500/20 disabled:opacity-50"
            >
              {loading ? 'Closing Shift...' : 'Reconcile & Close Shift'}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}
