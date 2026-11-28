import React, { useState } from 'react';
import { useApp } from '../../context/AppContext';
import { Lock, Delete, X } from 'lucide-react';

export default function StaffPinModal() {
  const { modalState, closeModals, setCurrentUser, addToast } = useApp();
  const [pin, setPin] = useState('');
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);

  if (!modalState.staffPinModalOpen) return null;

  const handleDigit = (digit) => {
    if (pin.length < 4) {
      const nextPin = pin + digit;
      setPin(nextPin);
      setError('');
      if (nextPin.length === 4) {
        verifyPin(nextPin);
      }
    }
  };

  const handleBackspace = () => {
    setPin(prev => prev.slice(0, -1));
    setError('');
  };

  const verifyPin = async (enteredPin) => {
    setLoading(true);
    try {
      const res = await fetch('/api/staff/login', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ pin_code: enteredPin })
      }).then(r => r.json());

      if (res.success) {
        setCurrentUser(res.user);
        addToast(`Switched user to ${res.user.name} (${res.user.role.toUpperCase()})`, 'success');
        closeModals();
      } else {
        setError('Invalid PIN code. Try: 1111 (Owner), 2222 (Manager), 3333 (Cashier)');
        setPin('');
      }
    } catch (err) {
      setError(err.message);
      setPin('');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/85 backdrop-blur-sm animate-fadeIn">
      <div className="bg-dark-850 border border-slate-700/80 rounded-2xl w-full max-w-xs shadow-2xl p-6 text-center relative">
        <button onClick={closeModals} className="absolute right-4 top-4 text-slate-400 hover:text-white">
          <X className="w-5 h-5" />
        </button>

        <div className="w-12 h-12 rounded-2xl bg-cyan-500/10 text-cyan-400 border border-cyan-500/20 mx-auto flex items-center justify-center mb-3">
          <Lock className="w-6 h-6" />
        </div>

        <h3 className="text-base font-bold text-white">Staff Quick Switch</h3>
        <p className="text-xs text-slate-400 mb-4">Enter 4-digit PIN code</p>

        {/* PIN Dots */}
        <div className="flex justify-center gap-3 mb-6">
          {[0, 1, 2, 3].map(i => (
            <div
              key={i}
              className={`w-4 h-4 rounded-full border transition-all ${
                i < pin.length ? 'bg-cyan-400 border-cyan-400 scale-110' : 'border-slate-700 bg-dark-900'
              }`}
            />
          ))}
        </div>

        {error && <p className="text-[11px] text-rose-400 mb-3 px-2 leading-tight">{error}</p>}

        {/* Keypad */}
        <div className="grid grid-cols-3 gap-2.5 max-w-[210px] mx-auto">
          {[1, 2, 3, 4, 5, 6, 7, 8, 9].map(num => (
            <button
              key={num}
              type="button"
              onClick={() => handleDigit(num)}
              className="w-16 h-12 rounded-xl bg-dark-900 border border-slate-800 hover:border-slate-700 hover:bg-slate-800 text-white font-bold text-lg transition active:scale-95"
            >
              {num}
            </button>
          ))}
          <button
            type="button"
            onClick={() => setPin('')}
            className="w-16 h-12 rounded-xl bg-dark-900 border border-slate-800 text-slate-400 text-xs font-semibold"
          >
            Clear
          </button>
          <button
            type="button"
            onClick={() => handleDigit(0)}
            className="w-16 h-12 rounded-xl bg-dark-900 border border-slate-800 hover:border-slate-700 hover:bg-slate-800 text-white font-bold text-lg transition active:scale-95"
          >
            0
          </button>
          <button
            type="button"
            onClick={handleBackspace}
            className="w-16 h-12 rounded-xl bg-dark-900 border border-slate-800 flex items-center justify-center text-slate-400 hover:text-white"
          >
            <Delete className="w-5 h-5" />
          </button>
        </div>

        <div className="mt-5 pt-3 border-t border-slate-800 text-[11px] text-slate-500">
          Demo PINs: <span className="text-cyan-400 font-mono">1111</span> (Owner) &bull; <span className="text-cyan-400 font-mono">2222</span> (Manager) &bull; <span className="text-cyan-400 font-mono">3333</span> (Cashier)
        </div>
      </div>
    </div>
  );
}
