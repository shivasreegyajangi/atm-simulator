'use client';

import React, { useState } from 'react';
import { SanitizedAccount } from '@/types/atm';
import { formatCurrency } from '@/lib/utils/formatters';
import {
  ArrowLeft,
  ArrowRightLeft,
  UserCheck,
  AlertCircle,
  ShieldAlert,
  CornerDownLeft,
  CheckCircle2,
  Users,
} from 'lucide-react';
import { sounds } from '@/lib/utils/audio';

interface TransferScreenProps {
  account: SanitizedAccount;
  onBack: () => void;
  onTransfer: (
    recipientAccountNumber: string,
    amount: number,
    description: string
  ) => Promise<void>;
  isLoading: boolean;
  error?: string;
}

export const TransferScreen: React.FC<TransferScreenProps> = ({
  account,
  onBack,
  onTransfer,
  isLoading,
  error: serverError,
}) => {
  const [recipientAccount, setRecipientAccount] = useState<string>('');
  const [verifiedName, setVerifiedName] = useState<string | null>(null);
  const [isValidatingRecipient, setIsValidatingRecipient] = useState<boolean>(false);
  const [amount, setAmount] = useState<string>('');
  const [description, setDescription] = useState<string>('Fund Transfer');
  const [localError, setLocalError] = useState<string>('');
  const [showConfirmModal, setShowConfirmModal] = useState<boolean>(false);

  const numAmount = parseInt(amount, 10) || 0;

  const quickRecipients = [
    { name: 'Alice Sharma', number: '9876543210' },
    { name: 'Bob Verma', number: '5555666677' },
    { name: 'Demo User', number: '1234567890' },
  ].filter((r) => r.number !== account.accountNumber);

  const handleSelectQuickRecipient = (recipient: { name: string; number: string }) => {
    sounds.playKeypadBeep();
    setRecipientAccount(recipient.number);
    setVerifiedName(recipient.name);
    setLocalError('');
  };

  const handleVerifyRecipient = async () => {
    if (!recipientAccount || recipientAccount.length < 8) {
      setLocalError('Please enter a valid 10-digit beneficiary account number.');
      sounds.playErrorBuzzer();
      return;
    }

    if (recipientAccount === account.accountNumber) {
      setLocalError('Cannot transfer funds to your own account.');
      sounds.playErrorBuzzer();
      return;
    }

    setIsValidatingRecipient(true);
    setLocalError('');

    try {
      const res = await fetch('/api/transactions/validate-recipient', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ recipientAccountNumber: recipientAccount }),
      });

      const data = await res.json();
      if (data.success && data.data) {
        sounds.playSuccessChime();
        setVerifiedName(data.data.holderName);
      } else {
        sounds.playErrorBuzzer();
        setVerifiedName(null);
        setLocalError(data.error || 'Beneficiary account not found in system.');
      }
    } catch {
      setLocalError('Network error verifying beneficiary.');
    } finally {
      setIsValidatingRecipient(false);
    }
  };

  const handleInitiateTransfer = () => {
    setLocalError('');

    if (!recipientAccount || recipientAccount.length < 8) {
      setLocalError('Please enter a valid beneficiary account number.');
      sounds.playErrorBuzzer();
      return;
    }

    if (recipientAccount === account.accountNumber) {
      setLocalError('Cannot transfer funds to your own account.');
      sounds.playErrorBuzzer();
      return;
    }

    if (numAmount <= 0) {
      setLocalError('Please enter a valid transfer amount.');
      sounds.playErrorBuzzer();
      return;
    }

    if (numAmount > account.balance) {
      setLocalError(`Insufficient balance. Available: ${formatCurrency(account.balance)}.`);
      sounds.playErrorBuzzer();
      return;
    }

    sounds.playKeypadBeep(1400, 0.08);
    setShowConfirmModal(true);
  };

  const handleConfirmTransfer = () => {
    setShowConfirmModal(false);
    onTransfer(recipientAccount, numAmount, description);
  };

  const displayedError = localError || serverError;

  return (
    <div className="flex-1 flex flex-col justify-between p-5 text-white select-none relative">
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

        <div className="flex items-center gap-2 text-xs font-mono text-purple-400">
          <ArrowRightLeft className="w-4 h-4" />
          <span className="font-bold">MONEY TRANSFER</span>
        </div>
      </div>

      {/* Main Form Body */}
      <div className="my-auto max-w-lg w-full mx-auto space-y-3.5">
        {/* Quick Demo Beneficiaries Bar */}
        <div>
          <div className="text-[11px] font-mono text-slate-400 uppercase tracking-wider mb-1.5 flex items-center justify-between">
            <span className="flex items-center gap-1">
              <Users className="w-3 h-3 text-purple-400" />
              <span>Select Demo Beneficiary</span>
            </span>
            <span className="text-emerald-400 font-sans text-xs">
              Balance: {formatCurrency(account.balance)}
            </span>
          </div>

          <div className="grid grid-cols-2 gap-2">
            {quickRecipients.map((rec) => (
              <button
                key={rec.number}
                type="button"
                onClick={() => handleSelectQuickRecipient(rec)}
                className={`p-2 rounded-xl text-left border text-xs font-mono transition-all flex items-center justify-between ${
                  recipientAccount === rec.number
                    ? 'bg-purple-900/60 border-purple-400 text-white shadow-md'
                    : 'bg-slate-900/80 hover:bg-slate-800 border-slate-700/80 text-slate-300'
                }`}
              >
                <div>
                  <div className="font-bold text-white font-sans text-xs">{rec.name}</div>
                  <div className="text-[10px] text-slate-400">Acc: {rec.number}</div>
                </div>
                <UserCheck className="w-4 h-4 text-purple-400 shrink-0" />
              </button>
            ))}
          </div>
        </div>

        {/* Beneficiary Account Input with Verify Button */}
        <div>
          <label className="text-[11px] font-mono text-slate-400 uppercase tracking-wider block mb-1">
            Beneficiary Account Number
          </label>
          <div className="flex gap-2">
            <input
              type="text"
              maxLength={16}
              value={recipientAccount}
              onChange={(e) => {
                setRecipientAccount(e.target.value.replace(/\D/g, ''));
                setVerifiedName(null);
                setLocalError('');
              }}
              placeholder="e.g. 9876543210"
              disabled={isLoading}
              className="flex-1 px-3 py-2 bg-slate-900 border border-slate-700 rounded-xl font-mono text-sm font-bold text-white tracking-wider focus:outline-none focus:border-purple-500 shadow-inner"
            />
            <button
              type="button"
              onClick={handleVerifyRecipient}
              disabled={isValidatingRecipient || recipientAccount.length < 8}
              className="px-3.5 py-2 bg-purple-700 hover:bg-purple-600 disabled:opacity-40 text-white rounded-xl text-xs font-semibold flex items-center gap-1 transition-colors"
            >
              {isValidatingRecipient ? (
                <div className="w-3.5 h-3.5 border-2 border-white/30 border-t-white rounded-full animate-spin" />
              ) : (
                <>
                  <UserCheck className="w-3.5 h-3.5" />
                  <span>Verify</span>
                </>
              )}
            </button>
          </div>

          {verifiedName && (
            <div className="mt-1.5 flex items-center gap-1.5 text-xs text-emerald-400 bg-emerald-500/15 border border-emerald-500/30 px-2.5 py-1 rounded-lg">
              <CheckCircle2 className="w-3.5 h-3.5 shrink-0" />
              <span>Verified Beneficiary: <strong>{verifiedName}</strong></span>
            </div>
          )}
        </div>

        {/* Transfer Amount Input */}
        <div>
          <label className="text-[11px] font-mono text-slate-400 uppercase tracking-wider block mb-1">
            Transfer Amount (₹)
          </label>
          <div className="relative">
            <span className="absolute left-3 top-1/2 -translate-y-1/2 font-mono font-bold text-base text-purple-400">
              ₹
            </span>
            <input
              type="number"
              min="100"
              max="50000"
              value={amount}
              onChange={(e) => {
                setAmount(e.target.value);
                setLocalError('');
              }}
              placeholder="Enter amount"
              disabled={isLoading}
              className="w-full pl-8 pr-4 py-2 bg-slate-900 border border-slate-700 rounded-xl font-mono text-base font-bold text-white tracking-wider focus:outline-none focus:border-purple-500 shadow-inner"
            />
          </div>
        </div>

        {/* Remarks / Description */}
        <div>
          <label className="text-[11px] font-mono text-slate-400 uppercase tracking-wider block mb-1">
            Remarks (Optional)
          </label>
          <input
            type="text"
            maxLength={60}
            value={description}
            onChange={(e) => setDescription(e.target.value)}
            placeholder="e.g. Rent, Payment, Bill"
            disabled={isLoading}
            className="w-full px-3 py-2 bg-slate-900 border border-slate-700 rounded-xl text-xs text-white focus:outline-none focus:border-purple-500 shadow-inner"
          />
        </div>

        {/* Error Banner */}
        {displayedError && (
          <div className="bg-rose-500/15 border border-rose-500/40 text-rose-300 p-2.5 rounded-xl text-xs flex items-center gap-2">
            <AlertCircle className="w-4 h-4 shrink-0 text-rose-400" />
            <span>{displayedError}</span>
          </div>
        )}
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
          onClick={handleInitiateTransfer}
          disabled={isLoading || numAmount <= 0 || recipientAccount.length < 8}
          className="px-6 py-2.5 bg-gradient-to-r from-purple-600 to-indigo-600 hover:from-purple-500 hover:to-indigo-500 disabled:opacity-40 disabled:cursor-not-allowed text-white rounded-lg text-xs font-bold shadow-lg transition-all flex items-center gap-2"
        >
          {isLoading ? (
            <div className="w-4 h-4 border-2 border-white/30 border-t-white rounded-full animate-spin" />
          ) : (
            <>
              <span>Review Transfer</span>
              <CornerDownLeft className="w-3.5 h-3.5" />
            </>
          )}
        </button>
      </div>

      {/* Confirmation Modal */}
      {showConfirmModal && (
        <div className="absolute inset-0 bg-black/85 backdrop-blur-sm z-30 flex items-center justify-center p-4 rounded-xl">
          <div className="bg-slate-900 border border-purple-500/60 max-w-sm w-full p-5 rounded-2xl shadow-2xl text-center space-y-4 animate-in zoom-in-95">
            <div className="w-12 h-12 rounded-full bg-purple-500/20 text-purple-400 flex items-center justify-center mx-auto border border-purple-500/40">
              <ShieldAlert className="w-6 h-6" />
            </div>

            <div>
              <h3 className="font-bold text-base text-white">Confirm Money Transfer</h3>
              <p className="text-xs text-slate-400 mt-1">
                Please verify beneficiary and amount details carefully before confirming.
              </p>
            </div>

            <div className="bg-slate-950 p-3 rounded-xl border border-slate-800 text-left text-xs font-mono space-y-1.5">
              <div className="flex justify-between">
                <span className="text-slate-400">Transfer Amount:</span>
                <span className="font-bold text-emerald-400 text-sm">{formatCurrency(numAmount)}</span>
              </div>
              <div className="flex justify-between">
                <span className="text-slate-400">Beneficiary:</span>
                <span className="font-bold text-white">{verifiedName || 'Demo Recipient'}</span>
              </div>
              <div className="flex justify-between">
                <span className="text-slate-400">Account:</span>
                <span className="text-slate-300">•••• {recipientAccount.slice(-4)}</span>
              </div>
              <div className="flex justify-between">
                <span className="text-slate-400">Remarks:</span>
                <span className="text-slate-300 truncate max-w-[150px]">{description}</span>
              </div>
            </div>

            <div className="flex gap-2 pt-2">
              <button
                type="button"
                onClick={() => setShowConfirmModal(false)}
                className="flex-1 py-2 bg-slate-800 hover:bg-slate-700 text-slate-300 rounded-xl text-xs font-semibold transition-colors"
              >
                Cancel
              </button>
              <button
                type="button"
                onClick={handleConfirmTransfer}
                className="flex-1 py-2 bg-purple-600 hover:bg-purple-500 text-white rounded-xl text-xs font-bold shadow-lg transition-colors"
              >
                Confirm Transfer
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
