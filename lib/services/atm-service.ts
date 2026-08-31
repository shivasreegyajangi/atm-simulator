import {
  Account,
  SanitizedAccount,
  Transaction,
  Session,
  ReceiptData,
  AtmStatus,
  TransactionType,
} from '@/types/atm';
import { memoryStore } from '@/lib/store/memory-store';
import {
  verifyPin,
  hashPin,
  generateSalt,
  generateSessionId,
  generateReferenceNumber,
  maskAccountNumber,
  SESSION_MAX_AGE_SECONDS,
} from '@/lib/auth/security';
import { calculateNoteDispensation } from '@/lib/services/cash-dispenser';

export interface ServiceResult<T> {
  success: boolean;
  data?: T;
  error?: string;
  remainingAttempts?: number;
}

export class AtmService {
  /**
   * Sanitizes an account object for safe presentation
   */
  public static sanitizeAccount(account: Account): SanitizedAccount {
    const todayWithdrawals = memoryStore.getTodayWithdrawalsTotal(account.id);
    const remainingDailyLimit = Math.max(0, account.dailyWithdrawalLimit - todayWithdrawals);

    return {
      id: account.id,
      accountNumber: account.accountNumber,
      maskedAccountNumber: maskAccountNumber(account.accountNumber),
      holderName: account.holderName,
      accountType: account.accountType,
      balance: account.balance,
      dailyWithdrawalLimit: account.dailyWithdrawalLimit,
      todayWithdrawals,
      remainingDailyLimit,
      isLocked: account.isLocked,
      createdAt: account.createdAt,
    };
  }

  /**
   * Authenticate account and issue a new session
   */
  public static authenticate(
    accountNumber: string,
    pin: string
  ): ServiceResult<{ session: Session; account: SanitizedAccount }> {
    const account = memoryStore.getAccountByNumber(accountNumber);

    if (!account) {
      return {
        success: false,
        error: 'Invalid Account Number or PIN. Please verify your credentials.',
      };
    }

    if (account.isLocked) {
      return {
        success: false,
        error: 'This account is locked due to 3 consecutive failed PIN attempts. Please visit a branch to unlock.',
      };
    }

    const isValid = verifyPin(pin, account.salt, account.hashedPin);

    if (!isValid) {
      account.failedPinAttempts += 1;

      if (account.failedPinAttempts >= 3) {
        account.isLocked = true;
        memoryStore.updateAccount(account);
        return {
          success: false,
          error: 'Account has been locked after 3 incorrect PIN attempts for your security.',
          remainingAttempts: 0,
        };
      }

      memoryStore.updateAccount(account);
      const remainingAttempts = 3 - account.failedPinAttempts;

      return {
        success: false,
        error: `Incorrect PIN. ${remainingAttempts} attempt${remainingAttempts === 1 ? '' : 's'} remaining before account lockout.`,
        remainingAttempts,
      };
    }

    // Reset failed attempts upon successful login
    account.failedPinAttempts = 0;
    memoryStore.updateAccount(account);

    // Create session
    const now = Date.now();
    const session: Session = {
      id: generateSessionId(),
      accountId: account.id,
      accountNumber: account.accountNumber,
      createdAt: now,
      expiresAt: now + SESSION_MAX_AGE_SECONDS * 1000,
      lastActiveAt: now,
    };

    memoryStore.saveSession(session);

    return {
      success: true,
      data: {
        session,
        account: this.sanitizeAccount(account),
      },
    };
  }

  /**
   * Validate session token from cookie
   */
  public static validateSession(sessionId: string): Session | null {
    if (!sessionId) return null;
    return memoryStore.getSession(sessionId) || null;
  }

  /**
   * Destroy active session on logout / eject card
   */
  public static destroySession(sessionId: string): void {
    if (sessionId) {
      memoryStore.deleteSession(sessionId);
    }
  }

