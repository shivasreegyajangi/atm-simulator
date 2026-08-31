'use client';

import React from 'react';
import { LloydsHorseIcon } from '@/components/atm/LloydsHorseIcon';

interface LloydsBankingGroupLogoProps {
  className?: string;
  variant?: 'full' | 'compact' | 'badge' | 'white-box';
}

export const LloydsBankingGroupLogo: React.FC<LloydsBankingGroupLogoProps> = ({
  className = '',
  variant = 'full',
}) => {
  if (variant === 'white-box') {
    return (
      <div className={`bg-white rounded-xl shadow-md p-2 flex items-center justify-center border border-neutral-100 ${className}`}>
        <LloydsHorseIcon size={44} color="#0a0a0a" />
      </div>
    );
  }

  if (variant === 'compact') {
    return (
      <div className={`inline-flex items-center gap-2 select-none ${className}`}>
        <div className="bg-white rounded-lg p-1 shadow-sm flex items-center justify-center border border-white/20">
          <LloydsHorseIcon size={24} color="#0a0a0a" />
        </div>
        <div className="flex flex-col text-left leading-none">
          <span className="font-black tracking-wider text-white text-sm uppercase">LLOYDS</span>
          <span className="text-[8px] text-emerald-300 font-bold uppercase tracking-widest mt-0.5">BANKING GROUP</span>
        </div>
      </div>
    );
  }

  if (variant === 'badge') {
    return (
      <div className={`inline-flex items-center bg-[#006A4E] rounded-xl p-1.5 shadow-md border border-emerald-400/30 select-none ${className}`}>
        <div className="px-3 text-left">
          <div className="font-black text-white text-sm sm:text-base tracking-wider uppercase leading-none">
            LLOYDS
          </div>
          <div className="text-[8px] sm:text-[9px] text-white/90 font-bold uppercase tracking-widest mt-0.5">
            BANKING GROUP
          </div>
        </div>
        <div className="bg-white rounded-lg p-1.5 ml-2 shadow-inner flex items-center justify-center">
          <LloydsHorseIcon size={26} color="#0a0a0a" />
        </div>
      </div>
    );
  }

  // Full official banner matching user's provided logo
  return (
    <div
      className={`inline-flex items-center justify-between bg-[#006A4E] rounded-2xl p-2.5 sm:p-3 shadow-lg border border-emerald-500/40 select-none ${className}`}
    >
      {/* Left text */}
      <div className="px-3 sm:px-4 text-left">
        <div className="font-black text-white text-lg sm:text-2xl tracking-wider uppercase leading-tight font-sans">
          LLOYDS
        </div>
        <div className="text-[10px] sm:text-xs text-white font-bold uppercase tracking-widest mt-0.5">
          BANKING GROUP
        </div>
      </div>

      {/* Right white container with Black Horse */}
      <div className="bg-white rounded-xl p-2 sm:p-2.5 ml-3 sm:ml-5 shadow-md flex items-center justify-center transition-transform hover:scale-105 duration-200">
        <LloydsHorseIcon size={38} color="#0a0a0a" />
      </div>
    </div>
  );
};
