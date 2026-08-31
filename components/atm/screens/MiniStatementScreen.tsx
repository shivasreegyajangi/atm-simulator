'use client';

import React, { useState, useEffect } from 'react';
import { SanitizedAccount, Transaction, TransactionType, ReceiptData } from '@/types/atm';
import { formatCurrency, formatBankingDateTime } from '@/lib/utils/formatters';
import {
  ArrowLeft,
  FileText,
  Printer,
  ArrowDownLeft,
  ArrowUpRight,
  ArrowRightLeft,
  RotateCcw,
} from 'lucide-react';
import { sounds } from '@/lib/utils/audio';

interface MiniStatementScreenProps {
  account: SanitizedAccount;
  onBack: () => void;
  onPrintReceipt: (receipt: ReceiptData) => void;
}

export const MiniStatementScreen: React.FC<MiniStatementScreenProps> = ({
  account,
  onBack,
  onPrintReceipt,
}) => {
  const [filter, setFilter] = useState<TransactionType | 'ALL'>('ALL');
  const [transactions, setTransactions] = useState<Transaction[]>([]);
  const [isLoading, setIsLoading] = useState<boolean>(true);
  const [error, setError] = useState<string>('');

  const fetchTransactions = async (selectedFilter: TransactionType | 'ALL') => {
    setIsLoading(true);
    setError('');
    try {
      const url =
        selectedFilter === 'ALL'
          ? '/api/account/transactions?limit=25'
          : `/api/account/transactions?type=${selectedFilter}&limit=25`;
      const res = await fetch(url);
      const data = await res.json();

      if (data.success && data.data) {
        setTransactions(data.data.transactions);
      } else {
        setError(data.error || 'Failed to load transaction history.');
      }
    } catch {
      setError('Network error fetching mini statement.');
    } finally {
      setIsLoading(false);
    }
  };

  useEffect(() => {
    fetchTransactions(filter);
  }, [filter]);

  const handleFilterChange = (newFilter: TransactionType | 'ALL') => {
    sounds.playKeypadBeep(1000, 0.05);
    setFilter(newFilter);
  };

  const handlePrintStatement = () => {
    sounds.playReceiptPrint();
    const receipt: ReceiptData = {
      transactionType: 'MINI STATEMENT',
      referenceNumber: `STMT-${Date.now().toString().slice(-6)}`,
      dateTime: new Date().toISOString(),
      maskedAccountNumber: account.maskedAccountNumber,
      accountHolder: account.holderName,
      amount: account.balance,
      previousBalance: account.balance,
      newBalance: account.balance,
      atmId: 'ATM-LLOYDS-001',
      description: `Mini statement with ${transactions.length} recent transactions`,
    };
    onPrintReceipt(receipt);
  };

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

        <div className="flex items-center gap-2 text-xs font-mono text-cyan-400">
          <FileText className="w-4 h-4" />
          <span className="font-bold">MINI STATEMENT</span>
        </div>
      </div>

      {/* Filter Tabs */}
      <div className="my-2.5 flex items-center gap-1.5 overflow-x-auto pb-1">
        {(['ALL', 'WITHDRAWAL', 'DEPOSIT', 'TRANSFER'] as const).map((tab) => (
          <button
            key={tab}
            type="button"
            onClick={() => handleFilterChange(tab)}
            className={`px-3 py-1.5 rounded-lg text-xs font-mono font-bold transition-colors whitespace-nowrap ${
              filter === tab
                ? 'bg-cyan-500 text-neutral-950 shadow-md'
                : 'bg-slate-900 text-slate-400 hover:text-white border border-slate-800'
            }`}
          >
            {tab === 'ALL' ? 'All (Recent)' : tab}
          </button>
        ))}
      </div>

      {/* Transaction List Container */}
      <div className="flex-1 overflow-y-auto max-h-56 pr-1 space-y-2 select-text">
        {isLoading ? (
          <div className="h-40 flex items-center justify-center text-slate-400 text-xs">
            <div className="w-5 h-5 border-2 border-cyan-400/30 border-t-cyan-400 rounded-full animate-spin mr-2" />
            <span>Loading statement...</span>
          </div>
        ) : error ? (
          <div className="h-40 flex items-center justify-center text-rose-400 text-xs">
            {error}
          </div>
        ) : transactions.length === 0 ? (
          <div className="h-40 flex items-center justify-center text-slate-500 text-xs font-mono">
            No transactions found for this filter.
          </div>
        ) : (
          transactions.map((txn) => {
            const { date, time } = formatBankingDateTime(txn.createdAt);
            const isDebit = txn.type === 'WITHDRAWAL' || txn.type === 'TRANSFER';

            return (
              <div
                key={txn.id}
                className="bg-slate-900/90 border border-slate-800 p-2.5 rounded-xl flex items-center justify-between text-xs hover:border-slate-700 transition-colors"
              >
                {/* Left Icon & Meta */}
                <div className="flex items-center gap-2.5">
                  <div
                    className={`w-7 h-7 rounded-lg flex items-center justify-center shrink-0 ${
                      txn.type === 'DEPOSIT'
                        ? 'bg-emerald-500/20 text-emerald-400'
                        : txn.type === 'TRANSFER_RECEIVED'
                        ? 'bg-blue-500/20 text-blue-400'
                        : txn.type === 'TRANSFER'
                        ? 'bg-purple-500/20 text-purple-400'
                        : 'bg-rose-500/20 text-rose-400'
                    }`}
                  >
                    {txn.type === 'DEPOSIT' ? (
                      <ArrowDownLeft className="w-4 h-4" />
                    ) : txn.type === 'TRANSFER_RECEIVED' ? (
                      <ArrowDownLeft className="w-4 h-4" />
                    ) : txn.type === 'TRANSFER' ? (
                      <ArrowRightLeft className="w-4 h-4" />
                    ) : (
                      <ArrowUpRight className="w-4 h-4" />
                    )}
                  </div>

                  <div>
                    <div className="font-bold text-white flex items-center gap-1.5">
                      <span>{txn.description}</span>
                      <span className="text-[9px] font-mono text-slate-500">
                        {txn.referenceNumber}
                      </span>
                    </div>
                    <div className="text-[10px] text-slate-400 font-mono">
                      {date} {time}
                    </div>
                  </div>
                </div>

                {/* Right Amount & Balance */}
                <div className="text-right">
                  <div
                    className={`font-mono font-bold text-sm ${
                      isDebit ? 'text-rose-400' : 'text-emerald-400'
                    }`}
                  >
                    {isDebit ? '-' : '+'}
                    {formatCurrency(txn.amount)}
                  </div>
                  <div className="text-[10px] font-mono text-slate-400">
                    Bal: {formatCurrency(txn.balanceAfter)}
                  </div>
                </div>
              </div>
            );
          })
        )}
      </div>

      {/* Footer Controls */}
      <div className="flex items-center justify-between gap-3 pt-3 border-t border-slate-800">
        <button
          type="button"
          onClick={() => fetchTransactions(filter)}
          className="px-3.5 py-2 bg-slate-800 hover:bg-slate-700 text-slate-300 rounded-lg text-xs font-semibold flex items-center gap-1.5 transition-colors"
        >
          <RotateCcw className="w-3.5 h-3.5" />
          <span>Refresh</span>
        </button>

        <button
          type="button"
          onClick={handlePrintStatement}
          className="px-4 py-2 bg-gradient-to-r from-cyan-600 to-sky-600 hover:from-cyan-500 hover:to-sky-500 text-white rounded-lg text-xs font-bold shadow-lg flex items-center gap-1.5 transition-all"
        >
          <Printer className="w-3.5 h-3.5" />
          <span>Print Statement Slip</span>
        </button>
      </div>
    </div>
  );
};
