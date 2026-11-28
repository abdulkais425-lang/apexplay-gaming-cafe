import React, { useState } from 'react';
import { useApp } from '../context/AppContext';
import { formatINR, formatDuration } from '../utils/formatters';
import {
  Gamepad2,
  Play,
  Pause,
  Square,
  ArrowRightLeft,
  Receipt,
  Coffee,
  QrCode,
  Users,
  Clock,
  Sparkles,
  TrendingUp,
  TrendingDown,
  Monitor,
  Flame,
  CheckCircle2,
  AlertCircle
} from 'lucide-react';

export default function DashboardView() {
  const {
    dashboardStats,
    stations,
    categories,
    handleStartSession,
    handlePauseSession,
    handleResumeSession,
    handleStopSession,
    openTransferModal,
    openAddFnbModal,
    openQrModal,
    setModalState
  } = useApp();

  const [selectedCategory, setSelectedCategory] = useState('all');

  const filteredStations = stations.filter(s => {
    if (selectedCategory === 'all') return true;
    return s.category_id === selectedCategory;
  });

  const stats = dashboardStats || {};
  const stationStats = stats.stationStats || {};

  return (
    <div className="p-3 sm:p-6 space-y-4 sm:space-y-6">
      {/* Top Banner KPI Grid */}
      <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-6 gap-2.5 sm:gap-3.5">
        {/* Total Today Revenue */}
        <div className="p-3.5 sm:p-4 rounded-xl sm:rounded-2xl dark:bg-dark-850 bg-white border dark:border-slate-800 border-slate-200 shadow-sm">
          <div className="flex items-center justify-between text-xs dark:text-slate-400 text-slate-500 mb-1">
            <span>Today Revenue</span>
            <TrendingUp className="w-4 h-4 text-emerald-500" />
          </div>
          <div className="text-lg sm:text-xl font-black dark:text-white text-slate-900 font-mono tracking-tight">
            {formatINR(stats.todayTotalRevenue || 0)}
          </div>
          <div className="text-[10px] dark:text-slate-500 text-slate-500 mt-1">
            Gaming: {formatINR(stats.todayGamingRevenue || 0)} &bull; F&B: {formatINR(stats.todayFnbRevenue || 0)}
          </div>
        </div>

        {/* Daily Profit */}
        <div className="p-3.5 sm:p-4 rounded-xl sm:rounded-2xl dark:bg-dark-850 bg-white border dark:border-slate-800 border-slate-200 shadow-sm">
          <div className="flex items-center justify-between text-xs dark:text-slate-400 text-slate-500 mb-1">
            <span>Estimated Profit</span>
            <Sparkles className="w-4 h-4 text-cyan-500" />
          </div>
          <div className={`text-lg sm:text-xl font-black font-mono tracking-tight ${
            (stats.estimatedDailyProfit || 0) >= 0 ? 'text-emerald-500' : 'text-rose-500'
          }`}>
            {formatINR(stats.estimatedDailyProfit || 0)}
          </div>
          <div className="text-[10px] dark:text-slate-500 text-slate-500 mt-1">
            Expenses: {formatINR(stats.todayExpenses || 0)}
          </div>
        </div>

        {/* Active Sessions */}
        <div className="p-3.5 sm:p-4 rounded-xl sm:rounded-2xl dark:bg-dark-850 bg-white border dark:border-slate-800 border-slate-200 shadow-sm">
          <div className="flex items-center justify-between text-xs dark:text-slate-400 text-slate-500 mb-1">
            <span>Active Sessions</span>
            <Flame className="w-4 h-4 text-rose-500" />
          </div>
          <div className="text-lg sm:text-xl font-black dark:text-white text-slate-900 font-mono tracking-tight flex items-baseline gap-1.5">
            <span className="text-rose-500">{stationStats.playing || 0}</span>
            <span className="text-xs text-slate-500 font-normal">/ {stationStats.total || 0} stations</span>
          </div>
          <div className="text-[10px] dark:text-slate-500 text-slate-500 mt-1">
            {stationStats.paused || 0} paused &bull; {stationStats.billing_required || 0} pending bill
          </div>
        </div>

        {/* Available Stations */}
        <div className="p-3.5 sm:p-4 rounded-xl sm:rounded-2xl dark:bg-dark-850 bg-white border dark:border-slate-800 border-slate-200 shadow-sm">
          <div className="flex items-center justify-between text-xs dark:text-slate-400 text-slate-500 mb-1">
            <span>Available Stations</span>
            <CheckCircle2 className="w-4 h-4 text-emerald-500" />
          </div>
          <div className="text-lg sm:text-xl font-black text-emerald-500 font-mono tracking-tight">
            {stationStats.available || 0}
          </div>
          <div className="text-[10px] dark:text-slate-500 text-slate-500 mt-1">
            Ready for instant start
          </div>
        </div>

        {/* Reserved Stations */}
        <div className="p-3.5 sm:p-4 rounded-xl sm:rounded-2xl dark:bg-dark-850 bg-white border dark:border-slate-800 border-slate-200 shadow-sm">
          <div className="flex items-center justify-between text-xs dark:text-slate-400 text-slate-500 mb-1">
            <span>Reserved Today</span>
            <Clock className="w-4 h-4 text-amber-500" />
          </div>
          <div className="text-lg sm:text-xl font-black text-amber-500 font-mono tracking-tight">
            {stationStats.reserved || 0}
          </div>
          <div className="text-[10px] dark:text-slate-500 text-slate-500 mt-1">
            Advance bookings confirmed
          </div>
        </div>

        {/* Pending Payments */}
        <div className="p-3.5 sm:p-4 rounded-xl sm:rounded-2xl dark:bg-dark-850 bg-white border dark:border-slate-800 border-slate-200 shadow-sm">
          <div className="flex items-center justify-between text-xs dark:text-slate-400 text-slate-500 mb-1">
            <span>Pending Credit</span>
            <AlertCircle className="w-4 h-4 text-rose-500" />
          </div>
          <div className="text-lg sm:text-xl font-black text-rose-500 font-mono tracking-tight">
            {formatINR(stats.todayPendingPayments || 0)}
          </div>
          <div className="text-[10px] dark:text-slate-500 text-slate-500 mt-1">
            Pay-later / credit balances
          </div>
        </div>
      </div>

      {/* Category Filter Pills */}
      <div className="flex items-center justify-between gap-4">
        <div className="flex items-center gap-2 overflow-x-auto pb-1 scrollbar-none w-full sm:w-auto">
          <button
            onClick={() => setSelectedCategory('all')}
            className={`px-3.5 py-1.5 rounded-xl text-xs font-bold transition whitespace-nowrap ${
              selectedCategory === 'all'
                ? 'bg-cyan-500 text-white shadow-md shadow-cyan-500/20'
                : 'dark:bg-dark-850 bg-white dark:text-slate-400 text-slate-600 hover:dark:text-white hover:text-slate-900 border dark:border-slate-800 border-slate-200 shadow-sm'
            }`}
          >
            All Stations ({stations.length})
          </button>
          {categories.map(c => {
            const count = stations.filter(s => s.category_id === c.id).length;
            const isSel = selectedCategory === c.id;
            return (
              <button
                key={c.id}
                onClick={() => setSelectedCategory(c.id)}
                className={`px-3 py-1.5 rounded-xl text-xs font-semibold transition whitespace-nowrap flex items-center gap-1.5 ${
                  isSel
                    ? 'bg-cyan-500 text-white shadow-md shadow-cyan-500/20'
                    : 'dark:bg-dark-850 bg-white dark:text-slate-400 text-slate-600 hover:dark:text-white hover:text-slate-900 border dark:border-slate-800 border-slate-200 shadow-sm'
                }`}
              >
                <span>{c.name}</span>
                <span className={`text-[10px] px-1.5 py-0.2 rounded-full ${isSel ? 'bg-black/30' : 'dark:bg-slate-800 bg-slate-200 dark:text-slate-300 text-slate-700'}`}>
                  {count}
                </span>
              </button>
            );
          })}
        </div>

        {/* Status Legend */}
        <div className="hidden lg:flex items-center gap-3 text-[11px] dark:text-slate-400 text-slate-500 shrink-0">
          <span className="flex items-center gap-1"><span className="w-2 h-2 rounded-full bg-emerald-500" /> Available</span>
          <span className="flex items-center gap-1"><span className="w-2 h-2 rounded-full bg-rose-500 animate-pulse" /> Playing</span>
          <span className="flex items-center gap-1"><span className="w-2 h-2 rounded-full bg-amber-500" /> Reserved</span>
          <span className="flex items-center gap-1"><span className="w-2 h-2 rounded-full bg-yellow-400" /> Paused</span>
          <span className="flex items-center gap-1"><span className="w-2 h-2 rounded-full bg-cyan-400" /> Billing Required</span>
        </div>
      </div>

      {/* Gaming Station Cards Grid */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-3.5 sm:gap-4">
        {filteredStations.map(station => {
          const isPlaying = station.status === 'playing';
          const isPaused = station.status === 'paused';
          const isAvailable = station.status === 'available';
          const isBilling = station.status === 'billing_required';
          const isReserved = station.status === 'reserved';

          let borderStatusClass = 'dark:border-slate-800 border-slate-200';
          let statusBadgeClass = 'dark:bg-slate-800 bg-slate-100 dark:text-slate-400 text-slate-600';
          let statusLabel = 'Available';

          if (isAvailable) {
            borderStatusClass = 'dark:border-slate-800 border-slate-200 hover:border-emerald-500/50';
            statusBadgeClass = 'bg-emerald-500/10 text-emerald-600 dark:text-emerald-400 border border-emerald-500/20';
            statusLabel = 'Available';
          } else if (isPlaying) {
            borderStatusClass = 'border-rose-500/40 shadow-lg shadow-rose-500/5';
            statusBadgeClass = 'bg-rose-500/15 text-rose-500 dark:text-rose-400 border border-rose-500/30 animate-pulse';
            statusLabel = 'Currently Playing';
          } else if (isPaused) {
            borderStatusClass = 'border-yellow-500/40';
            statusBadgeClass = 'bg-yellow-500/15 text-yellow-600 dark:text-yellow-300 border border-yellow-500/30';
            statusLabel = 'Paused';
          } else if (isBilling) {
            borderStatusClass = 'border-cyan-500/50 dark:bg-cyan-950/10 bg-cyan-50/50';
            statusBadgeClass = 'bg-cyan-500/20 text-cyan-600 dark:text-cyan-300 border border-cyan-500/30 animate-pulse';
            statusLabel = 'Billing Required';
          } else if (isReserved) {
            borderStatusClass = 'border-amber-500/40';
            statusBadgeClass = 'bg-amber-500/15 text-amber-600 dark:text-amber-300 border border-amber-500/30';
            statusLabel = 'Reserved';
          }

          return (
            <div
              key={station.id}
              className={`rounded-2xl dark:bg-dark-850 bg-white border ${borderStatusClass} flex flex-col justify-between p-3.5 sm:p-4 transition-all duration-200 shadow-sm`}
            >
              {/* Card Header */}
              <div>
                <div className="flex items-start justify-between gap-2 mb-2">
                  <div>
                    <h3 className="font-bold dark:text-white text-slate-900 text-base leading-snug">{station.name}</h3>
                    <div className="flex items-center gap-1.5 text-xs dark:text-slate-400 text-slate-500 mt-0.5">
                      <span
                        className="w-2 h-2 rounded-full"
                        style={{ backgroundColor: station.category_color || '#38bdf8' }}
                      />
                      <span>{station.category_name}</span>
                      <span>&bull;</span>
                      <span className="font-semibold text-cyan-600 dark:text-cyan-400">{formatINR(station.hourly_rate)}/hr</span>
                    </div>
                  </div>

                  <span className={`px-2 py-0.5 rounded-full text-[10px] font-bold uppercase tracking-wider shrink-0 ${statusBadgeClass}`}>
                    {statusLabel}
                  </span>
                </div>

                {/* Active Session Content */}
                {(isPlaying || isPaused) ? (
                  <div className="my-3 p-3 rounded-xl dark:bg-dark-900 bg-slate-50 border dark:border-slate-800/80 border-slate-200 space-y-2">
                    {/* Live Timer & Estimated Charge */}
                    <div className="flex items-center justify-between">
                      <div>
                        <span className="text-[10px] uppercase tracking-wider dark:text-slate-500 text-slate-500 block">Elapsed Time</span>
                        <div className="text-xl font-black font-mono tracking-widest flex items-center gap-1.5">
                          <span className={isPlaying ? 'text-rose-500' : 'text-yellow-600 dark:text-yellow-400'}>
                            {formatDuration(station.playingSeconds || 0)}
                          </span>
                        </div>
                      </div>

                      <div className="text-right">
                        <span className="text-[10px] uppercase tracking-wider dark:text-slate-500 text-slate-500 block">Est. Bill</span>
                        <div className="text-lg font-black font-mono text-cyan-600 dark:text-cyan-400">
                          {formatINR(station.liveCharge || 0)}
                        </div>
                      </div>
                    </div>

                    {/* Customer & Players */}
                    <div className="flex items-center justify-between text-xs pt-1.5 border-t dark:border-slate-800 border-slate-200 dark:text-slate-300 text-slate-700">
                      <span className="truncate max-w-[150px] font-medium">
                        {station.customer_name || 'Walk-in Guest'}
                      </span>
                      <span className="dark:text-slate-400 text-slate-500 text-[11px] flex items-center gap-1">
                        <Users className="w-3 h-3 text-cyan-500" />
                        {station.session_player_count || 1}P
                      </span>
                    </div>

                    {station.pausedSeconds > 0 && (
                      <div className="text-[10px] text-amber-500">
                        Paused: {formatDuration(station.pausedSeconds)}
                      </div>
                    )}
                  </div>
                ) : isBilling ? (
                  <div className="my-3 p-3 rounded-xl dark:bg-cyan-950/20 bg-cyan-50/70 border dark:border-cyan-500/20 border-cyan-200 text-center space-y-1">
                    <span className="text-xs text-cyan-700 dark:text-cyan-300 font-semibold block">Session Concluded</span>
                    <p className="text-[11px] dark:text-slate-400 text-slate-600">Station is waiting for bill payment.</p>
                  </div>
                ) : isReserved ? (
                  <div className="my-3 p-3 rounded-xl dark:bg-amber-950/20 bg-amber-50/70 border dark:border-amber-500/20 border-amber-200 space-y-1">
                    <span className="text-xs text-amber-700 dark:text-amber-300 font-semibold block">Reserved for Today</span>
                    <p className="text-[11px] dark:text-slate-400 text-slate-600">Check Bookings tab to review reservation details.</p>
                  </div>
                ) : (
                  <div className="my-3 p-3 rounded-xl dark:bg-dark-900/50 bg-slate-50 border dark:border-slate-800/60 border-slate-200 text-xs dark:text-slate-400 text-slate-600 space-y-1">
                    <div className="flex items-center justify-between">
                      <span>Max Players:</span>
                      <span className="dark:text-slate-200 text-slate-800 font-medium">{station.max_players || 2} Players</span>
                    </div>
                    {station.accessories && (
                      <p className="text-[11px] dark:text-slate-500 text-slate-500 truncate" title={station.accessories}>
                        {station.accessories}
                      </p>
                    )}
                  </div>
                )}
              </div>

              {/* Action Buttons */}
              <div className="pt-2 border-t dark:border-slate-800/80 border-slate-200">
                {isAvailable ? (
                  <button
                    onClick={() => handleStartSession(station.id)}
                    className="w-full py-2.5 px-3 rounded-xl bg-emerald-600 hover:bg-emerald-500 text-white font-bold text-xs shadow-md shadow-emerald-600/20 flex items-center justify-center gap-1.5 transition active:scale-95"
                  >
                    <Play className="w-4 h-4 fill-white" />
                    Start Session
                  </button>
                ) : (isPlaying || isPaused) ? (
                  <div className="space-y-1.5">
                    <div className="grid grid-cols-2 gap-1.5">
                      {isPlaying ? (
                        <button
                          onClick={() => handlePauseSession(station.current_session_id)}
                          className="py-1.5 px-2 rounded-lg bg-yellow-500/10 hover:bg-yellow-500/20 border border-yellow-500/30 text-yellow-600 dark:text-yellow-300 font-bold text-xs flex items-center justify-center gap-1 transition"
                        >
                          <Pause className="w-3.5 h-3.5" />
                          Pause
                        </button>
                      ) : (
                        <button
                          onClick={() => handleResumeSession(station.current_session_id)}
                          className="py-1.5 px-2 rounded-lg bg-emerald-500/10 hover:bg-emerald-500/20 border border-emerald-500/30 text-emerald-600 dark:text-emerald-300 font-bold text-xs flex items-center justify-center gap-1 transition"
                        >
                          <Play className="w-3.5 h-3.5" />
                          Resume
                        </button>
                      )}

                      <button
                        onClick={() => handleStopSession(station.current_session_id, station)}
                        className="py-1.5 px-2 rounded-lg bg-rose-600 hover:bg-rose-500 text-white font-bold text-xs shadow-md shadow-rose-600/20 flex items-center justify-center gap-1 transition"
                      >
                        <Square className="w-3.5 h-3.5 fill-white" />
                        Stop / Bill
                      </button>
                    </div>

                    {/* Secondary Quick Action Bar */}
                    <div className="flex items-center justify-between gap-1 pt-1 text-[11px]">
                      <button
                        onClick={() => openAddFnbModal(station)}
                        className="flex-1 py-1 px-1.5 rounded-lg dark:bg-dark-900 bg-slate-100 hover:dark:bg-dark-800 hover:bg-slate-200 border dark:border-slate-800 border-slate-200 dark:text-slate-300 text-slate-700 hover:dark:text-white hover:text-slate-900 flex items-center justify-center gap-1"
                        title="Add snacks or drinks"
                      >
                        <Coffee className="w-3 h-3 text-amber-500" />
                        +Snacks
                      </button>
                      <button
                        onClick={() => openTransferModal(station)}
                        className="flex-1 py-1 px-1.5 rounded-lg dark:bg-dark-900 bg-slate-100 hover:dark:bg-dark-800 hover:bg-slate-200 border dark:border-slate-800 border-slate-200 dark:text-slate-300 text-slate-700 hover:dark:text-white hover:text-slate-900 flex items-center justify-center gap-1"
                        title="Transfer to another station"
                      >
                        <ArrowRightLeft className="w-3 h-3 text-violet-500" />
                        Transfer
                      </button>
                      <button
                        onClick={() => openQrModal(station)}
                        className="p-1 rounded-lg dark:bg-dark-900 bg-slate-100 hover:dark:bg-dark-800 hover:bg-slate-200 border dark:border-slate-800 border-slate-200 dark:text-slate-300 text-slate-700 hover:text-cyan-500"
                        title="Customer live QR code"
                      >
                        <QrCode className="w-3.5 h-3.5" />
                      </button>
                    </div>
                  </div>
                ) : isBilling ? (
                  <button
                    onClick={() => handleStopSession(station.current_session_id, station)}
                    className="w-full py-2 px-3 rounded-xl bg-cyan-500 hover:bg-cyan-400 text-white font-bold text-xs shadow-lg shadow-cyan-500/20 flex items-center justify-center gap-1.5 transition"
                  >
                    <Receipt className="w-4 h-4" />
                    Open Billing & Pay
                  </button>
                ) : (
                  <button
                    onClick={() => handleStartSession(station.id)}
                    className="w-full py-2 px-3 rounded-xl border dark:border-slate-700 border-slate-300 hover:dark:bg-slate-800 hover:bg-slate-100 dark:text-slate-300 text-slate-700 text-xs font-semibold"
                  >
                    Manage Station
                  </button>
                )}
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
}
