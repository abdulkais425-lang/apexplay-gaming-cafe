import React, { useState } from 'react';
import { useApp } from '../../context/AppContext';
import { formatINR } from '../../utils/formatters';
import { ArrowRightLeft, X } from 'lucide-react';

export default function TransferStationModal() {
  const { modalState, closeModals, stations, refreshAll, addToast, currentUser } = useApp();
  const station = modalState.transferSession;
  const [targetStationId, setTargetStationId] = useState('');
  const [reason, setReason] = useState('');
  const [loading, setLoading] = useState(false);

  if (!station) return null;

  const availableStations = stations.filter(s => s.status === 'available' && s.id !== station.id);

  const handleTransfer = async (e) => {
    e.preventDefault();
    if (!targetStationId) {
      addToast('Please select a destination station.', 'error');
      return;
    }

    setLoading(true);
    try {
      const res = await fetch(`/api/sessions/${station.current_session_id}/transfer`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          target_station_id: targetStationId,
          reason,
          staff_id: currentUser?.id,
          staff_name: currentUser?.name
        })
      }).then(r => r.json());

      if (res.success) {
        addToast(`Transferred session to ${res.newStationName}!`, 'success');
        refreshAll();
        closeModals();
      } else {
        addToast(res.error || 'Failed to transfer session.', 'error');
      }
    } catch (err) {
      addToast(err.message, 'error');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/80 backdrop-blur-sm animate-fadeIn">
      <div className="bg-dark-850 border border-slate-700/80 rounded-2xl w-full max-w-md shadow-2xl overflow-hidden">
        <div className="flex items-center justify-between px-6 py-4 border-b border-slate-700/60 bg-dark-800">
          <div className="flex items-center gap-3">
            <div className="p-2 rounded-xl bg-violet-500/10 text-violet-400 border border-violet-500/20">
              <ArrowRightLeft className="w-5 h-5" />
            </div>
            <div>
              <h2 className="text-base font-bold text-white">Transfer Gaming Session</h2>
              <p className="text-xs text-slate-400">Current: {station.name}</p>
            </div>
          </div>
          <button onClick={closeModals} className="p-1.5 rounded-lg text-slate-400 hover:text-white">
            <X className="w-5 h-5" />
          </button>
        </div>

        <form onSubmit={handleTransfer} className="p-6 space-y-4">
          <div>
            <label className="block text-xs font-semibold text-slate-300 uppercase tracking-wider mb-1.5">
              Select Destination Station
            </label>
            <select
              value={targetStationId}
              onChange={e => setTargetStationId(e.target.value)}
              className="w-full px-3 py-2.5 bg-dark-900 border border-slate-700 rounded-xl text-white text-sm"
              required
            >
              <option value="">-- Choose Available Station --</option>
              {availableStations.map(s => (
                <option key={s.id} value={s.id}>
                  {s.name} ({s.category_name}) - {formatINR(s.hourly_rate)}/hr
                </option>
              ))}
            </select>
          </div>

          <div>
            <label className="block text-xs font-semibold text-slate-300 uppercase tracking-wider mb-1.5">
              Reason for Transfer (Optional)
            </label>
            <input
              type="text"
              value={reason}
              onChange={e => setReason(e.target.value)}
              placeholder="e.g. Upgrading to Racing Sim, controller swap, customer request"
              className="w-full px-3.5 py-2.5 bg-dark-900 border border-slate-700 rounded-xl text-white text-sm"
            />
          </div>

          <div className="flex justify-end gap-3 pt-3 border-t border-slate-700/60">
            <button type="button" onClick={closeModals} className="px-4 py-2 rounded-xl border border-slate-700 text-slate-300 text-xs font-medium">
              Cancel
            </button>
            <button
              type="submit"
              disabled={loading}
              className="px-5 py-2 rounded-xl bg-violet-600 hover:bg-violet-500 text-white font-bold text-xs shadow-lg shadow-violet-500/25 disabled:opacity-50"
            >
              {loading ? 'Transferring...' : 'Confirm Transfer'}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}
