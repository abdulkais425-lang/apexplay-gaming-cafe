import React, { useState } from 'react';
import { useApp } from '../../context/AppContext';
import { formatINR } from '../../utils/formatters';
import { Crown, CheckCircle, ShieldCheck, QrCode, KeyRound, Copy, Check, X, FileText, Phone, AlertTriangle, ArrowRight } from 'lucide-react';
import { QRCodeSVG } from 'qrcode.react';

export default function SubscriptionModal() {
  const { modalState, closeModals, subscription, refreshAll, addToast, currentUser, openSubscriptionInvoice } = useApp();
  const [activeTab, setActiveTab] = useState('upi'); // 'upi' | 'key' | 'history'
  const [utrNumber, setUtrNumber] = useState('');
  const [licenseKey, setLicenseKey] = useState('');
  const [copiedVpa, setCopiedVpa] = useState(false);
  const [loading, setLoading] = useState(false);

  if (!modalState.subscriptionModalOpen) return null;

  const sub = subscription || {
    planName: 'ApexPlay Annual Commercial Pro License',
    price: 10000.0,
    daysRemaining: 365,
    status: 'active',
    expiresAt: new Date(Date.now() + 365 * 24 * 3600 * 1000).toISOString(),
    licenseKey: 'APEX-2026-ANNUAL-PRO',
    vendorUpiId: 'apexplay.vendor@okaxis',
    vendorName: 'ApexPlay Technologies India',
    vendorPhone: '+91 98765 00001',
    history: []
  };

  const upiPayload = `upi://pay?pa=${sub.vendorUpiId}&pn=${encodeURIComponent(sub.vendorName)}&am=10000&cu=INR&tn=ApexPlay%20Annual%20Commercial%20License`;

  const copyVpa = () => {
    navigator.clipboard.writeText(sub.vendorUpiId);
    setCopiedVpa(true);
    addToast('UPI ID copied to clipboard!', 'info');
    setTimeout(() => setCopiedVpa(false), 2500);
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

  const isExpired = sub.status === 'expired' || sub.daysRemaining <= 0;
  const isExpiringSoon = sub.status === 'expiring_soon' || (sub.daysRemaining <= 15 && !isExpired);

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/85 backdrop-blur-md animate-fadeIn">
      <div className="bg-dark-850 border border-slate-700/80 rounded-3xl w-full max-w-2xl shadow-2xl overflow-hidden flex flex-col max-h-[90vh]">
        {/* Header Banner */}
        <div className="px-6 py-5 border-b border-slate-800 bg-gradient-to-r from-amber-500/10 via-dark-850 to-cyan-500/10 flex items-center justify-between">
          <div className="flex items-center gap-3">
            <div className="w-12 h-12 rounded-2xl bg-gradient-to-br from-amber-400 to-amber-600 flex items-center justify-center text-dark-950 shadow-lg shadow-amber-500/20">
              <Crown className="w-7 h-7" />
            </div>
            <div>
              <div className="flex items-center gap-2">
                <h2 className="text-lg font-black text-white tracking-wide">ApexPlay Commercial License</h2>
                <span className="text-[10px] font-black uppercase tracking-wider px-2 py-0.5 rounded-full bg-amber-500/20 text-amber-300 border border-amber-500/30">
                  Annual Pro
                </span>
              </div>
              <p className="text-xs text-slate-400">Official Software Subscription & Commercial Activation</p>
            </div>
          </div>
          <button onClick={closeModals} className="p-2 text-slate-400 hover:text-white rounded-xl hover:bg-slate-800 transition">
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Content Body */}
        <div className="p-6 overflow-y-auto space-y-6">
          {/* Status KPI Card */}
          <div className={`p-4 rounded-2xl border flex items-center justify-between ${
            isExpired
              ? 'bg-rose-500/10 border-rose-500/30 text-rose-300'
              : isExpiringSoon
              ? 'bg-amber-500/10 border-amber-500/30 text-amber-300'
              : 'bg-emerald-500/10 border-emerald-500/20 text-emerald-300'
          }`}>
            <div className="flex items-center gap-3">
              <div className={`w-10 h-10 rounded-xl flex items-center justify-center ${
                isExpired ? 'bg-rose-500/20 text-rose-400' : 'bg-emerald-500/20 text-emerald-400'
              }`}>
                {isExpired ? <AlertTriangle className="w-5 h-5" /> : <ShieldCheck className="w-6 h-6" />}
              </div>
              <div>
                <span className="text-xs font-bold uppercase tracking-wider block">
                  {isExpired ? 'License Expired' : isExpiringSoon ? 'Renewal Needed Soon' : 'Subscription Active'}
                </span>
                <p className="text-xs text-slate-300">
                  Valid Until: <span className="font-bold text-white font-mono">{new Date(sub.expiresAt).toLocaleDateString('en-IN', { day: '2-digit', month: 'short', year: 'numeric' })}</span>
                </p>
              </div>
            </div>

            <div className="text-right">
              <span className="text-2xl font-black font-mono tracking-tight text-white block">
                {sub.daysRemaining} <span className="text-xs font-normal text-slate-400">days left</span>
              </span>
              <span className="text-[10px] text-slate-400 font-mono">Key: {sub.licenseKey}</span>
            </div>
          </div>

          {/* Pricing Highlight */}
          <div className="p-4 rounded-2xl bg-dark-900 border border-slate-800 flex items-center justify-between">
            <div>
              <span className="text-[11px] uppercase tracking-wider text-slate-400 block font-semibold">1-Year All-Inclusive Subscription</span>
              <p className="text-xl font-black text-amber-400 font-mono">
                {formatINR(sub.price || 10000)} <span className="text-xs font-normal text-slate-400">/ Year (₹833/month)</span>
              </p>
            </div>
            <div className="text-right text-[11px] text-slate-400 space-y-0.5">
              <p className="text-slate-300 font-medium">✓ Unlimited Stations (PS5, Pool, Snooker)</p>
              <p className="text-slate-300 font-medium">✓ Real-time Mobile QR Portals & GST Invoices</p>
            </div>
          </div>

          {/* Tabs for Subscription Methods */}
          <div className="flex border-b border-slate-800 gap-2">
            {[
              { id: 'upi', label: '1. Scan & Pay via UPI (Instant)', icon: QrCode },
              { id: 'key', label: '2. Enter License Key', icon: KeyRound },
              { id: 'history', label: '3. Invoices & History', icon: FileText }
            ].map(tab => {
              const Icon = tab.icon;
              const isSel = activeTab === tab.id;
              return (
                <button
                  key={tab.id}
                  onClick={() => setActiveTab(tab.id)}
                  className={`flex items-center gap-2 pb-2.5 px-3 text-xs font-bold transition border-b-2 ${
                    isSel
                      ? 'border-amber-400 text-amber-300'
                      : 'border-transparent text-slate-400 hover:text-white'
                  }`}
                >
                  <Icon className="w-4 h-4" />
                  {tab.label}
                </button>
              );
            })}
          </div>

          {/* TAB 1: Instant UPI Payment */}
          {activeTab === 'upi' && (
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-6 items-center">
              {/* QR Code */}
              <div className="p-5 rounded-2xl bg-white text-center shadow-xl flex flex-col items-center justify-center">
                <QRCodeSVG value={upiPayload} size={180} />
                <span className="text-xs font-black text-slate-900 mt-3 font-mono">₹10,000 &bull; 1 Year License</span>
                <span className="text-[10px] text-slate-600 mt-0.5">Scan with GPay / PhonePe / Paytm</span>
              </div>

              {/* UPI Instructions & UTR input */}
              <form onSubmit={handleUpiRenew} className="space-y-4">
                <div>
                  <label className="block text-[11px] uppercase tracking-wider font-bold text-slate-400 mb-1">
                    Payee UPI VPA ID
                  </label>
                  <div className="flex gap-2">
                    <input
                      type="text"
                      readOnly
                      value={sub.vendorUpiId}
                      className="flex-1 px-3 py-2 bg-dark-900 border border-slate-700 rounded-xl text-white font-mono text-xs"
                    />
                    <button
                      type="button"
                      onClick={copyVpa}
                      className="px-3 py-2 rounded-xl bg-dark-900 hover:bg-dark-800 border border-slate-700 text-slate-300 text-xs font-semibold flex items-center gap-1 transition"
                    >
                      {copiedVpa ? <Check className="w-3.5 h-3.5 text-emerald-400" /> : <Copy className="w-3.5 h-3.5" />}
                      {copiedVpa ? 'Copied' : 'Copy'}
                    </button>
                  </div>
                </div>

                <div>
                  <label className="block text-[11px] uppercase tracking-wider font-bold text-slate-300 mb-1">
                    Enter 12-Digit UPI Ref / UTR Number
                  </label>
                  <input
                    type="text"
                    required
                    placeholder="e.g. 432198765432"
                    value={utrNumber}
                    onChange={e => setUtrNumber(e.target.value)}
                    className="w-full px-3.5 py-2.5 bg-dark-900 border border-slate-700 rounded-xl text-white font-mono text-sm focus:border-amber-400 focus:outline-none"
                  />
                  <div className="flex items-center justify-between mt-1">
                    <span className="text-[10px] text-slate-500">
                      Found in payment details inside your PhonePe / GPay receipt.
                    </span>
                    <button
                      type="button"
                      onClick={() => setUtrNumber('987654321012')}
                      className="text-[10px] text-cyan-400 hover:underline font-mono"
                    >
                      Fill Demo UTR (987654321012)
                    </button>
                  </div>
                </div>

                <button
                  type="submit"
                  disabled={loading}
                  className="w-full py-3 rounded-xl bg-gradient-to-r from-amber-500 to-amber-600 hover:from-amber-400 hover:to-amber-500 text-dark-950 font-black text-xs shadow-lg shadow-amber-500/20 transition flex items-center justify-center gap-2 disabled:opacity-50"
                >
                  <CheckCircle className="w-4 h-4" />
                  {loading ? 'Verifying...' : 'Verify Payment & Activate 1 Year'}
                </button>
              </form>
            </div>
          )}

          {/* TAB 2: Offline License Key */}
          {activeTab === 'key' && (
            <form onSubmit={handleKeyActivate} className="p-5 rounded-2xl bg-dark-900 border border-slate-800 space-y-4">
              <div>
                <label className="block text-xs font-bold uppercase tracking-wider text-slate-300 mb-1.5">
                  Enter 16-Digit Commercial License Key
                </label>
                <input
                  type="text"
                  required
                  placeholder="APEX-XXXX-XXXX-XXXX"
                  value={licenseKey}
                  onChange={e => setLicenseKey(e.target.value)}
                  className="w-full px-3.5 py-2.5 bg-dark-950 border border-slate-700 rounded-xl text-white font-mono text-sm uppercase focus:border-amber-400 focus:outline-none"
                />
                <div className="flex items-center justify-between mt-2">
                  <p className="text-xs text-slate-400">
                    If you paid via cash or bank transfer, enter your activation key.
                  </p>
                  <button
                    type="button"
                    onClick={() => setLicenseKey('APEX-2026-KAIS-PRO1')}
                    className="text-[11px] text-cyan-400 hover:underline font-mono shrink-0 ml-2"
                  >
                    Fill Key: APEX-2026-KAIS-PRO1
                  </button>
                </div>
              </div>

              <button
                type="submit"
                disabled={loading}
                className="py-3 px-6 rounded-xl bg-cyan-500 hover:bg-cyan-400 text-dark-950 font-bold text-xs shadow-lg shadow-cyan-500/20 transition flex items-center gap-2 disabled:opacity-50"
              >
                <KeyRound className="w-4 h-4" />
                {loading ? 'Validating...' : 'Apply & Activate 1-Year License'}
              </button>
            </form>
          )}

          {/* TAB 3: History & Tax Invoices */}
          {activeTab === 'history' && (
            <div className="space-y-3">
              <h4 className="text-xs font-bold uppercase tracking-wider text-slate-300">
                Subscription & Renewal History
              </h4>
              {sub.history && sub.history.length > 0 ? (
                <div className="space-y-2">
                  {sub.history.map(item => (
                    <div key={item.id} className="p-3.5 rounded-xl bg-dark-900 border border-slate-800 flex items-center justify-between text-xs">
                      <div>
                        <span className="font-bold text-white block">{item.plan_name}</span>
                        <span className="text-[11px] text-slate-400 font-mono">
                          Inv: {item.invoice_number || 'SUB-2026-0001'} &bull; {new Date(item.created_at).toLocaleDateString('en-IN')} &bull; Ref: {item.payment_reference || 'N/A'}
                        </span>
                      </div>
                      <div className="flex items-center gap-3">
                        <span className="font-bold font-mono text-emerald-400 text-sm">
                          {formatINR(item.amount)}
                        </span>
                        <button
                          type="button"
                          onClick={() => openSubscriptionInvoice(item)}
                          className="px-2.5 py-1.5 rounded-lg bg-dark-850 hover:bg-slate-800 border border-slate-700 text-slate-300 font-semibold text-[11px] flex items-center gap-1 transition"
                        >
                          <FileText className="w-3.5 h-3.5 text-cyan-400" />
                          View Tax Invoice
                        </button>
                      </div>
                    </div>
                  ))}
                </div>
              ) : (
                <p className="text-xs text-slate-500 text-center py-6">No previous renewal records found.</p>
              )}
            </div>
          )}

          {/* Vendor Support Footer */}
          <div className="p-3.5 rounded-xl bg-dark-900/60 border border-slate-800 flex items-center justify-between text-xs text-slate-400">
            <div className="flex items-center gap-2">
              <Phone className="w-4 h-4 text-cyan-400" />
              <span>Need help or invoice copy? Contact: <strong className="text-white">{sub.vendorPhone}</strong></span>
            </div>
            <span className="text-[10px] text-slate-500">{sub.vendorName}</span>
          </div>
        </div>
      </div>
    </div>
  );
}
