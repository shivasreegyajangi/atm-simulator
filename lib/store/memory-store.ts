import { Account, Transaction, Session, AtmCashInventory } from '@/types/atm';
import { generateSalt, hashPin, generateReferenceNumber } from '@/lib/auth/security';

export interface InMemoryStoreData {
  accounts: Map<string, Account>; // Key: account id or account number
  accountNumberIndex: Map<string, string>; // accountNumber -> accountId
  transactions: Transaction[];
  atmCash: AtmCashInventory;
  sessions: Map<string, Session>; // sessionId -> Session
  rateLimits: Map<string, { attempts: number; lockedUntil?: number }>;
}

const INITIAL_ATM_CASH: AtmCashInventory = {
  500: 100, // ₹50,000
  200: 150, // ₹30,000
  100: 200, // ₹20,000
};

/**
 * Creates seed accounts with hashed PINs
 */
function createSeedAccounts(): {
  accounts: Map<string, Account>;
  accountNumberIndex: Map<string, string>;
  transactions: Transaction[];
} {
  const accounts = new Map<string, Account>();
  const accountNumberIndex = new Map<string, string>();
  const transactions: Transaction[] = [];

  const now = new Date();
  const todayIso = now.toISOString();

  // Demo Account 1: Primary Demo User
  const salt1 = generateSalt();
  const acc1: Account = {
    id: 'acc_demo_01',
    accountNumber: '1234567890',
    holderName: 'Demo User',
    accountType: 'SAVINGS',
    hashedPin: hashPin('1234', salt1),
    salt: salt1,
    balance: 50000,
    failedPinAttempts: 0,
    isLocked: false,
    dailyWithdrawalLimit: 20000,
    createdAt: new Date(Date.now() - 30 * 86400000).toISOString(),
  };

  // Demo Account 2: Alice Sharma
  const salt2 = generateSalt();
  const acc2: Account = {
    id: 'acc_demo_02',
    accountNumber: '9876543210',
    holderName: 'Alice Sharma',
    accountType: 'SAVINGS',
    hashedPin: hashPin('5678', salt2),
    salt: salt2,
    balance: 35000,
    failedPinAttempts: 0,
    isLocked: false,
    dailyWithdrawalLimit: 20000,
    createdAt: new Date(Date.now() - 60 * 86400000).toISOString(),
  };

  // Demo Account 3: Bob Verma
  const salt3 = generateSalt();
  const acc3: Account = {
    id: 'acc_demo_03',
    accountNumber: '5555666677',
    holderName: 'Bob Verma',
    accountType: 'CURRENT',
    hashedPin: hashPin('9999', salt3),
    salt: salt3,
    balance: 15000,
    failedPinAttempts: 0,
    isLocked: false,
    dailyWithdrawalLimit: 25000,
    createdAt: new Date(Date.now() - 90 * 86400000).toISOString(),
  };

  accounts.set(acc1.id, acc1);
  accounts.set(acc2.id, acc2);
  accounts.set(acc3.id, acc3);

  accountNumberIndex.set(acc1.accountNumber, acc1.id);
  accountNumberIndex.set(acc2.accountNumber, acc2.id);
  accountNumberIndex.set(acc3.accountNumber, acc3.id);

  // Seed sample initial transaction history for Demo User
  transactions.push(
    {
      id: 'txn_init_01',
      accountId: acc1.id,
      type: 'DEPOSIT',
      amount: 40000,
      balanceAfter: 40000,
      description: 'Initial Salary Deposit',
      referenceNumber: 'TXN-INIT1001',
      createdAt: new Date(Date.now() - 5 * 86400000).toISOString(),
    },
    {
      id: 'txn_init_02',
      accountId: acc1.id,
      type: 'WITHDRAWAL',
      amount: 5000,
      balanceAfter: 35000,
      description: 'ATM Cash Withdrawal',
      referenceNumber: 'TXN-INIT1002',
      notesDispensed: { 500: 10, 200: 0, 100: 0 },
      createdAt: new Date(Date.now() - 3 * 86400000).toISOString(),
    },
    {
      id: 'txn_init_03',
      accountId: acc1.id,
      type: 'TRANSFER_RECEIVED',
      amount: 20000,
      balanceAfter: 55000,
      senderAccountNumber: acc2.accountNumber,
      senderName: acc2.holderName,
      description: 'Transfer received from Alice Sharma',
      referenceNumber: 'TXN-INIT1003',
      createdAt: new Date(Date.now() - 2 * 86400000).toISOString(),
    },
    {
      id: 'txn_init_04',
      accountId: acc1.id,
      type: 'WITHDRAWAL',
      amount: 5000,
      balanceAfter: 50000,
      description: 'ATM Cash Withdrawal',
      referenceNumber: 'TXN-INIT1004',
      notesDispensed: { 500: 10, 200: 0, 100: 0 },
      createdAt: new Date(Date.now() - 1 * 86400000).toISOString(),
    }
  );

  return { accounts, accountNumberIndex, transactions };
}

