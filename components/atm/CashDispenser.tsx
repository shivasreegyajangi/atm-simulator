'use client';

import React from 'react';
import { NoteBreakdown } from '@/types/atm';
import { Banknote, CheckCircle2 } from 'lucide-react';
import { formatCurrency } from '@/lib/utils/formatters';

interface CashDispenserProps {
  isDispensing: boolean;
  dispensedNotes: NoteBreakdown | null;
  dispensedAmount: number | null;
  onCollectCash?: () => void;
}

export const CashDispenser: React.FC<CashDispenserProps> = ({
  isDispensing,
  dispensedNotes,
  dispensedAmount,
  onCollectCash,
}) => {
  const hasNotes = dispensedNotes && dispensedAmount && dispensedAmount > 0;

  return (
    <div className="flex flex-col items-center">
      {/* Label and Indicator Light */}
      <div className="flex items-center gap-2 mb-1.5">
        <span className="text-[11px] font-mono font-bold tracking-wider text-neutral-300 uppercase">
          Cash Dispenser
        </span>
        <div
          className={`w-2.5 h-2.5 rounded-full transition-all duration-300 ${
            isDispensing || hasNotes
              ? 'bg-emerald-400 shadow-[0_0_12px_#34d399] animate-ping'
              : 'bg-neutral-600'
          }`}
        />
      </div>

      {/* Dispenser Bezel & Slot */}
      <div className="relative w-72 h-24 bg-neutral-950 border-2 border-neutral-700 rounded-lg p-2.5 flex flex-col items-center justify-center shadow-inner overflow-hidden">
        {/* Motorized Shutter Door */}
        <div
          className={`absolute inset-x-3 transition-all duration-500 ease-in-out bg-gradient-to-b from-neutral-800 to-neutral-900 border border-neutral-700 rounded shadow-md z-10 flex items-center justify-center ${
            isDispensing || hasNotes ? 'top-1 h-3 opacity-20' : 'top-3 bottom-3'
          }`}
        >
          <div className="w-full flex flex-col items-center gap-1 opacity-40">
            <div className="w-3/4 h-0.5 bg-neutral-500 rounded-full" />
            <div className="w-3/4 h-0.5 bg-neutral-500 rounded-full" />
            <div className="w-3/4 h-0.5 bg-neutral-500 rounded-full" />
          </div>
        </div>

        {/* Interior Illuminated Chamber */}
        <div className="w-full h-12 bg-black/90 rounded border border-neutral-800 flex items-center justify-center relative overflow-hidden">
          {(isDispensing || hasNotes) && (
            <div className="absolute inset-0 bg-emerald-500/20 animate-pulse" />
          )}

          {isDispensing && (
            <div className="flex items-center gap-2 text-emerald-400 font-mono text-xs font-bold animate-pulse z-20">
              <Banknote className="w-4 h-4 animate-spin" />
              <span>COUNTING NOTES...</span>
            </div>
          )}

          {/* Dispensed Cash Stack */}
          {hasNotes && !isDispensing && (
            <div
              onClick={onCollectCash}
              className="z-20 cursor-pointer flex flex-col items-center animate-in slide-in-from-top duration-500 group"
              title="Click to collect your cash"
            >
              <div className="flex items-center gap-1.5 bg-gradient-to-r from-emerald-600 to-emerald-700 text-white font-mono font-bold text-xs px-3 py-1 rounded shadow-lg border border-emerald-400 group-hover:scale-105 transition-transform">
                <Banknote className="w-4 h-4 text-emerald-200" />
                <span>COLLECT {formatCurrency(dispensedAmount)}</span>
              </div>
              <span className="text-[9px] text-emerald-400 font-sans mt-0.5 group-hover:underline">
                Click cash to collect
              </span>
            </div>
          )}

          {!isDispensing && !hasNotes && (
            <span className="text-[9px] font-mono text-neutral-600 tracking-wider">
              SHUTTER CLOSED
            </span>
          )}
        </div>
      </div>

      {/* Note breakdown summary badge if notes are visible */}
      {hasNotes && dispensedNotes && !isDispensing && (
        <div className="flex items-center gap-1 text-[10px] font-mono text-neutral-300 mt-1.5 bg-neutral-900/90 px-2 py-0.5 rounded border border-neutral-700">
          {dispensedNotes[500] > 0 && <span className="text-purple-300">₹500 × {dispensedNotes[500]}</span>}
          {dispensedNotes[200] > 0 && <span className="text-amber-300">₹200 × {dispensedNotes[200]}</span>}
          {dispensedNotes[100] > 0 && <span className="text-cyan-300">₹100 × {dispensedNotes[100]}</span>}
        </div>
      )}
    </div>
  );
};
