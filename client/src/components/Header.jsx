import React, { useState } from 'react';
import { useApp } from '../context/AppContext';
import {
  Edit3,
  Check,
  X,
  Sun,
  Moon,
  Menu,
  LogOut,
  User,
  Shield
} from 'lucide-react';

export default function Header({ activeTab = 'dashboard' }) {
  const {
    currentUser,
    logoutUser,
    settings,
    updateBusinessName,
    theme,
    toggleTheme,
    setMobileMenuOpen
  } = useApp();

  const businessName = settings?.name || 'Gaming Café';
  const [isEditing, setIsEditing] = useState(false);
  const [tempName, setTempName] = useState('');
  const [saving, setSaving] = useState(false);

  const getPageTitle = (tab) => {
    switch (tab) {
      case 'dashboard': return 'Operations';
      case 'customers': return 'Customers';
      case 'inventory': return 'Products & Inventory';
      case 'bookings': return 'Bookings';
      case 'tournaments': return 'Tournaments';
      case 'staff': return 'Staff Management';
      case 'finance': return 'Finance';
      case 'reports': return 'Reports & Analytics';
      case 'pos': return 'Billing & POS';
      default: return 'Operations';
    }
  };

  const handleOpenEdit = () => {
    if (currentUser?.role === 'owner' || currentUser?.role === 'manager' || !currentUser) {
      setTempName(businessName);
      setIsEditing(true);
    }
  };

  const handleSaveName = async (e) => {
    e.preventDefault();
    if (!tempName.trim()) return;
    setSaving(true);
    const success = await updateBusinessName(tempName.trim());
    setSaving(false);
    if (success) {
      setIsEditing(false);
    }
  };

  return (
    <header className="h-16 px-3 sm:px-6 dark:bg-dark-900 bg-white border-b dark:border-slate-800 border-slate-200 flex items-center justify-between shrink-0 select-none transition-colors duration-200 z-30">
      {/* Left: Mobile Drawer Trigger + Editable Business Name + Page Title */}
      <div className="flex items-center gap-3 sm:gap-6 min-w-0">
        {/* Mobile Hamburger Button */}
        <button
          onClick={() => setMobileMenuOpen(true)}
          className="lg:hidden p-2 rounded-xl dark:bg-dark-950 bg-slate-100 border dark:border-slate-800 border-slate-200 text-slate-700 dark:text-slate-300 hover:text-blue-500 transition shrink-0"
          aria-label="Open menu"
        >
          <Menu className="w-5 h-5" />
        </button>

        {/* Business Name (Top-Left Clickable & Editable) */}
        <div className="relative">
          {!isEditing ? (
            <button
              onClick={handleOpenEdit}
              className="group flex items-center gap-1.5 px-2.5 py-1.5 rounded-xl hover:bg-slate-100 dark:hover:bg-slate-800/80 transition text-left cursor-pointer border border-transparent hover:border-slate-300 dark:hover:border-slate-700"
              title="Click to change business name"
            >
              <span className="font-extrabold text-base sm:text-lg dark:text-white text-slate-900 tracking-tight truncate max-w-[150px] sm:max-w-[220px]">
                {businessName}
              </span>
              <Edit3 className="w-3.5 h-3.5 text-slate-400 group-hover:text-blue-500 transition shrink-0" />
            </button>
          ) : (
            /* Inline Edit Popover / Input */
            <form onSubmit={handleSaveName} className="flex items-center gap-1.5 animate-fadeIn">
              <input
                type="text"
                autoFocus
                value={tempName}
                onChange={e => setTempName(e.target.value)}
                placeholder="Enter café name..."
                className="px-2.5 py-1 text-sm font-bold rounded-lg border border-blue-500 dark:bg-dark-950 bg-white text-slate-900 dark:text-white focus:outline-none focus:ring-2 focus:ring-blue-500 w-44 sm:w-56"
              />
              <button
                type="submit"
                disabled={saving || !tempName.trim()}
                className="p-1.5 rounded-lg bg-blue-600 hover:bg-blue-500 text-white font-bold transition disabled:opacity-50"
                title="Save café name"
              >
                <Check className="w-4 h-4" />
              </button>
              <button
                type="button"
                onClick={() => setIsEditing(false)}
                className="p-1.5 rounded-lg bg-slate-200 dark:bg-slate-800 text-slate-600 dark:text-slate-300 hover:bg-slate-300 dark:hover:bg-slate-700 transition"
                title="Cancel"
              >
                <X className="w-4 h-4" />
              </button>
            </form>
          )}
        </div>

        {/* Vertical divider */}
        <div className="hidden md:block h-6 w-px bg-slate-200 dark:bg-slate-800 shrink-0" />

        {/* Current Page Title */}
        <div className="hidden md:block font-bold text-sm text-slate-500 dark:text-slate-400 uppercase tracking-wider">
          {getPageTitle(activeTab)}
        </div>
      </div>

      {/* Right Controls: Theme Switcher + User Profile Menu */}
      <div className="flex items-center gap-2 sm:gap-3 shrink-0">
        {/* Light / Dark Mode Theme Switcher */}
        <button
          onClick={toggleTheme}
          title={theme === 'dark' ? 'Switch to Light Mode' : 'Switch to Dark Mode'}
          className="p-2 sm:px-3 sm:py-2 rounded-xl dark:bg-dark-950 bg-slate-100 border dark:border-slate-800 border-slate-200 text-slate-600 dark:text-slate-300 hover:text-amber-500 dark:hover:text-amber-400 transition flex items-center gap-1.5 cursor-pointer"
          aria-label="Toggle theme"
        >
          {theme === 'dark' ? (
            <>
              <Sun className="w-4 h-4 text-amber-400" />
              <span className="text-xs font-semibold hidden sm:inline">Light</span>
            </>
          ) : (
            <>
              <Moon className="w-4 h-4 text-blue-600" />
              <span className="text-xs font-semibold hidden sm:inline">Dark</span>
            </>
          )}
        </button>

        {/* User Profile & Logout */}
        <div className="flex items-center gap-2 pl-2 sm:pl-3 border-l dark:border-slate-800 border-slate-200">
          <div className="text-right hidden sm:block">
            <span className="block text-xs font-bold dark:text-white text-slate-900 leading-tight truncate max-w-[120px]">
              {currentUser?.name || 'Staff User'}
            </span>
            <span className="block text-[10px] font-bold uppercase tracking-wider text-blue-500 dark:text-blue-400 font-mono">
              {currentUser?.role || 'Staff'}
            </span>
          </div>

          <button
            onClick={logoutUser}
            title="Log Out"
            className="p-2 sm:px-3 sm:py-2 rounded-xl dark:bg-dark-950 bg-slate-100 border dark:border-slate-800 border-slate-200 text-slate-500 hover:text-rose-500 hover:border-rose-500/50 hover:bg-rose-500/10 transition flex items-center gap-1.5 cursor-pointer"
          >
            <LogOut className="w-4 h-4 text-rose-500" />
            <span className="text-xs font-semibold text-rose-500 hidden md:inline">Log out</span>
          </button>
        </div>
      </div>
    </header>
  );
}
