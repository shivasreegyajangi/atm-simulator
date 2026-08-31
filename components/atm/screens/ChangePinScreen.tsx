'use client';

import React, { useState } from 'react';
import { SanitizedAccount } from '@/types/atm';
import {
  ArrowLeft,
  KeyRound,
  CheckCircle2,
  AlertCircle,
  ShieldCheck,
  CornerDownLeft,
} from 'lucide-react';
import { sounds } from '@/lib/utils/audio';

interface ChangePinScreenProps {
  account: SanitizedAccount;
  onBack: () => void;
  isLoading: boolean;
  onSuccess: () => void;
}

export const ChangePinScreen: React.FC<ChangePinScreenProps> = ({
  account,
  onBack,
  isLoading: isSubmittingExternal,
  onSuccess,
}) => {
  const [currentPin, setCurrentPin] = useState<string>('');
  const [newPin, setNewPin] = useState<string>('');
  const [confirmPin, setConfirmPin] = useState<string>('');
  const [activeField, setActiveField] = useState<'current' | 'new' | 'confirm'>('current');
  const [isSubmitting, setIsSubmitting] = useState<boolean>(false);
  const [error, setError] = useState<string>('');
  const [successMessage, setSuccessMessage] = useState<string>('');

  const isCurrentValid = currentPin.length === 4;
  const isNewValid = newPin.length === 4;
  const isConfirmValid = confirmPin.length === 4;
  const isDifferent = newPin.length === 4 && newPin !== currentPin;
  const isMatch = newPin.length === 4 && newPin === confirmPin;

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError('');
    setSuccessMessage('');

    if (!isCurrentValid || !isNewValid || !isConfirmValid) {
      setError('All PIN fields must contain exactly 4 numeric digits.');
      sounds.playErrorBuzzer();
      return;
    }

    if (!isDifferent) {
      setError('New PIN cannot be identical to your current PIN.');
      sounds.playErrorBuzzer();
      return;
    }

    if (!isMatch) {
      setError('New PIN and Confirm PIN do not match.');
      sounds.playErrorBuzzer();
      return;
    }

    setIsSubmitting(true);
    try {
      const res = await fetch('/api/auth/change-pin', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ currentPin, newPin, confirmPin }),
      });

      const data = await res.json();
      if (data.success) {
        sounds.playSuccessChime();
        setSuccessMessage(data.message || 'ATM PIN successfully updated!');
        setTimeout(() => {
          onSuccess();
        }, 2000);
      } else {
        sounds.playErrorBuzzer();
        setError(data.error || 'Failed to update PIN.');
      }
    } catch {
      setError('Network error while changing PIN.');
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <div className="flex-1 flex flex-col justify-between p-5 text-white select-none">
      {/* Header */}
      <div className="flex items-center justify-between border-b border-slate-800 pb-3">
        <button
          type="button"
          onClick={onBack}
          disabled={isSubmitting}
          className="flex items-center gap-1.5 text-xs text-slate-400 hover:text-white transition-colors"
        >
          <ArrowLeft className="w-3.5 h-3.5" />
          <span>Back to Menu</span>
        </button>

        <div className="flex items-center gap-2 text-xs font-mono text-rose-400">
          <KeyRound className="w-4 h-4" />
          <span className="font-bold">CHANGE PIN</span>
        </div>
      </div>

      {/* Main Form Body */}
      <div className="my-auto max-w-sm w-full mx-auto space-y-4">
        {successMessage ? (
          <div className="bg-emerald-500/20 border border-emerald-500/50 p-5 rounded-2xl text-center space-y-3 animate-in zoom-in-95">
            <CheckCircle2 className="w-10 h-10 text-emerald-400 mx-auto" />
            <h3 className="text-base font-bold text-white">PIN Changed Successfully!</h3>
            <p className="text-xs text-emerald-200">{successMessage}</p>
            <p className="text-[11px] text-slate-400">Returning to main menu...</p>
          </div>
        ) : (
          <form onSubmit={handleSubmit} className="space-y-3">
            {/* Current PIN */}
            <div>
              <label className="text-[11px] font-mono text-slate-400 uppercase tracking-wider block mb-1">
                1. Enter Current 4-Digit PIN
              </label>
              <input
                type="password"
                maxLength={4}
                value={currentPin}
                onFocus={() => setActiveField('current')}
                onChange={(e) => {
                  setCurrentPin(e.target.value.replace(/\D/g, ''));
                  setError('');
                }}
                placeholder="• • • •"
                className="w-full text-center font-mono text-xl tracking-widest bg-slate-900 border border-slate-700 rounded-xl py-2 px-3 text-white focus:outline-none focus:border-rose-500 shadow-inner"
              />
            </div>

            {/* New PIN */}
            <div>
              <label className="text-[11px] font-mono text-slate-400 uppercase tracking-wider block mb-1">
                2. Enter New 4-Digit PIN
              </label>
              <input
                type="password"
                maxLength={4}
                value={newPin}
                onFocus={() => setActiveField('new')}
                onChange={(e) => {
                  setNewPin(e.target.value.replace(/\D/g, ''));
                  setError('');
                }}
                placeholder="• • • •"
                className="w-full text-center font-mono text-xl tracking-widest bg-slate-900 border border-slate-700 rounded-xl py-2 px-3 text-white focus:outline-none focus:border-rose-500 shadow-inner"
              />
            </div>

            {/* Confirm New PIN */}
            <div>
              <label className="text-[11px] font-mono text-slate-400 uppercase tracking-wider block mb-1">
                3. Confirm New 4-Digit PIN
              </label>
              <input
                type="password"
                maxLength={4}
                value={confirmPin}
                onFocus={() => setActiveField('confirm')}
                onChange={(e) => {
                  setConfirmPin(e.target.value.replace(/\D/g, ''));
                  setError('');
                }}
                placeholder="• • • •"
                className="w-full text-center font-mono text-xl tracking-widest bg-slate-900 border border-slate-700 rounded-xl py-2 px-3 text-white focus:outline-none focus:border-rose-500 shadow-inner"
              />
            </div>

            {/* Live Security Checklist */}
            <div className="bg-slate-900/70 border border-slate-800 p-2.5 rounded-xl text-[11px] font-mono space-y-1 text-slate-400">
              <div className="flex items-center gap-1.5">
                <div
                  className={`w-2 h-2 rounded-full ${
                    isNewValid ? 'bg-emerald-400' : 'bg-slate-600'
                  }`}
                />
                <span className={isNewValid ? 'text-emerald-300' : ''}>
                  New PIN is 4 digits
                </span>
              </div>
              <div className="flex items-center gap-1.5">
                <div
                  className={`w-2 h-2 rounded-full ${
                    isDifferent ? 'bg-emerald-400' : 'bg-slate-600'
                  }`}
                />
                <span className={isDifferent ? 'text-emerald-300' : ''}>
                  Different from current PIN
                </span>
              </div>
              <div className="flex items-center gap-1.5">
                <div
                  className={`w-2 h-2 rounded-full ${
                    isMatch ? 'bg-emerald-400' : 'bg-slate-600'
                  }`}
                />
                <span className={isMatch ? 'text-emerald-300' : ''}>
                  New PIN & Confirmation match
                </span>
              </div>
            </div>

            {/* Error Banner */}
            {error && (
              <div className="bg-rose-500/15 border border-rose-500/40 text-rose-300 p-2.5 rounded-xl text-xs flex items-center gap-2">
                <AlertCircle className="w-4 h-4 shrink-0 text-rose-400" />
                <span>{error}</span>
              </div>
            )}
          </form>
        )}
      </div>

      {/* Footer Controls */}
      <div className="flex items-center justify-between gap-3 pt-3 border-t border-slate-800">
        <button
          type="button"
          onClick={onBack}
          disabled={isSubmitting}
          className="px-4 py-2.5 bg-slate-800 hover:bg-slate-700 text-slate-300 rounded-lg text-xs font-semibold transition-colors"
        >
          Cancel
        </button>

        <button
          type="button"
          onClick={handleSubmit}
          disabled={
            isSubmitting ||
            !isCurrentValid ||
            !isNewValid ||
            !isConfirmValid ||
            !isDifferent ||
            !isMatch
          }
          className="px-6 py-2.5 bg-gradient-to-r from-rose-600 to-pink-600 hover:from-rose-500 hover:to-pink-500 disabled:opacity-40 disabled:cursor-not-allowed text-white rounded-lg text-xs font-bold shadow-lg transition-all flex items-center gap-2"
        >
          {isSubmitting ? (
            <div className="w-4 h-4 border-2 border-white/30 border-t-white rounded-full animate-spin" />
          ) : (
            <>
              <span>Update PIN</span>
              <CornerDownLeft className="w-3.5 h-3.5" />
            </>
          )}
        </button>
      </div>
    </div>
  );
};
