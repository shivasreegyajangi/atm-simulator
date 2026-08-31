'use client';

import React from 'react';
import { CreditCard, ArrowDown, Wifi } from 'lucide-react';
import { sounds } from '@/lib/utils/audio';

interface CardReaderProps {
  isCardInserted: boolean;
  isEjecting: boolean;
  onInsertCard: () => void;
  cardHolderName?: string;
  maskedCardNumber?: string;
  disabled?: boolean;
}

export const CardReader: React.FC<CardReaderProps> = ({
  isCardInserted,
  isEjecting,
  onInsertCard,
  cardHolderName = 'DEMO USER',
  maskedCardNumber = '•••• 7890',
  disabled = false,
}) => {
  const handleClick = () => {
    if (!isCardInserted && !disabled) {
      sounds.playCardInsert();
      onInsertCard();
    }
  };

  return (
    <div className="flex flex-col items-center">
      {/* Label and Indicator Light */}
      <div className="flex items-center gap-2 mb-1.5">
        <span className="text-[11px] font-mono font-bold tracking-wider text-neutral-300 uppercase">
          EMV Card Reader
        </span>
        <div
          className={`w-2.5 h-2.5 rounded-full transition-all duration-300 ${
            isCardInserted
              ? 'bg-emerald-400 shadow-[0_0_8px_#34d399]'
              : 'bg-emerald-500 animate-pulse shadow-[0_0_10px_#10b981]'
          }`}
          title={isCardInserted ? 'Card Inserted' : 'Ready for Card Insertion'}
        />
      </div>

      {/* Reader Slot Container */}
      <div
        onClick={handleClick}
        className={`relative w-48 h-20 bg-neutral-900 border-2 border-neutral-700 rounded-lg p-2 flex flex-col items-center justify-center cursor-pointer transition-all shadow-inner overflow-hidden group ${
          !isCardInserted ? 'hover:border-emerald-500 hover:shadow-[0_0_15px_rgba(16,185,129,0.3)]' : ''
        }`}
      >
        {/* Physical slot opening */}
        <div className="w-36 h-2.5 bg-black rounded-full border border-neutral-800 shadow-[inset_0_2px_4px_rgba(0,0,0,0.9)] flex items-center justify-center">
          <div
            className={`w-28 h-0.5 rounded transition-all duration-500 ${
              isCardInserted ? 'bg-emerald-400 shadow-[0_0_6px_#34d399]' : 'bg-emerald-500/60 animate-pulse'
            }`}
          />
        </div>

        {/* Animated Lloyds Bank Debit Card */}
        <div
          className={`absolute left-1/2 -translate-x-1/2 transition-all duration-700 ease-in-out w-36 h-20 rounded-md bg-gradient-to-tr from-emerald-950 via-slate-900 to-emerald-900 text-white p-2 text-[8px] font-mono shadow-md border border-emerald-400/30 select-none ${
            isCardInserted
              ? '-bottom-12 opacity-40 scale-95'
              : isEjecting
              ? 'bottom-0 animate-bounce scale-100 opacity-100 ring-2 ring-emerald-400'
              : '-bottom-4 group-hover:-bottom-2 opacity-90 scale-95'
          }`}
        >
          {/* Card Top Row */}
          <div className="flex items-center justify-between">
            <span className="font-bold tracking-widest text-[9px] text-emerald-300">DEBIT CARD</span>
            <Wifi className="w-2.5 h-2.5 rotate-90 text-neutral-300" />
          </div>

          {/* Chip */}
          <div className="w-5 h-3.5 bg-gradient-to-br from-amber-300 to-amber-500 rounded-sm border border-amber-600 my-1 shadow-inner flex items-center justify-center">
            <div className="w-3 h-2 border border-amber-800/40 rounded-[1px]" />
          </div>

          {/* Number & Name */}
          <div className="flex items-center justify-between text-[7px] text-neutral-200 mt-1">
            <span className="font-mono">{maskedCardNumber}</span>
            <span className="truncate max-w-[50px] font-sans font-bold">{cardHolderName}</span>
          </div>
        </div>

        {/* Action Prompt */}
        {!isCardInserted && (
          <div className="absolute top-1 flex items-center gap-1 text-[9px] font-sans text-emerald-400 font-semibold animate-pulse">
            <ArrowDown className="w-2.5 h-2.5" />
            <span>CLICK TO INSERT</span>
          </div>
        )}
      </div>
    </div>
  );
};
