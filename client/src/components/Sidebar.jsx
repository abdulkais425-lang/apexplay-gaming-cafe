import React, { useState, useRef, useEffect } from 'react';
import { useApp } from '../context/AppContext';
import {
  Gamepad2,
  Users,
  Package,
  CalendarDays,
  Trophy,
  UserCheck,
  Banknote,
  BarChart3,
  ChevronDown,
  ChevronRight,
  X
} from 'lucide-react';

export default function Sidebar({ activeTab, setActiveTab, onClose }) {
  const { settings, stations } = useApp();
  const businessName = settings?.name || 'Gaming Café';

  const [moreOpen, setMoreOpen] = useState(false);
  const moreRef = useRef(null);

  const moreItems = [
    { id: 'customers', label: 'Customers', icon: Users },
    { id: 'inventory', label: 'Products & Inventory', icon: Package },
    { id: 'bookings', label: 'Bookings', icon: CalendarDays },
    { id: 'tournaments', label: 'Tournaments', icon: Trophy },
    { id: 'staff', label: 'Staff Management', icon: UserCheck },
    { id: 'finance', label: 'Finance', icon: Banknote },
    { id: 'reports', label: 'Reports & Analytics', icon: BarChart3 }
  ];

  const isMoreActive = moreItems.some(item => item.id === activeTab);

  // Close More dropdown when clicking outside
  useEffect(() => {
    function handleClickOutside(event) {
      if (moreRef.current && !moreRef.current.contains(event.target)) {
        setMoreOpen(false);
      }
    }
    document.addEventListener('mousedown', handleClickOutside);
    return () => document.removeEventListener('mousedown', handleClickOutside);
  }, []);

  const handleSelectTab = (tabId) => {
    setActiveTab(tabId);
    setMoreOpen(false);
    if (onClose) onClose();
  };

  const playingCount = stations.filter(s => s.status === 'playing').length;

  return (
    <aside className="w-full lg:w-64 dark:bg-dark-950 bg-white border-r dark:border-slate-800 border-slate-200 flex flex-col h-screen select-none shrink-0 font-sans transition-colors duration-200">
      {/* Brand Header */}
      <div className="p-4 border-b dark:border-slate-800 border-slate-200 flex items-center justify-between gap-3">
        <div className="flex items-center gap-3 min-w-0">
          <div className="w-10 h-10 rounded-xl bg-gradient-to-br from-blue-600 to-indigo-600 flex items-center justify-center text-white shadow-md shadow-blue-500/20 shrink-0">
            <Gamepad2 className="w-6 h-6" />
          </div>
          <div className="min-w-0 flex-1">
            <h1 className="font-extrabold text-sm dark:text-white text-slate-900 tracking-tight truncate" title={businessName}>
              {businessName}
            </h1>
            <p className="text-[10px] text-blue-500 dark:text-blue-400 font-semibold tracking-wider uppercase">
              Gaming Café System
            </p>
          </div>
        </div>

        {/* Close Button on Mobile Drawer */}
        {onClose && (
          <button
            onClick={onClose}
            className="p-1.5 rounded-lg hover:bg-slate-100 dark:hover:bg-slate-800 text-slate-500 transition lg:hidden"
            aria-label="Close menu"
          >
            <X className="w-5 h-5" />
          </button>
        )}
      </div>

      {/* Main Navigation (Clean, uncluttered, operations + more dropdown) */}
      <div className="flex-1 overflow-y-auto p-3 space-y-2">
        {/* Primary: Operations */}
        <div>
          <button
            onClick={() => handleSelectTab('dashboard')}
            className={`w-full flex items-center justify-between px-3.5 py-2.5 rounded-xl font-bold text-sm transition ${
              activeTab === 'dashboard'
                ? 'bg-blue-600 text-white shadow-md shadow-blue-600/20'
                : 'text-slate-600 dark:text-slate-300 hover:bg-slate-100 dark:hover:bg-slate-800/80 hover:text-slate-900 dark:hover:text-white'
            }`}
          >
            <div className="flex items-center gap-3">
              <Gamepad2 className="w-5 h-5" />
              <span>Operations</span>
            </div>
            {playingCount > 0 && (
              <span className={`text-[11px] font-mono px-2 py-0.5 rounded-full ${
                activeTab === 'dashboard' ? 'bg-white/20 text-white' : 'bg-rose-500/10 text-rose-500 font-bold'
              }`}>
                {playingCount} Active
              </span>
            )}
          </button>
        </div>

        {/* More Dropdown (Click-to-open, not hover) */}
        <div ref={moreRef} className="relative">
          <button
            onClick={() => setMoreOpen(!moreOpen)}
            className={`w-full flex items-center justify-between px-3.5 py-2.5 rounded-xl font-bold text-sm transition ${
              isMoreActive
                ? 'bg-slate-100 dark:bg-slate-800/90 text-blue-600 dark:text-blue-400 border border-blue-500/30'
                : 'text-slate-600 dark:text-slate-300 hover:bg-slate-100 dark:hover:bg-slate-800/80 hover:text-slate-900 dark:hover:text-white'
            }`}
          >
            <div className="flex items-center gap-3">
              <span className="w-5 h-5 flex items-center justify-center font-black text-xs text-slate-400">
                &bull;&bull;&bull;
              </span>
              <span>More</span>
            </div>
            <ChevronDown className={`w-4 h-4 transition-transform duration-200 ${moreOpen ? 'rotate-180' : ''}`} />
          </button>

          {/* Expanded More Modules Menu */}
          {moreOpen && (
            <div className="mt-1.5 space-y-1 pl-3 border-l-2 border-slate-200 dark:border-slate-800 py-1 animate-fadeIn">
              {moreItems.map(item => {
                const Icon = item.icon;
                const isSelected = activeTab === item.id;
                return (
                  <button
                    key={item.id}
                    onClick={() => handleSelectTab(item.id)}
                    className={`w-full flex items-center gap-2.5 px-3 py-2 rounded-lg text-xs font-semibold transition ${
                      isSelected
                        ? 'bg-blue-600 text-white shadow-sm'
                        : 'text-slate-600 dark:text-slate-300 hover:bg-slate-100 dark:hover:bg-slate-800/60 hover:text-slate-900 dark:hover:text-white'
                    }`}
                  >
                    <Icon className="w-4 h-4 shrink-0" />
                    <span className="truncate">{item.label}</span>
                  </button>
                );
              })}
            </div>
          )}
        </div>
      </div>

      {/* Footer Info */}
      <div className="p-3 border-t dark:border-slate-800 border-slate-200 text-[11px] text-slate-400 dark:text-slate-500 flex items-center justify-between">
        <span>Gaming Café OS</span>
        <span className="font-mono">v2.0</span>
      </div>
    </aside>
  );
}
