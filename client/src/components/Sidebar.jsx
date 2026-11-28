import React from 'react';
import { useApp } from '../context/AppContext';
import {
  LayoutDashboard,
  Gamepad2,
  Clock,
  Receipt,
  Users,
  Award,
  CalendarDays,
  Package,
  Trophy,
  UserCheck,
  TrendingDown,
  TrendingUp,
  BarChart3,
  Banknote,
  History,
  Settings,
  Sparkles,
  Crown
} from 'lucide-react';

export default function Sidebar({ activeTab, setActiveTab }) {
  const { stations, pendingOrders, subscription, openSubscriptionModal } = useApp();

  const playingCount = stations.filter(s => s.status === 'playing').length;
  const billingRequiredCount = stations.filter(s => s.status === 'billing_required').length;

  const navItems = [
    { id: 'dashboard', label: 'Live Dashboard', icon: LayoutDashboard },
    { id: 'stations', label: 'Gaming Stations', icon: Gamepad2, badge: stations.length },
    { id: 'sessions', label: 'Live Sessions', icon: Clock, badge: playingCount, badgeColor: 'bg-rose-500' },
    { id: 'pos', label: 'Billing / POS', icon: Receipt, badge: billingRequiredCount, badgeColor: 'bg-cyan-500' },
    { id: 'customers', label: 'Customers & CRM', icon: Users },
    { id: 'memberships', label: 'Memberships', icon: Award },
    { id: 'bookings', label: 'Bookings', icon: CalendarDays },
    { id: 'inventory', label: 'Products & Stock', icon: Package },
    { id: 'tournaments', label: 'Tournaments', icon: Trophy },
    { id: 'staff', label: 'Staff Management', icon: UserCheck },
    { id: 'expenses', label: 'Expenses', icon: TrendingDown },
    { id: 'income', label: 'Additional Income', icon: TrendingUp },
    { id: 'reports', label: 'Reports & Analytics', icon: BarChart3 },
    { id: 'cashier', label: 'Cash Register', icon: Banknote },
    { id: 'logs', label: 'Activity Logs', icon: History },
    { id: 'settings', label: 'Settings', icon: Settings }
  ];

  return (
    <aside className="w-64 bg-dark-950 border-r border-slate-800/80 flex flex-col h-screen select-none shrink-0">
      {/* Brand Logo */}
      <div className="p-5 border-b border-slate-800/60 flex items-center gap-3">
        <div className="w-10 h-10 rounded-xl bg-gradient-to-br from-cyan-500 to-blue-600 flex items-center justify-center text-white shadow-lg shadow-cyan-500/25">
          <Gamepad2 className="w-6 h-6" />
        </div>
        <div>
          <div className="flex items-center gap-1.5">
            <h1 className="font-black text-lg text-white tracking-wider font-mono">APEX<span className="text-cyan-400">PLAY</span></h1>
            <span className="text-[10px] font-bold px-1.5 py-0.5 rounded bg-cyan-500/20 text-cyan-400 border border-cyan-500/30">OS</span>
          </div>
          <p className="text-[10px] text-slate-400 font-medium">Gaming Café Management</p>
        </div>
      </div>

      {/* Nav Menu */}
      <div className="flex-1 overflow-y-auto p-3 space-y-1">
        {navItems.map(item => {
          const Icon = item.icon;
          const isActive = activeTab === item.id;
          return (
            <button
              key={item.id}
              onClick={() => setActiveTab(item.id)}
              className={`w-full flex items-center justify-between px-3.5 py-2.5 rounded-xl text-xs font-semibold transition-all ${
                isActive
                  ? 'bg-gradient-to-r from-cyan-500/20 to-blue-500/10 text-cyan-400 border border-cyan-500/30 shadow-md shadow-cyan-500/5'
                  : 'text-slate-400 hover:text-white hover:bg-dark-900 border border-transparent'
              }`}
            >
              <div className="flex items-center gap-3">
                <Icon className={`w-4 h-4 ${isActive ? 'text-cyan-400' : 'text-slate-400'}`} />
                <span>{item.label}</span>
              </div>
              {item.badge !== undefined && item.badge > 0 && (
                <span className={`text-[10px] font-bold px-1.5 py-0.5 rounded-full text-white ${item.badgeColor || 'bg-slate-700'}`}>
                  {item.badge}
                </span>
              )}
            </button>
          );
        })}
      </div>

      {/* License Subscription Status Card */}
      <div className="px-3 pb-2 pt-1">
        <button
          onClick={openSubscriptionModal}
          className="w-full p-2.5 rounded-2xl bg-gradient-to-r from-amber-500/10 via-dark-850 to-amber-600/10 border border-amber-500/25 hover:border-amber-500/50 text-left transition group shadow-md"
        >
          <div className="flex items-center justify-between text-xs mb-1">
            <span className="font-bold text-amber-300 flex items-center gap-1.5">
              <Crown className="w-3.5 h-3.5 text-amber-400" />
              Annual License
            </span>
            <span className="text-[10px] font-mono font-bold text-emerald-400 px-1.5 py-0.5 rounded bg-emerald-500/15">
              {subscription?.daysRemaining ?? 365}d left
            </span>
          </div>
          <p className="text-[10px] text-slate-400">₹10,000/yr &bull; Click to renew or view</p>
        </button>
      </div>

      {/* System info footer */}
      <div className="p-3.5 border-t border-slate-800/80 bg-dark-900/40 text-[11px] text-slate-500 flex items-center justify-between">
        <div className="flex items-center gap-1.5">
          <span className="w-2 h-2 rounded-full bg-emerald-500 animate-pulse" />
          <span>India Edition &bull; ₹ INR</span>
        </div>
        <span className="text-[10px] font-mono text-slate-400">v1.0 Pro</span>
      </div>
    </aside>
  );
}
