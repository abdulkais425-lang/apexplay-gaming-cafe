import React, { useState, useEffect } from 'react';
import { useApp } from '../context/AppContext';
import { formatINR, formatDateTime } from '../utils/formatters';
import { Award, Plus, CheckCircle, Clock, ShieldCheck, X, Sparkles } from 'lucide-react';

export default function MembershipsView() {
  const { addToast, refreshAll } = useApp();
  const [plans, setPlans] = useState([]);
  const [customers, setCustomers] = useState([]);
  const [showAssignModal, setShowAssignModal] = useState(false);
  const [selectedPlanId, setSelectedPlanId] = useState('');
  const [selectedCustomerId, setSelectedCustomerId] = useState('');
  const [loading, setLoading] = useState(false);

  const fetchData = async () => {
    try {
      const [plansRes, custRes] = await Promise.all([
        fetch('/api/memberships/plans').then(r => r.json()),
        fetch('/api/customers').then(r => r.json())
      ]);
      if (plansRes.success) setPlans(plansRes.data);
      if (custRes.success) setCustomers(custRes.data);
    } catch (e) {
      console.error(e);
    }
  };

  useEffect(() => {
    fetchData();
  }, []);

  const handleAssign = async (e) => {
    e.preventDefault();
    if (!selectedCustomerId || !selectedPlanId) {
      addToast('Please select customer and membership plan.', 'error');
      return;
    }
    setLoading(true);
    try {
      const res = await fetch('/api/memberships/assign', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          customer_id: selectedCustomerId,
          plan_id: selectedPlanId
        })
      }).then(r => r.json());

      if (res.success) {
        addToast(`Membership ${res.data.planName} assigned successfully!`, 'success');
        setShowAssignModal(false);
        refreshAll();
      } else {
        addToast(res.error || 'Failed to assign membership.', 'error');
      }
    } catch (err) {
      addToast(err.message, 'error');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="p-6 space-y-6">
      {/* Title */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h2 className="text-xl font-bold text-white flex items-center gap-2">
            <Award className="w-5 h-5 text-amber-400" />
            Memberships & Gaming Packages
          </h2>
          <p className="text-xs text-slate-400">
            Hour-based passes, gaming wallet deposits, and VIP discount tier subscriptions
          </p>
        </div>

        <button
          onClick={() => {
            setSelectedPlanId(plans[0]?.id || '');
            setSelectedCustomerId(customers[0]?.id || '');
            setShowAssignModal(true);
          }}
          className="px-4 py-2.5 rounded-xl bg-amber-500 hover:bg-amber-400 text-black font-bold text-xs shadow-lg shadow-amber-500/20 flex items-center gap-1.5 transition shrink-0"
        >
          <Plus className="w-4 h-4" />
          Assign Customer Plan
        </button>
      </div>

      {/* Available Plans Cards */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
        {plans.map((p, idx) => {
          const isGold = p.name.includes('Gold');
          const isPlat = p.name.includes('Platinum');

          return (
            <div
              key={p.id}
              className={`p-6 rounded-2xl bg-dark-850 border flex flex-col justify-between relative overflow-hidden transition hover:-translate-y-1 shadow-xl ${
                isPlat
                  ? 'border-violet-500/40 bg-gradient-to-b from-dark-850 to-violet-950/20'
                  : isGold
                  ? 'border-amber-500/40 bg-gradient-to-b from-dark-850 to-amber-950/20'
                  : 'border-slate-700/80'
              }`}
            >
              {isPlat && (
                <div className="absolute top-3 right-3 px-2 py-0.5 rounded-full bg-violet-500/20 text-violet-400 border border-violet-500/30 text-[10px] font-bold">
                  BEST VALUE
                </div>
              )}

              <div>
                <div className="flex items-center gap-2 text-xs font-bold text-slate-400 mb-1 uppercase tracking-wider">
                  <Sparkles className="w-4 h-4 text-cyan-400" />
                  {p.plan_type === 'hours' ? 'Hourly Pass' : 'Discount Plan'}
                </div>

                <h3 className="text-xl font-black text-white">{p.name}</h3>
                <div className="my-4">
                  <span className="text-3xl font-black font-mono text-cyan-400">{formatINR(p.price)}</span>
                  <span className="text-xs text-slate-400 ml-1.5">/ {p.validity_days} Days</span>
                </div>

                <ul className="space-y-2 text-xs text-slate-300 py-3 border-t border-slate-800">
                  <li className="flex items-center gap-2">
                    <CheckCircle className="w-4 h-4 text-emerald-400 shrink-0" />
                    <span>Includes <strong className="text-white">{p.total_hours} Hours</strong> of high-speed gaming</span>
                  </li>
                  <li className="flex items-center gap-2">
                    <CheckCircle className="w-4 h-4 text-emerald-400 shrink-0" />
                    <span><strong className="text-white">{p.discount_percent}% Discount</strong> on F&B and snacks</span>
                  </li>
                  <li className="flex items-center gap-2">
                    <CheckCircle className="w-4 h-4 text-emerald-400 shrink-0" />
                    <span>Valid across PS5, Xbox, and PC rigs</span>
                  </li>
                  <li className="flex items-center gap-2">
                    <CheckCircle className="w-4 h-4 text-emerald-400 shrink-0" />
                    <span>Auto-balance deduction at billing</span>
                  </li>
                </ul>
              </div>

              <button
                onClick={() => {
                  setSelectedPlanId(p.id);
                  setSelectedCustomerId(customers[0]?.id || '');
                  setShowAssignModal(true);
                }}
                className={`mt-4 w-full py-2.5 rounded-xl font-bold text-xs transition ${
                  isPlat
                    ? 'bg-violet-600 hover:bg-violet-500 text-white shadow-lg shadow-violet-600/20'
                    : isGold
                    ? 'bg-amber-500 hover:bg-amber-400 text-black shadow-lg shadow-amber-500/20'
                    : 'bg-dark-900 border border-slate-700 hover:bg-slate-800 text-white'
                }`}
              >
                Enroll Customer
              </button>
            </div>
          );
        })}
      </div>

      {/* Assign Modal */}
      {showAssignModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/80 backdrop-blur-sm animate-fadeIn">
          <div className="bg-dark-850 border border-slate-700/80 rounded-2xl w-full max-w-md shadow-2xl p-6 space-y-4">
            <div className="flex justify-between items-center pb-2 border-b border-slate-800">
              <h3 className="text-base font-bold text-white">Enroll Customer in Membership</h3>
              <button onClick={() => setShowAssignModal(false)} className="text-slate-400 hover:text-white">
                <X className="w-5 h-5" />
              </button>
            </div>

            <form onSubmit={handleAssign} className="space-y-4">
              <div>
                <label className="block text-xs font-semibold text-slate-300 uppercase tracking-wider mb-1">
                  Select Customer
                </label>
                <select
                  value={selectedCustomerId}
                  onChange={e => setSelectedCustomerId(e.target.value)}
                  className="w-full px-3.5 py-2.5 bg-dark-900 border border-slate-700 rounded-xl text-white text-xs"
                  required
                >
                  {customers.map(c => (
                    <option key={c.id} value={c.id}>
                      {c.full_name} ({c.mobile}) - Spend: {formatINR(c.total_spent)}
                    </option>
                  ))}
                </select>
              </div>

              <div>
                <label className="block text-xs font-semibold text-slate-300 uppercase tracking-wider mb-1">
                  Select Package
                </label>
                <select
                  value={selectedPlanId}
                  onChange={e => setSelectedPlanId(e.target.value)}
                  className="w-full px-3.5 py-2.5 bg-dark-900 border border-slate-700 rounded-xl text-white text-xs"
                  required
                >
                  {plans.map(p => (
                    <option key={p.id} value={p.id}>
                      {p.name} - {formatINR(p.price)} ({p.total_hours} hrs, {p.validity_days} days)
                    </option>
                  ))}
                </select>
              </div>

              <div className="flex justify-end gap-2 pt-3 border-t border-slate-800">
                <button
                  type="button"
                  onClick={() => setShowAssignModal(false)}
                  className="px-4 py-2 rounded-xl border border-slate-700 text-slate-300 text-xs"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  disabled={loading}
                  className="px-5 py-2 rounded-xl bg-amber-500 hover:bg-amber-400 text-black font-bold text-xs disabled:opacity-50"
                >
                  {loading ? 'Activating...' : 'Activate Membership'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
