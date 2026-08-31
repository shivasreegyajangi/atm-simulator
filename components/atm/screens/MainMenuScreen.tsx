'use client';

import React from 'react';
import { SanitizedAccount } from '@/types/atm';
import { formatCurrency } from '@/lib/utils/formatters';
import {
  Banknote,
  Wallet,
  ArrowRightLeft,
  FileText,
  KeyRound,
  UserCheck,
  LogOut,
  ArrowDownToLine,
  Zap,
  ChevronLeft,
  ChevronRight,
} from 'lucide-react';
import { sounds } from '@/lib/utils/audio';

export type ScreenType =
  | 'WELCOME'
  | 'PIN_ENTRY'
  | 'MAIN_MENU'
  | 'BALANCE'
  | 'WITHDRAW'
  | 'DEPOSIT'
  | 'TRANSFER'
  | 'MINI_STATEMENT'
  | 'CHANGE_PIN'
  | 'ACCOUNT_INFO'
  | 'CARD_EJECTION';

interface MainMenuScreenProps {
  account: SanitizedAccount;
  onNavigate: (screen: ScreenType) => void;
  onFastWithdraw: (amount: number) => void;
  onEjectCard: () => void;
}

export const MainMenuScreen: React.FC<MainMenuScreenProps> = ({
  account,
  onNavigate,
  onFastWithdraw,
  onEjectCard,
}) => {
  const handleNav = (screen: ScreenType) => {
    sounds.playKeypadBeep(1100, 0.07);
    onNavigate(screen);
  };

  const handleFastCash = (amount: number) => {
    sounds.playKeypadBeep(1300, 0.08);
    onFastWithdraw(amount);
  };

  // Left 4 options (mapped directly to 4 Left Physical Silver Buttons)
  const leftOptions = [
    {
      id: 'WITHDRAW',
      screen: 'WITHDRAW' as ScreenType,
      title: 'Cash Withdrawal',
      subtitle: 'Fast cash & custom amounts',
      icon: Banknote,
      color: 'from-emerald-600 to-teal-700 text-white',
      keyLabel: 'KEY 1',
    },
    {
      id: 'BALANCE',
      screen: 'BALANCE' as ScreenType,
      title: 'Balance Enquiry',
      subtitle: 'View available & ledger balance',
      icon: Wallet,
      color: 'from-blue-600 to-indigo-700 text-white',
      keyLabel: 'KEY 2',
    },
    {
      id: 'DEPOSIT',
      screen: 'DEPOSIT' as ScreenType,
      title: 'Cash Deposit',
      subtitle: 'Deposit banknotes into account',
      icon: ArrowDownToLine,
      color: 'from-amber-600 to-orange-700 text-white',
      keyLabel: 'KEY 3',
    },
    {
      id: 'MINI_STATEMENT',
      screen: 'MINI_STATEMENT' as ScreenType,
      title: 'Mini Statement',
      subtitle: 'Recent transaction history',
      icon: FileText,
      color: 'from-cyan-600 to-sky-700 text-white',
      keyLabel: 'KEY 4',
    },
  ];

  // Right 4 options (mapped directly to 4 Right Physical Silver Buttons)
  const rightOptions = [
    {
      id: 'TRANSFER',
      screen: 'TRANSFER' as ScreenType,
      title: 'Fund Transfer',
      subtitle: 'Transfer to other demo accounts',
      icon: ArrowRightLeft,
      color: 'from-purple-600 to-violet-700 text-white',
      keyLabel: 'KEY 5',
    },
    {
      id: 'CHANGE_PIN',
      screen: 'CHANGE_PIN' as ScreenType,
      title: 'Change PIN',
      subtitle: 'Update your 4-digit security PIN',
      icon: KeyRound,
      color: 'from-rose-600 to-pink-700 text-white',
      keyLabel: 'KEY 6',
    },
    {
      id: 'ACCOUNT_INFO',
      screen: 'ACCOUNT_INFO' as ScreenType,
      title: 'Account Details',
      subtitle: 'Limits, account type & status',
      icon: UserCheck,
      color: 'from-slate-700 to-slate-800 text-white',
      keyLabel: 'KEY 7',
    },
    {
      id: 'EJECT',
      action: onEjectCard,
      title: 'Eject Card / Exit',
      subtitle: 'Safely end your ATM session',
      icon: LogOut,
      color: 'from-neutral-800 to-neutral-900 text-rose-300 border-rose-900/60',
      keyLabel: 'KEY 8',
    },
  ];

  return (
    <div className="flex-1 flex flex-col justify-between p-4 sm:p-5 text-white select-none">
      {/* Top Greeting & Balance Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 bg-slate-900/90 border border-slate-800 p-3 rounded-xl shadow-inner">
        <div>
          <div className="text-[10px] text-slate-400 font-mono uppercase tracking-wider">Welcome Back</div>
          <div className="text-sm sm:text-base font-bold text-white flex items-center gap-2">
            <span>{account.holderName}</span>
            <span className="text-[10px] font-mono bg-emerald-500/20 text-emerald-300 px-2 py-0.5 rounded border border-emerald-500/30">
              {account.accountType}
            </span>
          </div>
        </div>

        <div className="flex items-center gap-3 bg-slate-950 px-3.5 py-1.5 rounded-lg border border-slate-800">
          <div>
            <div className="text-[10px] text-slate-400 font-sans">Available Balance</div>
            <div className="text-base sm:text-lg font-black font-mono text-emerald-400">
              {formatCurrency(account.balance)}
            </div>
          </div>
        </div>
      </div>

      {/* 2-Column Action Grid Aligned With the 8 Side Hardware Buttons */}
      <div className="my-2.5 grid grid-cols-2 gap-3 sm:gap-4">
        {/* Left Column (Buttons 1 - 4) */}
        <div className="space-y-2">
          {leftOptions.map((item) => {
            const Icon = item.icon;
            return (
              <button
                key={item.id}
                onClick={() => handleNav(item.screen)}
                className="w-full group relative flex items-center justify-between p-2.5 rounded-xl bg-slate-900/90 hover:bg-slate-850 border border-slate-800 hover:border-emerald-500/60 shadow-md hover:shadow-lg transition-all duration-150 text-left active:scale-[0.98]"
              >
                <div className="flex items-center gap-2.5 overflow-hidden">
                  <div
                    className={`w-7 h-7 rounded-lg bg-gradient-to-br ${item.color} flex items-center justify-center shrink-0 shadow-sm group-hover:scale-105 transition-transform`}
                  >
                    <Icon className="w-3.5 h-3.5" />
                  </div>
                  <div className="truncate">
                    <div className="font-bold text-xs text-white group-hover:text-emerald-300 transition-colors">
                      {item.title}
                    </div>
                    <div className="text-[10px] text-slate-400 truncate hidden sm:block">
                      {item.subtitle}
                    </div>
                  </div>
                </div>

                <div className="flex items-center text-slate-500 group-hover:text-emerald-400 shrink-0 ml-1">
                  <span className="text-[9px] font-mono opacity-60 hidden md:inline mr-1">{item.keyLabel}</span>
                  <ChevronLeft className="w-3.5 h-3.5" />
                </div>
              </button>
            );
          })}
        </div>

        {/* Right Column (Buttons 5 - 8) */}
        <div className="space-y-2">
          {rightOptions.map((item) => {
            const Icon = item.icon;
            return (
              <button
                key={item.id}
                onClick={() => {
                  if (item.action) {
                    item.action();
                  } else if (item.screen) {
                    handleNav(item.screen);
                  }
                }}
                className="w-full group relative flex items-center justify-between p-2.5 rounded-xl bg-slate-900/90 hover:bg-slate-850 border border-slate-800 hover:border-emerald-500/60 shadow-md hover:shadow-lg transition-all duration-150 text-left active:scale-[0.98]"
              >
                <div className="flex items-center text-slate-500 group-hover:text-emerald-400 shrink-0 mr-1">
                  <ChevronRight className="w-3.5 h-3.5" />
                  <span className="text-[9px] font-mono opacity-60 hidden md:inline ml-1">{item.keyLabel}</span>
                </div>

                <div className="flex items-center gap-2.5 overflow-hidden text-right justify-end flex-1">
                  <div className="truncate">
                    <div className="font-bold text-xs text-white group-hover:text-emerald-300 transition-colors">
                      {item.title}
                    </div>
                    <div className="text-[10px] text-slate-400 truncate hidden sm:block">
                      {item.subtitle}
                    </div>
                  </div>
                  <div
                    className={`w-7 h-7 rounded-lg bg-gradient-to-br ${item.color} flex items-center justify-center shrink-0 shadow-sm group-hover:scale-105 transition-transform`}
                  >
                    <Icon className="w-3.5 h-3.5" />
                  </div>
                </div>
              </button>
            );
          })}
        </div>
      </div>

      {/* Fast Cash Quick Withdrawal Bar */}
      <div className="bg-slate-900/60 border border-slate-800 p-2.5 rounded-xl flex flex-col sm:flex-row items-center justify-between gap-2">
        <div className="flex items-center gap-1.5 text-xs text-amber-400 font-mono font-semibold">
          <Zap className="w-3.5 h-3.5 fill-amber-400" />
          <span>FAST CASH:</span>
        </div>

        <div className="grid grid-cols-4 gap-1.5 w-full sm:w-auto">
          {[500, 1000, 2000, 5000].map((amt) => (
            <button
              key={amt}
              type="button"
              onClick={() => handleFastCash(amt)}
              className="px-3 py-1 bg-slate-800 hover:bg-emerald-600 active:scale-95 text-slate-200 hover:text-white font-mono font-bold text-xs rounded-lg border border-slate-700 transition-colors text-center"
            >
              ₹{amt.toLocaleString('en-IN')}
            </button>
          ))}
        </div>
      </div>
    </div>
  );
};
