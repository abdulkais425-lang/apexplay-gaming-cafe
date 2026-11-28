import React from 'react';
import { useApp } from '../../context/AppContext';
import { formatINR } from '../../utils/formatters';
import { Printer, Download, X, Crown, CheckCircle } from 'lucide-react';

export default function SubscriptionInvoiceModal() {
  const { modalState, closeModals, subscription, settings } = useApp();
  const item = modalState.subscriptionInvoiceModalData;

  if (!item) return null;

  const totalAmount = Number(item.amount) || 10000.0;
  // 18% GST calculation on ₹10,000:
  // Base = 10000 / 1.18 = 8474.58
  // Total Tax = 1525.42 (CGST 762.71 + SGST 762.71)
  const baseAmount = Math.round((totalAmount / 1.18) * 100) / 100;
  const taxAmount = Math.round((totalAmount - baseAmount) * 100) / 100;
  const halfTax = Math.round((taxAmount / 2) * 100) / 100;

  const handlePrint = () => {
    window.print();
  };

  const vendorName = subscription?.vendorName || 'ApexPlay Technologies India';
  const vendorPhone = subscription?.vendorPhone || '+91 98765 00001';
  const cafeName = settings?.name || 'Gaming Lounge & Café';
  const cafeAddress = settings?.address || 'India';
  const cafeGstin = settings?.gstin || 'Unregistered';

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/85 backdrop-blur-md animate-fadeIn">
      <div className="bg-dark-850 border border-slate-700/80 rounded-2xl w-full max-w-xl shadow-2xl p-6 text-white max-h-[90vh] overflow-y-auto">
        <div className="flex items-center justify-between pb-4 border-b border-slate-800">
          <div className="flex items-center gap-2 text-amber-400">
            <Crown className="w-5 h-5" />
            <span className="font-bold text-sm tracking-wide">Commercial License Tax Invoice</span>
          </div>
          <button onClick={closeModals} className="p-1 text-slate-400 hover:text-white">
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Printable Invoice Container */}
        <div id="sub-invoice-print" className="p-6 my-4 bg-white text-slate-900 rounded-xl shadow space-y-4 text-xs font-sans">
          {/* Header */}
          <div className="flex justify-between items-start border-b border-slate-200 pb-4">
            <div>
              <h1 className="text-base font-black text-slate-900">{vendorName}</h1>
              <p className="text-[11px] text-slate-600">Enterprise Gaming Software & POS Solutions</p>
              <p className="text-[11px] text-slate-600">Contact: {vendorPhone}</p>
              <p className="text-[10px] text-slate-500 font-mono mt-1">SAC Code: 997331 (Software Licensing)</p>
            </div>
            <div className="text-right">
              <span className="inline-block px-2 py-0.5 rounded bg-emerald-100 text-emerald-800 text-[10px] font-bold uppercase tracking-wider mb-1">
                PAID IN FULL
              </span>
              <p className="font-bold text-slate-900 font-mono text-sm">{item.invoice_number || 'SUB-2026-0001'}</p>
              <p className="text-[10px] text-slate-500">Date: {new Date(item.created_at).toLocaleDateString('en-IN')}</p>
            </div>
          </div>

          {/* Billed To */}
          <div className="grid grid-cols-2 gap-4 py-2 border-b border-slate-200">
            <div>
              <span className="text-[10px] uppercase font-bold text-slate-400 block">Billed To:</span>
              <p className="font-bold text-slate-800 text-sm">{cafeName}</p>
              <p className="text-slate-600 text-[11px]">{cafeAddress}</p>
              <p className="text-slate-600 text-[11px]">GSTIN: <span className="font-mono">{cafeGstin}</span></p>
            </div>
            <div className="text-right">
              <span className="text-[10px] uppercase font-bold text-slate-400 block">Subscription Duration:</span>
              <p className="font-bold text-slate-800">1 Full Year (365 Days)</p>
              <p className="text-slate-600 text-[11px]">
                Valid: {new Date(item.start_date).toLocaleDateString('en-IN')} - {new Date(item.end_date).toLocaleDateString('en-IN')}
              </p>
              <p className="text-slate-600 text-[10px] font-mono mt-1">Ref: {item.payment_reference || 'UPI Payment'}</p>
            </div>
          </div>

          {/* Line Items Table */}
          <table className="w-full text-left border-collapse my-2">
            <thead>
              <tr className="border-b border-slate-300 text-[10px] text-slate-500 uppercase">
                <th className="py-1.5">Description</th>
                <th className="py-1.5 text-center">HSN/SAC</th>
                <th className="py-1.5 text-right">Taxable Value</th>
              </tr>
            </thead>
            <tbody>
              <tr className="border-b border-slate-200">
                <td className="py-2">
                  <strong className="text-slate-900 block font-semibold">{item.plan_name}</strong>
                  <span className="text-[10px] text-slate-500">Includes all modules: Station Timers, QR Portals, POS & GST Billing, Shift Auditing</span>
                </td>
                <td className="py-2 text-center font-mono">997331</td>
                <td className="py-2 text-right font-mono font-bold">{formatINR(baseAmount)}</td>
              </tr>
            </tbody>
          </table>

          {/* Tax Breakdown */}
          <div className="space-y-1.5 pt-2 border-t border-slate-200 text-right">
            <div className="flex justify-between text-slate-600">
              <span>Taxable Value:</span>
              <span className="font-mono">{formatINR(baseAmount)}</span>
            </div>
            <div className="flex justify-between text-slate-600">
              <span>CGST (9.0%):</span>
              <span className="font-mono">{formatINR(halfTax)}</span>
            </div>
            <div className="flex justify-between text-slate-600">
              <span>SGST (9.0%):</span>
              <span className="font-mono">{formatINR(halfTax)}</span>
            </div>
            <div className="flex justify-between text-slate-900 font-bold text-sm pt-2 border-t border-slate-300">
              <span>Total Amount Paid (INR):</span>
              <span className="font-mono text-emerald-700">{formatINR(totalAmount)}</span>
            </div>
          </div>

          {/* Footer note */}
          <div className="pt-3 border-t border-slate-200 text-center text-[10px] text-slate-400">
            This is a computer-generated tax invoice for commercial software licensing. No signature required.
          </div>
        </div>

        {/* Action Buttons */}
        <div className="flex justify-end gap-3 pt-2">
          <button
            onClick={closeModals}
            className="px-4 py-2 rounded-xl border border-slate-700 hover:bg-slate-800 text-slate-300 text-xs font-semibold"
          >
            Close
          </button>
          <button
            onClick={handlePrint}
            className="px-5 py-2 rounded-xl bg-cyan-500 hover:bg-cyan-400 text-dark-950 font-bold text-xs flex items-center gap-1.5 shadow-lg shadow-cyan-500/20"
          >
            <Printer className="w-4 h-4" />
            Print / Save PDF
          </button>
        </div>
      </div>
    </div>
  );
}
