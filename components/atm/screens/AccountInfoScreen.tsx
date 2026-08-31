'use client';

import React from 'react';
import { SanitizedAccount } from '@/types/atm';
import { formatCurrency, formatBankingDateTime } from '@/lib/utils/formatters';
import { ArrowLeft, UserCheck, ShieldCheck, Calendar, Wallet } from 'lucide-react';

interface AccountInfoScreenProps {
  account: SanitizedAccount;
  onBack: () => void;
}

export const AccountInfoScreen: React.FC<AccountInfoScreenProps> = ({
  account,
  onBack,
}) => {
  const { date } = formatBankingDateTime(account.createdAt);

  return (
    <div className="flex-1 flex flex-col justify-between p-5 text-white select-none">
      {/* Header */}
      <div className="flex items-center justify-between border-b border-slate-800 pb-3">
        <button
          type="button"
          onClick={onBack}
          className="flex items-center gap-1.5 text-xs text-slate-400 hover:text-white transition-colors"
        >
          <ArrowLeft className="w-3.5 h-3.5" />
          <span>Back to Menu</span>
        </button>

        <div className="flex items-center gap-2 text-xs font-mono text-emerald-400">
          <UserCheck className="w-4 h-4" />
          <span className="font-bold">ACCOUNT DETAILS</span>
        </div>
      </div>

      {/* Main Info Card */}
      <div className="my-auto max-w-lg w-full mx-auto space-y-3">
        <div className="bg-slate-900/90 border border-slate-800 rounded-2xl p-4 shadow-xl divide-y divide-slate-800 text-xs">
          {/* Row 1 */}
          <div className="pb-3 flex items-center justify-between">
            <div>
              <div className="text-[10px] text-slate-400 font-mono">ACCOUNT HOLDER</div>
              <div className="text-sm font-bold text-white mt-0.5">{account.holderName}</div>
            </div>
            <div className="text-right">
              <div className="text-[10px] text-slate-400 font-mono">STATUS</div>
              <div className="inline-flex items-center gap-1 text-emerald-400 font-semibold text-xs mt-0.5">
                <ShieldCheck className="w-3.5 h-3.5" />
                <span>ACTIVE</span>
              </div>
            </div>
          </div>

          {/* Row 2 */}
          <div className="py-3 grid grid-cols-2 gap-3">
            <div>
              <div className="text-[10px] text-slate-400 font-mono">CARD NUMBER</div>
              <div className="font-mono font-bold text-white mt-0.5">
                {account.maskedAccountNumber}
              </div>
            </div>
            <div>
              <div className="text-[10px] text-slate-400 font-mono">ACCOUNT TYPE</div>
              <div className="font-mono font-bold text-emerald-300 mt-0.5">
                {account.accountType} ACCOUNT
              </div>
            </div>
          </div>

          {/* Row 3 */}
          <div className="py-3 grid grid-cols-2 gap-3">
            <div>
              <div className="text-[10px] text-slate-400 font-mono">CURRENT BALANCE</div>
              <div className="font-mono font-bold text-emerald-400 text-sm mt-0.5">
                {formatCurrency(account.balance)}
              </div>
            </div>
            <div>
              <div className="text-[10px] text-slate-400 font-mono">DAILY LIMIT</div>
              <div className="font-mono font-bold text-white text-sm mt-0.5">
                {formatCurrency(account.dailyWithdrawalLimit)}
              </div>
            </div>
          </div>

          {/* Row 4 */}
          <div className="pt-3 grid grid-cols-2 gap-3">
            <div>
              <div className="text-[10px] text-slate-400 font-mono">WITHDRAWN TODAY</div>
              <div className="font-mono font-bold text-slate-300 mt-0.5">
                {formatCurrency(account.todayWithdrawals)}
              </div>
            </div>
            <div>
              <div className="text-[10px] text-slate-400 font-mono">REMAINING LIMIT</div>
              <div className="font-mono font-bold text-emerald-400 mt-0.5">
                {formatCurrency(account.remainingDailyLimit)}
              </div>
            </div>
          </div>
        </div>

        <div className="flex items-center justify-between text-[11px] text-slate-400 px-2 font-mono">
          <span>Account Opened: {date || 'Active'}</span>
          <span>Branch: 001 LLOYDS CENTRAL</span>
        </div>
      </div>

      {/* Footer Controls */}
      <div className="flex justify-end pt-3 border-t border-slate-800">
        <button
          type="button"
          onClick={onBack}
          className="px-6 py-2.5 bg-emerald-600 hover:bg-emerald-500 text-white rounded-lg text-xs font-bold transition-colors"
        >
          Return to Menu
        </button>
      </div>
    </div>
  );
};
