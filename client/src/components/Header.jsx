import React, { useState, useEffect } from 'react';
import { useApp } from '../context/AppContext';
import { formatINR } from '../utils/formatters';
import { Clock, Plus, Bell, User, Banknote, Crown, LogOut, Menu, Sun, Moon } from 'lucide-react';

export default function Header() {
  const {
    currentUser,
    logoutUser,
    activeShift,
    setModalState,
    stations,
    pendingOrders,
    subscription,
    openSubscriptionModal,
    settings,
    theme,
    toggleTheme,
    setMobileMenuOpen
  } = useApp();
  const [timeStr, setTimeStr] = useState('');

  const cafeName = settings?.name || 'Gaming Café';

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
    <header className="h-16 px-3 sm:px-6 dark:bg-dark-900 bg-white border-b dark:border-slate-800/80 border-slate-200 flex items-center justify-between shrink-0 select-none transition-colors duration-200">
      {/* Left: Mobile Hamburger + Brand / Live Indian Time & Active Shift */}
      <div className="flex items-center gap-2 sm:gap-4">
        {/* Mobile Hamburger Menu Button */}
        <button
          onClick={() => setMobileMenuOpen(true)}
          className="lg:hidden p-2 rounded-xl dark:bg-dark-950 bg-slate-100 border dark:border-slate-800 border-slate-200 dark:text-slate-300 text-slate-700 hover:text-cyan-500 transition"
          aria-label="Open menu"
        >
          <Menu className="w-5 h-5" />
        </button>

        {/* Mobile Brand Name */}
        <div className="lg:hidden flex items-center gap-2">
          <span className="font-black text-sm dark:text-white text-slate-900 truncate max-w-[130px] sm:max-w-none">
            {cafeName}
          </span>
        </div>

        {/* Desktop Clock */}
        <div className="hidden lg:flex items-center gap-2 px-3 py-1.5 rounded-xl dark:bg-dark-950 bg-slate-100 border dark:border-slate-800 border-slate-200 text-xs">
          <Clock className="w-3.5 h-3.5 text-cyan-500" />
          <span className="font-mono dark:text-white text-slate-800 font-bold tracking-wider">{timeStr || '--:--:--'}</span>
          <span className="text-[10px] text-slate-500 font-semibold hidden xl:inline">IST</span>
        </div>

        {/* Desktop Shift info (Shown only on wide screens >= 1280px to avoid crowding tablets) */}
        {activeShift ? (
          <button
            onClick={() => setModalState(prev => ({ ...prev, shiftModalOpen: true }))}
            className="hidden xl:flex items-center gap-2 px-3 py-1.5 rounded-xl bg-amber-500/10 border border-amber-500/20 hover:bg-amber-500/20 text-xs text-amber-500 dark:text-amber-300 transition"
          >
            <Banknote className="w-3.5 h-3.5 text-amber-500" />
            <span>Shift: <span className="font-bold">{activeShift.staff_name}</span></span>
            <span className="font-mono font-bold dark:text-white text-slate-900">
              ({formatINR(activeShift.expectedClosingCash || activeShift.opening_cash)})
            </span>
          </button>
        ) : (
          <button
            onClick={() => setModalState(prev => ({ ...prev, shiftModalOpen: true }))}
            className="hidden xl:inline-block text-xs px-2.5 py-1 rounded-lg bg-rose-500/10 text-rose-500 dark:text-rose-400 border border-rose-500/20 hover:bg-rose-500/20 font-medium"
          >
            No Shift Clocked In
          </button>
        )}
      </div>

      {/* Right Controls: Theme Toggle + Subscription License + Quick Start + Staff */}
      <div className="flex items-center gap-2 sm:gap-3 shrink-0">
        {/* Light / Dark Mode Toggle Button */}
        <button
          onClick={toggleTheme}
          title={theme === 'dark' ? 'Switch to Light Mode' : 'Switch to Dark Mode'}
          className="p-2 sm:px-3 sm:py-1.5 rounded-xl dark:bg-dark-950 bg-slate-100 border dark:border-slate-800 border-slate-200 text-slate-500 hover:text-amber-500 dark:hover:text-amber-400 transition flex items-center gap-1.5 shrink-0"
          aria-label="Toggle theme"
        >
          {theme === 'dark' ? (
            <>
              <Sun className="w-4 h-4 text-amber-400" />
              <span className="text-[11px] font-bold text-slate-300 hidden xl:inline">Light</span>
            </>
          ) : (
            <>
              <Moon className="w-4 h-4 text-cyan-600" />
              <span className="text-[11px] font-bold text-slate-700 hidden xl:inline">Dark</span>
            </>
          )}
        </button>

        {/* Subscription Alert: if expiring within 30 days or expired */}
        {(subscription?.status === 'expired' || (subscription?.daysRemaining ?? 365) <= 30) && (
          <button
            onClick={openSubscriptionModal}
            title="Click to manage subscription & renew license"
            className={`hidden md:flex items-center gap-1.5 px-2.5 py-1.5 rounded-xl border text-xs font-semibold transition shrink-0 ${
              subscription?.status === 'expired'
                ? 'bg-rose-500/10 text-rose-400 border-rose-500/30 hover:bg-rose-500/20 animate-pulse'
                : 'bg-amber-500/10 text-amber-500 border-amber-500/30 hover:bg-amber-500/20'
            }`}
          >
            <Crown className="w-3.5 h-3.5 text-amber-500" />
            <span>Renew: <strong className="font-mono">{subscription?.daysRemaining ?? 365}d</strong></span>
          </button>
        )}

        {/* Quick Start Button */}
        <button
          onClick={handleQuickStart}
          className="flex items-center gap-1.5 px-3 sm:px-3.5 py-2 rounded-xl bg-gradient-to-r from-cyan-500 to-blue-600 hover:from-cyan-400 hover:to-blue-500 text-white text-xs font-bold shadow-md shadow-cyan-500/25 transition active:scale-95 shrink-0"
        >
          <Plus className="w-4 h-4" />
          <span className="hidden lg:inline">Quick Start Session</span>
          <span className="lg:hidden">Start</span>
        </button>

        {/* Pending Orders Pill */}
        {pendingOrders.length > 0 && (
          <div className="relative shrink-0">
            <div className="flex items-center gap-1.5 px-2.5 py-1.5 rounded-xl bg-rose-500/10 border border-rose-500/30 text-rose-500 text-xs font-bold animate-bounce">
              <Bell className="w-3.5 h-3.5" />
              <span className="hidden lg:inline">{pendingOrders.length} New Orders</span>
              <span className="lg:hidden">{pendingOrders.length}</span>
            </div>
          </div>
        )}

        {/* Staff User Switcher */}
        <div className="flex items-center gap-2 pl-2 sm:pl-3 border-l dark:border-slate-800 border-slate-200 shrink-0">
          <div className="text-right hidden md:block">
            <span className="block text-xs font-bold dark:text-white text-slate-900 leading-tight truncate max-w-[90px]">{currentUser.name}</span>
            <span className="block text-[10px] font-bold uppercase tracking-wider text-cyan-500 font-mono">
              {currentUser.role}
            </span>
          </div>

          <button
            onClick={logoutUser}
            title="Lock Terminal & Log Out"
            className="p-2 rounded-xl dark:bg-dark-950 bg-slate-100 border dark:border-slate-800 border-slate-200 text-slate-500 hover:text-rose-500 hover:border-rose-500/50 hover:bg-rose-500/10 transition flex items-center gap-1.5 shrink-0"
          >
            <LogOut className="w-4 h-4 text-rose-500" />
            <span className="text-[10px] font-semibold text-rose-500 hidden md:inline">Lock</span>
          </button>
        </div>
      </div>
    </header>
  );
}
