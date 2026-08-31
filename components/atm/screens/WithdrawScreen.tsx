'use client';

import React, { useState } from 'react';
import { SanitizedAccount, NoteBreakdown, AtmStatus } from '@/types/atm';
import { formatCurrency } from '@/lib/utils/formatters';
import { ArrowLeft, Banknote, AlertCircle, Sparkles, Check, CornerDownLeft } from 'lucide-react';
import { sounds } from '@/lib/utils/audio';

interface WithdrawScreenProps {
  account: SanitizedAccount;
  atmStatus?: AtmStatus | null;
  onBack: () => void;
  onWithdraw: (amount: number) => Promise<void>;
  isLoading: boolean;
  error?: string;
}

const PRESET_AMOUNTS = [500, 1000, 2000, 5000, 10000, 15000];

export const WithdrawScreen: React.FC<WithdrawScreenProps> = ({
  account,
  atmStatus,
  onBack,
  onWithdraw,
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

  const handleQuickWithdraw = (val: number) => {
    sounds.playKeypadBeep(1300, 0.08);
    executeWithdrawal(val);
  };

  const executeWithdrawal = (amtToWithdraw: number) => {
    setLocalError('');

    if (amtToWithdraw <= 0) {
      setLocalError('Please enter a valid amount.');
      sounds.playErrorBuzzer();
      return;
    }

    if (amtToWithdraw % 100 !== 0) {
      setLocalError('Amount must be in multiples of ₹100.');
      sounds.playErrorBuzzer();
      return;
    }

    if (amtToWithdraw > account.balance) {
      setLocalError(`Insufficient balance. You have ${formatCurrency(account.balance)}.`);
      sounds.playErrorBuzzer();
      return;
    }

    if (amtToWithdraw > account.remainingDailyLimit) {
      setLocalError(
        `Exceeds daily limit. Remaining limit today: ${formatCurrency(account.remainingDailyLimit)}.`
      );
      sounds.playErrorBuzzer();
      return;
    }

    onWithdraw(amtToWithdraw);
  };

  const handleSubmitCustom = (e: React.FormEvent) => {
    e.preventDefault();
    executeWithdrawal(numAmount);
  };

  // Preview expected notes breakdown
  const estimateBreakdown = (amt: number): NoteBreakdown | null => {
    if (amt <= 0 || amt % 100 !== 0) return null;
    const n500 = Math.floor(amt / 500);
    const rem500 = amt % 500;
    const n200 = Math.floor(rem500 / 200);
    const rem200 = rem500 % 200;
    const n100 = rem200 / 100;
    return { 500: n500, 200: n200, 100: n100 };
  };

  const previewNotes = numAmount > 0 ? estimateBreakdown(numAmount) : null;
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

        <div className="flex items-center gap-2 text-xs font-mono text-emerald-400">
          <Banknote className="w-4 h-4" />
          <span className="font-bold">CASH WITHDRAWAL</span>
        </div>
      </div>

      {/* Main Form Body */}
      <div className="my-auto max-w-lg w-full mx-auto space-y-4">
        {/* Preset Amounts Grid */}
        <div>
          <div className="text-[11px] font-mono text-slate-400 uppercase tracking-wider mb-2 flex items-center justify-between">
            <span>Quick Select Presets</span>
            <span className="text-emerald-400 font-semibold font-sans">
              Balance: {formatCurrency(account.balance)}
            </span>
          </div>

          <div className="grid grid-cols-3 gap-2">
            {PRESET_AMOUNTS.map((preset) => (
              <button
                key={preset}
                type="button"
                disabled={isLoading || preset > account.balance}
                onClick={() => handleSelectPreset(preset)}
                className={`py-2.5 px-3 rounded-xl font-mono font-bold text-sm border transition-all active:scale-95 flex flex-col items-center justify-center ${
                  numAmount === preset
                    ? 'bg-emerald-600 border-emerald-400 text-white shadow-[0_0_15px_rgba(16,185,129,0.3)]'
                    : 'bg-slate-900/90 hover:bg-slate-800 border-slate-700/80 text-slate-200 disabled:opacity-30 disabled:cursor-not-allowed'
                }`}
              >
                <span>₹{preset.toLocaleString('en-IN')}</span>
              </button>
            ))}
          </div>
        </div>

        {/* Custom Amount Form */}
        <form onSubmit={handleSubmitCustom} className="space-y-3">
          <div>
            <label className="text-[11px] font-mono text-slate-400 uppercase tracking-wider block mb-1">
              Or Enter Custom Amount (Multiples of ₹100)
            </label>
            <div className="relative">
              <span className="absolute left-3 top-1/2 -translate-y-1/2 font-mono font-bold text-lg text-emerald-400">
                ₹
              </span>
              <input
                type="number"
                step="100"
                min="100"
                max="20000"
                value={amount}
                onChange={(e) => {
                  setAmount(e.target.value);
                  setLocalError('');
                }}
                placeholder="0.00"
                disabled={isLoading}
                className="w-full pl-8 pr-4 py-2.5 bg-slate-900 border border-slate-700 rounded-xl font-mono text-xl font-bold text-white tracking-wider focus:outline-none focus:border-emerald-500 shadow-inner"
              />
            </div>
          </div>

          {/* Notes Dispensation Preview */}
          {previewNotes && numAmount > 0 && numAmount % 100 === 0 && (
            <div className="bg-slate-900/70 border border-slate-800 p-2.5 rounded-xl flex items-center justify-between text-xs font-mono">
              <span className="text-slate-400 flex items-center gap-1">
                <Sparkles className="w-3.5 h-3.5 text-amber-400" />
                Estimated notes:
              </span>
              <div className="flex gap-2">
                {previewNotes[500] > 0 && (
                  <span className="text-purple-300 font-semibold">
                    ₹500 × {previewNotes[500]}
                  </span>
                )}
                {previewNotes[200] > 0 && (
                  <span className="text-amber-300 font-semibold">
                    ₹200 × {previewNotes[200]}
                  </span>
                )}
                {previewNotes[100] > 0 && (
                  <span className="text-cyan-300 font-semibold">
                    ₹100 × {previewNotes[100]}
                  </span>
                )}
              </div>
            </div>
          )}

          {/* Error Message Alert */}
          {displayedError && (
            <div className="bg-rose-500/15 border border-rose-500/40 text-rose-300 p-2.5 rounded-xl text-xs flex items-center gap-2">
              <AlertCircle className="w-4 h-4 shrink-0 text-rose-400" />
              <span>{displayedError}</span>
            </div>
          )}
        </form>

        {/* ATM Denominations & Limits Bar */}
        <div className="flex items-center justify-between text-[11px] text-slate-400 bg-slate-900/40 px-3 py-1.5 rounded-lg border border-slate-800/60 font-mono">
          <span>Available: ₹500, ₹200, ₹100</span>
          <span>Daily Remaining: {formatCurrency(account.remainingDailyLimit)}</span>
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
          onClick={() => executeWithdrawal(numAmount)}
          disabled={isLoading || numAmount <= 0}
          className="px-6 py-2.5 bg-gradient-to-r from-emerald-600 to-emerald-700 hover:from-emerald-500 hover:to-emerald-600 disabled:opacity-40 disabled:cursor-not-allowed text-white rounded-lg text-xs font-bold shadow-lg transition-all flex items-center gap-2"
        >
          {isLoading ? (
            <div className="w-4 h-4 border-2 border-white/30 border-t-white rounded-full animate-spin" />
          ) : (
            <>
              <span>Dispense Cash</span>
              <CornerDownLeft className="w-3.5 h-3.5" />
            </>
          )}
        </button>
      </div>
    </div>
  );
};
