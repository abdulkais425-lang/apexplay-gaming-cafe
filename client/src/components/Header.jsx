import React, { useState, useEffect } from 'react';
import { useApp } from '../context/AppContext';
import { formatINR } from '../utils/formatters';
import { Clock, Plus, KeyRound, Bell, User, Banknote, Crown, LogOut } from 'lucide-react';

export default function Header() {
  const { currentUser, logoutUser, activeShift, setModalState, stations, pendingOrders, subscription, openSubscriptionModal } = useApp();
  const [timeStr, setTimeStr] = useState('');

  useEffect(() => {
    const updateTime = () => {
      const now = new Date();
      setTimeStr(now.toLocaleTimeString('en-IN', {
        timeZone: 'Asia/Kolkata',
        hour: '2-digit',
        minute: '2-digit',
        second: '2-digit',
        hour12: true
      }));
    };
    updateTime();
    const interval = setInterval(updateTime, 1000);
    return () => clearInterval(interval);
  }, []);

  const availableStation = stations.find(s => s.status === 'available');

  const handleQuickStart = () => {
    if (availableStation) {
      setModalState(prev => ({ ...prev, startSessionStation: availableStation }));
    } else {
      setModalState(prev => ({ ...prev, startSessionStation: stations[0] }));
    }
  };

  return (
    <header className="h-16 px-6 bg-dark-900 border-b border-slate-800/80 flex items-center justify-between shrink-0 select-none">
      {/* Left: Live Indian Time & Active Shift */}
      <div className="flex items-center gap-4">
        <div className="flex items-center gap-2 px-3 py-1.5 rounded-xl bg-dark-950 border border-slate-800 text-xs">
          <Clock className="w-3.5 h-3.5 text-cyan-400" />
          <span className="font-mono text-white font-bold tracking-wider">{timeStr || '--:--:--'}</span>
          <span className="text-[10px] text-slate-500 font-semibold">IST (Asia/Kolkata)</span>
        </div>

        {activeShift ? (
          <button
            onClick={() => setModalState(prev => ({ ...prev, shiftModalOpen: true }))}
            className="flex items-center gap-2 px-3 py-1.5 rounded-xl bg-amber-500/10 border border-amber-500/20 hover:bg-amber-500/20 text-xs text-amber-300 transition"
          >
            <Banknote className="w-3.5 h-3.5 text-amber-400" />
            <span>Shift: <span className="font-bold">{activeShift.staff_name}</span></span>
            <span className="font-mono font-bold text-white">
              (Cash: {formatINR(activeShift.expectedClosingCash || activeShift.opening_cash)})
            </span>
          </button>
        ) : (
          <button
            onClick={() => setModalState(prev => ({ ...prev, shiftModalOpen: true }))}
            className="text-xs px-2.5 py-1 rounded-lg bg-rose-500/10 text-rose-400 border border-rose-500/20 hover:bg-rose-500/20 font-medium"
          >
            No Active Shift Clocked In
          </button>
        )}
      </div>

      {/* Right: Subscription License + Quick Start + Notifications + Staff Switcher */}
      <div className="flex items-center gap-3">
        {/* Subscription / Commercial License Pill */}
        <button
          onClick={openSubscriptionModal}
          title="Click to manage subscription & renew license"
          className={`flex items-center gap-1.5 px-3 py-1.5 rounded-xl border text-xs font-semibold transition ${
            subscription?.status === 'expired'
              ? 'bg-rose-500/10 text-rose-300 border-rose-500/30 hover:bg-rose-500/20 animate-pulse'
              : (subscription?.daysRemaining ?? 365) <= 15
              ? 'bg-amber-500/10 text-amber-300 border-amber-500/30 hover:bg-amber-500/20'
              : 'bg-emerald-500/10 text-emerald-300 border-emerald-500/30 hover:bg-emerald-500/20'
          }`}
        >
          <Crown className={`w-3.5 h-3.5 ${(subscription?.status === 'expired') ? 'text-rose-400' : 'text-amber-400'}`} />
          <span>License: <strong className="font-mono">{subscription?.daysRemaining ?? 365}d</strong></span>
        </button>

        {/* Quick Start Button */}
        <button
          onClick={handleQuickStart}
          className="flex items-center gap-2 px-4 py-2 rounded-xl bg-gradient-to-r from-cyan-500 to-blue-600 hover:from-cyan-400 hover:to-blue-500 text-white text-xs font-bold shadow-lg shadow-cyan-500/25 transition active:scale-95"
        >
          <Plus className="w-4 h-4" />
          <span>Quick Start Session</span>
        </button>

        {/* Pending Orders Pill */}
        {pendingOrders.length > 0 && (
          <div className="relative">
            <div className="flex items-center gap-1.5 px-3 py-1.5 rounded-xl bg-rose-500/10 border border-rose-500/30 text-rose-400 text-xs font-bold animate-bounce">
              <Bell className="w-3.5 h-3.5" />
              <span>{pendingOrders.length} New Orders</span>
            </div>
          </div>
        )}

        {/* Staff User Switcher */}
        <div className="flex items-center gap-2 pl-3 border-l border-slate-800">
          <div className="text-right">
            <span className="block text-xs font-bold text-white leading-tight">{currentUser.name}</span>
            <span className="block text-[10px] font-bold uppercase tracking-wider text-cyan-400 font-mono">
              {currentUser.role}
            </span>
          </div>

          <button
            onClick={() => setModalState(prev => ({ ...prev, staffPinModalOpen: true }))}
            title="Switch staff with PIN"
            className="p-2 rounded-xl bg-dark-950 border border-slate-800 text-slate-400 hover:text-white hover:border-cyan-500/50 hover:bg-cyan-500/10 transition flex items-center gap-1"
          >
            <KeyRound className="w-4 h-4 text-cyan-400" />
            <span className="text-[10px] font-semibold text-slate-300">PIN</span>
          </button>

          <button
            onClick={logoutUser}
            title="Lock Terminal & Log Out"
            className="p-2 rounded-xl bg-dark-950 border border-slate-800 text-slate-400 hover:text-rose-400 hover:border-rose-500/50 hover:bg-rose-500/10 transition flex items-center gap-1"
          >
            <LogOut className="w-4 h-4 text-rose-400" />
            <span className="text-[10px] font-semibold text-rose-300">Lock</span>
          </button>
        </div>
      </div>
    </header>
  );
}
