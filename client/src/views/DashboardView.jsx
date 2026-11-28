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
    <div className="p-6 space-y-6">
      {/* Top Banner KPI Grid */}
      <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-6 gap-3.5">
        {/* Total Today Revenue */}
        <div className="p-4 rounded-2xl bg-dark-850 border border-slate-800 shadow-md">
          <div className="flex items-center justify-between text-xs text-slate-400 mb-1">
            <span>Today Revenue</span>
            <TrendingUp className="w-4 h-4 text-emerald-400" />
          </div>
          <div className="text-xl font-black text-white font-mono tracking-tight">
            {formatINR(stats.todayTotalRevenue || 0)}
          </div>
          <div className="text-[10px] text-slate-500 mt-1">
            Gaming: {formatINR(stats.todayGamingRevenue || 0)} &bull; F&B: {formatINR(stats.todayFnbRevenue || 0)}
          </div>
        </div>

        {/* Daily Profit */}
        <div className="p-4 rounded-2xl bg-dark-850 border border-slate-800 shadow-md">
          <div className="flex items-center justify-between text-xs text-slate-400 mb-1">
            <span>Estimated Profit</span>
            <Sparkles className="w-4 h-4 text-cyan-400" />
          </div>
          <div className={`text-xl font-black font-mono tracking-tight ${
            (stats.estimatedDailyProfit || 0) >= 0 ? 'text-emerald-400' : 'text-rose-400'
          }`}>
            {formatINR(stats.estimatedDailyProfit || 0)}
          </div>
          <div className="text-[10px] text-slate-500 mt-1">
            Expenses: {formatINR(stats.todayExpenses || 0)}
          </div>
        </div>

        {/* Active Sessions */}
        <div className="p-4 rounded-2xl bg-dark-850 border border-slate-800 shadow-md">
          <div className="flex items-center justify-between text-xs text-slate-400 mb-1">
            <span>Active Sessions</span>
            <Flame className="w-4 h-4 text-rose-500" />
          </div>
          <div className="text-xl font-black text-white font-mono tracking-tight flex items-baseline gap-1.5">
            <span className="text-rose-400">{stationStats.playing || 0}</span>
            <span className="text-xs text-slate-500 font-normal">/ {stationStats.total || 0} stations</span>
          </div>
          <div className="text-[10px] text-slate-500 mt-1">
            {stationStats.paused || 0} paused &bull; {stationStats.billing_required || 0} pending bill
          </div>
        </div>

        {/* Available Stations */}
        <div className="p-4 rounded-2xl bg-dark-850 border border-slate-800 shadow-md">
          <div className="flex items-center justify-between text-xs text-slate-400 mb-1">
            <span>Available Stations</span>
            <CheckCircle2 className="w-4 h-4 text-emerald-400" />
          </div>
          <div className="text-xl font-black text-emerald-400 font-mono tracking-tight">
            {stationStats.available || 0}
          </div>
          <div className="text-[10px] text-slate-500 mt-1">
            Ready for instant start
          </div>
        </div>

        {/* Reserved Stations */}
        <div className="p-4 rounded-2xl bg-dark-850 border border-slate-800 shadow-md">
          <div className="flex items-center justify-between text-xs text-slate-400 mb-1">
            <span>Reserved Today</span>
            <Clock className="w-4 h-4 text-amber-400" />
          </div>
          <div className="text-xl font-black text-amber-400 font-mono tracking-tight">
            {stationStats.reserved || 0}
          </div>
          <div className="text-[10px] text-slate-500 mt-1">
            Advance bookings confirmed
          </div>
        </div>

        {/* Pending Payments */}
        <div className="p-4 rounded-2xl bg-dark-850 border border-slate-800 shadow-md">
          <div className="flex items-center justify-between text-xs text-slate-400 mb-1">
            <span>Pending Credit</span>
            <AlertCircle className="w-4 h-4 text-rose-400" />
          </div>
          <div className="text-xl font-black text-rose-400 font-mono tracking-tight">
            {formatINR(stats.todayPendingPayments || 0)}
          </div>
          <div className="text-[10px] text-slate-500 mt-1">
            Pay-later / credit balances
          </div>
        </div>
      </div>

      {/* Category Filter Pills */}
      <div className="flex items-center justify-between gap-4">
        <div className="flex items-center gap-2 overflow-x-auto pb-1 scrollbar-none">
          <button
            onClick={() => setSelectedCategory('all')}
            className={`px-3.5 py-1.5 rounded-xl text-xs font-bold transition whitespace-nowrap ${
              selectedCategory === 'all'
                ? 'bg-cyan-500 text-white shadow-md shadow-cyan-500/20'
                : 'bg-dark-850 text-slate-400 hover:text-white border border-slate-800'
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
                    : 'bg-dark-850 text-slate-400 hover:text-white border border-slate-800'
                }`}
              >
                <span>{c.name}</span>
                <span className={`text-[10px] px-1.5 py-0.2 rounded-full ${isSel ? 'bg-black/30' : 'bg-slate-800'}`}>
                  {count}
                </span>
              </button>
            );
          })}
        </div>

        {/* Status Legend */}
        <div className="hidden lg:flex items-center gap-3 text-[11px] text-slate-400 shrink-0">
          <span className="flex items-center gap-1"><span className="w-2 h-2 rounded-full bg-emerald-500" /> Available</span>
          <span className="flex items-center gap-1"><span className="w-2 h-2 rounded-full bg-rose-500 animate-pulse" /> Playing</span>
          <span className="flex items-center gap-1"><span className="w-2 h-2 rounded-full bg-amber-500" /> Reserved</span>
          <span className="flex items-center gap-1"><span className="w-2 h-2 rounded-full bg-yellow-400" /> Paused</span>
          <span className="flex items-center gap-1"><span className="w-2 h-2 rounded-full bg-cyan-400" /> Billing Required</span>
        </div>
      </div>

      {/* Gaming Station Cards Grid */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-4">
        {filteredStations.map(station => {
          const isPlaying = station.status === 'playing';
          const isPaused = station.status === 'paused';
          const isAvailable = station.status === 'available';
          const isBilling = station.status === 'billing_required';
          const isReserved = station.status === 'reserved';

          let borderStatusClass = 'border-slate-800';
          let statusBadgeClass = 'bg-slate-800 text-slate-400';
          let statusLabel = 'Available';

          if (isAvailable) {
            borderStatusClass = 'border-slate-800 hover:border-emerald-500/50';
            statusBadgeClass = 'bg-emerald-500/10 text-emerald-400 border border-emerald-500/20';
            statusLabel = 'Available';
          } else if (isPlaying) {
            borderStatusClass = 'border-rose-500/40 shadow-lg shadow-rose-500/5';
            statusBadgeClass = 'bg-rose-500/15 text-rose-400 border border-rose-500/30 animate-pulse';
            statusLabel = 'Currently Playing';
          } else if (isPaused) {
            borderStatusClass = 'border-yellow-500/40';
            statusBadgeClass = 'bg-yellow-500/15 text-yellow-300 border border-yellow-500/30';
            statusLabel = 'Paused';
          } else if (isBilling) {
            borderStatusClass = 'border-cyan-500/50 bg-cyan-950/10';
            statusBadgeClass = 'bg-cyan-500/20 text-cyan-300 border border-cyan-500/30 animate-pulse';
            statusLabel = 'Billing Required';
          } else if (isReserved) {
            borderStatusClass = 'border-amber-500/40';
            statusBadgeClass = 'bg-amber-500/15 text-amber-300 border border-amber-500/30';
            statusLabel = 'Reserved';
          }

          return (
            <div
              key={station.id}
              className={`rounded-2xl bg-dark-850 border ${borderStatusClass} flex flex-col justify-between p-4 transition-all duration-200`}
            >
              {/* Card Header */}
              <div>
                <div className="flex items-start justify-between gap-2 mb-2">
                  <div>
                    <h3 className="font-bold text-white text-base leading-snug">{station.name}</h3>
                    <div className="flex items-center gap-1.5 text-xs text-slate-400 mt-0.5">
                      <span
                        className="w-2 h-2 rounded-full"
                        style={{ backgroundColor: station.category_color || '#38bdf8' }}
                      />
                      <span>{station.category_name}</span>
                      <span>&bull;</span>
                      <span className="font-semibold text-cyan-400">{formatINR(station.hourly_rate)}/hr</span>
                    </div>
                  </div>

                  <span className={`px-2 py-0.5 rounded-full text-[10px] font-bold uppercase tracking-wider shrink-0 ${statusBadgeClass}`}>
                    {statusLabel}
                  </span>
                </div>

                {/* Active Session Content */}
                {(isPlaying || isPaused) ? (
                  <div className="my-3 p-3 rounded-xl bg-dark-900 border border-slate-800/80 space-y-2">
                    {/* Live Timer & Estimated Charge */}
                    <div className="flex items-center justify-between">
                      <div>
                        <span className="text-[10px] uppercase tracking-wider text-slate-500 block">Elapsed Time</span>
                        <div className="text-xl font-black font-mono text-white tracking-widest flex items-center gap-1.5">
                          <span className={isPlaying ? 'text-rose-400' : 'text-yellow-400'}>
                            {formatDuration(station.playingSeconds || 0)}
                          </span>
                        </div>
                      </div>

                      <div className="text-right">
                        <span className="text-[10px] uppercase tracking-wider text-slate-500 block">Est. Bill</span>
                        <div className="text-lg font-black font-mono text-cyan-400">
                          {formatINR(station.liveCharge || 0)}
                        </div>
                      </div>
                    </div>

                    {/* Customer & Players */}
                    <div className="flex items-center justify-between text-xs pt-1.5 border-t border-slate-800 text-slate-300">
                      <span className="truncate max-w-[150px] font-medium">
                        {station.customer_name || 'Walk-in Guest'}
                      </span>
                      <span className="text-slate-400 text-[11px] flex items-center gap-1">
                        <Users className="w-3 h-3 text-cyan-400" />
                        {station.session_player_count || 1}P
                      </span>
                    </div>

                    {station.pausedSeconds > 0 && (
                      <div className="text-[10px] text-amber-400/80">
                        Paused: {formatDuration(station.pausedSeconds)}
                      </div>
                    )}
                  </div>
                ) : isBilling ? (
                  <div className="my-3 p-3 rounded-xl bg-cyan-950/20 border border-cyan-500/20 text-center space-y-1">
                    <span className="text-xs text-cyan-300 font-semibold block">Session Concluded</span>
                    <p className="text-[11px] text-slate-400">Station is waiting for bill payment.</p>
                  </div>
                ) : isReserved ? (
                  <div className="my-3 p-3 rounded-xl bg-amber-950/20 border border-amber-500/20 space-y-1">
                    <span className="text-xs text-amber-300 font-semibold block">Reserved for Today</span>
                    <p className="text-[11px] text-slate-400">Check Bookings tab to review reservation details.</p>
                  </div>
                ) : (
                  <div className="my-3 p-3 rounded-xl bg-dark-900/50 border border-slate-800/60 text-xs text-slate-400 space-y-1">
                    <div className="flex items-center justify-between">
                      <span>Max Players:</span>
                      <span className="text-slate-200 font-medium">{station.max_players || 2} Players</span>
                    </div>
                    {station.accessories && (
                      <p className="text-[11px] text-slate-500 truncate" title={station.accessories}>
                        {station.accessories}
                      </p>
                    )}
                  </div>
                )}
              </div>

              {/* Action Buttons */}
              <div className="pt-2 border-t border-slate-800/80">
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
                          className="py-1.5 px-2 rounded-lg bg-yellow-500/10 hover:bg-yellow-500/20 border border-yellow-500/30 text-yellow-300 font-bold text-xs flex items-center justify-center gap-1 transition"
                        >
                          <Pause className="w-3.5 h-3.5" />
                          Pause
                        </button>
                      ) : (
                        <button
                          onClick={() => handleResumeSession(station.current_session_id)}
                          className="py-1.5 px-2 rounded-lg bg-emerald-500/10 hover:bg-emerald-500/20 border border-emerald-500/30 text-emerald-300 font-bold text-xs flex items-center justify-center gap-1 transition"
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
                        className="flex-1 py-1 px-1.5 rounded-lg bg-dark-900 hover:bg-dark-800 border border-slate-800 text-slate-300 hover:text-white flex items-center justify-center gap-1"
                        title="Add snacks or drinks"
                      >
                        <Coffee className="w-3 h-3 text-amber-400" />
                        +Snacks
                      </button>
                      <button
                        onClick={() => openTransferModal(station)}
                        className="flex-1 py-1 px-1.5 rounded-lg bg-dark-900 hover:bg-dark-800 border border-slate-800 text-slate-300 hover:text-white flex items-center justify-center gap-1"
                        title="Transfer to another station"
                      >
                        <ArrowRightLeft className="w-3 h-3 text-violet-400" />
                        Transfer
                      </button>
                      <button
                        onClick={() => openQrModal(station)}
                        className="p-1 rounded-lg bg-dark-900 hover:bg-dark-800 border border-slate-800 text-slate-300 hover:text-cyan-400"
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
                    className="w-full py-2 px-3 rounded-xl border border-slate-700 hover:bg-slate-800 text-slate-300 text-xs font-semibold"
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
