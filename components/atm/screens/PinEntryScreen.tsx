'use client';

import React from 'react';
import { ShieldAlert, Lock, ArrowLeft, XCircle, AlertTriangle, KeyRound } from 'lucide-react';
import { maskAccountNumber } from '@/lib/auth/security';

interface PinEntryScreenProps {
  accountNumber: string;
  pin: string;
  isCustomAccount: boolean;
  onAccountNumberChange?: (val: string) => void;
  onSubmit: () => void;
  onCancel: () => void;
  isLoading: boolean;
  error?: string;
  remainingAttempts?: number;
}

export const PinEntryScreen: React.FC<PinEntryScreenProps> = ({
  accountNumber,
  pin,
  isCustomAccount,
  onAccountNumberChange,
  onSubmit,
  onCancel,
  isLoading,
  error,
  remainingAttempts,
}) => {
  return (
    <div className="flex-1 flex flex-col justify-between p-6 text-white select-none">
      {/* Header */}
      <div className="flex items-center justify-between border-b border-slate-800 pb-3">
        <button
          type="button"
          onClick={onCancel}
          className="flex items-center gap-1.5 text-xs text-slate-400 hover:text-white transition-colors"
        >
          <ArrowLeft className="w-3.5 h-3.5" />
          <span>Cancel & Eject Card</span>
        </button>

        <div className="flex items-center gap-1.5 text-xs text-emerald-400 font-mono">
          <Lock className="w-3.5 h-3.5" />
          <span>CARD INSERTED</span>
        </div>
      </div>

      {/* Main Form Body */}
      <div className="my-auto max-w-sm w-full mx-auto text-center space-y-5">
        {/* Account Display or Input */}
        <div>
          <span className="text-[11px] font-mono text-slate-400 uppercase tracking-wider block mb-1">
            Card / Account Number
          </span>
          {isCustomAccount ? (
            <input
              type="text"
              maxLength={16}
              value={accountNumber}
              onChange={(e) => onAccountNumberChange?.(e.target.value.replace(/\D/g, ''))}
              placeholder="Enter 10-digit Account Number"
              className="w-full text-center font-mono text-lg tracking-widest bg-slate-900 border border-slate-700 rounded-lg py-2 px-3 text-white focus:outline-none focus:border-emerald-500 shadow-inner"
              autoFocus
            />
          ) : (
            <div className="text-lg font-mono font-bold tracking-widest text-emerald-300 bg-slate-900/80 py-2 px-4 rounded-lg border border-slate-800 inline-block">
              {maskAccountNumber(accountNumber)}
            </div>
          )}
        </div>

        {/* PIN Entry Display */}
        <div className="space-y-2">
          <div className="flex items-center justify-center gap-1.5 text-xs text-slate-300 font-semibold">
            <KeyRound className="w-3.5 h-3.5 text-emerald-400" />
            <span>ENTER 4-DIGIT ATM PIN</span>
          </div>

          {/* 4 PIN Dots/Boxes */}
          <div className="flex items-center justify-center gap-3">
            {[0, 1, 2, 3].map((index) => {
              const hasDigit = pin.length > index;
              return (
                <div
                  key={index}
                  className={`w-12 h-14 rounded-xl flex items-center justify-center text-2xl font-bold font-mono transition-all duration-200 shadow-md ${
                    hasDigit
                      ? 'bg-emerald-600/30 border-2 border-emerald-400 text-emerald-300 scale-105 shadow-[0_0_12px_rgba(52,211,153,0.3)]'
                      : 'bg-slate-900 border border-slate-700 text-slate-600'
                  }`}
                >
                  {hasDigit ? '•' : ''}
                </div>
              );
            })}
          </div>

          <p className="text-[11px] text-slate-400 font-sans mt-2">
            Use the physical metal keypad below or your keyboard to enter your PIN.
          </p>
        </div>

        {/* Error / Warning Alert */}
        {error && (
          <div className="bg-rose-500/15 border border-rose-500/40 text-rose-300 p-3 rounded-lg text-xs flex items-start gap-2 text-left animate-shake">
            <AlertTriangle className="w-4 h-4 shrink-0 text-rose-400 mt-0.5" />
            <div>
              <div className="font-bold">Authentication Error</div>
              <div>{error}</div>
              {remainingAttempts !== undefined && remainingAttempts > 0 && (
                <div className="font-mono text-rose-200 mt-1 font-semibold">
                  Attempts remaining: {remainingAttempts}/3
                </div>
              )}
            </div>
          </div>
        )}
      </div>

      {/* Footer Controls */}
      <div className="flex items-center justify-between gap-3 pt-3 border-t border-slate-800">
        <button
          type="button"
          onClick={onCancel}
          disabled={isLoading}
          className="px-4 py-2.5 bg-slate-800 hover:bg-slate-700 text-slate-300 rounded-lg text-xs font-semibold flex items-center gap-1.5 transition-colors"
        >
          <XCircle className="w-4 h-4 text-rose-400" />
          <span>Cancel (Eject Card)</span>
        </button>

        <button
          type="button"
          onClick={onSubmit}
          disabled={isLoading || pin.length !== 4 || (isCustomAccount && accountNumber.length < 8)}
          className="px-6 py-2.5 bg-gradient-to-r from-emerald-600 to-emerald-700 hover:from-emerald-500 hover:to-emerald-600 disabled:opacity-40 disabled:cursor-not-allowed text-white rounded-lg text-xs font-bold shadow-lg transition-all flex items-center gap-2"
        >
          {isLoading ? (
            <div className="w-4 h-4 border-2 border-white/30 border-t-white rounded-full animate-spin" />
          ) : (
            <span>Confirm PIN</span>
          )}
        </button>
      </div>
    </div>
  );
};
