import React, { useState } from 'react';
import { useApp } from '../../context/AppContext';
import { formatINR } from '../../utils/formatters';
import { Coffee, Plus, Minus, Check, X, Search } from 'lucide-react';

export default function AddFnbModal() {
  const { modalState, closeModals, products, refreshAll, addToast, currentUser } = useApp();
  const station = modalState.addFnbSession;
  const [quantities, setQuantities] = useState({});
  const [search, setSearch] = useState('');
  const [categoryFilter, setCategoryFilter] = useState('all');
  const [loading, setLoading] = useState(false);

  if (!station) return null;

  const filtered = products.filter(p => {
    const matchesCat = categoryFilter === 'all' || p.category === categoryFilter;
    const matchesSearch = p.name.toLowerCase().includes(search.toLowerCase());
    return matchesCat && matchesSearch;
  });

  const handleQtyChange = (prodId, delta) => {
    setQuantities(prev => {
      const current = prev[prodId] || 0;
      const next = Math.max(0, current + delta);
      return { ...prev, [prodId]: next };
    });
  };

  const handleSave = async () => {
    const toAdd = Object.entries(quantities).filter(([_, qty]) => qty > 0);
    if (toAdd.length === 0) {
      addToast('Please select at least 1 item to add.', 'info');
      return;
    }

    setLoading(true);
    try {
      for (const [prodId, qty] of toAdd) {
        await fetch(`/api/sessions/${station.current_session_id}/add-fnb`, {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({
            product_id: prodId,
            quantity: qty,
            staff_id: currentUser?.id,
            staff_name: currentUser?.name
          })
        });
      }

      addToast(`Added snacks/drinks to ${station.name}!`, 'success');
      refreshAll();
      closeModals();
    } catch (err) {
      addToast(err.message, 'error');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/80 backdrop-blur-sm animate-fadeIn">
      <div className="bg-dark-850 border border-slate-700/80 rounded-2xl w-full max-w-xl shadow-2xl overflow-hidden flex flex-col max-h-[85vh]">
        {/* Header */}
        <div className="flex items-center justify-between px-6 py-4 border-b border-slate-700/60 bg-dark-800">
          <div className="flex items-center gap-3">
            <div className="p-2 rounded-xl bg-amber-500/10 text-amber-400 border border-amber-500/20">
              <Coffee className="w-5 h-5" />
            </div>
            <div>
              <h2 className="text-lg font-bold text-white">Add Snacks & Beverages</h2>
              <p className="text-xs text-slate-400">
                To: <span className="text-cyan-400 font-semibold">{station.name}</span> ({station.customer_name})
              </p>
            </div>
          </div>
          <button onClick={closeModals} className="p-1.5 rounded-lg text-slate-400 hover:text-white hover:bg-slate-700 transition">
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Filters */}
        <div className="px-6 py-3 border-b border-slate-800 flex gap-2">
          <div className="relative flex-1">
            <Search className="w-4 h-4 text-slate-400 absolute left-3 top-2.5" />
            <input
              type="text"
              value={search}
              onChange={e => setSearch(e.target.value)}
              placeholder="Search drinks, snacks, accessories..."
              className="w-full pl-9 pr-3 py-1.5 bg-dark-900 border border-slate-700 rounded-lg text-xs text-white focus:outline-none"
            />
          </div>
          <select
            value={categoryFilter}
            onChange={e => setCategoryFilter(e.target.value)}
            className="px-3 py-1.5 bg-dark-900 border border-slate-700 rounded-lg text-xs text-white"
          >
            <option value="all">All Items</option>
            <option value="beverage">Cold Drinks & Energy</option>
            <option value="snack">Chips & Snacks</option>
            <option value="instant_food">Hot Food & Noodles</option>
            <option value="accessory">Accessories</option>
          </select>
        </div>

        {/* Product list */}
        <div className="p-6 overflow-y-auto space-y-2 flex-1">
          {filtered.map(p => {
            const count = quantities[p.id] || 0;
            return (
              <div key={p.id} className="flex items-center justify-between p-3 rounded-xl bg-dark-900 border border-slate-800 hover:border-slate-700 transition">
                <div>
                  <h4 className="text-sm font-semibold text-white">{p.name}</h4>
                  <div className="flex gap-2 text-xs text-slate-400 mt-0.5">
                    <span className="font-mono text-cyan-400 font-semibold">{formatINR(p.selling_price)}</span>
                    <span>&bull;</span>
                    <span className={p.current_stock <= p.low_stock_threshold ? 'text-rose-400' : 'text-slate-500'}>
                      Stock: {p.current_stock}
                    </span>
                  </div>
                </div>

                <div className="flex items-center gap-2">
                  <button
                    type="button"
                    onClick={() => handleQtyChange(p.id, -1)}
                    disabled={count === 0}
                    className="w-8 h-8 rounded-lg bg-dark-800 border border-slate-700 flex items-center justify-center text-slate-300 hover:text-white disabled:opacity-30"
                  >
                    <Minus className="w-3.5 h-3.5" />
                  </button>
                  <span className="w-7 text-center font-bold text-sm font-mono text-white">{count}</span>
                  <button
                    type="button"
                    onClick={() => handleQtyChange(p.id, 1)}
                    disabled={p.current_stock <= count}
                    className="w-8 h-8 rounded-lg bg-cyan-600 hover:bg-cyan-500 border border-cyan-500 flex items-center justify-center text-white disabled:opacity-30"
                  >
                    <Plus className="w-3.5 h-3.5" />
                  </button>
                </div>
              </div>
            );
          })}
        </div>

        {/* Footer */}
        <div className="flex items-center justify-end gap-3 px-6 py-4 border-t border-slate-700/60 bg-dark-800">
          <button onClick={closeModals} className="px-4 py-2 rounded-xl border border-slate-700 text-slate-300 hover:bg-slate-850 text-xs font-medium">
            Cancel
          </button>
          <button
            onClick={handleSave}
            disabled={loading}
            className="px-6 py-2 rounded-xl bg-cyan-500 hover:bg-cyan-400 text-white font-bold text-xs shadow-lg shadow-cyan-500/20 disabled:opacity-50"
          >
            {loading ? 'Adding...' : 'Confirm & Add to Bill'}
          </button>
        </div>
      </div>
    </div>
  );
}
