import React, { useState, useEffect } from 'react';
import { useApp } from '../context/AppContext';
import { formatINR, formatDateTime } from '../utils/formatters';
import { Receipt, Search, Printer, Share2, Plus, RotateCcw, CheckCircle, Clock, AlertCircle } from 'lucide-react';

export default function BillingPosView() {
  const { openThermalReceipt, refreshAll, addToast, currentUser, products, settings } = useApp();
  const [invoices, setInvoices] = useState([]);
  const [search, setSearch] = useState('');
  const [showDirectPos, setShowDirectPos] = useState(false);
  const [cart, setCart] = useState({});
  const [custName, setCustName] = useState('Walk-in Guest');
  const [custPhone, setCustPhone] = useState('');
  const [paymentMethod, setPaymentMethod] = useState('upi');
  const [refundModalInvoice, setRefundModalInvoice] = useState(null);
  const [refundReason, setRefundReason] = useState('');
  const [loading, setLoading] = useState(false);

  const fetchInvoices = async () => {
    try {
      const url = search ? `/api/invoices?search=${encodeURIComponent(search)}` : '/api/invoices';
      const res = await fetch(url).then(r => r.json());
      if (res.success) setInvoices(res.data);
    } catch (err) {
      console.error(err);
    }
  };

  useEffect(() => {
    fetchInvoices();
  }, [search]);

  // Cart calculation for direct POS
  const cartItems = Object.entries(cart)
    .filter(([_, qty]) => qty > 0)
    .map(([id, qty]) => {
      const prod = products.find(p => p.id === id);
      return {
        ...prod,
        qty,
        total: (prod?.selling_price || 0) * qty
      };
    });

  const cartTotal = cartItems.reduce((sum, item) => sum + item.total, 0);

  const handleQuickAdd = (prodId) => {
    setCart(prev => ({
      ...prev,
      [prodId]: (prev[prodId] || 0) + 1
    }));
  };

  const handleDirectCheckout = async () => {
    if (cartItems.length === 0) {
      addToast('Cart is empty. Select items to checkout.', 'error');
      return;
    }

    setLoading(true);
    try {
      const items = cartItems.map(c => ({
        type: 'fnb',
        name: c.name,
        quantity: c.qty,
        unit_price: c.selling_price,
        total_price: c.total
      }));

      const res = await fetch('/api/invoices/generate', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          customer_name: custName,
          customer_phone: custPhone,
          station_name: 'POS Counter Sale',
          category_name: 'F&B & Retail',
          fnb_amount: cartTotal,
          items,
          payments: [{ method: paymentMethod, amount: cartTotal, ref: 'Direct POS' }],
          staff_id: currentUser?.id,
          staff_name: currentUser?.name
        })
      }).then(r => r.json());

      if (res.success) {
        addToast(`Invoice #${res.data.invoiceNumber} created!`, 'success');
        setCart({});
        setShowDirectPos(false);
        refreshAll();
        fetchInvoices();

        // Open thermal receipt
        fetch(`/api/invoices/${res.data.invoiceId}`)
          .then(r => r.json())
          .then(invRes => {
            if (invRes.success) openThermalReceipt(invRes.data);
          });
      } else {
        addToast(res.error || 'Checkout failed.', 'error');
      }
    } catch (err) {
      addToast(err.message, 'error');
    } finally {
      setLoading(false);
    }
  };

  const handleOpenInvoice = async (invId) => {
    try {
      const res = await fetch(`/api/invoices/${invId}`).then(r => r.json());
      if (res.success) {
        openThermalReceipt(res.data);
      }
    } catch (err) {
      addToast(err.message, 'error');
    }
  };

  const handleProcessRefund = async (e) => {
    e.preventDefault();
    if (!refundReason) {
      addToast('Please enter reason for refund authorization.', 'error');
      return;
    }
    try {
      const res = await fetch(`/api/invoices/${refundModalInvoice.id}/refund`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          refund_reason: refundReason,
          staff_id: currentUser?.id,
          staff_name: currentUser?.name
        })
      }).then(r => r.json());

      if (res.success) {
        addToast(`Refunded ₹${res.refundAmount} successfully!`, 'success');
        setRefundModalInvoice(null);
        setRefundReason('');
        fetchInvoices();
        refreshAll();
      } else {
        addToast(res.error || 'Refund failed.', 'error');
      }
    } catch (err) {
      addToast(err.message, 'error');
    }
  };

  return (
    <div className="p-3 sm:p-6 space-y-4 sm:space-y-6">
      {/* Title & Actions */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h2 className="text-xl font-bold dark:text-white text-slate-900 flex items-center gap-2">
            <Receipt className="w-5 h-5 text-cyan-500" />
            Billing & POS Management
          </h2>
          <p className="text-xs dark:text-slate-400 text-slate-600">POS register, invoice receipts, split payments, and GST compliance</p>
        </div>

        <button
          onClick={() => setShowDirectPos(!showDirectPos)}
          className={`px-4 py-2.5 rounded-xl font-bold text-xs shadow-lg transition flex items-center justify-center gap-1.5 shrink-0 ${
            showDirectPos
              ? 'dark:bg-slate-700 bg-slate-200 dark:text-white text-slate-800'
              : 'bg-emerald-600 hover:bg-emerald-500 text-white shadow-emerald-600/20'
          }`}
        >
          <Plus className="w-4 h-4" />
          {showDirectPos ? 'Close Quick Counter' : 'Direct F&B Counter Sale'}
        </button>
      </div>

      {/* Direct F&B Counter POS Panel */}
      {showDirectPos && (
        <div className="p-4 sm:p-5 rounded-2xl dark:bg-dark-850 bg-white border dark:border-emerald-500/30 border-emerald-300 shadow-xl grid grid-cols-1 lg:grid-cols-3 gap-6 animate-fadeIn">
          {/* Products Grid */}
          <div className="lg:col-span-2 space-y-3">
            <h3 className="text-xs font-bold uppercase tracking-wider dark:text-slate-300 text-slate-700">
              Quick Item Tap (Snacks & Drinks)
            </h3>
            <div className="grid grid-cols-2 sm:grid-cols-3 gap-2.5 max-h-[300px] overflow-y-auto pr-1">
              {products.map(p => (
                <button
                  key={p.id}
                  onClick={() => handleQuickAdd(p.id)}
                  className="p-3 rounded-xl dark:bg-dark-900 bg-slate-50 border dark:border-slate-800 border-slate-200 hover:border-cyan-500 text-left transition active:scale-95 flex flex-col justify-between"
                >
                  <span className="font-bold dark:text-white text-slate-900 text-xs leading-tight line-clamp-1">{p.name}</span>
                  <div className="flex justify-between items-center mt-2">
                    <span className="font-mono text-cyan-600 dark:text-cyan-400 font-bold text-xs">{formatINR(p.selling_price)}</span>
                    <span className="text-[10px] dark:text-slate-500 text-slate-500">Stock: {p.current_stock}</span>
                  </div>
                </button>
              ))}
            </div>
          </div>

          {/* Cart & Checkout */}
          <div className="p-4 rounded-xl dark:bg-dark-900 bg-slate-50 border dark:border-slate-800 border-slate-200 flex flex-col justify-between space-y-3">
            <div>
              <h3 className="text-xs font-bold uppercase tracking-wider dark:text-slate-300 text-slate-700 mb-2">Current Cart</h3>
              {cartItems.length === 0 ? (
                <p className="text-xs dark:text-slate-500 text-slate-500 py-6 text-center">Tap products on the left to add to bill.</p>
              ) : (
                <div className="space-y-1.5 max-h-[140px] overflow-y-auto pr-1 text-xs">
                  {cartItems.map(c => (
                    <div key={c.id} className="flex justify-between items-center dark:text-slate-300 text-slate-700">
                      <span>{c.qty}x {c.name}</span>
                      <span className="font-mono font-bold dark:text-white text-slate-900">{formatINR(c.total)}</span>
                    </div>
                  ))}
                </div>
              )}
            </div>

            <div className="pt-2 border-t dark:border-slate-800 border-slate-200 space-y-2">
              <div className="flex justify-between items-center">
                <span className="text-xs dark:text-slate-400 text-slate-600">Total Payable:</span>
                <span className="text-xl font-black font-mono text-emerald-600 dark:text-emerald-400">{formatINR(cartTotal)}</span>
              </div>

              <div className="grid grid-cols-2 gap-2 text-xs">
                <input
                  type="text"
                  value={custName}
                  onChange={e => setCustName(e.target.value)}
                  placeholder="Customer Name"
                  className="px-2.5 py-1.5 dark:bg-dark-850 bg-white border dark:border-slate-700 border-slate-300 rounded-lg dark:text-white text-slate-900"
                />
                <select
                  value={paymentMethod}
                  onChange={e => setPaymentMethod(e.target.value)}
                  className="px-2.5 py-1.5 dark:bg-dark-850 bg-white border dark:border-slate-700 border-slate-300 rounded-lg dark:text-white text-slate-900"
                >
                  <option value="upi">UPI / QR</option>
                  <option value="cash">Cash</option>
                  <option value="card">Card</option>
                </select>
              </div>

              <button
                onClick={handleDirectCheckout}
                disabled={loading || cartItems.length === 0}
                className="w-full py-2.5 rounded-xl bg-emerald-600 hover:bg-emerald-500 text-white font-bold text-xs shadow-md shadow-emerald-600/20 disabled:opacity-50"
              >
                {loading ? 'Processing...' : 'Charge & Print Receipt'}
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Invoices Search Bar */}
      <div className="relative">
        <Search className="w-4 h-4 text-slate-400 absolute left-3.5 top-3" />
        <input
          type="text"
          value={search}
          onChange={e => setSearch(e.target.value)}
          placeholder="Search by invoice number (#APEX-2026-...), customer name, or phone number..."
          className="w-full pl-10 pr-4 py-2.5 dark:bg-dark-850 bg-white border dark:border-slate-800 border-slate-300 rounded-xl text-xs dark:text-white text-slate-900 placeholder-slate-400 focus:outline-none focus:border-cyan-500 shadow-sm"
        />
      </div>

      {/* Invoices Table */}
      <div className="dark:bg-dark-850 bg-white border dark:border-slate-800 border-slate-200 rounded-2xl overflow-hidden shadow-sm">
        <div className="overflow-x-auto">
          <table className="w-full text-left text-xs min-w-[640px]">
            <thead className="dark:bg-dark-900 bg-slate-100 border-b dark:border-slate-800 border-slate-200 dark:text-slate-400 text-slate-600 font-semibold uppercase tracking-wider">
              <tr>
                <th className="py-3 px-4">Invoice #</th>
                <th className="py-3 px-4">Date & Time</th>
                <th className="py-3 px-4">Customer</th>
                <th className="py-3 px-4">Station / Source</th>
                <th className="py-3 px-4">Subtotal</th>
                <th className="py-3 px-4">GST (18%)</th>
                <th className="py-3 px-4">Total Amount</th>
                <th className="py-3 px-4">Status</th>
                <th className="py-3 px-4 text-right">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y dark:divide-slate-800/60 divide-slate-200 font-medium">
              {invoices.map(inv => {
                const isPaid = inv.payment_status === 'paid';
                const isPartial = inv.payment_status === 'partial';
                const isRefunded = inv.payment_status === 'refunded';

                return (
                  <tr key={inv.id} className="hover:dark:bg-dark-800/50 hover:bg-slate-50 transition">
                    <td className="py-3.5 px-4 font-mono font-bold text-cyan-600 dark:text-cyan-400">
                      #{inv.invoice_number}
                    </td>
                    <td className="py-3.5 px-4 dark:text-slate-400 text-slate-600 font-mono">
                      {formatDateTime(inv.created_at)}
                    </td>
                    <td className="py-3.5 px-4">
                      <div className="font-bold dark:text-white text-slate-900">{inv.customer_name}</div>
                      {inv.customer_phone && <div className="text-[10px] dark:text-slate-500 text-slate-500">{inv.customer_phone}</div>}
                    </td>
                    <td className="py-3.5 px-4 dark:text-slate-300 text-slate-700">
                      {inv.station_name || 'POS Counter'}
                    </td>
                    <td className="py-3.5 px-4 font-mono dark:text-slate-300 text-slate-700">
                      {formatINR(inv.subtotal)}
                    </td>
                    <td className="py-3.5 px-4 font-mono dark:text-slate-400 text-slate-600">
                      {formatINR((inv.cgst_amount || 0) + (inv.sgst_amount || 0))}
                    </td>
                    <td className="py-3.5 px-4 font-mono font-bold dark:text-white text-slate-900 text-sm">
                      {formatINR(inv.total_amount)}
                    </td>
                    <td className="py-3.5 px-4">
                      <span className={`px-2 py-0.5 rounded-full text-[10px] font-bold uppercase ${
                        isPaid ? 'bg-emerald-500/10 text-emerald-600 dark:text-emerald-400 border border-emerald-500/20' :
                        isPartial ? 'bg-amber-500/10 text-amber-600 dark:text-amber-400 border border-amber-500/20' :
                        isRefunded ? 'bg-rose-500/10 text-rose-500 dark:text-rose-400 border border-rose-500/20 line-through' :
                        'dark:bg-slate-800 bg-slate-200 dark:text-slate-400 text-slate-700'
                      }`}>
                        {inv.payment_status}
                      </span>
                    </td>
                    <td className="py-3.5 px-4 text-right">
                      <div className="flex items-center justify-end gap-1.5">
                        <button
                          onClick={() => handleOpenInvoice(inv.id)}
                          className="px-2.5 py-1.5 rounded-lg dark:bg-dark-900 bg-slate-100 hover:dark:bg-slate-800 hover:bg-slate-200 border dark:border-slate-700 border-slate-300 dark:text-slate-300 text-slate-700 hover:dark:text-white hover:text-slate-900 flex items-center gap-1 text-[11px] font-semibold"
                          title="Print Thermal Receipt"
                        >
                          <Printer className="w-3.5 h-3.5" />
                          Receipt
                        </button>

                        {!isRefunded && currentUser.role === 'owner' && (
                          <button
                            onClick={() => setRefundModalInvoice(inv)}
                            className="p-1.5 rounded-lg text-slate-400 hover:text-rose-500 hover:bg-rose-500/10 transition"
                            title="Authorize Refund (Owner Only)"
                          >
                            <RotateCcw className="w-3.5 h-3.5" />
                          </button>
                        )}
                      </div>
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      </div>

      {/* Refund Modal */}
      {refundModalInvoice && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/80 backdrop-blur-sm animate-fadeIn">
          <div className="dark:bg-dark-850 bg-white border border-rose-500/30 rounded-2xl w-full max-w-md shadow-2xl p-6 space-y-4">
            <h3 className="text-base font-bold dark:text-white text-slate-900 flex items-center gap-2">
              <RotateCcw className="w-5 h-5 text-rose-500" />
              Authorize Invoice Refund
            </h3>
            <p className="text-xs dark:text-slate-400 text-slate-600">
              Invoice #{refundModalInvoice.invoice_number} &bull; Paid: {formatINR(refundModalInvoice.paid_amount)}
            </p>

            <div>
              <label className="block text-xs font-semibold dark:text-slate-300 text-slate-700 uppercase tracking-wider mb-1">
                Mandatory Authorization Reason
              </label>
              <textarea
                rows={3}
                value={refundReason}
                onChange={e => setRefundReason(e.target.value)}
                placeholder="Reason for refund (e.g. game glitch, power disruption, wrong charge)..."
                className="w-full px-3 py-2 dark:bg-dark-900 bg-slate-50 border dark:border-slate-700 border-slate-300 rounded-xl dark:text-white text-slate-900 text-xs"
                required
              />
            </div>

            <div className="flex justify-end gap-2 pt-2 border-t dark:border-slate-800 border-slate-200">
              <button
                type="button"
                onClick={() => setRefundModalInvoice(null)}
                className="px-4 py-2 rounded-xl border dark:border-slate-700 border-slate-300 dark:text-slate-300 text-slate-700 text-xs"
              >
                Cancel
              </button>
              <button
                type="button"
                onClick={handleProcessRefund}
                className="px-5 py-2 rounded-xl bg-rose-600 hover:bg-rose-500 text-white font-bold text-xs"
              >
                Confirm Refund
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
