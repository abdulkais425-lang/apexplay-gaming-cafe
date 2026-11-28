import React from 'react';
import { useApp } from '../context/AppContext';
import { formatINR, formatDuration, formatTimeOnly } from '../utils/formatters';
import { Clock, Play, Pause, Square, ArrowRightLeft, Coffee, QrCode, Users, Flame } from 'lucide-react';

export default function LiveSessionsView() {
  const {
    stations,
    handlePauseSession,
    handleResumeSession,
    handleStopSession,
    openTransferModal,
    openAddFnbModal,
    openQrModal
  } = useApp();

  const activeStations = stations.filter(s => s.status === 'playing' || s.status === 'paused');

  return (
    <div className="p-3 sm:p-6 space-y-4 sm:space-y-6">
      {/* Title */}
      <div className="flex items-center justify-between">
        <div>
          <h2 className="text-xl font-bold dark:text-white text-slate-900 flex items-center gap-2">
            <Flame className="w-5 h-5 text-rose-500" />
            Live Active Gaming Sessions
          </h2>
          <p className="text-xs dark:text-slate-400 text-slate-600">
            Real-time live session timers and running billing monitor ({activeStations.length} currently active)
          </p>
        </div>
      </div>

      {activeStations.length === 0 ? (
        <div className="p-12 text-center dark:bg-dark-850 bg-white border dark:border-slate-800 border-slate-200 rounded-2xl space-y-3 shadow-sm">
          <Clock className="w-12 h-12 text-slate-400 mx-auto" />
          <h3 className="text-base font-bold dark:text-slate-300 text-slate-800">No Active Sessions Right Now</h3>
          <p className="text-xs dark:text-slate-500 text-slate-500">Go to Dashboard or click 'Quick Start Session' to start a timer.</p>
        </div>
      ) : (
        <div className="dark:bg-dark-850 bg-white border dark:border-slate-800 border-slate-200 rounded-2xl overflow-hidden shadow-sm">
          <div className="overflow-x-auto">
            <table className="w-full text-left text-xs min-w-[640px]">
              <thead className="dark:bg-dark-900 bg-slate-100 border-b dark:border-slate-800 border-slate-200 dark:text-slate-400 text-slate-600 font-semibold uppercase tracking-wider">
                <tr>
                  <th className="py-3 px-4">Station</th>
                  <th className="py-3 px-4">Customer</th>
                  <th className="py-3 px-4">Started At</th>
                  <th className="py-3 px-4">Live Timer</th>
                  <th className="py-3 px-4">Players</th>
                  <th className="py-3 px-4">Rate</th>
                  <th className="py-3 px-4">Live Amount</th>
                  <th className="py-3 px-4">Status</th>
                  <th className="py-3 px-4 text-right">Controls</th>
                </tr>
              </thead>
              <tbody className="divide-y dark:divide-slate-800/60 divide-slate-200 font-medium">
                {activeStations.map(stn => {
                  const isPlaying = stn.status === 'playing';
                  const isPaused = stn.status === 'paused';

                  return (
                    <tr key={stn.id} className="hover:dark:bg-dark-800/50 hover:bg-slate-50 transition">
                      <td className="py-3.5 px-4">
                        <div className="font-bold dark:text-white text-slate-900 text-sm">{stn.name}</div>
                        <div className="text-[11px] text-slate-500">{stn.category_name}</div>
                      </td>
                      <td className="py-3.5 px-4">
                        <div className="font-semibold dark:text-slate-200 text-slate-800">{stn.customer_name || 'Walk-in Guest'}</div>
                        {stn.customer_phone && (
                          <div className="text-[10px] text-slate-500 font-mono">{stn.customer_phone}</div>
                        )}
                      </td>
                      <td className="py-3.5 px-4 dark:text-slate-400 text-slate-600 font-mono">
                        {formatTimeOnly(stn.session_start_time)}
                      </td>
                      <td className="py-3.5 px-4">
                        <span className={`text-base font-black font-mono tracking-wider ${isPlaying ? 'text-rose-500' : 'text-yellow-600 dark:text-yellow-400'}`}>
                          {formatDuration(stn.playingSeconds || 0)}
                        </span>
                        {stn.pausedSeconds > 0 && (
                          <div className="text-[10px] text-amber-500">
                            Paused: {formatDuration(stn.pausedSeconds)}
                          </div>
                        )}
                      </td>
                      <td className="py-3.5 px-4 dark:text-slate-300 text-slate-700">
                        <span className="flex items-center gap-1 font-semibold">
                          <Users className="w-3.5 h-3.5 text-cyan-500" />
                          {stn.session_player_count || 1}
                        </span>
                      </td>
                      <td className="py-3.5 px-4 font-mono dark:text-slate-400 text-slate-600">
                        {formatINR(stn.hourly_rate)}/hr
                      </td>
                      <td className="py-3.5 px-4 font-mono font-black text-sm text-cyan-600 dark:text-cyan-400">
                        {formatINR(stn.liveCharge || 0)}
                      </td>
                      <td className="py-3.5 px-4">
                        <span className={`px-2 py-0.5 rounded-full text-[10px] font-bold uppercase ${
                          isPlaying
                            ? 'bg-rose-500/15 text-rose-500 dark:text-rose-400 border border-rose-500/30 animate-pulse'
                            : 'bg-yellow-500/15 text-yellow-600 dark:text-yellow-300 border border-yellow-500/30'
                        }`}>
                          {isPlaying ? 'Playing' : 'Paused'}
                        </span>
                      </td>
                      <td className="py-3.5 px-4 text-right">
                        <div className="flex items-center justify-end gap-1.5">
                          {isPlaying ? (
                            <button
                              onClick={() => handlePauseSession(stn.current_session_id)}
                              className="p-1.5 rounded-lg bg-yellow-500/10 hover:bg-yellow-500/20 text-yellow-600 dark:text-yellow-300 border border-yellow-500/30"
                              title="Pause Session"
                            >
                              <Pause className="w-3.5 h-3.5" />
                            </button>
                          ) : (
                            <button
                              onClick={() => handleResumeSession(stn.current_session_id)}
                              className="p-1.5 rounded-lg bg-emerald-500/10 hover:bg-emerald-500/20 text-emerald-600 dark:text-emerald-400 border border-emerald-500/30"
                              title="Resume Session"
                            >
                              <Play className="w-3.5 h-3.5" />
                            </button>
                          )}

                          <button
                            onClick={() => openAddFnbModal(stn)}
                            className="p-1.5 rounded-lg bg-amber-500/10 hover:bg-amber-500/20 text-amber-600 dark:text-amber-300 border border-amber-500/30"
                            title="Add Snacks or Drinks"
                          >
                            <Coffee className="w-3.5 h-3.5" />
                          </button>

                          <button
                            onClick={() => openTransferModal(stn)}
                            className="p-1.5 rounded-lg bg-violet-500/10 hover:bg-violet-500/20 text-violet-600 dark:text-violet-300 border border-violet-500/30"
                            title="Transfer Station"
                          >
                            <ArrowRightLeft className="w-3.5 h-3.5" />
                          </button>

                          <button
                            onClick={() => openQrModal(stn)}
                            className="p-1.5 rounded-lg dark:bg-dark-900 bg-slate-100 hover:dark:bg-slate-800 hover:bg-slate-200 text-slate-500 hover:dark:text-white hover:text-slate-900 border dark:border-slate-700 border-slate-300"
                            title="Customer QR Link"
                          >
                            <QrCode className="w-3.5 h-3.5" />
                          </button>

                          <button
                            onClick={() => handleStopSession(stn.current_session_id, stn)}
                            className="px-2.5 py-1.5 rounded-lg bg-rose-600 hover:bg-rose-500 text-white font-bold text-xs flex items-center gap-1 shadow-md shadow-rose-600/20 transition ml-1"
                          >
                            <Square className="w-3 h-3 fill-white" />
                            Stop & Bill
                          </button>
                        </div>
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        </div>
      )}
    </div>
  );
}
