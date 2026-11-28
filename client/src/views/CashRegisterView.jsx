import React, { useState } from 'react';
import { useApp } from '../context/AppContext';
import { formatINR, formatDateTime } from '../utils/formatters';
import { Banknote, CheckCircle, Clock, AlertTriangle, ArrowRight, ShieldCheck } from 'lucide-react';

export default function CashRegisterView() {
  const { activeShift, setModalState, refreshAll, addToast, currentUser } = useApp();
  const [openingCash, setOpeningCash] = useState(2500);
  const [loading, setLoading] = useState(false);

  const handleStartShift = async (e) => {
    e.preventDefault();
    setLoading(true);
    try {
      const res = await fetch('/api/shifts/start', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          staff_id: currentUser?.id,
          staff_name: currentUser?.name,
          opening_cash: Number(openingCash)
        })
      }).then(r => r.json());

      if (res.success) {
        addToast(`Shift started with ${formatINR(openingCash)} opening cash!`, 'success');
        refreshAll();
      } else {
        addToast(res.error || 'Failed to start shift.', 'error');
      }
    } catch (err) {
      addToast(err.message, 'error');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="p-6 space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h2 className="text-xl font-bold text-white flex items-center gap-2">
            <Banknote className="w-5 h-5 text-amber-400" />
            Cash Register & Daily Closing
          </h2>
          <p className="text-xs text-slate-400">
            Shift cash drawer reconciliation, cash handover, and end-of-day audit
          </p>
        </div>

        {activeShift && (
          <button
            onClick={() => setModalState(prev => ({ ...prev, shiftModalOpen: true }))}
            className="px-4 py-2.5 rounded-xl bg-amber-500 hover:bg-amber-400 text-black font-bold text-xs shadow-lg shadow-amber-500/20 flex items-center gap-1.5 transition shrink-0"
          >
            <ShieldCheck className="w-4 h-4" />
            End Shift & Close Register
          </button>
        )}
      </div>

      {/* Active Shift Card or Start Shift Form */}
      {activeShift ? (
        <div className="p-6 rounded-2xl bg-gradient-to-r from-dark-850 via-dark-800 to-amber-950/20 border border-amber-500/30 shadow-xl space-y-6">
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2 border-b border-slate-800 pb-4">
            <div>
              <span className="text-[10px] font-bold uppercase tracking-wider text-amber-400 block mb-0.5">Active Shift Status</span>
              <h3 className="text-lg font-black text-white">Current Cashier: {activeShift.staff_name}</h3>
              <p className="text-xs text-slate-400 font-mono">Started: {formatDateTime(activeShift.start_time)}</p>
            </div>
            <span className="px-3 py-1 rounded-full bg-emerald-500/15 text-emerald-400 border border-emerald-500/30 text-xs font-bold w-fit">
              Register Open
            </span>
          </div>

          {/* Shift Financial Metrics */}
          <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
            <div className="p-4 rounded-xl bg-dark-900 border border-slate-800">
              <span className="text-[11px] text-slate-400 block mb-1">Opening Cash Balance</span>
              <span className="text-xl font-mono font-bold text-white">{formatINR(activeShift.opening_cash)}</span>
            </div>

            <div className="p-4 rounded-xl bg-dark-900 border border-slate-800">
              <span className="text-[11px] text-slate-400 block mb-1">Live Cash Sales</span>
              <span className="text-xl font-mono font-bold text-emerald-400">+{formatINR(activeShift.liveCashSales || 0)}</span>
            </div>

            <div className="p-4 rounded-xl bg-dark-900 border border-slate-800">
              <span className="text-[11px] text-slate-400 block mb-1">Live UPI & Card Sales</span>
              <span className="text-xl font-mono font-bold text-cyan-400">+{formatINR((activeShift.liveUpiSales || 0) + (activeShift.liveCardSales || 0))}</span>
            </div>

            <div className="p-4 rounded-xl bg-dark-900 border border-amber-500/30">
              <span className="text-[11px] text-amber-400 block mb-1 font-semibold">Expected Closing Cash</span>
              <span className="text-2xl font-mono font-black text-amber-300">{formatINR(activeShift.expectedClosingCash || activeShift.opening_cash)}</span>
            </div>
          </div>
        </div>
      ) : (
        <div className="p-8 rounded-2xl bg-dark-850 border border-slate-800 max-w-lg mx-auto shadow-xl space-y-4">
          <div className="text-center space-y-1">
            <h3 className="text-base font-bold text-white">Start New Cash Register Shift</h3>
            <p className="text-xs text-slate-400">Enter the physical cash count present in the drawer</p>
          </div>

          <form onSubmit={handleStartShift} className="space-y-4">
            <div>
              <label className="block text-xs font-semibold text-slate-300 uppercase tracking-wider mb-1">
                Opening Cash Drawer Amount (₹)
              </label>
              <input
                type="number"
                min="0"
                value={openingCash}
                onChange={e => setOpeningCash(e.target.value)}
                className="w-full px-4 py-3 bg-dark-900 border border-slate-700 rounded-xl text-white font-mono text-lg font-bold"
                required
              />
            </div>

            <button
              type="submit"
              disabled={loading}
              className="w-full py-3 rounded-xl bg-cyan-500 hover:bg-cyan-400 text-white font-bold text-xs shadow-lg shadow-cyan-500/20 disabled:opacity-50"
            >
              {loading ? 'Starting Shift...' : 'Clock In & Open Drawer'}
            </button>
          </form>
        </div>
      )}
    </div>
  );
}
