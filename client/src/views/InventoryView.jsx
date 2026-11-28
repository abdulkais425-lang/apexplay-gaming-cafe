import React, { useState } from 'react';
import { useApp } from '../context/AppContext';
import { formatINR } from '../utils/formatters';
import { Package, Plus, AlertTriangle, ArrowUpDown, Check, X, Search, DollarSign } from 'lucide-react';

export default function InventoryView() {
  const { products, refreshAll, addToast, currentUser } = useApp();
  const [search, setSearch] = useState('');
  const [categoryFilter, setCategoryFilter] = useState('all');
  const [showAddProduct, setShowAddProduct] = useState(false);
  const [adjustProd, setAdjustProd] = useState(null);
  const [adjustQty, setAdjustQty] = useState(10);
  const [adjustType, setAdjustType] = useState('purchase_in');
  const [adjustNotes, setAdjustNotes] = useState('');

  // Add product state
  const [name, setName] = useState('');
  const [category, setCategory] = useState('snack');
  const [buyPrice, setBuyPrice] = useState(20);
  const [sellPrice, setSellPrice] = useState(35);
  const [initialStock, setInitialStock] = useState(30);
  const [lowThreshold, setLowThreshold] = useState(8);
  const [loading, setLoading] = useState(false);

  const filtered = products.filter(p => {
    const matchesCat = categoryFilter === 'all' || p.category === categoryFilter;
    const matchesSearch = p.name.toLowerCase().includes(search.toLowerCase());
    return matchesCat && matchesSearch;
  });

  const handleCreateProduct = async (e) => {
    e.preventDefault();
    setLoading(true);
    try {
      const res = await fetch('/api/products', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          name,
          category,
          purchase_price: Number(buyPrice),
          selling_price: Number(sellPrice),
          current_stock: Number(initialStock),
          low_stock_threshold: Number(lowThreshold)
        })
      }).then(r => r.json());

      if (res.success) {
        addToast(`Product ${name} created!`, 'success');
        setShowAddProduct(false);
        refreshAll();
      } else {
        addToast(res.error || 'Failed to create product.', 'error');
      }
    } catch (err) {
      addToast(err.message, 'error');
    } finally {
      setLoading(false);
    }
  };

  const handleAdjustStock = async (e) => {
    e.preventDefault();
    if (!adjustProd) return;
    try {
      const finalQty = adjustType === 'damaged' || adjustType === 'sale_out'
        ? -Math.abs(Number(adjustQty))
        : Math.abs(Number(adjustQty));

      const res = await fetch('/api/products/adjust-stock', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          product_id: adjustProd.id,
          change_type: adjustType,
          quantity: finalQty,
          notes: adjustNotes,
          staff_id: currentUser?.id,
          staff_name: currentUser?.name
        })
      }).then(r => r.json());

      if (res.success) {
        addToast(`Stock updated for ${adjustProd.name}! New stock: ${res.currentStock}`, 'success');
        setAdjustProd(null);
        refreshAll();
      } else {
        addToast(res.error || 'Failed to adjust stock.', 'error');
      }
    } catch (err) {
      addToast(err.message, 'error');
    }
  };

  return (
    <div className="p-6 space-y-6">
      {/* Title */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h2 className="text-xl font-bold text-white flex items-center gap-2">
            <Package className="w-5 h-5 text-cyan-400" />
            Products & Inventory Management
          </h2>
          <p className="text-xs text-slate-400">
            F&B pantry stock, drinks, instant food, gaming accessories, and profit margin analysis
          </p>
        </div>

        <button
          onClick={() => setShowAddProduct(true)}
          className="px-4 py-2.5 rounded-xl bg-cyan-500 hover:bg-cyan-400 text-white font-bold text-xs shadow-lg shadow-cyan-500/20 flex items-center gap-1.5 transition shrink-0"
        >
          <Plus className="w-4 h-4" />
          Add Product
        </button>
      </div>

      {/* Filter toolbar */}
      <div className="flex flex-col sm:flex-row gap-3">
        <div className="relative flex-1">
          <Search className="w-4 h-4 text-slate-400 absolute left-3.5 top-3" />
          <input
            type="text"
            value={search}
            onChange={e => setSearch(e.target.value)}
            placeholder="Search products by name or SKU..."
            className="w-full pl-10 pr-4 py-2 bg-dark-850 border border-slate-800 rounded-xl text-xs text-white placeholder-slate-500 focus:outline-none focus:border-cyan-500"
          />
        </div>

        <select
          value={categoryFilter}
          onChange={e => setCategoryFilter(e.target.value)}
          className="px-4 py-2 bg-dark-850 border border-slate-800 rounded-xl text-xs text-white"
        >
          <option value="all">All Categories ({products.length})</option>
          <option value="beverage">Beverages & Energy Drinks</option>
          <option value="snack">Chips & Snacks</option>
          <option value="instant_food">Instant Food & Maggi</option>
          <option value="accessory">Gaming Accessories</option>
        </select>
      </div>

      {/* Products Table */}
      <div className="bg-dark-850 border border-slate-800 rounded-2xl overflow-hidden shadow-lg">
        <div className="overflow-x-auto">
          <table className="w-full text-left text-xs">
            <thead className="bg-dark-900 border-b border-slate-800 text-slate-400 font-semibold uppercase tracking-wider">
              <tr>
                <th className="py-3 px-4">Product Name</th>
                <th className="py-3 px-4">Category</th>
                <th className="py-3 px-4">Cost Price</th>
                <th className="py-3 px-4">Selling Price</th>
                <th className="py-3 px-4">Profit / Unit</th>
                <th className="py-3 px-4">Current Stock</th>
                <th className="py-3 px-4 text-right">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-800/60 font-medium">
              {filtered.map(p => {
                const profitPerUnit = (p.selling_price || 0) - (p.purchase_price || 0);
                const isLowStock = p.current_stock <= p.low_stock_threshold;

                return (
                  <tr key={p.id} className="hover:bg-dark-800/50 transition">
                    <td className="py-3.5 px-4 font-bold text-white text-sm">{p.name}</td>
                    <td className="py-3.5 px-4 text-slate-300">
                      <span className="px-2 py-0.5 rounded-md bg-dark-900 border border-slate-800 capitalize">
                        {p.category.replace('_', ' ')}
                      </span>
                    </td>
                    <td className="py-3.5 px-4 font-mono text-slate-400">{formatINR(p.purchase_price)}</td>
                    <td className="py-3.5 px-4 font-mono font-bold text-white">{formatINR(p.selling_price)}</td>
                    <td className="py-3.5 px-4 font-mono font-bold text-emerald-400">
                      +{formatINR(profitPerUnit)}
                    </td>
                    <td className="py-3.5 px-4">
                      <span className={`px-2.5 py-1 rounded-full text-xs font-mono font-bold flex items-center gap-1.5 w-fit ${
                        isLowStock
                          ? 'bg-rose-500/15 text-rose-400 border border-rose-500/30'
                          : 'bg-emerald-500/10 text-emerald-400 border border-emerald-500/20'
                      }`}>
                        {isLowStock && <AlertTriangle className="w-3 h-3 text-rose-400" />}
                        {p.current_stock} Units
                      </span>
                    </td>
                    <td className="py-3.5 px-4 text-right">
                      <button
                        onClick={() => {
                          setAdjustProd(p);
                          setAdjustQty(10);
                          setAdjustType('purchase_in');
                          setAdjustNotes('');
                        }}
                        className="px-2.5 py-1.5 rounded-lg bg-dark-900 hover:bg-slate-800 border border-slate-700 text-slate-300 hover:text-white text-xs font-semibold flex items-center gap-1 ml-auto"
                      >
                        <ArrowUpDown className="w-3 h-3 text-cyan-400" />
                        Adjust Stock
                      </button>
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      </div>

      {/* Stock Adjustment Modal */}
      {adjustProd && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/80 backdrop-blur-sm animate-fadeIn">
          <div className="bg-dark-850 border border-slate-700/80 rounded-2xl w-full max-w-sm shadow-2xl p-6 space-y-4">
            <h3 className="text-base font-bold text-white flex items-center gap-2">
              <ArrowUpDown className="w-5 h-5 text-cyan-400" />
              Adjust Stock Level
            </h3>
            <p className="text-xs text-slate-400">
              Product: <span className="text-white font-bold">{adjustProd.name}</span> (Current: {adjustProd.current_stock})
            </p>

            <form onSubmit={handleAdjustStock} className="space-y-4">
              <div>
                <label className="block text-xs font-semibold text-slate-300 uppercase tracking-wider mb-1">
                  Adjustment Type
                </label>
                <select
                  value={adjustType}
                  onChange={e => setAdjustType(e.target.value)}
                  className="w-full px-3 py-2 bg-dark-900 border border-slate-700 rounded-xl text-white text-xs"
                >
                  <option value="purchase_in">Restock Purchase (+)</option>
                  <option value="adjustment">Inventory Correction (+/-)</option>
                  <option value="damaged">Damaged / Expired (-)</option>
                </select>
              </div>

              <div>
                <label className="block text-xs font-semibold text-slate-300 uppercase tracking-wider mb-1">
                  Quantity
                </label>
                <input
                  type="number"
                  min="1"
                  value={adjustQty}
                  onChange={e => setAdjustQty(Number(e.target.value))}
                  className="w-full px-3.5 py-2 bg-dark-900 border border-slate-700 rounded-xl text-white text-sm font-mono"
                  required
                />
              </div>

              <div>
                <label className="block text-xs font-semibold text-slate-300 uppercase tracking-wider mb-1">
                  Reason / Supplier Reference
                </label>
                <input
                  type="text"
                  value={adjustNotes}
                  onChange={e => setAdjustNotes(e.target.value)}
                  placeholder="e.g. Metro Wholesale invoice #412"
                  className="w-full px-3 py-2 bg-dark-900 border border-slate-700 rounded-xl text-white text-xs"
                />
              </div>

              <div className="flex justify-end gap-2 pt-2 border-t border-slate-700">
                <button
                  type="button"
                  onClick={() => setAdjustProd(null)}
                  className="px-4 py-2 rounded-xl border border-slate-700 text-slate-300 text-xs"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className="px-5 py-2 rounded-xl bg-cyan-500 hover:bg-cyan-400 text-white font-bold text-xs"
                >
                  Save Adjustment
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* Add Product Modal */}
      {showAddProduct && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/80 backdrop-blur-sm animate-fadeIn">
          <div className="bg-dark-850 border border-slate-700/80 rounded-2xl w-full max-w-md shadow-2xl p-6 space-y-4">
            <div className="flex justify-between items-center pb-2 border-b border-slate-800">
              <h3 className="text-base font-bold text-white">Add New Inventory Product</h3>
              <button onClick={() => setShowAddProduct(false)} className="text-slate-400 hover:text-white">
                <X className="w-5 h-5" />
              </button>
            </div>

            <form onSubmit={handleCreateProduct} className="space-y-4">
              <div>
                <label className="block text-xs font-semibold text-slate-300 uppercase tracking-wider mb-1">
                  Product Name
                </label>
                <input
                  type="text"
                  value={name}
                  onChange={e => setName(e.target.value)}
                  placeholder="e.g. Red Bull 250ml"
                  className="w-full px-3.5 py-2 bg-dark-900 border border-slate-700 rounded-xl text-white text-sm"
                  required
                />
              </div>

              <div>
                <label className="block text-xs font-semibold text-slate-300 uppercase tracking-wider mb-1">
                  Category
                </label>
                <select
                  value={category}
                  onChange={e => setCategory(e.target.value)}
                  className="w-full px-3 py-2 bg-dark-900 border border-slate-700 rounded-xl text-white text-xs"
                >
                  <option value="beverage">Beverage & Energy Drink</option>
                  <option value="snack">Chips & Snacks</option>
                  <option value="instant_food">Instant Food & Hot Snacks</option>
                  <option value="accessory">Gaming Accessories</option>
                </select>
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block text-xs font-semibold text-slate-300 uppercase tracking-wider mb-1">
                    Cost Price (₹)
                  </label>
                  <input
                    type="number"
                    value={buyPrice}
                    onChange={e => setBuyPrice(Number(e.target.value))}
                    className="w-full px-3 py-2 bg-dark-900 border border-slate-700 rounded-xl text-white text-sm font-mono"
                    required
                  />
                </div>
                <div>
                  <label className="block text-xs font-semibold text-slate-300 uppercase tracking-wider mb-1">
                    Selling Price (₹)
                  </label>
                  <input
                    type="number"
                    value={sellPrice}
                    onChange={e => setSellPrice(Number(e.target.value))}
                    className="w-full px-3 py-2 bg-dark-900 border border-slate-700 rounded-xl text-white text-sm font-mono"
                    required
                  />
                </div>
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block text-xs font-semibold text-slate-300 uppercase tracking-wider mb-1">
                    Initial Stock
                  </label>
                  <input
                    type="number"
                    value={initialStock}
                    onChange={e => setInitialStock(Number(e.target.value))}
                    className="w-full px-3 py-2 bg-dark-900 border border-slate-700 rounded-xl text-white text-sm font-mono"
                    required
                  />
                </div>
                <div>
                  <label className="block text-xs font-semibold text-slate-300 uppercase tracking-wider mb-1">
                    Low Stock Alert
                  </label>
                  <input
                    type="number"
                    value={lowThreshold}
                    onChange={e => setLowThreshold(Number(e.target.value))}
                    className="w-full px-3 py-2 bg-dark-900 border border-slate-700 rounded-xl text-white text-sm font-mono"
                    required
                  />
                </div>
              </div>

              <div className="flex justify-end gap-2 pt-3 border-t border-slate-800">
                <button
                  type="button"
                  onClick={() => setShowAddProduct(false)}
                  className="px-4 py-2 rounded-xl border border-slate-700 text-slate-300 text-xs"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  disabled={loading}
                  className="px-5 py-2 rounded-xl bg-cyan-500 hover:bg-cyan-400 text-white font-bold text-xs disabled:opacity-50"
                >
                  {loading ? 'Saving...' : 'Add to Catalog'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
