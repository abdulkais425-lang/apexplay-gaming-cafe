import React, { useState } from 'react';
import { useApp } from '../../context/AppContext';
import { formatINR, formatDateTime, formatDuration } from '../../utils/formatters';
import { Printer, Share2, X, Check, Copy } from 'lucide-react';
import { QRCodeSVG } from 'qrcode.react';

export default function ThermalReceiptModal() {
  const { modalState, closeModals } = useApp();
  const invoiceData = modalState.thermalReceiptInvoice;
  const [paperWidth, setPaperWidth] = useState('80mm'); // '80mm' or '58mm'
  const [isDuplicate, setIsDuplicate] = useState(false);
  const [copied, setCopied] = useState(false);

  if (!invoiceData) return null;

  const { invoice, items = [], payments = [], business = {} } = invoiceData;

  const handlePrint = () => {
    window.print();
  };

  const handleWhatsAppShare = () => {
    const text = `*${business.name || 'ApexPlay Gaming Café'}* - Tax Invoice\n` +
      `Invoice: #${invoice.invoice_number}\n` +
      `Date: ${formatDateTime(invoice.created_at)}\n` +
      `Customer: ${invoice.customer_name}\n` +
      `Station: ${invoice.station_name} (${Math.round((invoice.duration_seconds || 0) / 60)} mins)\n` +
      `Total Amount: ${formatINR(invoice.total_amount)}\n` +
      `Paid: ${formatINR(invoice.paid_amount)}\n` +
      `Thank you for gaming with us!`;
    const url = `https://wa.me/${(invoice.customer_phone || '').replace(/[^0-9]/g, '')}?text=${encodeURIComponent(text)}`;
    window.open(url, '_blank');
  };

  const qrValue = `${window.location.origin}/live/inv_${invoice.id}`;

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/85 backdrop-blur-sm animate-fadeIn">
      <div className="bg-dark-850 border border-slate-700/80 rounded-2xl w-full max-w-lg shadow-2xl overflow-hidden flex flex-col max-h-[92vh]">
        {/* Controls bar */}
        <div className="flex items-center justify-between px-6 py-3.5 border-b border-slate-700/60 bg-dark-800">
          <div className="flex items-center gap-2">
            <span className="text-xs font-semibold text-slate-300">Format:</span>
            <button
              onClick={() => setPaperWidth('80mm')}
              className={`px-2.5 py-1 rounded text-xs font-medium transition ${paperWidth === '80mm' ? 'bg-cyan-500 text-white' : 'bg-dark-900 text-slate-400'}`}
            >
              80mm Standard
            </button>
            <button
              onClick={() => setPaperWidth('58mm')}
              className={`px-2.5 py-1 rounded text-xs font-medium transition ${paperWidth === '58mm' ? 'bg-cyan-500 text-white' : 'bg-dark-900 text-slate-400'}`}
            >
              58mm Compact
            </button>
            <label className="flex items-center gap-1.5 ml-2 text-xs text-slate-400 cursor-pointer">
              <input
                type="checkbox"
                checked={isDuplicate}
                onChange={e => setIsDuplicate(e.target.checked)}
                className="rounded bg-dark-900 border-slate-700 text-cyan-500"
              />
              Duplicate Copy
            </label>
          </div>
          <button
            onClick={closeModals}
            className="p-1.5 rounded-lg text-slate-400 hover:text-white hover:bg-slate-700 transition"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Printable Thermal Receipt Container */}
        <div className="p-6 overflow-y-auto flex justify-center bg-slate-900/60">
          <div
            id="printable-receipt"
            style={{ width: paperWidth === '58mm' ? '280px' : '380px' }}
            className="bg-white text-black p-5 rounded shadow-lg font-mono text-[12px] leading-tight select-all"
          >
            {/* Header */}
            <div className="text-center pb-3 border-b border-dashed border-gray-400">
              {isDuplicate && (
                <div className="inline-block px-2 py-0.5 mb-1.5 text-[10px] font-bold uppercase tracking-widest border border-black">
                  ** DUPLICATE COPY **
                </div>
              )}
              <h2 className="text-base font-black uppercase tracking-wider">{business.name || 'APEXPLAY GAMING LOUNGE'}</h2>
              <p className="text-[10px] text-gray-700 mt-1">{business.address || 'Indiranagar, Bengaluru - 560038'}</p>
              <p className="text-[10px] text-gray-700">Phone: {business.contact_phone || '+91 98765 43210'}</p>
              <p className="text-[10px] font-bold text-gray-800">GSTIN: {business.gstin || '29AABCU9603R1ZX'}</p>
            </div>

            {/* Invoice meta */}
            <div className="py-2.5 border-b border-dashed border-gray-400 space-y-1 text-[11px]">
              <div className="flex justify-between">
                <span className="font-bold">INVOICE NO:</span>
                <span>#{invoice.invoice_number}</span>
              </div>
              <div className="flex justify-between">
                <span>DATE & TIME:</span>
                <span>{formatDateTime(invoice.created_at)}</span>
              </div>
              <div className="flex justify-between">
                <span>CUSTOMER:</span>
                <span className="font-bold">{invoice.customer_name}</span>
              </div>
              {invoice.customer_phone && (
                <div className="flex justify-between">
                  <span>PHONE:</span>
                  <span>{invoice.customer_phone}</span>
                </div>
              )}
              <div className="flex justify-between">
                <span>STATION:</span>
                <span>{invoice.station_name}</span>
              </div>
              {invoice.duration_seconds > 0 && (
                <div className="flex justify-between">
                  <span>PLAYING TIME:</span>
                  <span>{formatDuration(invoice.duration_seconds)}</span>
                </div>
              )}
            </div>

            {/* Line items table */}
            <div className="py-2.5 border-b border-dashed border-gray-400">
              <div className="flex justify-between font-bold border-b border-black pb-1 mb-1 text-[11px]">
                <span>ITEM</span>
                <span>QTY x RATE</span>
                <span>AMT (₹)</span>
              </div>

              {items.map((it, idx) => (
                <div key={idx} className="flex justify-between py-0.5 text-[11px]">
                  <span className="truncate max-w-[140px]">{it.item_name}</span>
                  <span className="text-gray-600">{it.quantity} x {formatINR(it.unit_price)}</span>
                  <span className="font-bold">{formatINR(it.total_price)}</span>
                </div>
              ))}
            </div>

            {/* Totals */}
            <div className="py-2.5 border-b border-dashed border-gray-400 space-y-1 text-[11px]">
              <div className="flex justify-between">
                <span>SUBTOTAL:</span>
                <span className="font-bold">{formatINR(invoice.subtotal + (invoice.discount_amount || 0))}</span>
              </div>
              {invoice.discount_amount > 0 && (
                <div className="flex justify-between font-bold text-gray-800">
                  <span>DISCOUNT:</span>
                  <span>-{formatINR(invoice.discount_amount)}</span>
                </div>
              )}
              <div className="flex justify-between">
                <span>NET TAXABLE:</span>
                <span>{formatINR(invoice.subtotal)}</span>
              </div>
              <div className="flex justify-between text-gray-700">
                <span>CGST (9%):</span>
                <span>{formatINR(invoice.cgst_amount)}</span>
              </div>
              <div className="flex justify-between text-gray-700">
                <span>SGST (9%):</span>
                <span>{formatINR(invoice.sgst_amount)}</span>
              </div>
              <div className="flex justify-between text-sm font-black pt-1 border-t border-black">
                <span>TOTAL PAYABLE:</span>
                <span>{formatINR(invoice.total_amount)}</span>
              </div>
              <div className="flex justify-between text-xs font-bold text-gray-800">
                <span>AMOUNT PAID:</span>
                <span>{formatINR(invoice.paid_amount)}</span>
              </div>
              {invoice.balance_amount > 0 && (
                <div className="flex justify-between font-bold text-red-600">
                  <span>BALANCE DUE:</span>
                  <span>{formatINR(invoice.balance_amount)}</span>
                </div>
              )}
            </div>

            {/* Payments breakdown */}
            {payments.length > 0 && (
              <div className="py-2 text-[10px] border-b border-dashed border-gray-400">
                <span className="font-bold block mb-0.5">PAYMENT DETAILS:</span>
                {payments.map((p, idx) => (
                  <div key={idx} className="flex justify-between text-gray-700">
                    <span className="uppercase">{p.payment_method} {p.transaction_reference ? `(${p.transaction_reference})` : ''}</span>
                    <span className="font-bold">{formatINR(p.amount)}</span>
                  </div>
                ))}
              </div>
            )}

            {/* QR code and footer */}
            <div className="pt-3 text-center space-y-1">
              <div className="flex justify-center py-1">
                <QRCodeSVG value={qrValue} size={64} />
              </div>
              <p className="text-[10px] font-bold">Scan QR for Digital e-Receipt</p>
              <p className="text-[9px] text-gray-600">Issued by: {invoice.staff_name || 'Staff'}</p>
              <p className="text-[10px] italic pt-1">*** Thank You! Visit Again! ***</p>
            </div>
          </div>
        </div>

        {/* Action bar */}
        <div className="flex items-center justify-between px-6 py-4 border-t border-slate-700/60 bg-dark-800">
          <button
            onClick={handleWhatsAppShare}
            className="px-4 py-2 rounded-xl bg-emerald-600/20 text-emerald-400 border border-emerald-500/30 hover:bg-emerald-600/30 text-xs font-semibold flex items-center gap-1.5 transition"
          >
            <Share2 className="w-4 h-4" />
            Share WhatsApp
          </button>
          <div className="flex gap-2">
            <button
              onClick={closeModals}
              className="px-4 py-2 rounded-xl border border-slate-700 text-slate-300 hover:bg-slate-850 text-xs font-medium transition"
            >
              Close
            </button>
            <button
              onClick={handlePrint}
              className="px-5 py-2 rounded-xl bg-cyan-500 hover:bg-cyan-400 text-white text-xs font-bold shadow-lg shadow-cyan-500/20 flex items-center gap-1.5 transition"
            >
              <Printer className="w-4 h-4" />
              Print Receipt
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}
