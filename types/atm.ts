export type AccountType = 'SAVINGS' | 'CURRENT' | 'SALARY';

export type TransactionType = 'WITHDRAWAL' | 'DEPOSIT' | 'TRANSFER' | 'TRANSFER_RECEIVED';

export interface Account {
  id: string;
  accountNumber: string;
  holderName: string;
  accountType: AccountType;
  hashedPin: string;
  salt: string;
  balance: number;
  failedPinAttempts: number;
  isLocked: boolean;
  dailyWithdrawalLimit: number;
  createdAt: string;
}

export interface SanitizedAccount {
  id: string;
  accountNumber: string;
  maskedAccountNumber: string;
  holderName: string;
  accountType: AccountType;
  balance: number;
  dailyWithdrawalLimit: number;
  todayWithdrawals: number;
  remainingDailyLimit: number;
  isLocked: boolean;
  createdAt: string;
}

export interface NoteBreakdown {
  500: number;
  200: number;
  100: number;
}

export interface Transaction {
  id: string;
  accountId: string;
  type: TransactionType;
  amount: number;
  balanceAfter: number;
  recipientAccountId?: string;
  recipientAccountNumber?: string;
  recipientName?: string;
  senderAccountNumber?: string;
  senderName?: string;
  description: string;
  referenceNumber: string;
  notesDispensed?: NoteBreakdown;
  createdAt: string;
}

export interface Session {
  id: string;
  accountId: string;
  accountNumber: string;
  createdAt: number;
  expiresAt: number;
  lastActiveAt: number;
}

export interface AtmCashInventory {
  500: number;
  200: number;
  100: number;
}

export interface AtmStatus {
  isOnline: boolean;
  totalCash: number;
  cashInventory: AtmCashInventory;
  supportedDenominations: number[];
  maxWithdrawalPerTxn: number;
  minWithdrawalPerTxn: number;
}

export interface ReceiptData {
  transactionType: string;
  referenceNumber: string;
  dateTime: string;
  maskedAccountNumber: string;
  accountHolder: string;
  amount: number;
  previousBalance: number;
  newBalance: number;
  atmId: string;
  notesDispensed?: NoteBreakdown;
  recipientInfo?: {
    accountNumber: string;
    holderName: string;
  };
  description?: string;
}

export interface ApiResponse<T = unknown> {
  success: boolean;
  message?: string;
  data?: T;
  error?: string;
  errorCode?: string;
  remainingAttempts?: number;
}
