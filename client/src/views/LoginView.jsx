import React, { useState } from 'react';
import { useApp } from '../context/AppContext';
import { Lock, Gamepad2, Shield, User, KeyRound, ArrowRight, Eye, EyeOff, Sparkles, Crown } from 'lucide-react';

export default function LoginView() {
  const { loginUser, addToast, settings, subscription, openSubscriptionModal } = useApp();
  const [mode, setMode] = useState('password'); // Default to Email login for Kais
  const [pin, setPin] = useState('');
  const [email, setEmail] = useState('kais@gmail.com');
  const [password, setPassword] = useState('kais123');
  const [showPassword, setShowPassword] = useState(false);
  const [remember, setRemember] = useState(true);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');

  const handleDigit = (digit) => {
    if (pin.length < 4) {
      const nextPin = pin + digit;
      setPin(nextPin);
      setError('');
      if (nextPin.length === 4) {
        submitPin(nextPin);
      }
    }
  };

  const submitPin = async (enteredPin) => {
    setLoading(true);
    setError('');
    try {
      const res = await fetch('/api/staff/login', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ pin_code: enteredPin })
      }).then(r => r.json());

      if (res.success && res.user) {
        addToast(`Welcome back, ${res.user.name} (${res.user.role.toUpperCase()})!`, 'success');
        loginUser(res.user, remember);
        setTimeout(() => {
          openSubscriptionModal();
        }, 350);
      } else {
        setError(res.error || 'Invalid PIN code. Please try again.');
        setPin('');
      }
    } catch (err) {
      setError(err.message || 'Login connection failed.');
      setPin('');
    } finally {
      setLoading(false);
    }
  };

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
      setError(err.message || 'Login failed.');
    } finally {
      setLoading(false);
    }
  };

  const quickDemoLogin = (pinCode) => {
    setPin(pinCode);
    submitPin(pinCode);
  };

  return (
    <div className="min-h-screen w-full bg-dark-950 flex flex-col items-center justify-center p-4 relative overflow-hidden font-sans">
      {/* Background Cyber Glowing Orbs */}
      <div className="absolute top-1/4 -left-32 w-96 h-96 bg-cyan-500/10 rounded-full blur-3xl pointer-events-none" />
      <div className="absolute bottom-1/4 -right-32 w-96 h-96 bg-purple-500/10 rounded-full blur-3xl pointer-events-none" />

      {/* Main Login Card */}
      <div className="w-full max-w-md bg-dark-900 border border-slate-800/80 rounded-3xl shadow-2xl p-8 relative z-10 backdrop-blur-xl">
        {/* Brand Header */}
        <div className="text-center mb-6">
          <div className="inline-flex items-center justify-center w-16 h-16 rounded-2xl bg-gradient-to-tr from-cyan-500 to-blue-600 text-white shadow-lg shadow-cyan-500/20 mb-3">
            <Gamepad2 className="w-9 h-9" />
          </div>
          <h1 className="text-2xl font-black tracking-wider text-white flex items-center justify-center gap-2">
            {settings?.name || 'APEXPLAY'}
          </h1>
          <p className="text-xs text-slate-400 mt-1 uppercase tracking-widest font-semibold">
            Gaming Café Management System
          </p>
        </div>

        {/* Expired Subscription Notice: ONLY if subscription ended */}
        {(subscription?.status === 'expired' || (subscription?.daysRemaining ?? 365) <= 0) && (
          <div className="mb-5 p-3 rounded-2xl bg-rose-500/10 border border-rose-500/30 text-rose-300 text-xs text-center">
            <p className="font-bold flex items-center justify-center gap-1.5 mb-1">
              <Crown className="w-4 h-4 text-amber-400" />
              Annual License Expired
            </p>
            <p className="text-[11px] text-slate-300 mb-2">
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

        {/* Tab Toggle: Quick PIN vs Email Password */}
        <div className="flex bg-dark-950 p-1 rounded-2xl border border-slate-800 mb-6">
          <button
            type="button"
            onClick={() => { setMode('pin'); setError(''); }}
            className={`flex-1 py-2 text-xs font-bold rounded-xl transition flex items-center justify-center gap-1.5 ${
              mode === 'pin' ? 'bg-cyan-500 text-dark-950 shadow-md' : 'text-slate-400 hover:text-white'
            }`}
          >
            <KeyRound className="w-3.5 h-3.5" />
            Staff Quick PIN
          </button>
          <button
            type="button"
            onClick={() => { setMode('password'); setError(''); }}
            className={`flex-1 py-2 text-xs font-bold rounded-xl transition flex items-center justify-center gap-1.5 ${
              mode === 'password' ? 'bg-cyan-500 text-dark-950 shadow-md' : 'text-slate-400 hover:text-white'
            }`}
          >
            <User className="w-3.5 h-3.5" />
            Email Login
          </button>
        </div>

        {/* Error Alert */}
        {error && (
          <div className="mb-4 p-3 rounded-xl bg-rose-500/10 border border-rose-500/30 text-rose-400 text-xs flex items-center gap-2 animate-shake">
            <Lock className="w-4 h-4 shrink-0" />
            <span>{error}</span>
          </div>
        )}

        {/* MODE 1: Quick 4-Digit Staff PIN Pad */}
        {mode === 'pin' && (
          <div>
            <div className="text-center mb-4">
              <p className="text-xs text-slate-400">Enter your 4-digit Staff PIN</p>
              {/* PIN Dots Display */}
              <div className="flex justify-center gap-3 my-4">
                {[0, 1, 2, 3].map((i) => (
                  <div
                    key={i}
                    className={`w-4 h-4 rounded-full border transition-all duration-200 ${
                      i < pin.length
                        ? 'bg-cyan-400 border-cyan-400 scale-125 shadow-lg shadow-cyan-500/50'
                        : 'border-slate-700 bg-dark-950'
                    }`}
                  />
                ))}
              </div>
            </div>

            {/* Touch/Mouse Keypad */}
            <div className="grid grid-cols-3 gap-2.5 max-w-[240px] mx-auto mb-6">
              {[1, 2, 3, 4, 5, 6, 7, 8, 9].map((num) => (
                <button
                  key={num}
                  type="button"
                  disabled={loading}
                  onClick={() => handleDigit(num)}
                  className="h-13 rounded-2xl bg-dark-950 border border-slate-800 text-white font-bold text-xl hover:border-cyan-500/50 hover:bg-cyan-500/10 active:scale-95 transition shadow-sm"
                >
                  {num}
                </button>
              ))}
              <button
                type="button"
                onClick={() => setPin('')}
                className="h-13 rounded-2xl bg-dark-950 border border-slate-800 text-slate-400 text-xs font-bold hover:text-white transition"
              >
                Clear
              </button>
              <button
                type="button"
                disabled={loading}
                onClick={() => handleDigit(0)}
                className="h-13 rounded-2xl bg-dark-950 border border-slate-800 text-white font-bold text-xl hover:border-cyan-500/50 hover:bg-cyan-500/10 active:scale-95 transition"
              >
                0
              </button>
              <button
                type="button"
                onClick={() => setPin((prev) => prev.slice(0, -1))}
                className="h-13 rounded-2xl bg-dark-950 border border-slate-800 text-slate-400 text-xs font-bold hover:text-white transition"
              >
                ⌫
              </button>
            </div>

            {/* Quick Demo Staff Logins */}
            <div className="pt-4 border-t border-slate-800/80">
              <span className="block text-[11px] font-semibold text-slate-400 text-center mb-2.5">
                Quick One-Click Demo Access:
              </span>
              <div className="grid grid-cols-4 gap-1.5">
                <button
                  type="button"
                  onClick={() => quickDemoLogin('1234')}
                  className="py-2 px-1 rounded-xl bg-purple-500/10 border border-purple-500/20 hover:bg-purple-500/20 text-purple-300 text-[11px] font-bold transition flex flex-col items-center"
                >
                  <span>👑 Kais</span>
                  <span className="font-mono text-[10px] text-slate-400 font-normal">PIN: 1234</span>
                </button>
                <button
                  type="button"
                  onClick={() => quickDemoLogin('1111')}
                  className="py-2 px-1 rounded-xl bg-amber-500/10 border border-amber-500/20 hover:bg-amber-500/20 text-amber-300 text-[11px] font-bold transition flex flex-col items-center"
                >
                  <span>👑 Owner</span>
                  <span className="font-mono text-[10px] text-slate-400 font-normal">PIN: 1111</span>
                </button>
                <button
                  type="button"
                  onClick={() => quickDemoLogin('2222')}
                  className="py-2 px-1 rounded-xl bg-cyan-500/10 border border-cyan-500/20 hover:bg-cyan-500/20 text-cyan-300 text-[11px] font-bold transition flex flex-col items-center"
                >
                  <span>🛡️ Mgr</span>
                  <span className="font-mono text-[10px] text-slate-400 font-normal">PIN: 2222</span>
                </button>
                <button
                  type="button"
                  onClick={() => quickDemoLogin('3333')}
                  className="py-2 px-1 rounded-xl bg-emerald-500/10 border border-emerald-500/20 hover:bg-emerald-500/20 text-emerald-300 text-[11px] font-bold transition flex flex-col items-center"
                >
                  <span>💵 Cashier</span>
                  <span className="font-mono text-[10px] text-slate-400 font-normal">PIN: 3333</span>
                </button>
              </div>
            </div>
          </div>
        )}

        {/* MODE 2: Email & Password Login */}
        {mode === 'password' && (
          <form onSubmit={handlePasswordLogin} className="space-y-4">
            <div className="p-3 rounded-2xl bg-gradient-to-r from-cyan-500/10 to-blue-500/10 border border-cyan-500/30 flex items-center justify-between">
              <div>
                <span className="block text-xs font-bold text-white flex items-center gap-1.5">
                  <Crown className="w-3.5 h-3.5 text-amber-400" />
                  Owner Login (Kais):
                </span>
                <span className="block text-[11px] text-cyan-300 font-mono mt-0.5">
                  kais@gmail.com • pass: kais123
                </span>
              </div>
              <button
                type="button"
                onClick={() => { setEmail('kais@gmail.com'); setPassword('kais123'); }}
                className="px-2.5 py-1 rounded-lg bg-cyan-500 hover:bg-cyan-400 text-dark-950 font-bold text-[11px] transition shadow"
              >
                Auto-Fill
              </button>
            </div>

            <div>
              <label className="block text-xs font-semibold text-slate-300 mb-1.5">Staff Email</label>
              <input
                type="email"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                placeholder="owner@apexplay.in"
                className="w-full px-4 py-2.5 rounded-xl bg-dark-950 border border-slate-800 text-white text-sm focus:border-cyan-400 focus:outline-none transition"
              />
            </div>

            <div>
              <label className="block text-xs font-semibold text-slate-300 mb-1.5">Password</label>
              <div className="relative">
                <input
                  type={showPassword ? 'text' : 'password'}
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  placeholder="Enter password (default: apex2026)"
                  className="w-full px-4 py-2.5 rounded-xl bg-dark-950 border border-slate-800 text-white text-sm focus:border-cyan-400 focus:outline-none transition pr-10"
                />
                <button
                  type="button"
                  onClick={() => setShowPassword(!showPassword)}
                  className="absolute right-3 top-3 text-slate-400 hover:text-white"
                >
                  {showPassword ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
                </button>
              </div>
            </div>

            <div className="flex items-center justify-between text-xs text-slate-400 py-1">
              <label className="flex items-center gap-2 cursor-pointer">
                <input
                  type="checkbox"
                  checked={remember}
                  onChange={(e) => setRemember(e.target.checked)}
                  className="rounded border-slate-700 bg-dark-950 text-cyan-400 focus:ring-0"
                />
                Remember on this device
              </label>
              <span className="text-[11px] text-slate-400 font-mono">Default: apex2026</span>
            </div>

            <button
              type="submit"
              disabled={loading}
              className="w-full py-3 rounded-xl bg-gradient-to-r from-cyan-500 to-blue-600 hover:from-cyan-400 hover:to-blue-500 text-white text-sm font-bold shadow-lg shadow-cyan-500/25 transition flex items-center justify-center gap-2 disabled:opacity-50"
            >
              {loading ? 'Authenticating...' : 'Sign In to Terminal'}
              <ArrowRight className="w-4 h-4" />
            </button>
          </form>
        )}
      </div>

      {/* Customer Tracking Notice */}
      <div className="mt-6 text-center text-xs text-slate-400 relative z-10">
        Customer live tracking?{' '}
        <a href="/live" className="text-cyan-400 hover:underline font-semibold">
          Open Public Customer Lounge Kiosk (/live)
        </a>
      </div>
    </div>
  );
}