  /**
   * Get account details by account ID
   */
  public static getAccount(accountId: string): ServiceResult<SanitizedAccount> {
    const account = memoryStore.getAccountById(accountId);
    if (!account) {
      return { success: false, error: 'Account not found.' };
    }
    return { success: true, data: this.sanitizeAccount(account) };
  }

  /**
   * Cash withdrawal with physical note calculation and daily limit enforcement
   */
  public static withdraw(
    accountId: string,
    amount: number
  ): ServiceResult<{ transaction: Transaction; receipt: ReceiptData }> {
    const account = memoryStore.getAccountById(accountId);
    if (!account) {
      return { success: false, error: 'Account not found.' };
    }

    if (account.isLocked) {
      return { success: false, error: 'Account is locked.' };
    }

    // 1. Check account balance
    if (account.balance < amount) {
      return {
        success: false,
        error: `Insufficient account balance. Available balance: ₹${account.balance.toLocaleString('en-IN')}`,
      };
    }

    // 2. Check daily withdrawal limit
    const todayWithdrawals = memoryStore.getTodayWithdrawalsTotal(account.id);
    if (todayWithdrawals + amount > account.dailyWithdrawalLimit) {
      const remaining = Math.max(0, account.dailyWithdrawalLimit - todayWithdrawals);
      return {
        success: false,
        error: `Daily limit exceeded. Your daily limit is ₹${account.dailyWithdrawalLimit.toLocaleString('en-IN')}. Remaining limit for today: ₹${remaining.toLocaleString('en-IN')}.`,
      };
    }

    // 3. Check physical ATM notes
    const atmInventory = memoryStore.getAtmCash();
    const dispenseResult = calculateNoteDispensation(amount, atmInventory);

    if (!dispenseResult.success || !dispenseResult.notes) {
      return {
        success: false,
        error: dispenseResult.error || 'Unable to dispense cash with available note inventory.',
      };
    }

    // 4. Atomic balance & cash deduction
    const previousBalance = account.balance;
    account.balance -= amount;
    memoryStore.updateAccount(account);
    memoryStore.deductAtmCash(dispenseResult.notes);

    // 5. Create transaction
    const referenceNumber = generateReferenceNumber();
    const nowIso = new Date().toISOString();

    const transaction: Transaction = {
      id: `txn_${Date.now()}_${Math.random().toString(36).substring(2, 7)}`,
      accountId: account.id,
      type: 'WITHDRAWAL',
      amount,
      balanceAfter: account.balance,
      description: 'ATM Cash Withdrawal',
      referenceNumber,
      notesDispensed: dispenseResult.notes,
      createdAt: nowIso,
    };

    memoryStore.addTransaction(transaction);

    // 6. Generate Receipt
    const receipt: ReceiptData = {
      transactionType: 'CASH WITHDRAWAL',
      referenceNumber,
      dateTime: nowIso,
      maskedAccountNumber: maskAccountNumber(account.accountNumber),
      accountHolder: account.holderName,
      amount,
      previousBalance,
      newBalance: account.balance,
      atmId: 'LLOYDS-ATM-7824',
      notesDispensed: dispenseResult.notes,
      description: 'Cash successfully dispensed from ATM',
    };

    return {
      success: true,
      data: {
        transaction,
        receipt,
      },
    };
  }

