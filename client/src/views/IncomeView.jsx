import React, { useState, useEffect } from 'react';
import { useApp } from '../context/AppContext';
import { formatINR } from '../utils/formatters';
import { TrendingUp, Plus, X } from 'lucide-react';

export default function IncomeView() {
  const { refreshAll, addToast, currentUser } = useApp();
  const [incomeList, setIncomeList] = useState([]);
  const [showAddModal, setShowAddModal] = useState(false);
  const [title, setTitle] = useState('');
  const [category, setCategory] = useState('Console Repair Services');
  const [amount, setAmount] = useState('');
  const [paymentMethod, setPaymentMethod] = useState('upi');
  const [date, setDate] = useState(new Date().toISOString().split('T')[0]);
  const [notes, setNotes] = useState('');
  const [loading, setLoading] = useState(false);

  const fetchIncome = async () => {
    try {
      const res = await fetch('/api/income').then(r => r.json());
      if (res.success) setIncomeList(res.data);
    } catch (err) {
      console.error(err);
    }
  };

  useEffect(() => {
    fetchIncome();
  }, []);

  const handleCreate = async (e) => {
    e.preventDefault();
    setLoading(true);
    try {
      const res = await fetch('/api/income', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          title,
          category,
          amount: Number(amount),
          payment_method: paymentMethod,
          date,
          notes,
          staff_id: currentUser?.id
        })
      }).then(r => r.json());

      if (res.success) {
        addToast(`Income of ${formatINR(amount)} recorded!`, 'success');
        setShowAddModal(false);
        setTitle('');
        setAmount('');
        setNotes('');
        fetchIncome();
        refreshAll();
      } else {
        addToast(res.error || 'Failed to record income.', 'error');
      }
    } catch (err) {
      addToast(err.message, 'error');
    } finally {
      setLoading(false);
    }
  };

  const totalIncome = incomeList.reduce((sum, i) => sum + (Number(i.amount) || 0), 0);

  return (
    <div className="p-6 space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h2 className="text-xl font-bold text-white flex items-center gap-2">
            <TrendingUp className="w-5 h-5 text-emerald-400" />
            Additional Income & Revenue Streams
          </h2>
          <p className="text-xs text-slate-400">
            Total Logged Additional Income: <span className="font-mono font-bold text-emerald-400">{formatINR(totalIncome)}</span>
          </p>
        </div>

        <button
          onClick={() => setShowAddModal(true)}
          className="px-4 py-2.5 rounded-xl bg-emerald-600 hover:bg-emerald-500 text-white font-bold text-xs shadow-lg shadow-emerald-600/20 flex items-center gap-1.5 transition shrink-0"
        >
          <Plus className="w-4 h-4" />
          Record Income
        </button>
      </div>

      {/* Income Table */}
      <div className="bg-dark-850 border border-slate-800 rounded-2xl overflow-hidden shadow-lg">
        <div className="overflow-x-auto">
          <table className="w-full text-left text-xs">
            <thead className="bg-dark-900 border-b border-slate-800 text-slate-400 font-semibold uppercase tracking-wider">
              <tr>
                <th className="py-3 px-4">Date</th>
                <th className="py-3 px-4">Category</th>
                <th className="py-3 px-4">Revenue Description</th>
                <th className="py-3 px-4">Payment Method</th>
                <th className="py-3 px-4">Notes</th>
                <th className="py-3 px-4 text-right">Amount (₹)</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-800/60 font-medium">
              {incomeList.map(item => (
                <tr key={item.id} className="hover:bg-dark-800/50 transition">
                  <td className="py-3.5 px-4 font-mono text-slate-400">{item.date}</td>
                  <td className="py-3.5 px-4 text-slate-300">
                    <span className="px-2 py-0.5 rounded-md bg-dark-900 border border-slate-800 font-semibold">
                      {item.category}
                    </span>
                  </td>
                  <td className="py-3.5 px-4 font-bold text-white">{item.title}</td>
                  <td className="py-3.5 px-4 uppercase text-slate-400 font-mono text-[11px]">{item.payment_method}</td>
                  <td className="py-3.5 px-4 text-slate-400 truncate max-w-[200px]">{item.notes || '--'}</td>
                  <td className="py-3.5 px-4 font-mono font-bold text-emerald-400 text-right text-sm">
                    {formatINR(item.amount)}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>

      {/* Add Income Modal */}
      {showAddModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/80 backdrop-blur-sm animate-fadeIn">
          <div className="bg-dark-850 border border-slate-700/80 rounded-2xl w-full max-w-md shadow-2xl p-6 space-y-4">
            <div className="flex justify-between items-center pb-2 border-b border-slate-800">
              <h3 className="text-base font-bold text-white">Record Additional Revenue</h3>
              <button onClick={() => setShowAddModal(false)} className="text-slate-400 hover:text-white">
                <X className="w-5 h-5" />
              </button>
            </div>

            <form onSubmit={handleCreate} className="space-y-4">
              <div>
                <label className="block text-xs font-semibold text-slate-300 uppercase tracking-wider mb-1">
                  Title / Source
                </label>
                <input
                  type="text"
                  value={title}
                  onChange={e => setTitle(e.target.value)}
                  placeholder="e.g. HDMI port repair, private hall hire"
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
                    value={category}
                    onChange={e => setCategory(e.target.value)}
                    className="w-full px-3 py-2 bg-dark-900 border border-slate-700 rounded-xl text-white text-xs"
                  >
                    <option value="Console Repair Services">Console Repair Services</option>
                    <option value="Equipment Rentals">Equipment Rentals</option>
                    <option value="Private Event Bookings">Private Event Bookings</option>
                    <option value="Tournament Sponsorships">Tournament Sponsorships</option>
                    <option value="Accessories Sales">Accessories Sales</option>
                    <option value="Other Income">Other Income</option>
                  </select>
                </div>

                <div>
                  <label className="block text-xs font-semibold text-slate-300 uppercase tracking-wider mb-1">
                    Amount (₹)
                  </label>
                  <input
                    type="number"
                    value={amount}
                    onChange={e => setAmount(e.target.value)}
                    placeholder="0"
                    className="w-full px-3.5 py-2 bg-dark-900 border border-slate-700 rounded-xl text-white text-sm font-mono"
                    required
                  />
                </div>
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block text-xs font-semibold text-slate-300 uppercase tracking-wider mb-1">
                    Payment Method
                  </label>
                  <select
                    value={paymentMethod}
                    onChange={e => setPaymentMethod(e.target.value)}
                    className="w-full px-3 py-2 bg-dark-900 border border-slate-700 rounded-xl text-white text-xs"
                  >
                    <option value="upi">UPI / QR</option>
                    <option value="cash">Cash</option>
                    <option value="bank_transfer">Bank Transfer</option>
                    <option value="card">Card</option>
                  </select>
                </div>

                <div>
                  <label className="block text-xs font-semibold text-slate-300 uppercase tracking-wider mb-1">
                    Date
                  </label>
                  <input
                    type="date"
                    value={date}
                    onChange={e => setDate(e.target.value)}
                    className="w-full px-3 py-2 bg-dark-900 border border-slate-700 rounded-xl text-white text-xs"
                    required
                  />
                </div>
              </div>

              <div>
                <label className="block text-xs font-semibold text-slate-300 uppercase tracking-wider mb-1">
                  Customer / Client Notes
                </label>
                <input
                  type="text"
                  value={notes}
                  onChange={e => setNotes(e.target.value)}
                  placeholder="e.g. Customer repair receipt #104"
                  className="w-full px-3 py-2 bg-dark-900 border border-slate-700 rounded-xl text-white text-xs"
                />
              </div>

              <div className="flex justify-end gap-2 pt-2 border-t border-slate-800">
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
                  className="px-5 py-2 rounded-xl bg-emerald-600 hover:bg-emerald-500 text-white font-bold text-xs disabled:opacity-50"
                >
                  {loading ? 'Saving...' : 'Record Income'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
