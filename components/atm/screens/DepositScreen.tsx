'use client';

import React, { useState } from 'react';
import { SanitizedAccount } from '@/types/atm';
import { formatCurrency } from '@/lib/utils/formatters';
import { ArrowLeft, ArrowDownToLine, AlertCircle, CornerDownLeft, Sparkles } from 'lucide-react';
import { sounds } from '@/lib/utils/audio';

interface DepositScreenProps {
  account: SanitizedAccount;
  onBack: () => void;
  onDeposit: (amount: number) => Promise<void>;
  isLoading: boolean;
  error?: string;
}

const PRESET_DEPOSITS = [1000, 2000, 5000, 10000, 20000, 50000];

export const DepositScreen: React.FC<DepositScreenProps> = ({
  account,
  onBack,
  onDeposit,
  isLoading,
  error: serverError,
}) => {
  const [amount, setAmount] = useState<string>('');
  const [localError, setLocalError] = useState<string>('');

  const numAmount = parseInt(amount, 10) || 0;

  const handleSelectPreset = (val: number) => {
    sounds.playKeypadBeep(1200, 0.06);
    setAmount(val.toString());
    setLocalError('');
  };

  const executeDeposit = (amtToDeposit: number) => {
    setLocalError('');

    if (amtToDeposit <= 0) {
      setLocalError('Please enter a valid deposit amount.');
      sounds.playErrorBuzzer();
      return;
    }

    if (amtToDeposit % 100 !== 0) {
      setLocalError('Deposit amount must be in multiples of ₹100.');
      sounds.playErrorBuzzer();
      return;
    }

    if (amtToDeposit > 50000) {
      setLocalError('Maximum deposit per transaction is ₹50,000.');
      sounds.playErrorBuzzer();
      return;
    }

    onDeposit(amtToDeposit);
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    executeDeposit(numAmount);
  };

  const displayedError = localError || serverError;

  return (
    <div className="flex-1 flex flex-col justify-between p-5 text-white select-none">
      {/* Header */}
      <div className="flex items-center justify-between border-b border-slate-800 pb-3">
        <button
          type="button"
          onClick={onBack}
          disabled={isLoading}
          className="flex items-center gap-1.5 text-xs text-slate-400 hover:text-white transition-colors"
        >
          <ArrowLeft className="w-3.5 h-3.5" />
          <span>Back to Menu</span>
        </button>

        <div className="flex items-center gap-2 text-xs font-mono text-amber-400">
          <ArrowDownToLine className="w-4 h-4" />
          <span className="font-bold">CASH DEPOSIT</span>
        </div>
      </div>

      {/* Main Form Body */}
      <div className="my-auto max-w-lg w-full mx-auto space-y-4">
        {/* Preset Amounts Grid */}
        <div>
          <div className="text-[11px] font-mono text-slate-400 uppercase tracking-wider mb-2 flex items-center justify-between">
            <span>Quick Deposit Presets</span>
            <span className="text-emerald-400 font-semibold font-sans">
              Current: {formatCurrency(account.balance)}
            </span>
          </div>

          <div className="grid grid-cols-3 gap-2">
            {PRESET_DEPOSITS.map((preset) => (
              <button
                key={preset}
                type="button"
                disabled={isLoading}
                onClick={() => handleSelectPreset(preset)}
                className={`py-2.5 px-3 rounded-xl font-mono font-bold text-sm border transition-all active:scale-95 flex flex-col items-center justify-center ${
                  numAmount === preset
                    ? 'bg-amber-600 border-amber-400 text-white shadow-[0_0_15px_rgba(245,158,11,0.3)]'
                    : 'bg-slate-900/90 hover:bg-slate-800 border-slate-700/80 text-slate-200'
                }`}
              >
                <span>₹{preset.toLocaleString('en-IN')}</span>
              </button>
            ))}
          </div>
        </div>

        {/* Custom Deposit Form */}
        <form onSubmit={handleSubmit} className="space-y-3">
          <div>
            <label className="text-[11px] font-mono text-slate-400 uppercase tracking-wider block mb-1">
              Or Enter Amount to Deposit (Max ₹50,000)
            </label>
            <div className="relative">
              <span className="absolute left-3 top-1/2 -translate-y-1/2 font-mono font-bold text-lg text-amber-400">
                ₹
              </span>
              <input
                type="number"
                step="100"
                min="100"
                max="50000"
                value={amount}
                onChange={(e) => {
                  setAmount(e.target.value);
                  setLocalError('');
                }}
                placeholder="0.00"
                disabled={isLoading}
                className="w-full pl-8 pr-4 py-2.5 bg-slate-900 border border-slate-700 rounded-xl font-mono text-xl font-bold text-white tracking-wider focus:outline-none focus:border-amber-500 shadow-inner"
              />
            </div>
          </div>

          {/* New Projected Balance preview */}
          {numAmount > 0 && numAmount % 100 === 0 && (
            <div className="bg-slate-900/70 border border-slate-800 p-2.5 rounded-xl flex items-center justify-between text-xs font-mono">
              <span className="text-slate-400 flex items-center gap-1">
                <Sparkles className="w-3.5 h-3.5 text-amber-400" />
                Projected New Balance:
              </span>
              <span className="text-emerald-400 font-bold text-sm">
                {formatCurrency(account.balance + numAmount)}
              </span>
            </div>
          )}

          {/* Error Banner */}
          {displayedError && (
            <div className="bg-rose-500/15 border border-rose-500/40 text-rose-300 p-2.5 rounded-xl text-xs flex items-center gap-2">
              <AlertCircle className="w-4 h-4 shrink-0 text-rose-400" />
              <span>{displayedError}</span>
            </div>
          )}
        </form>

        <div className="text-[11px] text-slate-400 bg-slate-900/40 p-2.5 rounded-lg border border-slate-800/60 font-sans text-center">
          Place unfolded, clean banknotes into the deposit slot when prompted.
        </div>
      </div>

      {/* Footer Controls */}
      <div className="flex items-center justify-between gap-3 pt-3 border-t border-slate-800">
        <button
          type="button"
          onClick={onBack}
          disabled={isLoading}
          className="px-4 py-2.5 bg-slate-800 hover:bg-slate-700 text-slate-300 rounded-lg text-xs font-semibold transition-colors"
        >
          Cancel
        </button>

        <button
          type="button"
          onClick={() => executeDeposit(numAmount)}
          disabled={isLoading || numAmount <= 0}
          className="px-6 py-2.5 bg-gradient-to-r from-amber-600 to-amber-700 hover:from-amber-500 hover:to-amber-600 disabled:opacity-40 disabled:cursor-not-allowed text-white rounded-lg text-xs font-bold shadow-lg transition-all flex items-center gap-2"
        >
          {isLoading ? (
            <div className="w-4 h-4 border-2 border-white/30 border-t-white rounded-full animate-spin" />
          ) : (
            <>
              <span>Confirm Deposit</span>
              <CornerDownLeft className="w-3.5 h-3.5" />
            </>
          )}
        </button>
      </div>
    </div>
  );
};