// Global declaration for singleton store across hot reloads in Next.js
declare global {
  // eslint-disable-next-line no-var
  var __ATM_IN_MEMORY_STORE__: InMemoryStoreData | undefined;
}

class InMemoryDataStore {
  private data: InMemoryStoreData;

  constructor() {
    if (global.__ATM_IN_MEMORY_STORE__) {
      this.data = global.__ATM_IN_MEMORY_STORE__;
    } else {
      this.data = this.initializeFreshStore();
      global.__ATM_IN_MEMORY_STORE__ = this.data;
    }
  }

  private initializeFreshStore(): InMemoryStoreData {
    const seed = createSeedAccounts();
    return {
      accounts: seed.accounts,
      accountNumberIndex: seed.accountNumberIndex,
      transactions: seed.transactions,
      atmCash: { ...INITIAL_ATM_CASH },
      sessions: new Map<string, Session>(),
      rateLimits: new Map(),
    };
  }

  /**
   * Reset store to original demo seed
   */
  public reset(): void {
    const seed = createSeedAccounts();
    this.data.accounts = seed.accounts;
    this.data.accountNumberIndex = seed.accountNumberIndex;
    this.data.transactions = seed.transactions;
    this.data.atmCash = { ...INITIAL_ATM_CASH };
    this.data.sessions.clear();
    this.data.rateLimits.clear();
  }

  // Account operations
  public getAccountById(id: string): Account | undefined {
    return this.data.accounts.get(id);
  }

  public getAccountByNumber(accountNumber: string): Account | undefined {
    const accountId = this.data.accountNumberIndex.get(accountNumber.trim());
    if (!accountId) return undefined;
    return this.data.accounts.get(accountId);
  }

  public updateAccount(account: Account): void {
    this.data.accounts.set(account.id, { ...account });
  }

  public getAllAccounts(): Account[] {
    return Array.from(this.data.accounts.values());
  }

  // Transaction operations
  public addTransaction(transaction: Transaction): void {
    this.data.transactions.unshift(transaction); // Prepend for latest first
  }

  public getTransactionsByAccountId(accountId: string, limit = 50): Transaction[] {
    return this.data.transactions
      .filter((t) => t.accountId === accountId)
      .slice(0, limit);
  }

  public getTodayWithdrawalsTotal(accountId: string): number {
    const startOfToday = new Date();
    startOfToday.setHours(0, 0, 0, 0);

    return this.data.transactions
      .filter(
        (t) =>
          t.accountId === accountId &&
          t.type === 'WITHDRAWAL' &&
          new Date(t.createdAt) >= startOfToday
      )
      .reduce((sum, t) => sum + t.amount, 0);
  }

  // ATM Physical Cash operations
  public getAtmCash(): AtmCashInventory {
    return { ...this.data.atmCash };
  }

  public getTotalAtmCash(): number {
    return (
      this.data.atmCash[500] * 500 +
      this.data.atmCash[200] * 200 +
      this.data.atmCash[100] * 100
    );
  }

  public deductAtmCash(notes: AtmCashInventory): boolean {
    if (
      this.data.atmCash[500] < notes[500] ||
      this.data.atmCash[200] < notes[200] ||
      this.data.atmCash[100] < notes[100]
    ) {
      return false;
    }

    this.data.atmCash[500] -= notes[500];
    this.data.atmCash[200] -= notes[200];
    this.data.atmCash[100] -= notes[100];
    return true;
  }

  public addAtmCash(notes: AtmCashInventory): void {
    this.data.atmCash[500] += notes[500] || 0;
    this.data.atmCash[200] += notes[200] || 0;
    this.data.atmCash[100] += notes[100] || 0;
  }

  // Session operations
  public saveSession(session: Session): void {
    this.data.sessions.set(session.id, session);
  }

  public getSession(sessionId: string): Session | undefined {
    const session = this.data.sessions.get(sessionId);
    if (!session) return undefined;

    // Check expiration
    if (Date.now() > session.expiresAt) {
      this.data.sessions.delete(sessionId);
      return undefined;
    }

    // Refresh last active
    session.lastActiveAt = Date.now();
    return session;
  }

  public deleteSession(sessionId: string): void {
    this.data.sessions.delete(sessionId);
  }

  // Rate Limiter
  public recordFailedAttempt(accountNumber: string): { attempts: number; isLocked: boolean } {
    const current = this.data.rateLimits.get(accountNumber) || { attempts: 0 };
    current.attempts += 1;
    const isLocked = current.attempts >= 3;
    this.data.rateLimits.set(accountNumber, current);
    return { attempts: current.attempts, isLocked };
  }

  public clearFailedAttempts(accountNumber: string): void {
    this.data.rateLimits.delete(accountNumber);
  }
}

export const memoryStore = new InMemoryDataStore();
