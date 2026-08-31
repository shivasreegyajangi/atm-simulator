'use client';

import React from 'react';
import { ReceiptData } from '@/types/atm';
import { formatCurrency, formatBankingDateTime } from '@/lib/utils/formatters';
import { Printer, Download, CheckCircle2, X, ArrowRight, CornerDownLeft } from 'lucide-react';
import { sounds } from '@/lib/utils/audio';

interface AtmReceiptProps {
  receipt: ReceiptData;
  onClose: () => void;
}

export const AtmReceipt: React.FC<AtmReceiptProps> = ({ receipt, onClose }) => {
  const { date, time } = formatBankingDateTime(receipt.dateTime);

  const handlePrint = () => {
    sounds.playReceiptPrint();
    window.print();
  };

  const handleDownloadText = () => {
    sounds.playKeypadBeep();
    const content = `
========================================
            ATM SIMULATOR
           LLOYDS APEX BANK
========================================
           DEMO TRANSACTION

Terminal ID : ${receipt.atmId}
Date        : ${date}
Time        : ${time}
Reference   : ${receipt.referenceNumber}

Transaction : ${receipt.transactionType}
Account     : ${receipt.maskedAccountNumber}
Holder      : ${receipt.accountHolder}

Amount      : ${formatCurrency(receipt.amount)}
Prev Balance: ${formatCurrency(receipt.previousBalance)}
New Balance : ${formatCurrency(receipt.newBalance)}
${
  receipt.notesDispensed
    ? `
Notes Dispensed:
  ₹500 x ${receipt.notesDispensed[500]}
  ₹200 x ${receipt.notesDispensed[200]}
  ₹100 x ${receipt.notesDispensed[100]}
`
    : ''
}${
      receipt.recipientInfo
        ? `
Beneficiary : ${receipt.recipientInfo.holderName}
Account     : ${receipt.recipientInfo.accountNumber}
`
        : ''
    }
----------------------------------------
Status      : COMPLETED / SUCCESS
Message     : ${receipt.description || 'Transaction processed successfully.'}
----------------------------------------
   THIS IS A SIMULATION / DEMO RECEIPT
         THANK YOU FOR BANKING
========================================
`;
    const blob = new Blob([content], { type: 'text/plain;charset=utf-8' });
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.href = url;
    link.download = `ATM-Receipt-${receipt.referenceNumber}.txt`;
    link.click();
    URL.revokeObjectURL(url);
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/80 backdrop-blur-sm p-4 animate-in fade-in duration-200">
      <div className="relative max-w-sm w-full bg-amber-50 text-neutral-900 rounded-2xl shadow-2xl p-5 sm:p-6 border-t-8 border-emerald-600 font-mono text-xs select-text">
        {/* Close Button */}
        <button
          onClick={onClose}
          className="absolute top-3 right-3 p-1.5 rounded-full hover:bg-amber-200/80 text-neutral-600 transition-colors"
          title="Close and Return to Menu"
        >
          <X className="w-4 h-4" />
        </button>

        {/* Receipt Header */}
        <div className="text-center border-b border-dashed border-neutral-400 pb-3 mb-3">
          <div className="flex items-center justify-center gap-1.5 text-emerald-700 font-bold text-sm tracking-wider">
            <CheckCircle2 className="w-4 h-4" />
            <span>LLOYDS APEX BANK</span>
          </div>
          <div className="text-[10px] text-neutral-500 font-sans uppercase tracking-widest mt-0.5">
            24/7 ATM Simulator Service
          </div>
          <div className="inline-block bg-amber-200 text-amber-900 text-[9px] font-bold px-2 py-0.5 rounded mt-1.5">
            DEMO TRANSACTION RECEIPT
          </div>
        </div>

        {/* Details Grid */}
        <div className="space-y-1.5 text-[11px] leading-relaxed">
          <div className="flex justify-between">
            <span className="text-neutral-500">ATM Terminal:</span>
            <span className="font-semibold">{receipt.atmId}</span>
          </div>
          <div className="flex justify-between">
            <span className="text-neutral-500">Date & Time:</span>
            <span className="font-semibold">
              {date} {time}
            </span>
          </div>
          <div className="flex justify-between">
            <span className="text-neutral-500">Reference:</span>
            <span className="font-bold text-emerald-800">{receipt.referenceNumber}</span>
          </div>
          <div className="flex justify-between">
            <span className="text-neutral-500">Card / Account:</span>
            <span className="font-semibold">{receipt.maskedAccountNumber}</span>
          </div>
          <div className="flex justify-between">
            <span className="text-neutral-500">Account Holder:</span>
            <span className="font-semibold">{receipt.accountHolder}</span>
          </div>

          <div className="border-t border-dashed border-neutral-300 my-2 pt-2" />

          <div className="flex justify-between text-xs font-bold text-neutral-950">
            <span>Transaction:</span>
            <span className="text-emerald-700">{receipt.transactionType}</span>
          </div>
          <div className="flex justify-between text-sm font-extrabold text-neutral-900 bg-amber-100/70 px-2 py-1 rounded">
            <span>Amount:</span>
            <span>{formatCurrency(receipt.amount)}</span>
          </div>

          {receipt.recipientInfo && (
            <div className="bg-blue-50 border border-blue-200 p-1.5 rounded my-1 text-[10px]">
              <div className="text-neutral-500">Transfer Beneficiary:</div>
              <div className="font-bold text-blue-900">
                {receipt.recipientInfo.holderName} ({receipt.recipientInfo.accountNumber})
              </div>
            </div>
          )}

          {receipt.notesDispensed && (
            <div className="bg-emerald-50/80 border border-emerald-200 p-1.5 rounded my-1 text-[10px]">
              <div className="text-emerald-800 font-bold mb-0.5">Notes Dispensed:</div>
              <div className="grid grid-cols-3 gap-1 text-center font-mono font-semibold">
                <span className="bg-white/80 p-0.5 rounded border border-emerald-100">
                  ₹500 × {receipt.notesDispensed[500]}
                </span>
                <span className="bg-white/80 p-0.5 rounded border border-emerald-100">
                  ₹200 × {receipt.notesDispensed[200]}
                </span>
                <span className="bg-white/80 p-0.5 rounded border border-emerald-100">
                  ₹100 × {receipt.notesDispensed[100]}
                </span>
              </div>
            </div>
          )}

          <div className="border-t border-dashed border-neutral-300 my-2 pt-2" />

          <div className="flex justify-between text-neutral-600">
            <span>Previous Balance:</span>
            <span>{formatCurrency(receipt.previousBalance)}</span>
          </div>
          <div className="flex justify-between font-bold text-neutral-900">
            <span>Available Balance:</span>
            <span>{formatCurrency(receipt.newBalance)}</span>
          </div>
        </div>

        {/* Barcode & Footer */}
        <div className="text-center border-t border-dashed border-neutral-400 mt-3 pt-2.5 space-y-1.5">
          {/* Simulated Barcode */}
          <div className="h-6 w-4/5 mx-auto bg-[repeating-linear-gradient(90deg,#171717,#171717_2px,transparent_2px,transparent_4px,#171717_4px,#171717_7px,transparent_7px,transparent_9px)]" />
          <div className="text-[9px] text-neutral-400 font-mono tracking-widest">
            *{receipt.referenceNumber}*
          </div>
          <div className="text-[10px] text-neutral-500 font-sans italic">
            Thank you for banking with Lloyds Apex Bank!
          </div>
        </div>

        {/* Action Buttons */}
        <div className="mt-3 pt-2.5 border-t border-neutral-300 space-y-2 font-sans">
          <div className="flex items-center gap-2">
            <button
              onClick={handleDownloadText}
              className="flex-1 flex items-center justify-center gap-1.5 py-2 px-3 bg-neutral-200 hover:bg-neutral-300 text-neutral-800 rounded-lg font-semibold text-xs transition-colors"
            >
              <Download className="w-3.5 h-3.5" />
              Download
            </button>
            <button
              onClick={handlePrint}
              className="flex-1 flex items-center justify-center gap-1.5 py-2 px-3 bg-neutral-900 hover:bg-neutral-800 text-white rounded-lg font-semibold text-xs transition-colors shadow-sm"
            >
              <Printer className="w-3.5 h-3.5" />
              Print Receipt
            </button>
          </div>

          {/* Primary Done / Back to Main Menu Button */}
          <button
            onClick={onClose}
            className="w-full flex items-center justify-center gap-1.5 py-2.5 px-3 bg-emerald-600 hover:bg-emerald-500 text-white rounded-lg font-bold text-xs shadow-md transition-colors"
          >
            <span>Done • Return to Main Menu</span>
            <ArrowRight className="w-3.5 h-3.5" />
          </button>
        </div>
      </div>
    </div>
  );
};
