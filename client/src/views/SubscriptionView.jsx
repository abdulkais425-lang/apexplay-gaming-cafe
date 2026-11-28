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
  const { subscription, refreshAll, addToast, currentUser, openSubscriptionInvoice, settings } = useApp();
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
    <div className="p-6 max-w-7xl mx-auto space-y-6 animate-fadeIn">
      {/* Top Banner / Header */}
      <div className="bg-gradient-to-r from-amber-500/10 via-dark-850 to-cyan-500/10 border border-slate-700/70 rounded-3xl p-6 sm:p-8 flex flex-col md:flex-row items-start md:items-center justify-between gap-6 shadow-xl relative overflow-hidden">
        <div className="flex items-start sm:items-center gap-4">
          <div className="w-16 h-16 rounded-2xl bg-gradient-to-br from-amber-400 to-amber-600 flex items-center justify-center text-dark-950 shadow-xl shadow-amber-500/20 shrink-0">
            <Crown className="w-9 h-9" />
          </div>
          <div>
            <div className="flex flex-wrap items-center gap-2 mb-1">
              <h1 className="text-2xl font-black text-white tracking-wide">Subscription & License Details</h1>
              <span className="text-xs font-black uppercase tracking-wider px-2.5 py-0.5 rounded-full bg-amber-500/20 text-amber-300 border border-amber-500/30">
                Annual Commercial Pro
              </span>
              <span className={`text-xs font-black uppercase tracking-wider px-2.5 py-0.5 rounded-full border ${
                isExpired 
                  ? 'bg-rose-500/20 text-rose-300 border-rose-500/30' 
                  : isExpiringSoon
                  ? 'bg-amber-500/20 text-amber-300 border-amber-500/30'
                  : 'bg-emerald-500/20 text-emerald-300 border-emerald-500/30'
              }`}>
                {isExpired ? 'Expired' : 'Active'}
              </span>
            </div>
            <p className="text-slate-400 text-sm">
              Official B2B Commercial SaaS License for <span className="text-white font-semibold">{settings?.name || 'Gaming Café'}</span>
            </p>
          </div>
        </div>

        {/* Expiry Pill */}
        <div className="bg-dark-900/90 border border-slate-700/80 rounded-2xl p-4 flex items-center gap-4 shrink-0 shadow-lg">
          <div>
            <p className="text-[11px] font-bold uppercase tracking-wider text-slate-400">Validity Remaining</p>
            <p className={`text-2xl font-black font-mono ${
              isExpired ? 'text-rose-400' : isExpiringSoon ? 'text-amber-400' : 'text-emerald-400'
            }`}>
              {daysRemaining} Days
            </p>
            <p className="text-[10px] text-slate-400">
              Valid until: {sub.expiresAt ? new Date(sub.expiresAt).toLocaleDateString('en-IN', { day: '2-digit', month: 'short', year: 'numeric' }) : '365 Days'}
            </p>
          </div>
          <button
            onClick={() => setActiveSubTab('upi')}
            className="px-4 py-2.5 bg-gradient-to-r from-cyan-500 to-blue-600 hover:from-cyan-400 hover:to-blue-500 text-white font-bold text-xs rounded-xl transition shadow-md shadow-cyan-500/20 flex items-center gap-1.5"
          >
            <span>Renew Plan</span>
            <ArrowRight className="w-4 h-4" />
          </button>
        </div>
      </div>

      {/* Navigation Sub-Tabs */}
      <div className="flex items-center gap-2 border-b border-slate-800 pb-2">
        <button
          onClick={() => setActiveSubTab('overview')}
          className={`px-4 py-2 rounded-xl text-xs font-bold transition flex items-center gap-2 ${
            activeSubTab === 'overview'
              ? 'bg-cyan-500 text-dark-950 shadow-md shadow-cyan-500/20'
              : 'text-slate-400 hover:text-white hover:bg-dark-850'
          }`}
        >
          <ShieldCheck className="w-4 h-4" />
          <span>Plan & Entitlements</span>
        </button>
        <button
          onClick={() => setActiveSubTab('upi')}
          className={`px-4 py-2 rounded-xl text-xs font-bold transition flex items-center gap-2 ${
            activeSubTab === 'upi'
              ? 'bg-cyan-500 text-dark-950 shadow-md shadow-cyan-500/20'
              : 'text-slate-400 hover:text-white hover:bg-dark-850'
          }`}
        >
          <QrCode className="w-4 h-4" />
          <span>UPI QR Renewal</span>
        </button>
        <button
          onClick={() => setActiveSubTab('key')}
          className={`px-4 py-2 rounded-xl text-xs font-bold transition flex items-center gap-2 ${
            activeSubTab === 'key'
              ? 'bg-cyan-500 text-dark-950 shadow-md shadow-cyan-500/20'
              : 'text-slate-400 hover:text-white hover:bg-dark-850'
          }`}
        >
          <KeyRound className="w-4 h-4" />
          <span>License Key Activation</span>
        </button>
        <button
          onClick={() => setActiveSubTab('invoices')}
          className={`px-4 py-2 rounded-xl text-xs font-bold transition flex items-center gap-2 ${
            activeSubTab === 'invoices'
              ? 'bg-cyan-500 text-dark-950 shadow-md shadow-cyan-500/20'
              : 'text-slate-400 hover:text-white hover:bg-dark-850'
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
          <div className="lg:col-span-2 bg-dark-850 border border-slate-800 rounded-3xl p-6 space-y-6">
            <div className="flex flex-col sm:flex-row sm:items-center justify-between pb-4 border-b border-slate-800 gap-4">
              <div>
                <span className="text-[11px] font-bold text-cyan-400 uppercase tracking-wider">Commercial Plan</span>
                <h3 className="text-xl font-black text-white">{sub.planName}</h3>
                <p className="text-slate-400 text-xs">Standard B2B SaaS Tier for Indian Gaming Lounges & Cyber Cafés</p>
              </div>
              <div className="text-right sm:text-right">
                <span className="text-3xl font-black text-white">₹10,000</span>
                <span className="text-xs text-slate-400"> / year</span>
                <p className="text-[11px] text-slate-500">+ 18% GST (CGST 9% + SGST 9%) = ₹11,800 net</p>
              </div>
            </div>

            {/* License details */}
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div className="bg-dark-900 border border-slate-800/80 rounded-2xl p-4">
                <p className="text-[11px] font-bold uppercase text-slate-400">Licensed Entity</p>
                <p className="text-sm font-bold text-white mt-1">{settings?.name || 'Gaming Café'}</p>
                <p className="text-xs text-slate-400">{settings?.address || 'Indiranagar, Bengaluru, Karnataka'}</p>
              </div>
              <div className="bg-dark-900 border border-slate-800/80 rounded-2xl p-4">
                <p className="text-[11px] font-bold uppercase text-slate-400">Registered Owner</p>
                <p className="text-sm font-bold text-white mt-1">Kais (Owner)</p>
                <p className="text-xs text-cyan-400 font-mono">kais@gmail.com</p>
              </div>
            </div>

            {/* Active License Key */}
            <div className="bg-dark-900 border border-amber-500/20 rounded-2xl p-4 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
              <div>
                <p className="text-[11px] font-bold uppercase text-amber-400 flex items-center gap-1.5">
                  <KeyRound className="w-3.5 h-3.5" />
                  Active Software Key
                </p>
                <p className="font-mono text-sm font-bold text-white mt-1 tracking-wider">
                  {sub.licenseKey || 'APEX-2026-KAIS-PRO1'}
                </p>
              </div>
              <button
                onClick={copyKey}
                className="px-3 py-1.5 bg-dark-800 hover:bg-dark-700 text-slate-200 text-xs font-semibold rounded-lg border border-slate-700 transition flex items-center gap-1.5 shrink-0 self-start sm:self-center"
              >
                {copiedKey ? <Check className="w-3.5 h-3.5 text-emerald-400" /> : <Copy className="w-3.5 h-3.5 text-slate-400" />}
                <span>{copiedKey ? 'Copied' : 'Copy Key'}</span>
              </button>
            </div>

            {/* Included Commercial Features */}
            <div>
              <h4 className="text-xs font-bold uppercase tracking-wider text-slate-400 mb-3">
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
                  <div key={i} className="flex items-center gap-2 text-xs text-slate-300">
                    <CheckCircle className="w-4 h-4 text-emerald-400 shrink-0" />
                    <span>{feature}</span>
                  </div>
                ))}
              </div>
            </div>
          </div>

          {/* Side Support & Actions Card */}
          <div className="space-y-6">
            {/* Quick Renewal Box */}
            <div className="bg-dark-850 border border-slate-800 rounded-3xl p-6 space-y-4">
              <h4 className="text-sm font-bold text-white flex items-center gap-2">
                <QrCode className="w-4 h-4 text-cyan-400" />
                Quick UPI Renewal
              </h4>
              <p className="text-xs text-slate-400">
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
            <div className="bg-dark-850 border border-slate-800 rounded-3xl p-6 space-y-4">
              <h4 className="text-sm font-bold text-white flex items-center gap-2">
                <Receipt className="w-4 h-4 text-emerald-400" />
                B2B GST Tax Invoice
              </h4>
              <p className="text-xs text-slate-400">
                Need an official GST invoice for input tax credit (ITC) on your ₹1,800 GST payment?
              </p>
              <button
                onClick={openSubscriptionInvoice}
                className="w-full py-2.5 bg-dark-800 hover:bg-dark-750 border border-slate-700 text-slate-200 font-bold text-xs rounded-xl transition flex items-center justify-center gap-2"
              >
                <FileText className="w-4 h-4 text-cyan-400" />
                <span>View & Print Tax Invoice</span>
              </button>
            </div>

            {/* Vendor Contact */}
            <div className="bg-dark-850 border border-slate-800 rounded-3xl p-6 space-y-3">
              <h4 className="text-xs font-bold uppercase tracking-wider text-slate-400">Vendor Support</h4>
              <p className="text-xs font-semibold text-white">{sub.vendorName}</p>
              <p className="text-xs text-slate-400 flex items-center gap-1.5">
                <Phone className="w-3.5 h-3.5 text-cyan-400" />
                <span>{sub.vendorPhone}</span>
              </p>
              <p className="text-[11px] text-slate-500">24/7 Dedicated Support for Commercial Partners</p>
            </div>
          </div>
        </div>
      )}

      {/* Tab 2: UPI Instant Renewal */}
      {activeSubTab === 'upi' && (
        <div className="bg-dark-850 border border-slate-800 rounded-3xl p-6 lg:p-8 space-y-6">
          <div className="max-w-3xl">
            <h3 className="text-lg font-black text-white">Instant UPI License Renewal (1 Year / 365 Days)</h3>
            <p className="text-slate-400 text-xs mt-1">
              Scan the dynamic Bharat QR using GPay, PhonePe, Paytm, or BHIM. After paying, paste your 12-digit UTR to immediately extend the license.
            </p>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-8 items-center pt-2">
            {/* QR Code Container */}
            <div className="flex flex-col items-center bg-dark-900 border border-slate-800 p-6 rounded-2xl">
              <div className="bg-white p-4 rounded-2xl shadow-xl">
                <QRCodeSVG value={upiPayload} size={200} level="M" />
              </div>
              <div className="mt-4 text-center">
                <p className="text-sm font-black text-white">₹11,800 Total</p>
                <p className="text-[11px] text-slate-400">₹10,000 Base + 18% GST (₹1,800)</p>
              </div>

              {/* UPI ID with copy */}
              <div className="mt-3 flex items-center gap-2 bg-dark-800 px-3 py-1.5 rounded-xl border border-slate-700/80">
                <span className="text-xs font-mono text-cyan-400 font-semibold">{sub.vendorUpiId}</span>
                <button
                  onClick={copyVpa}
                  className="p-1 hover:bg-dark-700 rounded text-slate-300 transition"
                  title="Copy UPI ID"
                >
                  {copiedVpa ? <Check className="w-3.5 h-3.5 text-emerald-400" /> : <Copy className="w-3.5 h-3.5" />}
                </button>
              </div>
            </div>

            {/* UTR Verification Form */}
            <div className="space-y-4">
              <div className="bg-amber-500/10 border border-amber-500/20 rounded-2xl p-4 text-xs text-amber-300 leading-relaxed">
                <p className="font-bold mb-1 flex items-center gap-1.5">
                  <ShieldCheck className="w-4 h-4 text-amber-400" />
                  Instant Activation via Bank Reference:
                </p>
                After completing the ₹11,800 payment in your UPI app, copy the 12-digit <strong>UTR / Bank Ref Number</strong> and submit below to activate immediately.
              </div>

              <form onSubmit={handleUpiRenew} className="space-y-4">
                <div>
                  <div className="flex items-center justify-between mb-1">
                    <label className="text-xs font-bold text-slate-300">12-Digit Bank UTR / Ref Number</label>
                    <button
                      type="button"
                      onClick={() => setUtrNumber('987654321012')}
                      className="text-[10px] text-cyan-400 hover:text-cyan-300 font-bold underline"
                    >
                      Fill Demo UTR: 987654321012
                    </button>
                  </div>
                  <input
                    type="text"
                    value={utrNumber}
                    onChange={(e) => setUtrNumber(e.target.value)}
                    placeholder="e.g. 987654321012"
                    className="w-full bg-dark-900 border border-slate-700 rounded-xl px-4 py-3 text-sm text-white font-mono placeholder:text-slate-500 focus:outline-none focus:border-cyan-500"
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
        <div className="bg-dark-850 border border-slate-800 rounded-3xl p-6 lg:p-8 space-y-6 max-w-3xl">
          <div>
            <h3 className="text-lg font-black text-white">Activate Commercial License Key</h3>
            <p className="text-slate-400 text-xs mt-1">
              Have you received an official 16-character license voucher key from your partner or vendor? Enter it here to activate without UPI.
            </p>
          </div>

          <form onSubmit={handleKeyActivate} className="space-y-4">
            <div>
              <div className="flex items-center justify-between mb-1">
                <label className="text-xs font-bold text-slate-300">Enter 16-Character License Key</label>
                <button
                  type="button"
                  onClick={() => setLicenseKey('APEX-2026-KAIS-PRO1')}
                  className="text-[10px] text-cyan-400 hover:text-cyan-300 font-bold underline"
                >
                  Fill Key: APEX-2026-KAIS-PRO1
                </button>
              </div>
              <input
                type="text"
                value={licenseKey}
                onChange={(e) => setLicenseKey(e.target.value.toUpperCase())}
                placeholder="XXXX-XXXX-XXXX-XXXX"
                className="w-full bg-dark-900 border border-slate-700 rounded-xl px-4 py-3 text-sm text-white font-mono placeholder:text-slate-500 focus:outline-none focus:border-cyan-500 tracking-wider"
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
        <div className="bg-dark-850 border border-slate-800 rounded-3xl p-6 lg:p-8 space-y-6">
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
            <div>
              <h3 className="text-lg font-black text-white">Official Commercial Tax Invoices</h3>
              <p className="text-slate-400 text-xs mt-1">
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
            <table className="w-full text-left border-collapse">
              <thead>
                <tr className="border-b border-slate-800 text-[11px] font-bold uppercase tracking-wider text-slate-400">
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
              <tbody className="divide-y divide-slate-800/60 text-xs">
                <tr className="hover:bg-dark-800/40 transition">
                  <td className="py-3 px-4 font-mono font-bold text-cyan-400">APEX-SUB-2026-001</td>
                  <td className="py-3 px-4 font-semibold text-white">ApexPlay Annual Commercial Pro License</td>
                  <td className="py-3 px-4 text-slate-300">₹10,000.00</td>
                  <td className="py-3 px-4 text-slate-300">₹1,800.00</td>
                  <td className="py-3 px-4 font-bold text-emerald-400">₹11,800.00</td>
                  <td className="py-3 px-4 uppercase font-mono text-slate-400">UPI / QR</td>
                  <td className="py-3 px-4">
                    <span className="px-2 py-0.5 rounded-full text-[10px] font-bold bg-emerald-500/20 text-emerald-300 border border-emerald-500/30">
                      PAID
                    </span>
                  </td>
                  <td className="py-3 px-4 text-right">
                    <button
                      onClick={openSubscriptionInvoice}
                      className="px-2.5 py-1 bg-dark-800 hover:bg-dark-700 text-slate-200 text-xs font-semibold rounded-lg border border-slate-700 transition"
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
