'use client';

import React, { useEffect } from 'react';
import { CreditCard, CheckCircle2, ArrowRight } from 'lucide-react';
import { sounds } from '@/lib/utils/audio';

interface CardEjectionScreenProps {
  onComplete: () => void;
  cardHolderName?: string;
}

export const CardEjectionScreen: React.FC<CardEjectionScreenProps> = ({
  onComplete,
  cardHolderName = 'Customer',
}) => {
  useEffect(() => {
    sounds.playCardEject();
    const timer = setTimeout(() => {
      onComplete();
    }, 4500);

    return () => clearTimeout(timer);
  }, [onComplete]);

  return (
    <div className="flex-1 flex flex-col items-center justify-center p-6 text-white text-center select-none space-y-6 animate-in fade-in duration-300">
      {/* Animated Icon */}
      <div className="relative">
        <div className="w-20 h-20 rounded-full bg-emerald-500/20 border-2 border-emerald-400/50 flex items-center justify-center mx-auto text-emerald-400 animate-pulse">
          <CreditCard className="w-10 h-10" />
        </div>
        <div className="absolute -bottom-1 -right-1 bg-emerald-500 rounded-full p-1 text-slate-950">
          <CheckCircle2 className="w-5 h-5 fill-white text-emerald-600" />
        </div>
      </div>

      {/* Message */}
      <div className="space-y-2 max-w-sm">
        <h2 className="text-xl md:text-2xl font-black text-white tracking-tight">
          Please Collect Your Card
        </h2>
        <p className="text-xs text-slate-300">
          Thank you for banking with Lloyds Apex Bank, <strong>{cardHolderName}</strong>. Your session has been safely closed.
        </p>
      </div>

      <div className="bg-slate-900/80 border border-slate-800 px-4 py-2 rounded-xl text-[11px] font-mono text-emerald-400 animate-pulse">
        Card Ejected • Auto-redirecting in 4s...
      </div>

      <button
        type="button"
        onClick={onComplete}
        className="px-5 py-2 bg-slate-800 hover:bg-slate-700 text-slate-200 hover:text-white rounded-lg text-xs font-semibold flex items-center gap-1.5 transition-colors"
      >
        <span>Return to Start Screen</span>
        <ArrowRight className="w-3.5 h-3.5" />
      </button>
    </div>
  );
};
