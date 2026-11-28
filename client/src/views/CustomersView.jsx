import React, { useState, useEffect } from 'react';
import { useApp } from '../context/AppContext';
import { formatINR, formatHumanDuration } from '../utils/formatters';
import { Users, Search, Plus, Award, Wallet, Clock, History, X, Sparkles } from 'lucide-react';

export default function CustomersView() {
  const { refreshAll, addToast } = useApp();
  const [customers, setCustomers] = useState([]);
  const [search, setSearch] = useState('');
  const [showAddModal, setShowAddModal] = useState(false);
  const [topupCust, setTopupCust] = useState(null);
  const [topupAmount, setTopupAmount] = useState(500);
  const [topupMethod, setTopupMethod] = useState('upi');

  // Customer Form state
  const [fullName, setFullName] = useState('');
  const [mobile, setMobile] = useState('');
  const [email, setEmail] = useState('');
  const [isVip, setIsVip] = useState(false);
  const [notes, setNotes] = useState('');
  const [loading, setLoading] = useState(false);

  const fetchCustomers = async () => {
    try {
      const url = search ? `/api/customers?search=${encodeURIComponent(search)}` : '/api/customers';
      const res = await fetch(url).then(r => r.json());
      if (res.success) setCustomers(res.data);
    } catch (err) {
      console.error(err);
    }
  };

  useEffect(() => {
    fetchCustomers();
  }, [search]);

  const handleCreateCustomer = async (e) => {
    e.preventDefault();
    setLoading(true);
    try {
      const res = await fetch('/api/customers', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          full_name: fullName,
          mobile,
          email,
          is_vip: isVip,
          notes
        })
      }).then(r => r.json());

      if (res.success) {
        addToast(`Customer ${fullName} registered!`, 'success');
        setShowAddModal(false);
        setFullName('');
        setMobile('');
        setEmail('');
        setIsVip(false);
        setNotes('');
        fetchCustomers();
      } else {
        addToast(res.error || 'Failed to register customer.', 'error');
      }
    } catch (err) {
      addToast(err.message, 'error');
    } finally {
      setLoading(false);
    }
  };

  const handleWalletTopup = async (e) => {
    e.preventDefault();
    if (!topupCust || !topupAmount) return;

    try {
      const res = await fetch(`/api/customers/${topupCust.id}/wallet/topup`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          amount: Number(topupAmount),
          payment_method: topupMethod
        })
      }).then(r => r.json());

      if (res.success) {
        addToast(`Recharged ₹${topupAmount} to ${topupCust.full_name}'s wallet!`, 'success');
        setTopupCust(null);
        fetchCustomers();
        refreshAll();
      } else {
        addToast(res.error || 'Failed to recharge wallet.', 'error');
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
            <Users className="w-5 h-5 text-cyan-400" />
            Customer Relationship Management (CRM)
          </h2>
          <p className="text-xs text-slate-400">Track customer visits, total gaming hours, VIP badges, and wallet balances</p>
        </div>

        <button
          onClick={() => setShowAddModal(true)}
          className="px-4 py-2.5 rounded-xl bg-cyan-500 hover:bg-cyan-400 text-white font-bold text-xs shadow-lg shadow-cyan-500/20 flex items-center gap-1.5 transition shrink-0"
        >
          <Plus className="w-4 h-4" />
          Add Customer
        </button>
      </div>

      {/* Search */}
      <div className="relative">
        <Search className="w-4 h-4 text-slate-400 absolute left-3.5 top-3" />
        <input
          type="text"
          value={search}
          onChange={e => setSearch(e.target.value)}
          placeholder="Search by customer name or mobile number..."
          className="w-full pl-10 pr-4 py-2 bg-dark-850 border border-slate-800 rounded-xl text-xs text-white placeholder-slate-500 focus:outline-none focus:border-cyan-500"
        />
      </div>

      {/* Customers Table */}
      <div className="bg-dark-850 border border-slate-800 rounded-2xl overflow-hidden shadow-lg">
        <div className="overflow-x-auto">
          <table className="w-full text-left text-xs">
            <thead className="bg-dark-900 border-b border-slate-800 text-slate-400 font-semibold uppercase tracking-wider">
              <tr>
                <th className="py-3 px-4">Customer Name</th>
                <th className="py-3 px-4">Mobile</th>
                <th className="py-3 px-4">Visits</th>
                <th className="py-3 px-4">Gaming Time</th>
                <th className="py-3 px-4">Lifetime Spend</th>
                <th className="py-3 px-4">Wallet Balance</th>
                <th className="py-3 px-4">Pending Credit</th>
                <th className="py-3 px-4 text-right">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-800/60 font-medium">
              {customers.map(c => (
                <tr key={c.id} className="hover:bg-dark-800/50 transition">
                  <td className="py-3.5 px-4">
                    <div className="flex items-center gap-2">
                      <span className="font-bold text-white text-sm">{c.full_name}</span>
                      {c.is_vip ? (
                        <span className="px-2 py-0.5 rounded-md bg-amber-500/10 text-amber-400 border border-amber-500/20 text-[10px] font-bold flex items-center gap-1">
                          <Sparkles className="w-3 h-3" /> VIP
                        </span>
                      ) : null}
                    </div>
                    {c.notes && <div className="text-[10px] text-slate-500 truncate max-w-[200px]">{c.notes}</div>}
                  </td>
                  <td className="py-3.5 px-4 font-mono text-slate-400">{c.mobile}</td>
                  <td className="py-3.5 px-4 text-slate-300">{c.total_visits} visits</td>
                  <td className="py-3.5 px-4 font-mono text-slate-300">
                    {formatHumanDuration(c.total_gaming_seconds || 0)}
                  </td>
                  <td className="py-3.5 px-4 font-mono font-bold text-white">
                    {formatINR(c.total_spent || 0)}
                  </td>
                  <td className="py-3.5 px-4 font-mono font-bold text-emerald-400">
                    {formatINR(c.wallet_balance || 0)}
                  </td>
                  <td className="py-3.5 px-4 font-mono font-bold text-rose-400">
                    {formatINR(c.pending_credit || 0)}
                  </td>
                  <td className="py-3.5 px-4 text-right">
                    <button
                      onClick={() => setTopupCust(c)}
                      className="px-2.5 py-1.5 rounded-lg bg-emerald-500/10 hover:bg-emerald-500/20 text-emerald-400 border border-emerald-500/20 font-semibold text-[11px] transition"
                    >
                      + Top-Up Wallet
                    </button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>

      {/* Add Customer Modal */}
      {showAddModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/80 backdrop-blur-sm animate-fadeIn">
          <div className="bg-dark-850 border border-slate-700/80 rounded-2xl w-full max-w-md shadow-2xl overflow-hidden">
            <div className="flex items-center justify-between px-6 py-4 border-b border-slate-700/60 bg-dark-800">
              <h3 className="text-base font-bold text-white">Register New Customer</h3>
              <button onClick={() => setShowAddModal(false)} className="text-slate-400 hover:text-white">
                <X className="w-5 h-5" />
              </button>
            </div>
            <form onSubmit={handleCreateCustomer} className="p-6 space-y-4">
              <div>
                <label className="block text-xs font-semibold text-slate-300 uppercase tracking-wider mb-1">
                  Full Name
                </label>
                <input
                  type="text"
                  value={fullName}
                  onChange={e => setFullName(e.target.value)}
                  placeholder="e.g. Aryan Sharma"
                  className="w-full px-3.5 py-2 bg-dark-900 border border-slate-700 rounded-xl text-white text-sm"
                  required
                />
              </div>

              <div>
                <label className="block text-xs font-semibold text-slate-300 uppercase tracking-wider mb-1">
                  Mobile Number
                </label>
                <input
                  type="tel"
                  value={mobile}
                  onChange={e => setMobile(e.target.value)}
                  placeholder="+91 98765 43210"
                  className="w-full px-3.5 py-2 bg-dark-900 border border-slate-700 rounded-xl text-white text-sm"
                  required
                />
              </div>

              <div>
                <label className="block text-xs font-semibold text-slate-300 uppercase tracking-wider mb-1">
                  Email (Optional)
                </label>
                <input
                  type="email"
                  value={email}
                  onChange={e => setEmail(e.target.value)}
                  placeholder="aryan@gmail.com"
                  className="w-full px-3.5 py-2 bg-dark-900 border border-slate-700 rounded-xl text-white text-sm"
                />
              </div>

              <div className="flex items-center gap-2 pt-1">
                <input
                  type="checkbox"
                  id="vip-toggle"
                  checked={isVip}
                  onChange={e => setIsVip(e.target.checked)}
                  className="rounded bg-dark-900 border-slate-700 text-cyan-500"
                />
                <label htmlFor="vip-toggle" className="text-xs font-medium text-slate-300 cursor-pointer">
                  Mark as VIP Customer (Special priority & lounge access)
                </label>
              </div>

              <div>
                <label className="block text-xs font-semibold text-slate-300 uppercase tracking-wider mb-1">
                  Customer Notes
                </label>
                <textarea
                  rows={2}
                  value={notes}
                  onChange={e => setNotes(e.target.value)}
                  placeholder="e.g. Prefers PC rig 01, weekend regular"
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
                  {loading ? 'Saving...' : 'Register Customer'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* Topup Modal */}
      {topupCust && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/80 backdrop-blur-sm animate-fadeIn">
          <div className="bg-dark-850 border border-slate-700/80 rounded-2xl w-full max-w-sm shadow-2xl p-6 space-y-4">
            <h3 className="text-base font-bold text-white flex items-center gap-2">
              <Wallet className="w-5 h-5 text-emerald-400" />
              Top-Up Gaming Wallet
            </h3>
            <p className="text-xs text-slate-400">
              Customer: <span className="text-white font-semibold">{topupCust.full_name}</span> (Current Balance: {formatINR(topupCust.wallet_balance)})
            </p>

            <form onSubmit={handleWalletTopup} className="space-y-4">
              <div>
                <label className="block text-xs font-semibold text-slate-300 uppercase tracking-wider mb-1">
                  Recharge Amount (₹)
                </label>
                <div className="grid grid-cols-3 gap-2 mb-2">
                  {[200, 500, 1000].map(amt => (
                    <button
                      key={amt}
                      type="button"
                      onClick={() => setTopupAmount(amt)}
                      className={`py-1.5 rounded-lg border text-xs font-bold transition ${
                        topupAmount === amt
                          ? 'border-emerald-500 bg-emerald-500/20 text-emerald-300'
                          : 'border-slate-800 bg-dark-900 text-slate-400'
                      }`}
                    >
                      +{formatINR(amt)}
                    </button>
                  ))}
                </div>
                <input
                  type="number"
                  value={topupAmount}
                  onChange={e => setTopupAmount(Number(e.target.value))}
                  className="w-full px-3.5 py-2 bg-dark-900 border border-slate-700 rounded-xl text-white font-mono text-sm"
                  required
                />
              </div>

              <div>
                <label className="block text-xs font-semibold text-slate-300 uppercase tracking-wider mb-1">
                  Payment Method
                </label>
                <select
                  value={topupMethod}
                  onChange={e => setTopupMethod(e.target.value)}
                  className="w-full px-3 py-2 bg-dark-900 border border-slate-700 rounded-xl text-white text-xs"
                >
                  <option value="upi">UPI / QR</option>
                  <option value="cash">Cash</option>
                  <option value="card">Debit / Credit Card</option>
                </select>
              </div>

              <div className="flex justify-end gap-2 pt-2 border-t border-slate-700">
                <button
                  type="button"
                  onClick={() => setTopupCust(null)}
                  className="px-4 py-2 rounded-xl border border-slate-700 text-slate-300 text-xs font-medium"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className="px-5 py-2 rounded-xl bg-emerald-600 hover:bg-emerald-500 text-white font-bold text-xs"
                >
                  Recharge Now
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
