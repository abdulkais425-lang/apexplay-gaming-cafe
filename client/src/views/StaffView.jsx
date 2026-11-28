import React, { useState, useEffect } from 'react';
import { useApp } from '../context/AppContext';
import { formatINR, formatDateTime } from '../utils/formatters';
import { UserCheck, Shield, Clock, Plus, CheckCircle, KeyRound } from 'lucide-react';

export default function StaffView() {
  const { currentUser, setModalState } = useApp();
  const [shifts, setShifts] = useState([]);

  useEffect(() => {
    fetch('/api/activity-logs?limit=50')
      .then(r => r.json())
      .then(res => {
        // We can inspect shift logs
      });
  }, []);

  const staffMembers = [
    { id: 'user_owner', name: 'Vikram Malhotra', role: 'owner', email: 'owner@apexplay.in', pin: '1111', permissions: 'Full System Access, Financials, Refunds, Settings' },
    { id: 'user_manager', name: 'Rahul Sharma', role: 'admin', email: 'manager@apexplay.in', pin: '2222', permissions: 'Station Mgmt, Billing, Customers, Inventory, Shifts' },
    { id: 'user_cashier', name: 'Ananya Roy', role: 'cashier', email: 'cashier@apexplay.in', pin: '3333', permissions: 'Start/Stop Timers, Add Snacks, Cashier Register, POS' }
  ];

  return (
    <div className="p-6 space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h2 className="text-xl font-bold text-white flex items-center gap-2">
            <UserCheck className="w-5 h-5 text-cyan-400" />
            Staff & Employee Management
          </h2>
          <p className="text-xs text-slate-400">
            Role-based access control (RBAC), shift schedules, and cashier authorizations
          </p>
        </div>

        <button
          onClick={() => setModalState(prev => ({ ...prev, staffPinModalOpen: true }))}
          className="px-4 py-2.5 rounded-xl bg-cyan-500 hover:bg-cyan-400 text-white font-bold text-xs shadow-lg shadow-cyan-500/20 flex items-center gap-1.5 transition"
        >
          <KeyRound className="w-4 h-4" />
          Switch Active Cashier / PIN
        </button>
      </div>

      {/* Staff Accounts Grid */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
        {staffMembers.map(staff => {
          const isCurrent = currentUser?.id === staff.id;
          return (
            <div
              key={staff.id}
              className={`p-6 rounded-2xl bg-dark-850 border transition shadow-xl ${
                isCurrent ? 'border-cyan-500 bg-cyan-950/10' : 'border-slate-800'
              }`}
            >
              <div className="flex items-center justify-between mb-4">
                <div className="w-12 h-12 rounded-2xl bg-dark-900 border border-slate-700 flex items-center justify-center font-bold text-white text-lg font-mono">
                  {staff.name.split(' ').map(n => n[0]).join('')}
                </div>
                <span className={`px-2.5 py-1 rounded-full text-[10px] font-bold uppercase tracking-wider ${
                  staff.role === 'owner' ? 'bg-amber-500/20 text-amber-300 border border-amber-500/30' :
                  staff.role === 'admin' ? 'bg-cyan-500/20 text-cyan-300 border border-cyan-500/30' :
                  'bg-emerald-500/20 text-emerald-300 border border-emerald-500/30'
                }`}>
                  {staff.role}
                </span>
              </div>

              <h3 className="text-lg font-black text-white">{staff.name}</h3>
              <p className="text-xs text-slate-400 mb-3">{staff.email}</p>

              <div className="p-3 rounded-xl bg-dark-900 border border-slate-800 space-y-1.5 text-xs">
                <div className="flex justify-between text-slate-400">
                  <span>Quick PIN Code:</span>
                  <span className="font-mono font-bold text-cyan-400">{staff.pin}</span>
                </div>
                <div className="pt-1.5 border-t border-slate-800 text-[11px] text-slate-400 leading-relaxed">
                  <span className="font-semibold text-slate-300 block mb-0.5">Permissions:</span>
                  {staff.permissions}
                </div>
              </div>

              {isCurrent ? (
                <div className="mt-4 py-2 px-3 rounded-xl bg-cyan-500/10 border border-cyan-500/30 text-cyan-400 text-xs font-bold text-center">
                  &bull; Currently Signed In &bull;
                </div>
              ) : (
                <button
                  onClick={() => setModalState(prev => ({ ...prev, staffPinModalOpen: true }))}
                  className="mt-4 w-full py-2 rounded-xl border border-slate-700 text-slate-300 hover:text-white hover:bg-slate-800 text-xs font-semibold transition"
                >
                  Switch to {staff.name.split(' ')[0]}
                </button>
              )}
            </div>
          );
        })}
      </div>

      {/* Role Permissions Matrix */}
      <div className="p-6 rounded-2xl bg-dark-850 border border-slate-800 shadow-xl space-y-3">
        <h3 className="text-sm font-bold uppercase tracking-wider text-slate-300">
          Role-Based Access Control (RBAC) Matrix
        </h3>
        <div className="overflow-x-auto text-xs">
          <table className="w-full text-left">
            <thead className="border-b border-slate-800 text-slate-400 uppercase font-semibold">
              <tr>
                <th className="py-2.5 px-3">System Capability</th>
                <th className="py-2.5 px-3">Owner</th>
                <th className="py-2.5 px-3">Admin / Manager</th>
                <th className="py-2.5 px-3">Staff / Cashier</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-800/60 text-slate-300">
              <tr>
                <td className="py-2.5 px-3">Start, Pause, Resume & Stop Gaming Timers</td>
                <td className="py-2.5 px-3 text-emerald-400 font-bold">Yes</td>
                <td className="py-2.5 px-3 text-emerald-400 font-bold">Yes</td>
                <td className="py-2.5 px-3 text-emerald-400 font-bold">Yes</td>
              </tr>
              <tr>
                <td className="py-2.5 px-3">Add F&B Snacks / Drinks to Sessions</td>
                <td className="py-2.5 px-3 text-emerald-400 font-bold">Yes</td>
                <td className="py-2.5 px-3 text-emerald-400 font-bold">Yes</td>
                <td className="py-2.5 px-3 text-emerald-400 font-bold">Yes</td>
              </tr>
              <tr>
                <td className="py-2.5 px-3">Generate Tax Invoices & Thermal Receipts</td>
                <td className="py-2.5 px-3 text-emerald-400 font-bold">Yes</td>
                <td className="py-2.5 px-3 text-emerald-400 font-bold">Yes</td>
                <td className="py-2.5 px-3 text-emerald-400 font-bold">Yes</td>
              </tr>
              <tr>
                <td className="py-2.5 px-3">Stock Adjustments & Restock Purchase</td>
                <td className="py-2.5 px-3 text-emerald-400 font-bold">Yes</td>
                <td className="py-2.5 px-3 text-emerald-400 font-bold">Yes</td>
                <td className="py-2.5 px-3 text-slate-500">View Only</td>
              </tr>
              <tr>
                <td className="py-2.5 px-3">Process Refunds & Cancellation Authorization</td>
                <td className="py-2.5 px-3 text-emerald-400 font-bold">Yes (Authorized)</td>
                <td className="py-2.5 px-3 text-slate-500">Requires Approval</td>
                <td className="py-2.5 px-3 text-slate-500">No</td>
              </tr>
              <tr>
                <td className="py-2.5 px-3">Business Settings & GSTIN Configuration</td>
                <td className="py-2.5 px-3 text-emerald-400 font-bold">Full Access</td>
                <td className="py-2.5 px-3 text-slate-500">No</td>
                <td className="py-2.5 px-3 text-slate-500">No</td>
              </tr>
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
}
