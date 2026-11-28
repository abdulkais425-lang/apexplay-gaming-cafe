import React, { useState } from 'react';
import { useApp } from '../../context/AppContext';
import { QrCode, ExternalLink, Copy, Check, X, Share2, MessageCircle } from 'lucide-react';
import { QRCodeSVG } from 'qrcode.react';

export default function CustomerQrModal() {
  const { modalState, closeModals, addToast, settings } = useApp();
  const station = modalState.customerQrModalSession;
  const [copied, setCopied] = useState(false);

  if (!station) return null;

  // Use Wi-Fi LAN IP so mobile phones scanning the QR code work instantly
  const isLocal = window.location.hostname === 'localhost' || window.location.hostname === '127.0.0.1';
  const hostBase = isLocal && settings?.lan_url ? settings.lan_url : window.location.origin;
  const liveUrl = `${hostBase}/live/${station.qr_token || station.id || 'qr_' + station.current_session_id}`;

  const handleCopy = () => {
    navigator.clipboard.writeText(liveUrl);
    setCopied(true);
    addToast('Live link copied to clipboard!', 'info');
    setTimeout(() => setCopied(false), 2500);
  };

  const handleWhatsApp = () => {
    const text = `🎮 *ApexPlay Gaming Lounge*\n*Station:* ${station.name}\n*Player:* ${station.customer_name || 'Guest'}\n\n📱 Watch your live timer, current bill & order cold drinks from your seat:\n${liveUrl}`;
    window.open(`https://api.whatsapp.com/send?text=${encodeURIComponent(text)}`, '_blank');
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/85 backdrop-blur-sm animate-fadeIn">
      <div className="bg-dark-850 border border-slate-700/80 rounded-2xl w-full max-w-sm shadow-2xl p-6 text-center relative">
        <button onClick={closeModals} className="absolute right-4 top-4 text-slate-400 hover:text-white">
          <X className="w-5 h-5" />
        </button>

        <div className="w-12 h-12 rounded-2xl bg-cyan-500/10 text-cyan-400 border border-cyan-500/20 mx-auto flex items-center justify-center mb-3">
          <QrCode className="w-6 h-6" />
        </div>

        <h3 className="text-base font-bold text-white">{station.name}</h3>
        <p className="text-xs text-slate-400 mb-3">Customer: {station.customer_name || 'Guest'}</p>

        {/* QR Code Container */}
        <div className="p-4 bg-white rounded-2xl shadow-inner max-w-[200px] mx-auto mb-3">
          <QRCodeSVG value={liveUrl} size={168} />
        </div>

        <p className="text-[11px] text-slate-400 mb-4 leading-relaxed">
          Share this link or QR with your client so they can track their live playing time, view their bill, and order snacks directly from their mobile phone or laptop.
        </p>

        <div className="space-y-2">
          {/* Primary Action: WhatsApp Share */}
          <button
            onClick={handleWhatsApp}
            className="w-full py-2.5 px-3 rounded-xl bg-emerald-600 hover:bg-emerald-500 text-white text-xs font-bold flex items-center justify-center gap-2 transition shadow-lg shadow-emerald-600/25"
          >
            <MessageCircle className="w-4 h-4" />
            Share on WhatsApp
          </button>

          <div className="flex gap-2">
            <button
              onClick={handleCopy}
              className="flex-1 py-2 px-3 rounded-xl border border-slate-700 bg-dark-900 hover:bg-dark-800 text-xs font-semibold text-slate-300 flex items-center justify-center gap-1.5 transition"
            >
              {copied ? <Check className="w-4 h-4 text-emerald-400" /> : <Copy className="w-4 h-4" />}
              {copied ? 'Copied' : 'Copy Link'}
            </button>
            <a
              href={liveUrl}
              target="_blank"
              rel="noopener noreferrer"
              className="flex-1 py-2 px-3 rounded-xl bg-cyan-500 hover:bg-cyan-400 text-white text-xs font-bold flex items-center justify-center gap-1.5 transition shadow-lg shadow-cyan-500/20"
            >
              <ExternalLink className="w-4 h-4" />
              Open Portal
            </a>
          </div>
        </div>
      </div>
    </div>
  );
}
