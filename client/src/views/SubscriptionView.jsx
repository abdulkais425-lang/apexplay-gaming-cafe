import React, { useState } from 'react';
import { useApp } from '../context/AppContext';
import { formatINR } from '../utils/formatters';
import {
  Crown,
  CheckCircle,
  ShieldCheck,
  QrCode,
  KeyRound,
  Copy,
  Check,
  FileText,
  Phone,
  AlertTriangle,
  ArrowRight,
  Sparkles,
  Calendar,
  Building,
  Gamepad2,
  Receipt,
  Download,
  ExternalLink
} from 'lucide-react';
import { QRCodeSVG } from 'qrcode.react';

export default function SubscriptionView() {
  const { subscription, refreshAll, addToast, currentUser, openSubscriptionInvoice, settings, handleResetTrial, handleStartTrial } = useApp();
  const [activeSubTab, setActiveSubTab] = useState('overview'); // 'overview' | 'upi' | 'key' | 'invoices'
  const [utrNumber, setUtrNumber] = useState('');
  const [licenseKey, setLicenseKey] = useState('');
  const [copiedVpa, setCopiedVpa] = useState(false);
  const [copiedKey, setCopiedKey] = useState(false);
  const [loading, setLoading] = useState(false);

  const sub = subscription || {
    planName: 'ApexPlay Annual Commercial Pro License',
    price: 10000.0,
    daysRemaining: 365,
    status: 'active',
    expiresAt: new Date(Date.now() + 365 * 24 * 3600 * 1000).toISOString(),
    licenseKey: 'APEX-2026-KAIS-PRO1',
    vendorUpiId: 'apexplay.vendor@okaxis',
    vendorName: 'ApexPlay Technologies India',
    vendorPhone: '+91 98765 00001',
    history: []
  };

  const daysRemaining = sub.daysRemaining ?? 365;
  const isExpired = sub.status === 'expired' || daysRemaining <= 0;
  const isExpiringSoon = sub.status === 'expiring_soon' || (daysRemaining <= 30 && !isExpired);

  const upiPayload = `upi://pay?pa=${sub.vendorUpiId}&pn=${encodeURIComponent(sub.vendorName)}&am=11800&cu=INR&tn=ApexPlay%20Annual%20Commercial%20License%20Renewal`;

  const copyVpa = () => {
    navigator.clipboard.writeText(sub.vendorUpiId);
    setCopiedVpa(true);
    addToast('Official UPI ID copied to clipboard!', 'info');
    setTimeout(() => setCopiedVpa(false), 2500);
  };

  const copyKey = () => {
    navigator.clipboard.writeText(sub.licenseKey || 'APEX-2026-KAIS-PRO1');
    setCopiedKey(true);
    addToast('License key copied to clipboard!', 'info');
    setTimeout(() => setCopiedKey(false), 2500);
  };

  const handleUpiRenew = async (e) => {
    e.preventDefault();
    if (!utrNumber || utrNumber.trim().length < 6) {
      addToast('Please enter a valid 12-digit UPI UTR / Transaction reference.', 'error');
      return;
    }

    setLoading(true);
    try {
      const res = await fetch('/api/subscription/renew-upi', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          utr_reference: utrNumber.trim(),
          staff_name: currentUser?.name || 'Owner'
        })
      }).then(r => r.json());

      if (res.success) {
        addToast(res.message, 'success');
        setUtrNumber('');
        refreshAll();
      } else {
        addToast(res.error || 'Failed to verify subscription renewal.', 'error');
      }
    } catch (err) {
      addToast(err.message, 'error');
    } finally {
      setLoading(false);
    }
  };

  const handleKeyActivate = async (e) => {
    e.preventDefault();
    if (!licenseKey || licenseKey.trim().length < 8) {
      addToast('Please enter a valid 16-character license activation key.', 'error');
      return;
    }

    setLoading(true);
    try {
      const res = await fetch('/api/subscription/activate-key', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          license_key: licenseKey.trim(),
          staff_name: currentUser?.name || 'Owner'
        })
      }).then(r => r.json());

      if (res.success) {
        addToast(res.message, 'success');
        setLicenseKey('');
        refreshAll();
      } else {
        addToast(res.error || 'Failed to activate license key.', 'error');
      }
    } catch (err) {
      addToast(err.message, 'error');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="p-3 sm:p-6 max-w-7xl mx-auto space-y-4 sm:space-y-6 animate-fadeIn">
      {/* Top Banner / Header */}
      <div className="bg-gradient-to-r dark:from-amber-500/10 dark:via-dark-850 dark:to-cyan-500/10 from-amber-500/5 via-white to-cyan-500/5 border dark:border-slate-700/70 border-slate-200 rounded-3xl p-5 sm:p-8 flex flex-col md:flex-row items-start md:items-center justify-between gap-6 shadow-sm relative overflow-hidden">
        <div className="flex items-start sm:items-center gap-4">
          <div className="w-14 sm:w-16 h-14 sm:h-16 rounded-2xl bg-gradient-to-br from-amber-400 to-amber-600 flex items-center justify-center text-dark-950 shadow-xl shadow-amber-500/20 shrink-0">
            <Crown className="w-8 sm:w-9 h-8 sm:h-9" />
          </div>
          <div>
            <div className="flex flex-wrap items-center gap-2 mb-1">
              <h1 className="text-xl sm:text-2xl font-black dark:text-white text-slate-900 tracking-wide">Subscription & License Details</h1>
              <span className={`text-xs font-black uppercase tracking-wider px-2.5 py-0.5 rounded-full border ${
                sub.isTrial 
                  ? 'bg-blue-500/20 text-blue-500 dark:text-blue-300 border-blue-500/30'
                  : 'bg-amber-500/20 text-amber-500 dark:text-amber-300 border-amber-500/30'
              }`}>
                {sub.isTrial ? '7-Day Free Trial' : 'Annual Commercial Pro'}
              </span>
              <span className={`text-xs font-black uppercase tracking-wider px-2.5 py-0.5 rounded-full border ${
                isExpired 
                  ? 'bg-rose-500/20 text-rose-500 dark:text-rose-300 border-rose-500/30' 
                  : isExpiringSoon
                  ? 'bg-amber-500/20 text-amber-500 dark:text-amber-300 border-amber-500/30'
                  : 'bg-emerald-500/20 text-emerald-600 dark:text-emerald-300 border-emerald-500/30'
              }`}>
                {sub.status === 'trial_active' ? 'Trial Active' : isExpired ? 'Expired' : 'Active'}
              </span>
            </div>
            <p className="dark:text-slate-400 text-slate-600 text-xs sm:text-sm">
              Official B2B Commercial SaaS License for <span className="dark:text-white text-slate-900 font-semibold">{settings?.name || 'Gaming Café'}</span>
            </p>
          </div>
        </div>

        {/* Expiry Pill */}
        <div className="dark:bg-dark-900/90 bg-slate-50 border dark:border-slate-700/80 border-slate-200 rounded-2xl p-4 flex flex-wrap items-center gap-4 shrink-0 shadow-sm w-full md:w-auto justify-between md:justify-start">
          <div>
            <p className="text-[11px] font-bold uppercase tracking-wider dark:text-slate-400 text-slate-500">
              {sub.isTrial ? 'Trial Days Remaining' : 'Validity Remaining'}
            </p>
            <p className={`text-2xl font-black font-mono ${
              isExpired ? 'text-rose-500' : isExpiringSoon ? 'text-amber-500' : 'text-emerald-500'
            }`}>
              {daysRemaining} Days
            </p>
            <p className="text-[10px] dark:text-slate-400 text-slate-500">
              Valid until: {sub.isTrial && sub.trialEndsAt ? new Date(sub.trialEndsAt).toLocaleDateString('en-IN', { day: '2-digit', month: 'short', year: 'numeric' }) : sub.expiresAt ? new Date(sub.expiresAt).toLocaleDateString('en-IN', { day: '2-digit', month: 'short', year: 'numeric' }) : '365 Days'}
            </p>
          </div>
          <div className="flex items-center gap-2">
            {sub.isTrial && (
              <button
                onClick={handleResetTrial}
                className="px-3 py-2 bg-slate-200 dark:bg-slate-800 hover:bg-slate-300 dark:hover:bg-slate-700 text-slate-700 dark:text-slate-200 font-bold text-xs rounded-xl transition flex items-center gap-1 shrink-0"
                title="Reset to a full 7 days trial"
              >
                <span>Reset Trial</span>
              </button>
            )}
            <button
              onClick={() => setActiveSubTab('upi')}
              className="px-4 py-2.5 bg-gradient-to-r from-cyan-500 to-blue-600 hover:from-cyan-400 hover:to-blue-500 text-white font-bold text-xs rounded-xl transition shadow-md shadow-cyan-500/20 flex items-center gap-1.5 shrink-0"
            >
              <span>{sub.isTrial ? 'Upgrade Pro (₹10,000)' : 'Renew Plan'}</span>
              <ArrowRight className="w-4 h-4" />
            </button>
          </div>
        </div>
      </div>

      {/* Navigation Sub-Tabs */}
      <div className="flex items-center gap-2 border-b dark:border-slate-800 border-slate-200 pb-2 overflow-x-auto no-scrollbar scrollbar-none">
        <button
          onClick={() => setActiveSubTab('overview')}
          className={`px-4 py-2 rounded-xl text-xs font-bold transition flex items-center gap-2 whitespace-nowrap shrink-0 ${
            activeSubTab === 'overview'
              ? 'bg-cyan-500 text-white shadow-md shadow-cyan-500/20'
              : 'dark:text-slate-400 text-slate-600 hover:dark:text-white hover:text-slate-900 hover:dark:bg-dark-850 hover:bg-slate-100'
          }`}
        >
          <ShieldCheck className="w-4 h-4" />
          <span>Plan & Entitlements</span>
        </button>
        <button
          onClick={() => setActiveSubTab('upi')}
          className={`px-4 py-2 rounded-xl text-xs font-bold transition flex items-center gap-2 whitespace-nowrap shrink-0 ${
            activeSubTab === 'upi'
              ? 'bg-cyan-500 text-white shadow-md shadow-cyan-500/20'
              : 'dark:text-slate-400 text-slate-600 hover:dark:text-white hover:text-slate-900 hover:dark:bg-dark-850 hover:bg-slate-100'
          }`}
        >
          <QrCode className="w-4 h-4" />
          <span>UPI QR Renewal</span>
        </button>
        <button
          onClick={() => setActiveSubTab('key')}
          className={`px-4 py-2 rounded-xl text-xs font-bold transition flex items-center gap-2 whitespace-nowrap shrink-0 ${
            activeSubTab === 'key'
              ? 'bg-cyan-500 text-white shadow-md shadow-cyan-500/20'
              : 'dark:text-slate-400 text-slate-600 hover:dark:text-white hover:text-slate-900 hover:dark:bg-dark-850 hover:bg-slate-100'
          }`}
        >
          <KeyRound className="w-4 h-4" />
          <span>License Key Activation</span>
        </button>
        <button
          onClick={() => setActiveSubTab('invoices')}
          className={`px-4 py-2 rounded-xl text-xs font-bold transition flex items-center gap-2 whitespace-nowrap shrink-0 ${
            activeSubTab === 'invoices'
              ? 'bg-cyan-500 text-white shadow-md shadow-cyan-500/20'
              : 'dark:text-slate-400 text-slate-600 hover:dark:text-white hover:text-slate-900 hover:dark:bg-dark-850 hover:bg-slate-100'
          }`}
        >
          <FileText className="w-4 h-4" />
          <span>GST Tax Invoices</span>
        </button>
      </div>

      {/* Tab 1: Plan Overview & Features */}
      {activeSubTab === 'overview' && (
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
          {/* Main Plan Card */}
          <div className="lg:col-span-2 dark:bg-dark-850 bg-white border dark:border-slate-800 border-slate-200 rounded-3xl p-5 sm:p-6 space-y-6 shadow-sm">
            <div className="flex flex-col sm:flex-row sm:items-center justify-between pb-4 border-b dark:border-slate-800 border-slate-200 gap-4">
              <div>
                <span className="text-[11px] font-bold text-cyan-500 uppercase tracking-wider">Commercial Plan</span>
                <h3 className="text-xl font-black dark:text-white text-slate-900">{sub.planName}</h3>
                <p className="dark:text-slate-400 text-slate-600 text-xs">Standard B2B SaaS Tier for Indian Gaming Lounges & Cyber Cafés</p>
              </div>
              <div className="text-left sm:text-right">
                <span className="text-3xl font-black dark:text-white text-slate-900">₹10,000</span>
                <span className="text-xs dark:text-slate-400 text-slate-500"> / year</span>
                <p className="text-[11px] dark:text-slate-500 text-slate-500">+ 18% GST (CGST 9% + SGST 9%) = ₹11,800 net</p>
              </div>
            </div>

            {/* License details */}
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div className="dark:bg-dark-900 bg-slate-50 border dark:border-slate-800/80 border-slate-200 rounded-2xl p-4">
                <p className="text-[11px] font-bold uppercase dark:text-slate-400 text-slate-500">Licensed Entity</p>
                <p className="text-sm font-bold dark:text-white text-slate-900 mt-1">{settings?.name || 'Gaming Café'}</p>
                <p className="text-xs dark:text-slate-400 text-slate-600">{settings?.address || 'Indiranagar, Bengaluru, Karnataka'}</p>
              </div>
              <div className="dark:bg-dark-900 bg-slate-50 border dark:border-slate-800/80 border-slate-200 rounded-2xl p-4">
                <p className="text-[11px] font-bold uppercase dark:text-slate-400 text-slate-500">Registered Owner</p>
                <p className="text-sm font-bold dark:text-white text-slate-900 mt-1">Kais (Owner)</p>
                <p className="text-xs text-cyan-600 dark:text-cyan-400 font-mono">kais@gmail.com</p>
              </div>
            </div>

            {/* Active License Key */}
            <div className="dark:bg-dark-900 bg-slate-50 border border-amber-500/20 rounded-2xl p-4 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
              <div>
                <p className="text-[11px] font-bold uppercase text-amber-500 flex items-center gap-1.5">
                  <KeyRound className="w-3.5 h-3.5" />
                  Active Software Key
                </p>
                <p className="font-mono text-sm font-bold dark:text-white text-slate-900 mt-1 tracking-wider">
                  {sub.licenseKey || 'APEX-2026-KAIS-PRO1'}
                </p>
              </div>
              <button
                onClick={copyKey}
                className="px-3 py-1.5 dark:bg-dark-800 bg-white hover:dark:bg-dark-700 hover:bg-slate-100 dark:text-slate-200 text-slate-700 text-xs font-semibold rounded-lg border dark:border-slate-700 border-slate-300 transition flex items-center gap-1.5 shrink-0 self-start sm:self-center shadow-sm"
              >
                {copiedKey ? <Check className="w-3.5 h-3.5 text-emerald-500" /> : <Copy className="w-3.5 h-3.5 text-slate-400" />}
                <span>{copiedKey ? 'Copied' : 'Copy Key'}</span>
              </button>
            </div>

            {/* Included Commercial Features */}
            <div>
              <h4 className="text-xs font-bold uppercase tracking-wider dark:text-slate-400 text-slate-600 mb-3">
                Included Features & Entitlements:
              </h4>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
                {[
                  'Unlimited Gaming Stations (Pool, Snooker, PS5, Xbox, PC)',
                  'Real-Time Live Lounge Kiosk (/live) for Walk-ins',
                  'Full F&B Pantry & Stock Management with Low Stock Alerts',
                  'WhatsApp & 80mm/58mm Thermal GST POS Invoicing',
                  'Staff Shift Auditing with Cash Drawer Balance Check',
                  'Tournaments & Leaderboard Knockout Bracket Engine',
                  'Offline-First Local SQLite Storage + Auto-sync',
                  'Annual Commercial B2B Tax Invoice with 18% GST Input'
                ].map((feature, i) => (
                  <div key={i} className="flex items-center gap-2 text-xs dark:text-slate-300 text-slate-700">
                    <CheckCircle className="w-4 h-4 text-emerald-500 shrink-0" />
                    <span>{feature}</span>
                  </div>
                ))}
              </div>
            </div>
          </div>

          {/* Side Support & Actions Card */}
          <div className="space-y-6">
            {/* Quick Renewal Box */}
            <div className="dark:bg-dark-850 bg-white border dark:border-slate-800 border-slate-200 rounded-3xl p-6 space-y-4 shadow-sm">
              <h4 className="text-sm font-bold dark:text-white text-slate-900 flex items-center gap-2">
                <QrCode className="w-4 h-4 text-cyan-500" />
                Quick UPI Renewal
              </h4>
              <p className="text-xs dark:text-slate-400 text-slate-600">
                Pay ₹11,800 via any UPI app (GPay, PhonePe, Paytm, BHIM) to immediately extend your license by 365 days.
              </p>
              <button
                onClick={() => setActiveSubTab('upi')}
                className="w-full py-3 bg-gradient-to-r from-amber-500 to-amber-600 hover:from-amber-400 hover:to-amber-500 text-dark-950 font-black text-xs rounded-xl transition shadow-lg shadow-amber-500/20 flex items-center justify-center gap-2"
              >
                <span>Open UPI Payment QR</span>
                <ArrowRight className="w-4 h-4" />
              </button>
            </div>

            {/* Official GST Invoice Box */}
            <div className="dark:bg-dark-850 bg-white border dark:border-slate-800 border-slate-200 rounded-3xl p-6 space-y-4 shadow-sm">
              <h4 className="text-sm font-bold dark:text-white text-slate-900 flex items-center gap-2">
                <Receipt className="w-4 h-4 text-emerald-500" />
                B2B GST Tax Invoice
              </h4>
              <p className="text-xs dark:text-slate-400 text-slate-600">
                Need an official GST invoice for input tax credit (ITC) on your ₹1,800 GST payment?
              </p>
              <button
                onClick={openSubscriptionInvoice}
                className="w-full py-2.5 dark:bg-dark-800 bg-slate-100 hover:dark:bg-dark-750 hover:bg-slate-200 border dark:border-slate-700 border-slate-300 dark:text-slate-200 text-slate-800 font-bold text-xs rounded-xl transition flex items-center justify-center gap-2"
              >
                <FileText className="w-4 h-4 text-cyan-500" />
                <span>View & Print Tax Invoice</span>
              </button>
            </div>

            {/* Vendor Contact */}
            <div className="dark:bg-dark-850 bg-white border dark:border-slate-800 border-slate-200 rounded-3xl p-6 space-y-3 shadow-sm">
              <h4 className="text-xs font-bold uppercase tracking-wider dark:text-slate-400 text-slate-500">Vendor Support</h4>
              <p className="text-xs font-semibold dark:text-white text-slate-900">{sub.vendorName}</p>
              <p className="text-xs dark:text-slate-400 text-slate-600 flex items-center gap-1.5">
                <Phone className="w-3.5 h-3.5 text-cyan-500" />
                <span>{sub.vendorPhone}</span>
              </p>
              <p className="text-[11px] dark:text-slate-500 text-slate-500">24/7 Dedicated Support for Commercial Partners</p>
            </div>
          </div>
        </div>
      )}

      {/* Tab 2: UPI Instant Renewal */}
      {activeSubTab === 'upi' && (
        <div className="dark:bg-dark-850 bg-white border dark:border-slate-800 border-slate-200 rounded-3xl p-5 sm:p-8 space-y-6 shadow-sm">
          <div className="max-w-3xl">
            <h3 className="text-lg font-black dark:text-white text-slate-900">Instant UPI License Renewal (1 Year / 365 Days)</h3>
            <p className="dark:text-slate-400 text-slate-600 text-xs mt-1">
              Scan the dynamic Bharat QR using GPay, PhonePe, Paytm, or BHIM. After paying, paste your 12-digit UTR to immediately extend the license.
            </p>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-8 items-center pt-2">
            {/* QR Code Container */}
            <div className="flex flex-col items-center dark:bg-dark-900 bg-slate-50 border dark:border-slate-800 border-slate-200 p-6 rounded-2xl">
              <div className="bg-white p-4 rounded-2xl shadow-xl">
                <QRCodeSVG value={upiPayload} size={200} level="M" />
              </div>
              <div className="mt-4 text-center">
                <p className="text-sm font-black dark:text-white text-slate-900">₹11,800 Total</p>
                <p className="text-[11px] dark:text-slate-400 text-slate-500">₹10,000 Base + 18% GST (₹1,800)</p>
              </div>

              {/* UPI ID with copy */}
              <div className="mt-3 flex items-center gap-2 dark:bg-dark-800 bg-white px-3 py-1.5 rounded-xl border dark:border-slate-700/80 border-slate-300 shadow-sm">
                <span className="text-xs font-mono text-cyan-600 dark:text-cyan-400 font-semibold">{sub.vendorUpiId}</span>
                <button
                  onClick={copyVpa}
                  className="p-1 hover:dark:bg-dark-700 hover:bg-slate-100 rounded text-slate-500 transition"
                  title="Copy UPI ID"
                >
                  {copiedVpa ? <Check className="w-3.5 h-3.5 text-emerald-500" /> : <Copy className="w-3.5 h-3.5" />}
                </button>
              </div>
            </div>

            {/* UTR Verification Form */}
            <div className="space-y-4">
              <div className="bg-amber-500/10 border border-amber-500/20 rounded-2xl p-4 text-xs text-amber-600 dark:text-amber-300 leading-relaxed">
                <p className="font-bold mb-1 flex items-center gap-1.5">
                  <ShieldCheck className="w-4 h-4 text-amber-500" />
                  Instant Activation via Bank Reference:
                </p>
                After completing the ₹11,800 payment in your UPI app, copy the 12-digit <strong>UTR / Bank Ref Number</strong> and submit below to activate immediately.
              </div>

              <form onSubmit={handleUpiRenew} className="space-y-4">
                <div>
                  <div className="flex items-center justify-between mb-1">
                    <label className="text-xs font-bold dark:text-slate-300 text-slate-700">12-Digit Bank UTR / Ref Number</label>
                    <button
                      type="button"
                      onClick={() => setUtrNumber('987654321012')}
                      className="text-[10px] text-cyan-500 hover:underline font-bold"
                    >
                      Fill Demo UTR: 987654321012
                    </button>
                  </div>
                  <input
                    type="text"
                    value={utrNumber}
                    onChange={(e) => setUtrNumber(e.target.value)}
                    placeholder="e.g. 987654321012"
                    className="w-full dark:bg-dark-900 bg-white border dark:border-slate-700 border-slate-300 rounded-xl px-4 py-3 text-sm dark:text-white text-slate-900 font-mono placeholder:text-slate-400 focus:outline-none focus:border-cyan-500 shadow-sm"
                  />
                </div>

                <button
                  type="submit"
                  disabled={loading || !utrNumber.trim()}
                  className="w-full py-3 bg-gradient-to-r from-emerald-500 to-teal-600 hover:from-emerald-400 hover:to-teal-500 disabled:opacity-50 text-white font-black text-sm rounded-xl transition shadow-lg shadow-emerald-500/20 flex items-center justify-center gap-2"
                >
                  <CheckCircle className="w-4 h-4" />
                  <span>{loading ? 'Verifying...' : 'Verify & Add 365 Days'}</span>
                </button>
              </form>
            </div>
          </div>
        </div>
      )}

      {/* Tab 3: Offline / Commercial Key Activation */}
      {activeSubTab === 'key' && (
        <div className="dark:bg-dark-850 bg-white border dark:border-slate-800 border-slate-200 rounded-3xl p-5 sm:p-8 space-y-6 max-w-3xl shadow-sm">
          <div>
            <h3 className="text-lg font-black dark:text-white text-slate-900">Activate Commercial License Key</h3>
            <p className="dark:text-slate-400 text-slate-600 text-xs mt-1">
              Have you received an official 16-character license voucher key from your partner or vendor? Enter it here to activate without UPI.
            </p>
          </div>

          <form onSubmit={handleKeyActivate} className="space-y-4">
            <div>
              <div className="flex items-center justify-between mb-1">
                <label className="text-xs font-bold dark:text-slate-300 text-slate-700">Enter 16-Character License Key</label>
                <button
                  type="button"
                  onClick={() => setLicenseKey('APEX-2026-KAIS-PRO1')}
                  className="text-[10px] text-cyan-500 hover:underline font-bold"
                >
                  Fill Key: APEX-2026-KAIS-PRO1
                </button>
              </div>
              <input
                type="text"
                value={licenseKey}
                onChange={(e) => setLicenseKey(e.target.value.toUpperCase())}
                placeholder="XXXX-XXXX-XXXX-XXXX"
                className="w-full dark:bg-dark-900 bg-white border dark:border-slate-700 border-slate-300 rounded-xl px-4 py-3 text-sm dark:text-white text-slate-900 font-mono placeholder:text-slate-400 focus:outline-none focus:border-cyan-500 tracking-wider shadow-sm"
              />
            </div>

            <button
              type="submit"
              disabled={loading || !licenseKey.trim()}
              className="w-full py-3 bg-gradient-to-r from-cyan-500 to-blue-600 hover:from-cyan-400 hover:to-blue-500 disabled:opacity-50 text-white font-black text-sm rounded-xl transition shadow-lg shadow-cyan-500/20 flex items-center justify-center gap-2"
            >
              <KeyRound className="w-4 h-4" />
              <span>{loading ? 'Activating...' : 'Activate License'}</span>
            </button>
          </form>
        </div>
      )}

      {/* Tab 4: Tax Invoices & Billing History */}
      {activeSubTab === 'invoices' && (
        <div className="dark:bg-dark-850 bg-white border dark:border-slate-800 border-slate-200 rounded-3xl p-5 sm:p-8 space-y-6 shadow-sm">
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
            <div>
              <h3 className="text-lg font-black dark:text-white text-slate-900">Official Commercial Tax Invoices</h3>
              <p className="dark:text-slate-400 text-slate-600 text-xs mt-1">
                Every software subscription includes an official GST tax invoice with full CGST (9%) and SGST (9%) breakdown.
              </p>
            </div>
            <button
              onClick={openSubscriptionInvoice}
              className="px-4 py-2.5 bg-gradient-to-r from-cyan-500 to-blue-600 hover:from-cyan-400 hover:to-blue-500 text-white font-bold text-xs rounded-xl transition shadow-md shadow-cyan-500/20 flex items-center gap-2 self-start sm:self-center"
            >
              <FileText className="w-4 h-4" />
              <span>Print Latest GST Invoice</span>
            </button>
          </div>

          <div className="overflow-x-auto">
            <table className="w-full text-left border-collapse min-w-[640px]">
              <thead>
                <tr className="border-b dark:border-slate-800 border-slate-200 text-[11px] font-bold uppercase tracking-wider dark:text-slate-400 text-slate-600">
                  <th className="py-3 px-4">Invoice #</th>
                  <th className="py-3 px-4">Plan Description</th>
                  <th className="py-3 px-4">Base Fee</th>
                  <th className="py-3 px-4">GST (18%)</th>
                  <th className="py-3 px-4">Total Amount</th>
                  <th className="py-3 px-4">Payment Method</th>
                  <th className="py-3 px-4">Status</th>
                  <th className="py-3 px-4 text-right">Action</th>
                </tr>
              </thead>
              <tbody className="divide-y dark:divide-slate-800/60 divide-slate-200 text-xs">
                <tr className="hover:dark:bg-dark-800/40 hover:bg-slate-50 transition">
                  <td className="py-3 px-4 font-mono font-bold text-cyan-600 dark:text-cyan-400">APEX-SUB-2026-001</td>
                  <td className="py-3 px-4 font-semibold dark:text-white text-slate-900">ApexPlay Annual Commercial Pro License</td>
                  <td className="py-3 px-4 dark:text-slate-300 text-slate-700">₹10,000.00</td>
                  <td className="py-3 px-4 dark:text-slate-300 text-slate-700">₹1,800.00</td>
                  <td className="py-3 px-4 font-bold text-emerald-600 dark:text-emerald-400">₹11,800.00</td>
                  <td className="py-3 px-4 uppercase font-mono dark:text-slate-400 text-slate-500">UPI / QR</td>
                  <td className="py-3 px-4">
                    <span className="px-2 py-0.5 rounded-full text-[10px] font-bold bg-emerald-500/20 text-emerald-600 dark:text-emerald-300 border border-emerald-500/30">
                      PAID
                    </span>
                  </td>
                  <td className="py-3 px-4 text-right">
                    <button
                      onClick={openSubscriptionInvoice}
                      className="px-2.5 py-1 dark:bg-dark-800 bg-slate-100 hover:dark:bg-dark-700 hover:bg-slate-200 dark:text-slate-200 text-slate-700 text-xs font-semibold rounded-lg border dark:border-slate-700 border-slate-300 transition"
                    >
                      Print
                    </button>
                  </td>
                </tr>
              </tbody>
            </table>
          </div>
        </div>
      )}
    </div>
  );
}
