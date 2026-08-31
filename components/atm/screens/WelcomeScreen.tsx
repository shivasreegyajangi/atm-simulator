'use client';

import React from 'react';
import { CreditCard, ArrowRight, ShieldCheck } from 'lucide-react';
import { sounds } from '@/lib/utils/audio';

interface DemoAccountItem {
  name: string;
  accountNumber: string;
  pin: string;
  balance: string;
  type: string;
}

const DEMO_CARDS: DemoAccountItem[] = [
  {
    name: 'Demo User (Primary)',
    accountNumber: '1234567890',
    pin: '1234',
    balance: '₹50,000',
    type: 'Savings',
  },
  {
    name: 'Alice Sharma',
    accountNumber: '9876543210',
    pin: '5678',
    balance: '₹35,000',
    type: 'Savings',
  },
  {
    name: 'Bob Verma',
    accountNumber: '5555666677',
    pin: '9999',
    balance: '₹15,000',
    type: 'Current',
  },
];

interface WelcomeScreenProps {
  onSelectAccount: (accountNumber: string, defaultPin?: string) => void;
  onInsertCustomCard: () => void;
}

export const WelcomeScreen: React.FC<WelcomeScreenProps> = ({
  onSelectAccount,
  onInsertCustomCard,
}) => {
  const handleSelectDemo = (card: DemoAccountItem) => {
    sounds.playCardInsert();
    onSelectAccount(card.accountNumber, card.pin);
  };

  return (
    <div className="flex-1 flex flex-col justify-between p-5 sm:p-6 text-white select-none">
      {/* Clean Welcome Heading */}
      <div className="text-center space-y-1.5 my-auto">
        <h1 className="text-2xl sm:text-3xl font-black tracking-tight text-white">
          Welcome
        </h1>
        <p className="text-xs sm:text-sm text-slate-300 max-w-md mx-auto">
          Please insert your debit card or select a demo account below to begin.
        </p>
      </div>

      {/* Demo Accounts Quick-Select Matrix */}
      <div className="my-4">
        <div className="text-[11px] font-mono text-slate-400 uppercase tracking-wider mb-2.5 flex items-center justify-between">
          <span className="flex items-center gap-1.5">
            <CreditCard className="w-3.5 h-3.5 text-emerald-400" />
            <span>Select Demo Card to Insert</span>
          </span>
          <span className="text-[10px] text-emerald-400 font-sans font-semibold">1-Click Auto Insert</span>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-3">
          {DEMO_CARDS.map((card) => (
            <button
              key={card.accountNumber}
              onClick={() => handleSelectDemo(card)}
              className="group relative flex flex-col justify-between p-3.5 rounded-xl bg-gradient-to-br from-slate-900 via-slate-800 to-slate-900 hover:from-slate-800 hover:to-emerald-950/40 border border-slate-700/80 hover:border-emerald-500/60 shadow-lg hover:shadow-emerald-500/10 transition-all duration-200 text-left active:scale-[0.98]"
            >
              <div>
                <div className="flex items-center justify-between mb-1.5">
                  <span className="text-[10px] font-mono text-emerald-400 font-bold tracking-wider">
                    {card.type.toUpperCase()}
                  </span>
                  <span className="text-[10px] bg-slate-800 text-slate-300 px-1.5 py-0.5 rounded font-mono">
                    PIN: {card.pin}
                  </span>
                </div>
                <div className="font-bold text-white text-sm group-hover:text-emerald-300 transition-colors">
                  {card.name}
                </div>
                <div className="font-mono text-xs text-slate-400 mt-0.5">
                  •••• {card.accountNumber.slice(-4)}
                </div>
              </div>

              <div className="mt-3 pt-2.5 border-t border-slate-700/60 flex items-center justify-between text-xs">
                <span className="text-emerald-400 font-bold font-mono">{card.balance}</span>
                <span className="text-[10px] text-slate-400 group-hover:text-white flex items-center gap-1 font-semibold">
                  Insert Card <ArrowRight className="w-3 h-3 group-hover:translate-x-1 transition-transform" />
                </span>
              </div>
            </button>
          ))}
        </div>
      </div>

      {/* Manual Card Entry Option */}
      <div className="flex flex-col sm:flex-row items-center justify-between gap-2.5 bg-slate-900/60 border border-slate-800 p-2.5 rounded-xl">
        <div className="flex items-center gap-2 text-xs text-slate-400">
          <ShieldCheck className="w-4 h-4 text-emerald-400 shrink-0" />
          <span>Have another debit card or custom account?</span>
        </div>

        <button
          type="button"
          onClick={() => {
            sounds.playCardInsert();
            onInsertCustomCard();
          }}
          className="w-full sm:w-auto px-4 py-2 bg-gradient-to-r from-emerald-600 to-emerald-700 hover:from-emerald-500 hover:to-emerald-600 active:scale-95 text-white font-bold text-xs rounded-lg shadow-md transition-all flex items-center justify-center gap-1.5"
        >
          <CreditCard className="w-3.5 h-3.5" />
          <span>Manual Card Entry</span>
        </button>
      </div>
    </div>
  );
};