  /**
   * Cash deposit
   */
  public static deposit(
    accountId: string,
    amount: number
  ): ServiceResult<{ transaction: Transaction; receipt: ReceiptData }> {
    const account = memoryStore.getAccountById(accountId);
    if (!account) {
      return { success: false, error: 'Account not found.' };
    }

    if (account.isLocked) {
      return { success: false, error: 'Account is locked.' };
    }

    const previousBalance = account.balance;
    account.balance += amount;
    memoryStore.updateAccount(account);

    // Deposit note breakdown estimate: 500s primarily
    const n500 = Math.floor(amount / 500);
    const remainder = amount % 500;
    const n200 = Math.floor(remainder / 200);
    const n100 = (remainder % 200) / 100;

    memoryStore.addAtmCash({ 500: n500, 200: n200, 100: n100 });

    const referenceNumber = generateReferenceNumber();
    const nowIso = new Date().toISOString();

    const transaction: Transaction = {
      id: `txn_${Date.now()}_${Math.random().toString(36).substring(2, 7)}`,
      accountId: account.id,
      type: 'DEPOSIT',
      amount,
      balanceAfter: account.balance,
      description: 'ATM Cash Deposit',
      referenceNumber,
      createdAt: nowIso,
    };

    memoryStore.addTransaction(transaction);

    const receipt: ReceiptData = {
      transactionType: 'CASH DEPOSIT',
      referenceNumber,
      dateTime: nowIso,
      maskedAccountNumber: maskAccountNumber(account.accountNumber),
      accountHolder: account.holderName,
      amount,
      previousBalance,
      newBalance: account.balance,
      atmId: 'LLOYDS-ATM-7824',
      description: 'Cash deposited into account successfully',
    };

    return {
      success: true,
      data: {
        transaction,
        receipt,
      },
    };
  }

  /**
   * Lookup recipient info for preview before transfer confirmation
   */
  public static validateRecipient(
    senderAccountId: string,
    recipientAccountNumber: string
  ): ServiceResult<{ holderName: string; accountNumber: string; maskedAccountNumber: string }> {
    const sender = memoryStore.getAccountById(senderAccountId);
    if (!sender) {
      return { success: false, error: 'Sender account not found.' };
    }

    if (sender.accountNumber === recipientAccountNumber.trim()) {
      return { success: false, error: 'Cannot transfer money to your own account.' };
    }

    const recipient = memoryStore.getAccountByNumber(recipientAccountNumber.trim());
    if (!recipient) {
      return { success: false, error: 'Beneficiary account not found in system.' };
    }

    return {
      success: true,
      data: {
        holderName: recipient.holderName,
        accountNumber: recipient.accountNumber,
        maskedAccountNumber: maskAccountNumber(recipient.accountNumber),
      },
    };
  }

  /**
   * Money transfer between accounts
   */
  public static transfer(
    senderAccountId: string,
    recipientAccountNumber: string,
    amount: number,
    description = 'Fund Transfer'
  ): ServiceResult<{ transaction: Transaction; receipt: ReceiptData }> {
    const sender = memoryStore.getAccountById(senderAccountId);
    if (!sender) {
      return { success: false, error: 'Sender account not found.' };
    }

    if (sender.isLocked) {
      return { success: false, error: 'Sender account is locked.' };
    }

    if (sender.accountNumber === recipientAccountNumber.trim()) {
      return { success: false, error: 'Cannot transfer funds to the same account.' };
    }

    const recipient = memoryStore.getAccountByNumber(recipientAccountNumber.trim());
    if (!recipient) {
      return { success: false, error: 'Beneficiary account not found.' };
    }

    if (recipient.isLocked) {
      return { success: false, error: 'Beneficiary account is currently inactive/locked.' };
    }

    if (sender.balance < amount) {
      return {
        success: false,
        error: `Insufficient balance. Available: ₹${sender.balance.toLocaleString('en-IN')}`,
      };
    }

    // Atomic Transfer
    const senderPrevBalance = sender.balance;
    const recipientPrevBalance = recipient.balance;

    sender.balance -= amount;
    recipient.balance += amount;

    memoryStore.updateAccount(sender);
    memoryStore.updateAccount(recipient);

    const referenceNumber = generateReferenceNumber();
    const nowIso = new Date().toISOString();

    // Sender's transaction record
    const senderTxn: Transaction = {
      id: `txn_${Date.now()}_send_${Math.random().toString(36).substring(2, 7)}`,
      accountId: sender.id,
      type: 'TRANSFER',
      amount,
      balanceAfter: sender.balance,
      recipientAccountId: recipient.id,
      recipientAccountNumber: recipient.accountNumber,
      recipientName: recipient.holderName,
      description: `${description} to ${recipient.holderName}`,
      referenceNumber,
      createdAt: nowIso,
    };

    // Recipient's transaction record
    const recipientTxn: Transaction = {
      id: `txn_${Date.now()}_recv_${Math.random().toString(36).substring(2, 7)}`,
      accountId: recipient.id,
      type: 'TRANSFER_RECEIVED',
      amount,
      balanceAfter: recipient.balance,
      senderAccountNumber: sender.accountNumber,
      senderName: sender.holderName,
      description: `Transfer received from ${sender.holderName}`,
      referenceNumber,
      createdAt: nowIso,
    };

    memoryStore.addTransaction(senderTxn);
    memoryStore.addTransaction(recipientTxn);

    const receipt: ReceiptData = {
      transactionType: 'MONEY TRANSFER',
      referenceNumber,
      dateTime: nowIso,
      maskedAccountNumber: maskAccountNumber(sender.accountNumber),
      accountHolder: sender.holderName,
      amount,
      previousBalance: senderPrevBalance,
      newBalance: sender.balance,
      atmId: 'LLOYDS-ATM-7824',
      recipientInfo: {
        accountNumber: maskAccountNumber(recipient.accountNumber),
        holderName: recipient.holderName,
      },
      description,
    };

    return {
      success: true,
      data: {
        transaction: senderTxn,
        receipt,
      },
    };
  }

