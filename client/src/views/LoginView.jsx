import React, { useState } from 'react';
import { useApp } from '../context/AppContext';
import { Lock, Gamepad2, Mail, ArrowRight, Eye, EyeOff, Crown, Sun, Moon } from 'lucide-react';

export default function LoginView() {
  const { loginUser, addToast, settings, subscription, openSubscriptionModal, theme, toggleTheme } = useApp();
  const [email, setEmail] = useState('kais@gmail.com');
  const [password, setPassword] = useState('kais123');
  const [showPassword, setShowPassword] = useState(false);
  const [remember, setRemember] = useState(true);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');

  const cafeName = settings?.name || 'Gaming Café';

  const handlePasswordLogin = async (e) => {
    e.preventDefault();
    if (!email || !password) {
      setError('Please enter both email and password.');
      return;
    }
    setLoading(true);
    setError('');
    try {
      const res = await fetch('/api/staff/login', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ email: email.trim(), password })
      }).then(r => r.json());

      if (res.success && res.user) {
        addToast(`Welcome back, ${res.user.name}!`, 'success');
        loginUser(res.user, remember);
        setTimeout(() => {
          openSubscriptionModal();
        }, 350);
      } else {
        setError(res.error || 'Invalid email or password.');
      }
    } catch (err) {
      setError(err.message || 'Login connection failed.');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen w-full dark:bg-dark-950 bg-slate-100 flex flex-col items-center justify-center p-4 relative overflow-hidden font-sans select-none transition-colors duration-200">
      {/* Top Right Floating Theme Toggle */}
      <div className="absolute top-4 right-4 z-20">
        <button
          onClick={toggleTheme}
          title={theme === 'dark' ? 'Switch to Light Mode' : 'Switch to Dark Mode'}
          className="flex items-center gap-1.5 px-3 py-1.5 rounded-xl dark:bg-dark-900 bg-white border dark:border-slate-800 border-slate-200 shadow-sm text-xs font-semibold dark:text-slate-300 text-slate-700 hover:text-amber-500 transition"
        >
          {theme === 'dark' ? (
            <>
              <Sun className="w-4 h-4 text-amber-400" />
              <span>Light Mode</span>
            </>
          ) : (
            <>
              <Moon className="w-4 h-4 text-cyan-600" />
              <span>Dark Mode</span>
            </>
          )}
        </button>
      </div>

      {/* Background Cyber Glowing Orbs (in dark mode) */}
      <div className="dark:block hidden absolute top-1/4 -left-32 w-96 h-96 bg-cyan-500/10 rounded-full blur-3xl pointer-events-none" />
      <div className="dark:block hidden absolute bottom-1/4 -right-32 w-96 h-96 bg-purple-500/10 rounded-full blur-3xl pointer-events-none" />

      {/* Main Login Card */}
      <div className="w-full max-w-md dark:bg-dark-900 bg-white border dark:border-slate-800/80 border-slate-200 rounded-3xl shadow-2xl p-6 sm:p-8 relative z-10 backdrop-blur-xl transition-colors duration-200">
        {/* Brand Header */}
        <div className="text-center mb-6">
          <div className="inline-flex items-center justify-center w-16 h-16 rounded-2xl bg-gradient-to-tr from-cyan-500 to-blue-600 text-white shadow-lg shadow-cyan-500/20 mb-3">
            <Gamepad2 className="w-9 h-9" />
          </div>
          <h1 className="text-2xl font-black tracking-wider dark:text-white text-slate-900">
            {cafeName}
          </h1>
          <p className="text-xs dark:text-slate-400 text-slate-500 mt-1 uppercase tracking-widest font-semibold">
            Gaming Café Management System
          </p>
        </div>

        {/* Expired Subscription Notice: ONLY if subscription ended */}
        {(subscription?.status === 'expired' || (subscription?.daysRemaining ?? 365) <= 0) && (
          <div className="mb-5 p-3.5 rounded-2xl bg-rose-500/10 border border-rose-500/30 text-rose-500 dark:text-rose-300 text-xs text-center">
            <p className="font-bold flex items-center justify-center gap-1.5 mb-1">
              <Crown className="w-4 h-4 text-amber-400" />
              Annual License Expired
            </p>
            <p className="text-[11px] dark:text-slate-300 text-slate-600 mb-2">
              Please renew your 1-Year license to access the management dashboard.
            </p>
            <button
              type="button"
              onClick={openSubscriptionModal}
              className="px-3.5 py-1.5 rounded-xl bg-amber-500 hover:bg-amber-400 text-dark-950 font-bold text-xs transition shadow-md"
            >
              Renew via UPI QR Code
            </button>
          </div>
        )}

        {/* Quick Demo Helper Box */}
        <div className="p-3 mb-5 rounded-2xl dark:bg-gradient-to-r dark:from-cyan-500/10 dark:to-blue-500/10 bg-cyan-50/80 border dark:border-cyan-500/30 border-cyan-200 flex items-center justify-between">
          <div>
            <span className="block text-xs font-bold dark:text-white text-slate-900 flex items-center gap-1.5">
              <Crown className="w-3.5 h-3.5 text-amber-500" />
              Owner Account:
            </span>
            <span className="block text-[11px] dark:text-cyan-300 text-cyan-700 font-mono mt-0.5">
              kais@gmail.com &bull; pass: kais123
            </span>
          </div>
          <button
            type="button"
            onClick={() => { setEmail('kais@gmail.com'); setPassword('kais123'); setError(''); }}
            className="px-2.5 py-1 rounded-lg bg-cyan-500 hover:bg-cyan-400 text-dark-950 font-bold text-[11px] transition shadow"
          >
            Auto-Fill
          </button>
        </div>

        {/* Error Alert */}
        {error && (
          <div className="mb-4 p-3 rounded-xl bg-rose-500/10 border border-rose-500/30 text-rose-500 text-xs flex items-center gap-2 animate-shake">
            <Lock className="w-4 h-4 shrink-0" />
            <span>{error}</span>
          </div>
        )}

        {/* Pure Email & Password Login Form */}
        <form onSubmit={handlePasswordLogin} className="space-y-4">
          <div>
            <label className="block text-xs font-semibold dark:text-slate-300 text-slate-700 mb-1.5">Staff Email</label>
            <div className="relative">
              <input
                type="email"
                required
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                placeholder="kais@gmail.com"
                className="w-full pl-10 pr-4 py-2.5 rounded-xl dark:bg-dark-950 bg-slate-50 border dark:border-slate-800 border-slate-300 dark:text-white text-slate-900 text-sm focus:border-cyan-500 focus:outline-none transition"
              />
              <Mail className="w-4 h-4 text-slate-400 absolute left-3.5 top-3" />
            </div>
          </div>

          <div>
            <label className="block text-xs font-semibold dark:text-slate-300 text-slate-700 mb-1.5">Password</label>
            <div className="relative">
              <input
                type={showPassword ? 'text' : 'password'}
                required
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                placeholder="Enter password (default: kais123)"
                className="w-full pl-10 pr-10 py-2.5 rounded-xl dark:bg-dark-950 bg-slate-50 border dark:border-slate-800 border-slate-300 dark:text-white text-slate-900 text-sm focus:border-cyan-500 focus:outline-none transition"
              />
              <Lock className="w-4 h-4 text-slate-400 absolute left-3.5 top-3" />
              <button
                type="button"
                onClick={() => setShowPassword(!showPassword)}
                className="absolute right-3.5 top-3 text-slate-400 hover:text-slate-700 dark:hover:text-white"
              >
                {showPassword ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
              </button>
            </div>
          </div>

          <div className="flex items-center justify-between text-xs dark:text-slate-400 text-slate-600 py-1">
            <label className="flex items-center gap-2 cursor-pointer">
              <input
                type="checkbox"
                checked={remember}
                onChange={(e) => setRemember(e.target.checked)}
                className="rounded border-slate-400 dark:border-slate-700 bg-transparent text-cyan-500 focus:ring-0"
              />
              Remember on this device
            </label>
            <span className="text-[11px] text-slate-500 font-mono">Password: kais123</span>
          </div>

          <button
            type="submit"
            disabled={loading}
            className="w-full py-3 rounded-xl bg-gradient-to-r from-cyan-500 to-blue-600 hover:from-cyan-400 hover:to-blue-500 text-white text-sm font-bold shadow-lg shadow-cyan-500/25 transition flex items-center justify-center gap-2 disabled:opacity-50 active:scale-95 cursor-pointer"
          >
            {loading ? 'Authenticating...' : 'Sign In to Terminal'}
            <ArrowRight className="w-4 h-4" />
          </button>
        </form>
      </div>

      {/* Customer Tracking Notice */}
      <div className="mt-6 text-center text-xs dark:text-slate-500 text-slate-600 relative z-10">
        Customer live tracking?{' '}
        <a href="/live" className="text-cyan-500 hover:underline font-semibold">
          Open Public Customer Lounge Kiosk (/live)
        </a>
      </div>
    </div>
  );
}
