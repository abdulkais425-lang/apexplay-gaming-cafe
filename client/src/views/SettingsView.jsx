import React, { useState, useEffect } from 'react';
import { useApp } from '../context/AppContext';
import { formatINR } from '../utils/formatters';
import { Settings, Save, CheckCircle, ShieldCheck, Crown, QrCode, Phone, ArrowUpRight } from 'lucide-react';

export default function SettingsView() {
  const { settings, subscription, openSubscriptionModal, refreshAll, addToast, currentUser } = useApp();
  const [formData, setFormData] = useState({
    name: '',
    address: '',
    contact_phone: '',
    email: '',
    gstin: '',
    currency: '₹',
    timezone: 'Asia/Kolkata',
    invoice_prefix: 'APEX',
    tax_inclusive: 0,
    default_tax_rate: 18.0,
    pause_billable_default: 0,
    min_session_minutes: 15,
    rounding_interval_minutes: 1,
    vendor_upi_id: 'apexplay.vendor@okaxis',
    vendor_phone: '+91 98765 00001',
    vendor_name: 'ApexPlay Technologies India'
  });
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    if (settings) {
      setFormData({
        name: settings.name || '',
        address: settings.address || '',
        contact_phone: settings.contact_phone || '',
        email: settings.email || '',
        gstin: settings.gstin || '',
        currency: settings.currency || '₹',
        timezone: settings.timezone || 'Asia/Kolkata',
        invoice_prefix: settings.invoice_prefix || 'APEX',
        tax_inclusive: settings.tax_inclusive ? 1 : 0,
        default_tax_rate: settings.default_tax_rate || 18.0,
        pause_billable_default: settings.pause_billable_default ? 1 : 0,
        min_session_minutes: settings.min_session_minutes || 15,
        rounding_interval_minutes: settings.rounding_interval_minutes || 1,
        vendor_upi_id: settings.vendor_upi_id || 'apexplay.vendor@okaxis',
        vendor_phone: settings.vendor_phone || '+91 98765 00001',
        vendor_name: settings.vendor_name || 'ApexPlay Technologies India'
      });
    }
  }, [settings]);

  const handleSubmit = async (e) => {
    e.preventDefault();
    setLoading(true);
    try {
      const res = await fetch('/api/settings', {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          ...formData,
          staff_id: currentUser?.id,
          staff_name: currentUser?.name
        })
      }).then(r => r.json());

      if (res.success) {
        addToast('Settings & GST configuration updated successfully!', 'success');
        refreshAll();
      } else {
        addToast(res.error || 'Failed to update settings.', 'error');
      }
    } catch (err) {
      addToast(err.message, 'error');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="p-3 sm:p-6 space-y-4 sm:space-y-6 max-w-4xl">
      <div>
        <h2 className="text-xl font-bold dark:text-white text-slate-900 flex items-center gap-2">
          <Settings className="w-5 h-5 text-cyan-500" />
          Settings & Business Configuration
        </h2>
        <p className="text-xs dark:text-slate-400 text-slate-600">
          Store profile, Indian GST compliance, timer billing rules, and tax parameters
        </p>
      </div>

      <form onSubmit={handleSubmit} className="space-y-6">
        {/* Business Profile */}
        <div className="p-4 sm:p-6 rounded-2xl dark:bg-dark-850 bg-white border dark:border-slate-800 border-slate-200 space-y-4 shadow-sm">
          <div className="flex items-center justify-between border-b dark:border-slate-800 border-slate-200 pb-2">
            <h3 className="text-sm font-bold uppercase tracking-wider dark:text-white text-slate-900">
              1. Business Profile & Branding
            </h3>
            <span className="text-[10px] font-bold uppercase tracking-wider px-2 py-0.5 rounded-full bg-cyan-500/15 text-cyan-600 dark:text-cyan-300 border border-cyan-500/30">
              White-Label Customization
            </span>
          </div>

          <div className="flex items-center gap-3 p-3.5 rounded-2xl bg-gradient-to-r from-cyan-500/10 dark:via-dark-900 via-slate-50 to-blue-500/10 border border-cyan-500/20 text-xs dark:text-cyan-200 text-cyan-800">
            <Crown className="w-5 h-5 text-amber-500 shrink-0" />
            <div>
              <p className="font-bold dark:text-white text-slate-900">Custom Brand Name Enabled</p>
              <p className="text-[11px] dark:text-slate-400 text-slate-600 mt-0.5">
                Enter your gaming café name below. Once saved, it will immediately display on your sidebar, login screen, live customer links, and printed receipts.
              </p>
            </div>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div>
              <label className="block text-xs font-semibold dark:text-slate-300 text-slate-700 uppercase tracking-wider mb-1">
                Business / Brand Name
              </label>
              <input
                type="text"
                value={formData.name}
                onChange={e => setFormData({ ...formData, name: e.target.value })}
                className="w-full px-3.5 py-2 dark:bg-dark-900 bg-slate-50 border dark:border-slate-700 border-slate-300 rounded-xl dark:text-white text-slate-900 text-sm shadow-sm"
                required
              />
            </div>

            <div>
              <label className="block text-xs font-semibold dark:text-slate-300 text-slate-700 uppercase tracking-wider mb-1">
                GSTIN (Indian Tax Identifier)
              </label>
              <input
                type="text"
                value={formData.gstin}
                onChange={e => setFormData({ ...formData, gstin: e.target.value })}
                placeholder="29AABCU9603R1ZX"
                className="w-full px-3.5 py-2 dark:bg-dark-900 bg-slate-50 border dark:border-slate-700 border-slate-300 rounded-xl dark:text-white text-slate-900 font-mono text-sm uppercase shadow-sm"
              />
            </div>
          </div>

          <div>
            <label className="block text-xs font-semibold dark:text-slate-300 text-slate-700 uppercase tracking-wider mb-1">
              Store Address (Printed on Invoices)
            </label>
            <input
              type="text"
              value={formData.address}
              onChange={e => setFormData({ ...formData, address: e.target.value })}
              className="w-full px-3.5 py-2 dark:bg-dark-900 bg-slate-50 border dark:border-slate-700 border-slate-300 rounded-xl dark:text-white text-slate-900 text-sm shadow-sm"
            />
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div>
              <label className="block text-xs font-semibold dark:text-slate-300 text-slate-700 uppercase tracking-wider mb-1">
                Contact Phone
              </label>
              <input
                type="text"
                value={formData.contact_phone}
                onChange={e => setFormData({ ...formData, contact_phone: e.target.value })}
                className="w-full px-3.5 py-2 dark:bg-dark-900 bg-slate-50 border dark:border-slate-700 border-slate-300 rounded-xl dark:text-white text-slate-900 text-sm shadow-sm"
              />
            </div>

            <div>
              <label className="block text-xs font-semibold dark:text-slate-300 text-slate-700 uppercase tracking-wider mb-1">
                Contact Email
              </label>
              <input
                type="email"
                value={formData.email}
                onChange={e => setFormData({ ...formData, email: e.target.value })}
                className="w-full px-3.5 py-2 dark:bg-dark-900 bg-slate-50 border dark:border-slate-700 border-slate-300 rounded-xl dark:text-white text-slate-900 text-sm shadow-sm"
              />
            </div>
          </div>
        </div>

        {/* GST & Tax Treatment */}
        <div className="p-4 sm:p-6 rounded-2xl dark:bg-dark-850 bg-white border dark:border-slate-800 border-slate-200 space-y-4 shadow-sm">
          <h3 className="text-sm font-bold uppercase tracking-wider dark:text-white text-slate-900 border-b dark:border-slate-800 border-slate-200 pb-2">
            2. Indian GST & Tax Configuration
          </h3>

          <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
            <div>
              <label className="block text-xs font-semibold dark:text-slate-300 text-slate-700 uppercase tracking-wider mb-1">
                Default GST Rate (%)
              </label>
              <select
                value={formData.default_tax_rate}
                onChange={e => setFormData({ ...formData, default_tax_rate: Number(e.target.value) })}
                className="w-full px-3.5 py-2 dark:bg-dark-900 bg-slate-50 border dark:border-slate-700 border-slate-300 rounded-xl dark:text-white text-slate-900 text-sm font-mono shadow-sm"
              >
                <option value={0}>0% (Tax Exempt)</option>
                <option value={5}>5% (2.5% CGST + 2.5% SGST)</option>
                <option value={12}>12% (6% CGST + 6% SGST)</option>
                <option value={18}>18% (9% CGST + 9% SGST - Standard)</option>
                <option value={28}>28% (14% CGST + 14% SGST)</option>
              </select>
            </div>

            <div>
              <label className="block text-xs font-semibold dark:text-slate-300 text-slate-700 uppercase tracking-wider mb-1">
                Pricing Tax Treatment
              </label>
              <select
                value={formData.tax_inclusive}
                onChange={e => setFormData({ ...formData, tax_inclusive: Number(e.target.value) })}
                className="w-full px-3.5 py-2 dark:bg-dark-900 bg-slate-50 border dark:border-slate-700 border-slate-300 rounded-xl dark:text-white text-slate-900 text-xs shadow-sm"
              >
                <option value={0}>Tax Exclusive (Add GST on top)</option>
                <option value={1}>Tax Inclusive (Price includes GST)</option>
              </select>
            </div>

            <div>
              <label className="block text-xs font-semibold dark:text-slate-300 text-slate-700 uppercase tracking-wider mb-1">
                Invoice Number Prefix
              </label>
              <input
                type="text"
                value={formData.invoice_prefix}
                onChange={e => setFormData({ ...formData, invoice_prefix: e.target.value })}
                className="w-full px-3.5 py-2 dark:bg-dark-900 bg-slate-50 border dark:border-slate-700 border-slate-300 rounded-xl dark:text-white text-slate-900 font-mono text-sm uppercase shadow-sm"
              />
            </div>
          </div>
        </div>

        {/* Gaming Timer & Billing Rules */}
        <div className="p-4 sm:p-6 rounded-2xl dark:bg-dark-850 bg-white border dark:border-slate-800 border-slate-200 space-y-4 shadow-sm">
          <h3 className="text-sm font-bold uppercase tracking-wider dark:text-white text-slate-900 border-b dark:border-slate-800 border-slate-200 pb-2">
            3. Timer & Billing Rules
          </h3>

          <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
            <div>
              <label className="block text-xs font-semibold dark:text-slate-300 text-slate-700 uppercase tracking-wider mb-1">
                Minimum Session Duration
              </label>
              <select
                value={formData.min_session_minutes}
                onChange={e => setFormData({ ...formData, min_session_minutes: Number(e.target.value) })}
                className="w-full px-3.5 py-2 dark:bg-dark-900 bg-slate-50 border dark:border-slate-700 border-slate-300 rounded-xl dark:text-white text-slate-900 text-xs shadow-sm"
              >
                <option value={0}>No Minimum (Exact per min)</option>
                <option value={15}>15 Minutes Minimum</option>
                <option value={30}>30 Minutes Minimum</option>
                <option value={60}>1 Hour Minimum</option>
              </select>
            </div>

            <div>
              <label className="block text-xs font-semibold dark:text-slate-300 text-slate-700 uppercase tracking-wider mb-1">
                Time Rounding Interval
              </label>
              <select
                value={formData.rounding_interval_minutes}
                onChange={e => setFormData({ ...formData, rounding_interval_minutes: Number(e.target.value) })}
                className="w-full px-3.5 py-2 dark:bg-dark-900 bg-slate-50 border dark:border-slate-700 border-slate-300 rounded-xl dark:text-white text-slate-900 text-xs shadow-sm"
              >
                <option value={1}>1 Minute (Exact Proportional)</option>
                <option value={5}>Round up to 5 Minutes</option>
                <option value={15}>Round up to 15 Minutes</option>
              </select>
            </div>

            <div>
              <label className="block text-xs font-semibold dark:text-slate-300 text-slate-700 uppercase tracking-wider mb-1">
                Pause Billing Policy
              </label>
              <select
                value={formData.pause_billable_default}
                onChange={e => setFormData({ ...formData, pause_billable_default: Number(e.target.value) })}
                className="w-full px-3.5 py-2 dark:bg-dark-900 bg-slate-50 border dark:border-slate-700 border-slate-300 rounded-xl dark:text-white text-slate-900 text-xs shadow-sm"
              >
                <option value={0}>Pause Excluded (Do Not Charge Paused Time)</option>
                <option value={1}>Pause Billable (Charge continuous time)</option>
              </select>
            </div>
          </div>
        </div>

        {/* Section 4: Software License & Annual Subscription */}
        <div className="p-4 sm:p-6 rounded-2xl dark:bg-dark-850 bg-white border border-amber-500/30 space-y-4 shadow-sm">
          <div className="flex items-center justify-between border-b dark:border-slate-800 border-slate-200 pb-2">
            <h3 className="text-sm font-bold uppercase tracking-wider text-amber-500 dark:text-amber-300 flex items-center gap-2">
              <Crown className="w-4 h-4 text-amber-500" />
              4. Commercial Software License & Subscription (₹10,000 / Year)
            </h3>
            <span className="text-xs font-mono font-bold px-2.5 py-0.5 rounded-full bg-emerald-500/15 text-emerald-600 dark:text-emerald-300 border border-emerald-500/30">
              {subscription?.daysRemaining ?? 365} Days Active
            </span>
          </div>

          <div className="p-4 rounded-xl dark:bg-dark-900 bg-slate-50 border dark:border-slate-800 border-slate-200 flex items-center justify-between flex-wrap gap-4">
            <div>
              <span className="text-xs dark:text-slate-400 text-slate-500 block font-semibold">Active Commercial Plan:</span>
              <p className="text-base font-bold dark:text-white text-slate-900">ApexPlay Annual Commercial Pro License</p>
              <p className="text-xs dark:text-slate-400 text-slate-600 font-mono mt-0.5">
                License Key: <strong className="text-cyan-600 dark:text-cyan-400">{subscription?.licenseKey || 'APEX-2026-ANNUAL-PRO'}</strong>
              </p>
              <p className="text-xs dark:text-slate-400 text-slate-600 mt-0.5">
                Valid Until: <strong className="dark:text-white text-slate-900">{new Date(subscription?.expiresAt || Date.now() + 365*24*3600*1000).toLocaleDateString('en-IN', { day: '2-digit', month: 'short', year: 'numeric' })}</strong>
              </p>
            </div>

            <button
              type="button"
              onClick={openSubscriptionModal}
              className="py-2.5 px-4 rounded-xl bg-gradient-to-r from-amber-500 to-amber-600 hover:from-amber-400 hover:to-amber-500 text-dark-950 font-black text-xs shadow-lg shadow-amber-500/20 transition flex items-center gap-2"
            >
              <Crown className="w-4 h-4" />
              Manage Subscription & UPI Renewal (₹10,000)
              <ArrowUpRight className="w-3.5 h-3.5" />
            </button>
          </div>

          {/* Vendor Configuration */}
          <div className="pt-2">
            <span className="text-xs font-semibold dark:text-slate-400 text-slate-600 uppercase tracking-wider block mb-2">
              Vendor Payment & Support Settings (Configured for Software Reseller)
            </span>
            <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
              <div>
                <label className="block text-[11px] dark:text-slate-400 text-slate-600 mb-1">Vendor UPI ID (Receives ₹10,000 payments)</label>
                <input
                  type="text"
                  value={formData.vendor_upi_id}
                  onChange={e => setFormData({ ...formData, vendor_upi_id: e.target.value })}
                  placeholder="yourvpa@upi"
                  className="w-full px-3 py-1.5 dark:bg-dark-900 bg-slate-50 border dark:border-slate-700 border-slate-300 rounded-xl dark:text-white text-slate-900 font-mono text-xs shadow-sm"
                />
              </div>
              <div>
                <label className="block text-[11px] dark:text-slate-400 text-slate-600 mb-1">Vendor Support Phone</label>
                <input
                  type="text"
                  value={formData.vendor_phone}
                  onChange={e => setFormData({ ...formData, vendor_phone: e.target.value })}
                  placeholder="+91 98765 00001"
                  className="w-full px-3 py-1.5 dark:bg-dark-900 bg-slate-50 border dark:border-slate-700 border-slate-300 rounded-xl dark:text-white text-slate-900 text-xs shadow-sm"
                />
              </div>
              <div>
                <label className="block text-[11px] dark:text-slate-400 text-slate-600 mb-1">Vendor Business Name</label>
                <input
                  type="text"
                  value={formData.vendor_name}
                  onChange={e => setFormData({ ...formData, vendor_name: e.target.value })}
                  placeholder="ApexPlay Technologies India"
                  className="w-full px-3 py-1.5 dark:bg-dark-900 bg-slate-50 border dark:border-slate-700 border-slate-300 rounded-xl dark:text-white text-slate-900 text-xs shadow-sm"
                />
              </div>
            </div>
          </div>
        </div>

        {/* Submit button */}
        <div className="flex justify-end pt-2">
          <button
            type="submit"
            disabled={loading}
            className="px-6 py-3 rounded-xl bg-gradient-to-r from-cyan-500 to-blue-600 hover:from-cyan-400 hover:to-blue-500 text-white font-bold text-xs shadow-lg shadow-cyan-500/25 flex items-center gap-2 transition disabled:opacity-50"
          >
            <Save className="w-4 h-4" />
            {loading ? 'Saving...' : 'Save All Settings'}
          </button>
        </div>
      </form>
    </div>
  );
}