  /**
   * Change PIN
   */
  public static changePin(
    accountId: string,
    currentPin: string,
    newPin: string
  ): ServiceResult<{ message: string }> {
    const account = memoryStore.getAccountById(accountId);
    if (!account) {
      return { success: false, error: 'Account not found.' };
    }

    if (account.isLocked) {
      return { success: false, error: 'Account is locked.' };
    }

    const isCurrentValid = verifyPin(currentPin, account.salt, account.hashedPin);
    if (!isCurrentValid) {
      return { success: false, error: 'Current PIN is incorrect.' };
    }

    if (currentPin === newPin) {
      return { success: false, error: 'New PIN must be different from current PIN.' };
    }

    if (!/^\d{4}$/.test(newPin)) {
      return { success: false, error: 'New PIN must be exactly 4 numeric digits.' };
    }

    // Generate new salt and hash
    const newSalt = generateSalt();
    account.salt = newSalt;
    account.hashedPin = hashPin(newPin, newSalt);
    account.failedPinAttempts = 0;

    memoryStore.updateAccount(account);

    return {
      success: true,
      data: { message: 'PIN changed successfully.' },
    };
  }

  /**
   * Get filtered transactions for mini-statement
   */
  public static getTransactions(
    accountId: string,
    filter?: TransactionType | 'ALL',
    limit = 20
  ): ServiceResult<Transaction[]> {
    const account = memoryStore.getAccountById(accountId);
    if (!account) {
      return { success: false, error: 'Account not found.' };
    }

    let txns = memoryStore.getTransactionsByAccountId(accountId, 50);

    if (filter && filter !== 'ALL') {
      if (filter === 'TRANSFER') {
        txns = txns.filter((t) => t.type === 'TRANSFER' || t.type === 'TRANSFER_RECEIVED');
      } else {
        txns = txns.filter((t) => t.type === filter);
      }
    }

    return {
      success: true,
      data: txns.slice(0, limit),
    };
  }

  /**
   * Get ATM Machine status and Cash diagnostics
   */
  public static getAtmStatus(): AtmStatus {
    const cashInventory = memoryStore.getAtmCash();
    const totalCash = memoryStore.getTotalAtmCash();

    return {
      isOnline: true,
      totalCash,
      cashInventory,
      supportedDenominations: [500, 200, 100],
      maxWithdrawalPerTxn: 20000,
      minWithdrawalPerTxn: 100,
    };
  }
}
