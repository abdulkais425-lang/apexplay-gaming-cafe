import React from 'react';
import { useApp } from '../context/AppContext';
import { Sparkles, Crown, RotateCcw } from 'lucide-react';

export default function TrialBanner({ onNavigateSubscription }) {
  const { subscription, handleResetTrial } = useApp();

  const isTrial = subscription?.isTrial ?? true;
  const daysRemaining = subscription?.trialDaysRemaining ?? 7;
  const hoursRemaining = subscription?.trialHoursRemaining ?? 168;

  // Format time remaining string like reference ("59:42 left" or "7 days left")
  let timeStr = `${daysRemaining} days left`;
  if (daysRemaining <= 1) {
    timeStr = `${hoursRemaining} hrs left`;
  }

  return (
    <div className="bg-gradient-to-r from-blue-700 via-indigo-600 to-violet-600 text-white px-3 sm:px-6 py-2 sm:py-2.5 shadow-md flex items-center justify-between gap-2 sm:gap-4 shrink-0 z-20">
      {/* Left side: Live demo / 7-Day Free Trial + badge */}
      <div className="flex items-center gap-1.5 sm:gap-2.5 min-w-0">
        <div className="flex items-center gap-1">
          <Sparkles className="w-3.5 h-3.5 sm:w-4 sm:h-4 text-amber-300 animate-pulse shrink-0" />
          <span className="font-bold text-xs sm:text-sm whitespace-nowrap">
            <span className="hidden sm:inline">{isTrial ? '7-Day Free Trial' : 'Live Demo Mode'}</span>
            <span className="sm:hidden">{isTrial ? 'Free Trial' : 'Demo'}</span>
          </span>
        </div>

        <span className="bg-white/20 backdrop-blur-sm text-white font-semibold text-[10px] sm:text-xs px-2 py-0.5 rounded-full whitespace-nowrap shrink-0">
          {timeStr}
        </span>
      </div>

      {/* Right side: Reset Trial / End demo + Upgrade Button */}
      <div className="flex items-center gap-2 sm:gap-3 shrink-0">
        <button
          onClick={handleResetTrial}
          className="text-white/80 hover:text-white text-xs underline font-medium transition inline-flex items-center gap-1 cursor-pointer shrink-0"
          title="Reset the 7-day trial timer"
        >
          <RotateCcw className="w-3 h-3" />
          <span className="hidden sm:inline">Reset trial</span>
          <span className="sm:hidden">Reset</span>
        </button>

        <button
          onClick={onNavigateSubscription}
          className="bg-white hover:bg-slate-50 text-indigo-700 font-bold px-2 sm:px-3.5 py-1.5 rounded-lg text-xs shadow-sm transition active:scale-95 flex items-center gap-1 shrink-0"
        >
          <Crown className="w-3.5 h-3.5 text-amber-500 fill-amber-500" />
          <span className="hidden sm:inline">Upgrade to Annual Pro (₹10,000)</span>
          <span className="sm:hidden">Upgrade Pro</span>
        </button>
      </div>
    </div>
  );
}
