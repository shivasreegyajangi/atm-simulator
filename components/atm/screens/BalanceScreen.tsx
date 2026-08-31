'use client';

import React from 'react';
import { SanitizedAccount, ReceiptData } from '@/types/atm';
import { formatCurrency, formatBankingDateTime } from '@/lib/utils/formatters';
import { ArrowLeft, Printer, ShieldCheck, Wallet, ArrowUpRight } from 'lucide-react';
import { sounds } from '@/lib/utils/audio';

interface BalanceScreenProps {
  account: SanitizedAccount;
  onBack: () => void;
  onPrintReceipt: (receipt: ReceiptData) => void;
  onGoToWithdraw: () => void;
}

export const BalanceScreen: React.FC<BalanceScreenProps> = ({
  account,
  onBack,
  onPrintReceipt,
  onGoToWithdraw,
}) => {
  const handlePrintSlip = () => {
    sounds.playReceiptPrint();
    const receipt: ReceiptData = {
      transactionType: 'BALANCE ENQUIRY',
      referenceNumber: `BAL-${Date.now().toString().slice(-6)}`,
      dateTime: new Date().toISOString(),
      maskedAccountNumber: account.maskedAccountNumber,
      accountHolder: account.holderName,
      amount: account.balance,
      previousBalance: account.balance,
      newBalance: account.balance,
      atmId: 'ATM-LLOYDS-001',
      description: 'Account balance enquiry completed',
    };
    onPrintReceipt(receipt);
  };

  const limitPercentage = Math.min(
    100,
    Math.round((account.todayWithdrawals / account.dailyWithdrawalLimit) * 100)
  );

  return (
    <div className="flex-1 flex flex-col justify-between p-6 text-white select-none">
      {/* Header */}
      <div className="flex items-center justify-between border-b border-slate-800 pb-3">
        <button
          type="button"
          onClick={onBack}
          className="flex items-center gap-1.5 text-xs text-slate-400 hover:text-white transition-colors"
        >
          <ArrowLeft className="w-3.5 h-3.5" />
          <span>Back to Main Menu</span>
        </button>

        <div className="text-xs font-mono text-emerald-400 font-bold">
          BALANCE ENQUIRY
        </div>
      </div>

      {/* Main Balance Display */}
      <div className="my-auto space-y-4 max-w-lg w-full mx-auto">
        {/* Big Balance Card */}
        <div className="bg-gradient-to-br from-slate-900 via-slate-850 to-indigo-950/70 border border-slate-700/80 p-5 rounded-2xl shadow-xl">
          <div className="flex items-center justify-between text-xs text-slate-400 mb-2">
            <span className="font-mono">Account: {account.maskedAccountNumber}</span>
            <span className="bg-emerald-500/20 text-emerald-300 font-mono font-bold px-2 py-0.5 rounded text-[10px]">
              {account.accountType}
            </span>
          </div>

          <div className="text-sm text-slate-300 font-sans">Available Account Balance</div>
          <div className="text-3xl sm:text-4xl font-black font-mono text-emerald-400 my-1 tracking-tight">
            {formatCurrency(account.balance)}
          </div>
          <div className="text-[11px] text-slate-400 flex items-center gap-1.5 mt-2">
            <ShieldCheck className="w-3.5 h-3.5 text-emerald-400" />
            <span>Funds cleared and available for immediate ATM withdrawal</span>
          </div>
        </div>

        {/* Daily Limit Usage Card */}
        <div className="bg-slate-900/80 border border-slate-800 p-4 rounded-xl space-y-2 text-xs">
          <div className="flex justify-between items-center text-slate-300">
            <span className="font-semibold">Daily Withdrawal Limit:</span>
            <span className="font-mono font-bold text-white">
              {formatCurrency(account.dailyWithdrawalLimit)}
            </span>
          </div>

          <div className="w-full h-2 bg-slate-800 rounded-full overflow-hidden">
            <div
              className={`h-full transition-all duration-500 ${
                limitPercentage > 80 ? 'bg-rose-500' : 'bg-emerald-500'
              }`}
              style={{ width: `${limitPercentage}%` }}
            />
          </div>

          <div className="flex justify-between text-[11px] text-slate-400">
            <span>Withdrawn Today: {formatCurrency(account.todayWithdrawals)}</span>
            <span className="text-emerald-400 font-semibold font-mono">
              Remaining: {formatCurrency(account.remainingDailyLimit)}
            </span>
          </div>
        </div>
      </div>

      {/* Action Footer */}
      <div className="flex flex-col sm:flex-row items-center justify-between gap-3 pt-3 border-t border-slate-800">
        <button
          type="button"
          onClick={handlePrintSlip}
          className="w-full sm:w-auto px-4 py-2.5 bg-slate-800 hover:bg-slate-700 text-slate-200 rounded-lg text-xs font-semibold flex items-center justify-center gap-2 transition-colors"
        >
          <Printer className="w-4 h-4 text-emerald-400" />
          <span>Print Balance Slip</span>
        </button>

        <button
          type="button"
          onClick={onGoToWithdraw}
          className="w-full sm:w-auto px-5 py-2.5 bg-gradient-to-r from-emerald-600 to-emerald-700 hover:from-emerald-500 hover:to-emerald-600 text-white rounded-lg text-xs font-bold flex items-center justify-center gap-2 shadow-lg transition-all"
        >
          <Wallet className="w-4 h-4" />
          <span>Withdraw Cash</span>
          <ArrowUpRight className="w-3.5 h-3.5" />
        </button>
      </div>
    </div>
  );
};
