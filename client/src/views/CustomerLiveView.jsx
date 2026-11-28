import React, { useState, useEffect } from 'react';
import { formatINR, formatDuration, formatTimeOnly } from '../utils/formatters';
import { Gamepad2, Clock, Coffee, Plus, CheckCircle, Flame, Sparkles } from 'lucide-react';

export default function CustomerLiveView({ token }) {
  const [data, setData] = useState(null);
  const [products, setProducts] = useState([]);
  const [loading, setLoading] = useState(true);
  const [selectedProd, setSelectedProd] = useState('');
  const [quantity, setQuantity] = useState(1);
  const [orderSent, setOrderSent] = useState(false);
  const [orderMessage, setOrderMessage] = useState('');

  const fetchLive = async () => {
    try {
      const [liveRes, prodRes] = await Promise.all([
        fetch(`/api/live/${token}`).then(r => r.json()),
        fetch('/api/products').then(r => r.json())
      ]);
      if (liveRes.success) setData(liveRes.data);
      if (prodRes.success) {
        setProducts(prodRes.data);
        if (!selectedProd && prodRes.data.length > 0) {
          setSelectedProd(prodRes.data[0].id);
        }
      }
    } catch (err) {
      console.error(err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchLive();
    const interval = setInterval(fetchLive, 2000);
    return () => clearInterval(interval);
  }, [token]);

  const handleOrderSnack = async (e) => {
    e.preventDefault();
    if (!selectedProd) return;

    try {
      const res = await fetch(`/api/live/${token}/order`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          product_id: selectedProd,
          quantity: Number(quantity)
        })
      }).then(r => r.json());

      if (res.success) {
        setOrderSent(true);
        setOrderMessage(res.message);
        setTimeout(() => setOrderSent(false), 4000);
        fetchLive();
      }
    } catch (err) {
      console.error(err);
    }
  };

  if (loading) {
    return (
      <div className="min-h-screen bg-dark-950 text-white flex items-center justify-center p-6 text-center">
        <div className="space-y-3">
          <Gamepad2 className="w-10 h-10 text-cyan-400 animate-spin mx-auto" />
          <p className="text-sm font-semibold">Connecting to ApexPlay Live Gaming Hub...</p>
        </div>
      </div>
    );
  }

  // 1. Overview Screen: Shows all 7 stations and live availability to clients
  if (data?.isOverview) {
    const stations = data.stations || [];
    const availableCount = stations.filter(s => s.status === 'available').length;
    return (
      <div className="min-h-screen bg-dark-950 text-white flex flex-col justify-between max-w-lg mx-auto p-4 sm:p-6 space-y-6">
        {/* Header */}
        <div className="text-center space-y-2 pt-2">
          <div className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-cyan-500/10 text-cyan-400 border border-cyan-500/20 text-xs font-bold font-mono">
            <Sparkles className="w-3.5 h-3.5" /> APEXPLAY LIVE LOUNGE
          </div>
          <h1 className="text-2xl font-black tracking-tight">{data.business?.name || 'ApexPlay Gaming Café'}</h1>
          <p className="text-xs text-slate-400">Live Station Availability & Rates</p>
          <div className="inline-block px-3 py-1 rounded-full bg-emerald-500/10 border border-emerald-500/20 text-emerald-400 text-xs font-semibold">
            🟢 {availableCount} of {stations.length} Stations Available Now
          </div>
        </div>

        {/* Stations List */}
        <div className="space-y-3">
          {stations.map(stn => {
            const isAvail = stn.status === 'available';
            return (
              <div
                key={stn.id}
                className={`p-4 rounded-2xl border transition ${
                  isAvail
                    ? 'bg-dark-850 border-slate-800 hover:border-emerald-500/40'
                    : 'bg-dark-900/60 border-slate-800/60 opacity-85'
                }`}
              >
                <div className="flex items-center justify-between">
                  <div className="flex items-center gap-3">
                    <div
                      className="w-3 h-3 rounded-full"
                      style={{ backgroundColor: isAvail ? '#22c55e' : '#ef4444' }}
                    />
                    <div>
                      <h3 className="font-bold text-sm text-white">{stn.name}</h3>
                      <p className="text-[11px] text-slate-400">{stn.category_name} &bull; Up to {stn.max_players} Players</p>
                    </div>
                  </div>
                  <div className="text-right">
                    <span className="text-xs font-bold text-cyan-400 font-mono block">
                      {formatINR(stn.hourly_rate)}/hr
                    </span>
                    <span
                      className={`text-[10px] uppercase font-bold px-2 py-0.5 rounded-full ${
                        isAvail
                          ? 'bg-emerald-500/15 text-emerald-400 border border-emerald-500/20'
                          : 'bg-rose-500/15 text-rose-400 border border-rose-500/20'
                      }`}
                    >
                      {isAvail ? 'Available' : 'Occupied'}
                    </span>
                  </div>
                </div>
                {stn.accessories && (
                  <p className="text-[11px] text-slate-500 mt-2 pt-2 border-t border-slate-800">
                    🎮 {stn.accessories}
                  </p>
                )}
              </div>
            );
          })}
        </div>

        {/* Footer info */}
        <div className="p-4 rounded-2xl bg-dark-850 border border-slate-800 text-center space-y-1 text-xs text-slate-400">
          <p className="font-semibold text-slate-300">Visit or Call to Book:</p>
          <p className="font-mono text-cyan-400 font-bold">{data.business?.contact_phone || '+91 98765 43210'}</p>
          <p className="text-[11px] text-slate-500">{data.business?.address}</p>
        </div>
      </div>
    );
  }

  // 2. Station Available Screen: Single station is ready
  if (data?.stationAvailable) {
    const stn = data.station;
    return (
      <div className="min-h-screen bg-dark-950 text-white flex flex-col justify-center max-w-md mx-auto p-6 space-y-6 text-center">
        <div className="p-8 rounded-3xl bg-dark-850 border border-emerald-500/30 shadow-2xl space-y-4">
          <div className="w-16 h-16 rounded-2xl bg-emerald-500/15 text-emerald-400 border border-emerald-500/30 mx-auto flex items-center justify-center">
            <CheckCircle className="w-8 h-8" />
          </div>
          <div>
            <h1 className="text-2xl font-black text-white">{stn.name}</h1>
            <p className="text-xs text-emerald-400 font-bold mt-1 uppercase tracking-wider">Ready & Available</p>
          </div>
          <div className="p-4 rounded-xl bg-dark-900 border border-slate-800 space-y-1">
            <span className="text-xs text-slate-400">Hourly Playing Rate</span>
            <p className="text-2xl font-black font-mono text-cyan-400">{formatINR(stn.hourly_rate)}/hr</p>
            <p className="text-[11px] text-slate-500">Supports up to {stn.max_players} players</p>
          </div>
          {stn.accessories && (
            <p className="text-xs text-slate-400 leading-relaxed">
              Equipped with: <span className="text-slate-300">{stn.accessories}</span>
            </p>
          )}
          <p className="text-xs text-slate-400 pt-3 border-t border-slate-800">
            Ask the front desk staff to start your session, and your live playing timer will appear right here!
          </p>
        </div>
      </div>
    );
  }

  if (!data || !data.session) {
    return (
      <div className="min-h-screen bg-dark-950 text-white flex items-center justify-center p-6 text-center">
        <div className="max-w-sm space-y-3 p-6 bg-dark-900 border border-slate-800 rounded-2xl shadow-xl">
          <Clock className="w-12 h-12 text-slate-500 mx-auto" />
          <h2 className="text-lg font-bold">Session Completed or Inactive</h2>
          <p className="text-xs text-slate-400">
            This gaming session has ended or the QR code has expired. Thank you for gaming with us at ApexPlay!
          </p>
        </div>
      </div>
    );
  }

  const { session, liveCharge, elapsedSeconds, playingSeconds, orders = [] } = data;

  return (
    <div className="min-h-screen bg-dark-950 text-white flex flex-col justify-between max-w-md mx-auto p-4 sm:p-6 space-y-6">
      {/* Top Header */}
      <div className="text-center space-y-1 pt-2">
        <div className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-cyan-500/10 text-cyan-400 border border-cyan-500/20 text-xs font-bold font-mono">
          <Sparkles className="w-3.5 h-3.5" /> APEXPLAY LIVE
        </div>
        <h1 className="text-2xl font-black tracking-tight">{session.station_name}</h1>
        <p className="text-xs text-slate-400">
          Player: <span className="text-white font-semibold">{session.customer_name}</span> ({session.player_count} Players)
        </p>
      </div>

      {/* Live Timer Card */}
      <div className="p-6 rounded-3xl bg-dark-850 border border-slate-800 shadow-2xl text-center space-y-4">
        <div>
          <span className="text-[11px] font-bold uppercase tracking-widest text-slate-400 block mb-1">
            Live Elapsed Playing Time
          </span>
          <div className="text-4xl font-black font-mono tracking-widest text-rose-400 animate-pulse">
            {formatDuration(playingSeconds || 0)}
          </div>
          <span className="text-[11px] text-slate-500 mt-1 block">
            Started at {formatTimeOnly(session.start_time)}
          </span>
        </div>

        <div className="pt-4 border-t border-slate-800 flex justify-between items-center px-4">
          <div className="text-left">
            <span className="text-[10px] uppercase font-bold text-slate-500 block">Current Bill</span>
            <span className="text-2xl font-black font-mono text-cyan-400">{formatINR(liveCharge)}</span>
          </div>

          <div className="text-right">
            <span className="text-[10px] uppercase font-bold text-slate-500 block">Hourly Rate</span>
            <span className="text-sm font-bold font-mono text-slate-300">{formatINR(session.hourly_rate)}/hr</span>
          </div>
        </div>
      </div>

      {/* Self-service Snack / Drink Order Section */}
      <div className="p-5 rounded-2xl bg-dark-850 border border-slate-800 space-y-4 shadow-xl">
        <div className="flex items-center gap-2 text-amber-400">
          <Coffee className="w-5 h-5" />
          <h3 className="font-bold text-sm text-white">Order Snacks & Cold Drinks</h3>
        </div>
        <p className="text-xs text-slate-400">
          Order refreshments delivered straight to your gaming station:
        </p>

        {orderSent && (
          <div className="p-3 rounded-xl bg-emerald-500/15 border border-emerald-500/30 text-emerald-400 text-xs font-semibold flex items-center gap-2">
            <CheckCircle className="w-4 h-4 shrink-0" />
            <span>{orderMessage}</span>
          </div>
        )}

        <form onSubmit={handleOrderSnack} className="space-y-3">
          <select
            value={selectedProd}
            onChange={e => setSelectedProd(e.target.value)}
            className="w-full px-3.5 py-2.5 bg-dark-900 border border-slate-700 rounded-xl text-white text-xs font-medium"
          >
            {products.map(p => (
              <option key={p.id} value={p.id}>
                {p.name} - {formatINR(p.selling_price)}
              </option>
            ))}
          </select>

          <div className="flex gap-2">
            <select
              value={quantity}
              onChange={e => setQuantity(Number(e.target.value))}
              className="w-24 px-3 py-2.5 bg-dark-900 border border-slate-700 rounded-xl text-white text-xs"
            >
              {[1, 2, 3, 4, 5].map(q => (
                <option key={q} value={q}>{q} Qty</option>
              ))}
            </select>

            <button
              type="submit"
              className="flex-1 py-2.5 rounded-xl bg-gradient-to-r from-cyan-500 to-blue-600 hover:from-cyan-400 hover:to-blue-500 text-white font-bold text-xs shadow-lg shadow-cyan-500/20 transition active:scale-95"
            >
              Request Order to Station
            </button>
          </div>
        </form>

        {/* Existing Ordered Items */}
        {orders.length > 0 && (
          <div className="pt-3 border-t border-slate-800 space-y-1.5">
            <span className="text-[10px] font-bold uppercase tracking-wider text-slate-400 block">Your Orders</span>
            {orders.map(o => (
              <div key={o.id} className="flex justify-between items-center text-xs text-slate-300">
                <span>{o.quantity}x {o.product_name}</span>
                <span className={`px-2 py-0.5 rounded-full text-[10px] font-bold uppercase ${
                  o.status === 'approved' ? 'bg-emerald-500/15 text-emerald-400' : 'bg-amber-500/15 text-amber-400'
                }`}>
                  {o.status}
                </span>
              </div>
            ))}
          </div>
        )}
      </div>

      {/* Footer */}
      <div className="text-center text-[11px] text-slate-500 py-2">
        ApexPlay Gaming Café &bull; Real-time Session Sync
      </div>
    </div>
  );
}
