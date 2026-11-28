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
  Crown
} from 'lucide-react';

export default function Sidebar({ activeTab, setActiveTab }) {
  const { stations, pendingOrders, subscription, openSubscriptionModal, settings } = useApp();

  const playingCount = stations.filter(s => s.status === 'playing').length;
  const billingRequiredCount = stations.filter(s => s.status === 'billing_required').length;

  const cafeName = settings?.name || 'ApexPlay';

  const daysRemaining = subscription?.daysRemaining ?? 365;
  const isExpired = subscription?.status === 'expired' || daysRemaining <= 0;
  // Only show warning if expiring within 1 month (30 days) or expired
  const showLicenseAlert = isExpired || daysRemaining <= 30;

  const navSections = [
    {
      title: 'Operations',
      items: [
        { id: 'dashboard', label: 'Live Dashboard', icon: LayoutDashboard },
        { id: 'stations', label: 'Gaming Stations', icon: Gamepad2, badge: stations.length },
        { id: 'sessions', label: 'Live Sessions', icon: Clock, badge: playingCount, badgeColor: 'bg-rose-500' },
        { id: 'pos', label: 'Billing / POS', icon: Receipt, badge: billingRequiredCount, badgeColor: 'bg-cyan-500' }
      ]
    },
    {
      title: 'Customers & Club',
      items: [
        { id: 'customers', label: 'Customers & CRM', icon: Users },
        { id: 'memberships', label: 'Memberships', icon: Award },
        { id: 'bookings', label: 'Bookings', icon: CalendarDays },
        { id: 'tournaments', label: 'Tournaments', icon: Trophy }
      ]
    },
    {
      title: 'Pantry & Cash Desk',
      items: [
        { id: 'inventory', label: 'Snacks & Stock', icon: Package },
        { id: 'cashier', label: 'Cash Drawer', icon: Banknote },
        { id: 'expenses', label: 'Shop Expenses', icon: TrendingDown },
        { id: 'income', label: 'Other Income', icon: TrendingUp }
      ]
    },
    {
      title: 'Admin & System',
      items: [
        { id: 'subscription', label: 'Subscription Details', icon: Crown, badge: `${daysRemaining}d`, badgeColor: 'bg-amber-500/80' },
        { id: 'staff', label: 'Staff Management', icon: UserCheck },
        { id: 'reports', label: 'Reports & Analytics', icon: BarChart3 },
        { id: 'logs', label: 'Activity Logs', icon: History },
        { id: 'settings', label: 'Settings & Branding', icon: Settings }
      ]
    }
  ];

  return (
    <aside className="w-64 bg-dark-950 border-r border-slate-800/80 flex flex-col h-screen select-none shrink-0 font-sans">
      {/* Brand Logo & Custom Café Name */}
      <div className="p-4 border-b border-slate-800/60 flex items-center gap-3">
        <div className="w-10 h-10 rounded-xl bg-gradient-to-br from-cyan-500 to-blue-600 flex items-center justify-center text-white shadow-lg shadow-cyan-500/25 shrink-0">
          <Gamepad2 className="w-6 h-6" />
        </div>
        <div className="min-w-0 flex-1">
          <div className="flex items-center gap-1.5">
            <h1 className="font-black text-sm text-white tracking-wide truncate" title={cafeName}>
              {cafeName}
            </h1>
          </div>
          <p className="text-[10px] text-cyan-400 font-medium tracking-wider uppercase">Gaming Café OS</p>
        </div>
      </div>

      {/* Grouped & Scannable Nav Menu */}
      <div className="flex-1 overflow-y-auto px-2.5 py-2 space-y-3 custom-scrollbar">
        {navSections.map((section) => (
          <div key={section.title} className="space-y-0.5">
            <div className="text-[10px] font-bold uppercase tracking-wider text-slate-500 px-3 py-1">
              {section.title}
            </div>
            {section.items.map((item) => {
              const Icon = item.icon;
              const isActive = activeTab === item.id;
              return (
                <button
                  key={item.id}
                  onClick={() => setActiveTab(item.id)}
                  className={`w-full flex items-center justify-between px-3 py-2 rounded-xl text-xs font-semibold transition-all ${
                    isActive
                      ? 'bg-gradient-to-r from-cyan-500/20 to-blue-500/10 text-cyan-400 border border-cyan-500/30 shadow-md shadow-cyan-500/5'
                      : 'text-slate-400 hover:text-white hover:bg-dark-900 border border-transparent'
                  }`}
                >
                  <div className="flex items-center gap-2.5 min-w-0">
                    <Icon className={`w-4 h-4 shrink-0 ${isActive ? 'text-cyan-400' : 'text-slate-400'}`} />
                    <span className="truncate">{item.label}</span>
                  </div>
                  {item.badge !== undefined && item.badge > 0 && (
                    <span className={`text-[10px] font-bold px-1.5 py-0.5 rounded-full text-white shrink-0 ${item.badgeColor || 'bg-slate-800 text-slate-300'}`}>
                      {item.badge}
                    </span>
                  )}
                </button>
              );
            })}
          </div>
        ))}
      </div>

      {/* License Warning: ONLY displayed if expiring within 1 month (30 days) or expired */}
      {showLicenseAlert && (
        <div className="px-3 pb-2 pt-1">
          <button
            onClick={openSubscriptionModal}
            className={`w-full p-2.5 rounded-2xl border text-left transition group shadow-md ${
              isExpired
                ? 'bg-rose-500/10 border-rose-500/30 text-rose-300 hover:bg-rose-500/20 animate-pulse'
                : 'bg-amber-500/10 border-amber-500/30 text-amber-300 hover:bg-amber-500/20'
            }`}
          >
            <div className="flex items-center justify-between text-xs mb-1">
              <span className="font-bold flex items-center gap-1.5">
                <Crown className="w-3.5 h-3.5 text-amber-400" />
                {isExpired ? 'License Expired' : 'Renew License'}
              </span>
              <span className="text-[10px] font-mono font-bold px-1.5 py-0.5 rounded bg-amber-500/20">
                {daysRemaining}d left
              </span>
            </div>
            <p className="text-[10px] text-slate-400">Click to renew subscription</p>
          </button>
        </div>
      )}

      {/* System info footer */}
      <div className="p-3 border-t border-slate-800/80 bg-dark-900/40 text-[11px] text-slate-500 flex items-center justify-between">
        <div className="flex items-center gap-1.5">
          <span className="w-2 h-2 rounded-full bg-emerald-500 animate-pulse" />
          <span>India Edition &bull; ₹ INR</span>
        </div>
        <span className="text-[10px] font-mono text-slate-400">v1.0 Pro</span>
      </div>
    </aside>
  );
}
