import React, { useState, useEffect } from 'react';
import { useApp } from '../context/AppContext';
import { formatINR } from '../utils/formatters';
import { CalendarDays, Plus, Play, CheckCircle, Clock, X, Users, AlertCircle } from 'lucide-react';

export default function BookingsView() {
  const { stations, categories, refreshAll, addToast, currentUser } = useApp();
  const [reservations, setReservations] = useState([]);
  const [showAddModal, setShowAddModal] = useState(false);

  // Form state
  const [custName, setCustName] = useState('');
  const [custPhone, setCustPhone] = useState('');
  const [stationId, setStationId] = useState('');
  const [date, setDate] = useState(new Date().toISOString().split('T')[0]);
  const [startTime, setStartTime] = useState('18:00');
  const [duration, setDuration] = useState(60);
  const [playerCount, setPlayerCount] = useState(2);
  const [advanceDeposit, setAdvanceDeposit] = useState(0);
  const [specialReq, setSpecialReq] = useState('');
  const [loading, setLoading] = useState(false);

  const fetchBookings = async () => {
    try {
      const res = await fetch('/api/reservations').then(r => r.json());
      if (res.success) setReservations(res.data);
    } catch (err) {
      console.error(err);
    }
  };

  useEffect(() => {
    fetchBookings();
  }, []);

  const handleCreate = async (e) => {
    e.preventDefault();
    setLoading(true);
    try {
      const res = await fetch('/api/reservations', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          station_id: stationId || null,
          customer_name: custName,
          customer_phone: custPhone,
          date,
          start_time: startTime,
          duration_minutes: Number(duration),
          player_count: Number(playerCount),
          advance_deposit: Number(advanceDeposit),
          special_requests: specialReq,
          staff_id: currentUser?.id
        })
      }).then(r => r.json());

      if (res.success) {
        addToast(`Reservation confirmed for ${custName}!`, 'success');
        setShowAddModal(false);
        fetchBookings();
        refreshAll();
      } else {
        addToast(res.error || 'Failed to create reservation.', 'error');
      }
    } catch (err) {
      addToast(err.message, 'error');
    } finally {
      setLoading(false);
    }
  };

  const handleConvert = async (resvId) => {
    try {
      const res = await fetch(`/api/reservations/${resvId}/convert`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          staff_id: currentUser?.id,
          staff_name: currentUser?.name
        })
      }).then(r => r.json());

      if (res.success) {
        addToast(`Converted reservation into live session on ${res.stationName}!`, 'success');
        fetchBookings();
        refreshAll();
      } else {
        addToast(res.error || 'Failed to convert reservation.', 'error');
      }
    } catch (err) {
      addToast(err.message, 'error');
    }
  };

  return (
    <div className="p-6 space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h2 className="text-xl font-bold text-white flex items-center gap-2">
            <CalendarDays className="w-5 h-5 text-amber-400" />
            Station Reservations & Bookings
          </h2>
          <p className="text-xs text-slate-400">Advance customer reservations, deposit payments, and conflict-free booking</p>
        </div>

        <button
          onClick={() => setShowAddModal(true)}
          className="px-4 py-2.5 rounded-xl bg-amber-500 hover:bg-amber-400 text-black font-bold text-xs shadow-lg shadow-amber-500/20 flex items-center gap-1.5 transition shrink-0"
        >
          <Plus className="w-4 h-4" />
          New Reservation
        </button>
      </div>

      {/* Bookings Table */}
      <div className="bg-dark-850 border border-slate-800 rounded-2xl overflow-hidden shadow-lg">
        <div className="overflow-x-auto">
          <table className="w-full text-left text-xs">
            <thead className="bg-dark-900 border-b border-slate-800 text-slate-400 font-semibold uppercase tracking-wider">
              <tr>
                <th className="py-3 px-4">Customer</th>
                <th className="py-3 px-4">Station</th>
                <th className="py-3 px-4">Date & Time</th>
                <th className="py-3 px-4">Duration</th>
                <th className="py-3 px-4">Advance Paid</th>
                <th className="py-3 px-4">Status</th>
                <th className="py-3 px-4">Special Requests</th>
                <th className="py-3 px-4 text-right">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-800/60 font-medium">
              {reservations.map(r => {
                const isConfirmed = r.status === 'confirmed';
                const isConverted = r.status === 'converted_to_session';

                return (
                  <tr key={r.id} className="hover:bg-dark-800/50 transition">
                    <td className="py-3.5 px-4">
                      <div className="font-bold text-white text-sm">{r.customer_name}</div>
                      <div className="text-[10px] text-slate-500 font-mono">{r.customer_phone}</div>
                    </td>
                    <td className="py-3.5 px-4 font-semibold text-slate-300">
                      {r.station_name || 'Category Slot'}
                    </td>
                    <td className="py-3.5 px-4 font-mono text-slate-300">
                      <div>{r.date}</div>
                      <div className="text-cyan-400 font-bold">{r.start_time}</div>
                    </td>
                    <td className="py-3.5 px-4 text-slate-300">{r.duration_minutes} mins ({r.player_count}P)</td>
                    <td className="py-3.5 px-4 font-mono font-bold text-emerald-400">
                      {r.advance_deposit > 0 ? formatINR(r.advance_deposit) : '--'}
                    </td>
                    <td className="py-3.5 px-4">
                      <span className={`px-2 py-0.5 rounded-full text-[10px] font-bold uppercase ${
                        isConfirmed ? 'bg-amber-500/15 text-amber-400 border border-amber-500/30' :
                        isConverted ? 'bg-emerald-500/15 text-emerald-400 border border-emerald-500/30' :
                        'bg-slate-800 text-slate-400'
                      }`}>
                        {r.status.replace(/_/g, ' ')}
                      </span>
                    </td>
                    <td className="py-3.5 px-4 text-slate-400 truncate max-w-[180px]">
                      {r.special_requests || '--'}
                    </td>
                    <td className="py-3.5 px-4 text-right">
                      {isConfirmed && (
                        <button
                          onClick={() => handleConvert(r.id)}
                          className="px-3 py-1.5 rounded-lg bg-emerald-600 hover:bg-emerald-500 text-white font-bold text-xs flex items-center gap-1 shadow-md shadow-emerald-600/20 transition ml-auto"
                        >
                          <Play className="w-3.5 h-3.5 fill-white" />
                          Start Session
                        </button>
                      )}
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      </div>

      {/* New Reservation Modal */}
      {showAddModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/80 backdrop-blur-sm animate-fadeIn">
          <div className="bg-dark-850 border border-slate-700/80 rounded-2xl w-full max-w-md shadow-2xl p-6 space-y-4">
            <div className="flex justify-between items-center pb-2 border-b border-slate-800">
              <h3 className="text-base font-bold text-white">New Station Reservation</h3>
              <button onClick={() => setShowAddModal(false)} className="text-slate-400 hover:text-white">
                <X className="w-5 h-5" />
              </button>
            </div>

            <form onSubmit={handleCreate} className="space-y-4">
              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block text-xs font-semibold text-slate-300 uppercase tracking-wider mb-1">
                    Customer Name
                  </label>
                  <input
                    type="text"
                    value={custName}
                    onChange={e => setCustName(e.target.value)}
                    placeholder="Aryan / Team Captain"
                    className="w-full px-3 py-2 bg-dark-900 border border-slate-700 rounded-xl text-white text-xs"
                    required
                  />
                </div>
                <div>
                  <label className="block text-xs font-semibold text-slate-300 uppercase tracking-wider mb-1">
                    Phone Number
                  </label>
                  <input
                    type="tel"
                    value={custPhone}
                    onChange={e => setCustPhone(e.target.value)}
                    placeholder="+91 98765 43210"
                    className="w-full px-3 py-2 bg-dark-900 border border-slate-700 rounded-xl text-white text-xs"
                    required
                  />
                </div>
              </div>

              <div>
                <label className="block text-xs font-semibold text-slate-300 uppercase tracking-wider mb-1">
                  Gaming Station
                </label>
                <select
                  value={stationId}
                  onChange={e => setStationId(e.target.value)}
                  className="w-full px-3 py-2 bg-dark-900 border border-slate-700 rounded-xl text-white text-xs"
                >
                  <option value="">-- Any Available Station --</option>
                  {stations.map(s => (
                    <option key={s.id} value={s.id}>
                      {s.name} ({s.category_name}) - {formatINR(s.hourly_rate)}/hr
                    </option>
                  ))}
                </select>
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block text-xs font-semibold text-slate-300 uppercase tracking-wider mb-1">
                    Booking Date
                  </label>
                  <input
                    type="date"
                    value={date}
                    onChange={e => setDate(e.target.value)}
                    className="w-full px-3 py-2 bg-dark-900 border border-slate-700 rounded-xl text-white text-xs"
                    required
                  />
                </div>
                <div>
                  <label className="block text-xs font-semibold text-slate-300 uppercase tracking-wider mb-1">
                    Start Time
                  </label>
                  <input
                    type="time"
                    value={startTime}
                    onChange={e => setStartTime(e.target.value)}
                    className="w-full px-3 py-2 bg-dark-900 border border-slate-700 rounded-xl text-white text-xs"
                    required
                  />
                </div>
              </div>

              <div className="grid grid-cols-3 gap-3">
                <div>
                  <label className="block text-xs font-semibold text-slate-300 uppercase tracking-wider mb-1">
                    Duration
                  </label>
                  <select
                    value={duration}
                    onChange={e => setDuration(Number(e.target.value))}
                    className="w-full px-2 py-2 bg-dark-900 border border-slate-700 rounded-xl text-white text-xs"
                  >
                    <option value={30}>30 mins</option>
                    <option value={60}>1 hour</option>
                    <option value={120}>2 hours</option>
                    <option value={180}>3 hours</option>
                  </select>
                </div>
                <div>
                  <label className="block text-xs font-semibold text-slate-300 uppercase tracking-wider mb-1">
                    Players
                  </label>
                  <input
                    type="number"
                    min="1"
                    max="6"
                    value={playerCount}
                    onChange={e => setPlayerCount(Number(e.target.value))}
                    className="w-full px-3 py-2 bg-dark-900 border border-slate-700 rounded-xl text-white text-xs"
                  />
                </div>
                <div>
                  <label className="block text-xs font-semibold text-slate-300 uppercase tracking-wider mb-1">
                    Advance (₹)
                  </label>
                  <input
                    type="number"
                    value={advanceDeposit}
                    onChange={e => setAdvanceDeposit(Number(e.target.value))}
                    placeholder="0"
                    className="w-full px-3 py-2 bg-dark-900 border border-slate-700 rounded-xl text-white text-xs"
                  />
                </div>
              </div>

              <div>
                <label className="block text-xs font-semibold text-slate-300 uppercase tracking-wider mb-1">
                  Special Requests / Notes
                </label>
                <input
                  type="text"
                  value={specialReq}
                  onChange={e => setSpecialReq(e.target.value)}
                  placeholder="Extra controllers, VR boundary setup..."
                  className="w-full px-3 py-2 bg-dark-900 border border-slate-700 rounded-xl text-white text-xs"
                />
              </div>

              <div className="flex justify-end gap-2 pt-3 border-t border-slate-800">
                <button
                  type="button"
                  onClick={() => setShowAddModal(false)}
                  className="px-4 py-2 rounded-xl border border-slate-700 text-slate-300 text-xs"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  disabled={loading}
                  className="px-5 py-2 rounded-xl bg-amber-500 hover:bg-amber-400 text-black font-bold text-xs disabled:opacity-50"
                >
                  {loading ? 'Confirming...' : 'Save Reservation'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
