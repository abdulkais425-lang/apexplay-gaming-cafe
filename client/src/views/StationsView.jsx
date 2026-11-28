import React, { useState } from 'react';
import { useApp } from '../context/AppContext';
import { formatINR } from '../utils/formatters';
import { Gamepad2, Plus, Edit2, Trash2, ShieldAlert, CheckCircle, X, Search } from 'lucide-react';

export default function StationsView() {
  const { stations, categories, refreshAll, addToast } = useApp();
  const [showAddModal, setShowAddModal] = useState(false);
  const [editingStation, setEditingStation] = useState(null);
  const [search, setSearch] = useState('');
  const [catFilter, setCatFilter] = useState('all');

  // Form state
  const [name, setName] = useState('');
  const [categoryId, setCategoryId] = useState('');
  const [hourlyRate, setHourlyRate] = useState(120);
  const [maxPlayers, setMaxPlayers] = useState(2);
  const [accessories, setAccessories] = useState('');
  const [notes, setNotes] = useState('');
  const [loading, setLoading] = useState(false);

  const openAdd = () => {
    setName('');
    setCategoryId(categories[0]?.id || '');
    setHourlyRate(categories[0]?.default_hourly_rate || 120);
    setMaxPlayers(2);
    setAccessories('');
    setNotes('');
    setEditingStation(null);
    setShowAddModal(true);
  };

  const openEdit = (stn) => {
    setEditingStation(stn);
    setName(stn.name);
    setCategoryId(stn.category_id);
    setHourlyRate(stn.hourly_rate);
    setMaxPlayers(stn.max_players);
    setAccessories(stn.accessories || '');
    setNotes(stn.maintenance_notes || '');
    setShowAddModal(true);
  };

  const handleSave = async (e) => {
    e.preventDefault();
    setLoading(true);

    try {
      if (editingStation) {
        const res = await fetch(`/api/stations/${editingStation.id}`, {
          method: 'PUT',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({
            name,
            category_id: categoryId,
            hourly_rate: Number(hourlyRate),
            max_players: Number(maxPlayers),
            accessories,
            maintenance_notes: notes
          })
        }).then(r => r.json());

        if (res.success) {
          addToast('Station updated successfully.', 'success');
          refreshAll();
          setShowAddModal(false);
        } else {
          addToast(res.error || 'Failed to update station.', 'error');
        }
      } else {
        const res = await fetch('/api/stations', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({
            name,
            category_id: categoryId,
            hourly_rate: Number(hourlyRate),
            max_players: Number(maxPlayers),
            accessories,
            maintenance_notes: notes
          })
        }).then(r => r.json());

        if (res.success) {
          addToast(`Station ${name} created!`, 'success');
          refreshAll();
          setShowAddModal(false);
        } else {
          addToast(res.error || 'Failed to create station.', 'error');
        }
      }
    } catch (err) {
      addToast(err.message, 'error');
    } finally {
      setLoading(false);
    }
  };

  const filtered = stations.filter(s => {
    const matchesCat = catFilter === 'all' || s.category_id === catFilter;
    const matchesSearch = s.name.toLowerCase().includes(search.toLowerCase());
    return matchesCat && matchesSearch;
  });

  return (
    <div className="p-6 space-y-6">
      {/* Title & Actions */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h2 className="text-xl font-bold text-white flex items-center gap-2">
            <Gamepad2 className="w-5 h-5 text-cyan-400" />
            Gaming Stations Management
          </h2>
          <p className="text-xs text-slate-400">Configure gaming consoles, PC rigs, VR zones, and custom hourly rates</p>
        </div>

        <button
          onClick={openAdd}
          className="px-4 py-2.5 rounded-xl bg-cyan-500 hover:bg-cyan-400 text-white font-bold text-xs shadow-lg shadow-cyan-500/20 flex items-center gap-1.5 transition shrink-0"
        >
          <Plus className="w-4 h-4" />
          Add Gaming Station
        </button>
      </div>

      {/* Filter Toolbar */}
      <div className="flex flex-col sm:flex-row gap-3">
        <div className="relative flex-1">
          <Search className="w-4 h-4 text-slate-400 absolute left-3.5 top-3" />
          <input
            type="text"
            value={search}
            onChange={e => setSearch(e.target.value)}
            placeholder="Search stations..."
            className="w-full pl-10 pr-4 py-2 bg-dark-850 border border-slate-800 rounded-xl text-xs text-white placeholder-slate-500 focus:outline-none focus:border-cyan-500"
          />
        </div>

        <select
          value={catFilter}
          onChange={e => setCatFilter(e.target.value)}
          className="px-4 py-2 bg-dark-850 border border-slate-800 rounded-xl text-xs text-white"
        >
          <option value="all">All Categories ({stations.length})</option>
          {categories.map(c => (
            <option key={c.id} value={c.id}>{c.name}</option>
          ))}
        </select>
      </div>

      {/* Stations Table */}
      <div className="bg-dark-850 border border-slate-800 rounded-2xl overflow-hidden shadow-md">
        <div className="overflow-x-auto">
          <table className="w-full text-left text-xs">
            <thead className="bg-dark-900 border-b border-slate-800 text-slate-400 font-semibold uppercase tracking-wider">
              <tr>
                <th className="py-3 px-4">Station Name</th>
                <th className="py-3 px-4">Category</th>
                <th className="py-3 px-4">Hourly Rate</th>
                <th className="py-3 px-4">Max Players</th>
                <th className="py-3 px-4">Current Status</th>
                <th className="py-3 px-4">Accessories</th>
                <th className="py-3 px-4 text-right">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-800/60">
              {filtered.map(stn => (
                <tr key={stn.id} className="hover:bg-dark-800/50 transition">
                  <td className="py-3 px-4 font-bold text-white">{stn.name}</td>
                  <td className="py-3 px-4 text-slate-300">
                    <span className="px-2 py-0.5 rounded-md bg-dark-900 border border-slate-800">
                      {stn.category_name}
                    </span>
                  </td>
                  <td className="py-3 px-4 font-mono font-bold text-cyan-400">
                    {formatINR(stn.hourly_rate)}/hr
                  </td>
                  <td className="py-3 px-4 text-slate-300">{stn.max_players} Players</td>
                  <td className="py-3 px-4">
                    <span className={`px-2 py-0.5 rounded-full text-[10px] font-bold uppercase ${
                      stn.status === 'available' ? 'bg-emerald-500/10 text-emerald-400 border border-emerald-500/20' :
                      stn.status === 'playing' ? 'bg-rose-500/15 text-rose-400 border border-rose-500/30' :
                      stn.status === 'reserved' ? 'bg-amber-500/15 text-amber-400' :
                      stn.status === 'paused' ? 'bg-yellow-500/15 text-yellow-300' :
                      'bg-slate-800 text-slate-400'
                    }`}>
                      {stn.status}
                    </span>
                  </td>
                  <td className="py-3 px-4 text-slate-400 truncate max-w-[200px]" title={stn.accessories}>
                    {stn.accessories || '--'}
                  </td>
                  <td className="py-3 px-4 text-right">
                    <button
                      onClick={() => openEdit(stn)}
                      className="p-1.5 rounded-lg text-slate-400 hover:text-white hover:bg-slate-800 transition"
                      title="Edit Station"
                    >
                      <Edit2 className="w-4 h-4" />
                    </button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>

      {/* Add / Edit Station Modal */}
      {showAddModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/80 backdrop-blur-sm animate-fadeIn">
          <div className="bg-dark-850 border border-slate-700/80 rounded-2xl w-full max-w-md shadow-2xl overflow-hidden">
            <div className="flex items-center justify-between px-6 py-4 border-b border-slate-700/60 bg-dark-800">
              <h3 className="text-base font-bold text-white">
                {editingStation ? 'Edit Station Details' : 'Add New Gaming Station'}
              </h3>
              <button onClick={() => setShowAddModal(false)} className="text-slate-400 hover:text-white">
                <X className="w-5 h-5" />
              </button>
            </div>

            <form onSubmit={handleSave} className="p-6 space-y-4">
              <div>
                <label className="block text-xs font-semibold text-slate-300 uppercase tracking-wider mb-1">
                  Station Name
                </label>
                <input
                  type="text"
                  value={name}
                  onChange={e => setName(e.target.value)}
                  placeholder="e.g. PS5 Station 05"
                  className="w-full px-3.5 py-2 bg-dark-900 border border-slate-700 rounded-xl text-white text-sm"
                  required
                />
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block text-xs font-semibold text-slate-300 uppercase tracking-wider mb-1">
                    Category
                  </label>
                  <select
                    value={categoryId}
                    onChange={e => {
                      setCategoryId(e.target.value);
                      const cat = categories.find(c => c.id === e.target.value);
                      if (cat && !editingStation) setHourlyRate(cat.default_hourly_rate);
                    }}
                    className="w-full px-3 py-2 bg-dark-900 border border-slate-700 rounded-xl text-white text-xs"
                    required
                  >
                    {categories.map(c => (
                      <option key={c.id} value={c.id}>{c.name}</option>
                    ))}
                  </select>
                </div>

                <div>
                  <label className="block text-xs font-semibold text-slate-300 uppercase tracking-wider mb-1">
                    Hourly Price (₹)
                  </label>
                  <input
                    type="number"
                    value={hourlyRate}
                    onChange={e => setHourlyRate(Number(e.target.value))}
                    className="w-full px-3 py-2 bg-dark-900 border border-slate-700 rounded-xl text-white text-sm font-mono"
                    required
                  />
                </div>
              </div>

              <div>
                <label className="block text-xs font-semibold text-slate-300 uppercase tracking-wider mb-1">
                  Max Players
                </label>
                <input
                  type="number"
                  min="1"
                  max="8"
                  value={maxPlayers}
                  onChange={e => setMaxPlayers(Number(e.target.value))}
                  className="w-full px-3 py-2 bg-dark-900 border border-slate-700 rounded-xl text-white text-sm"
                  required
                />
              </div>

              <div>
                <label className="block text-xs font-semibold text-slate-300 uppercase tracking-wider mb-1">
                  Accessories / Equipment
                </label>
                <input
                  type="text"
                  value={accessories}
                  onChange={e => setAccessories(e.target.value)}
                  placeholder="e.g. 2x DualSense Controllers + Headset"
                  className="w-full px-3 py-2 bg-dark-900 border border-slate-700 rounded-xl text-white text-xs"
                />
              </div>

              <div>
                <label className="block text-xs font-semibold text-slate-300 uppercase tracking-wider mb-1">
                  Maintenance Notes
                </label>
                <textarea
                  rows={2}
                  value={notes}
                  onChange={e => setNotes(e.target.value)}
                  placeholder="Hardware health, service date..."
                  className="w-full px-3 py-2 bg-dark-900 border border-slate-700 rounded-xl text-white text-xs"
                />
              </div>

              <div className="flex justify-end gap-3 pt-3 border-t border-slate-700">
                <button
                  type="button"
                  onClick={() => setShowAddModal(false)}
                  className="px-4 py-2 rounded-xl border border-slate-700 text-slate-300 text-xs font-medium"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  disabled={loading}
                  className="px-5 py-2 rounded-xl bg-cyan-500 hover:bg-cyan-400 text-white font-bold text-xs disabled:opacity-50"
                >
                  {loading ? 'Saving...' : 'Save Station'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
