import { describe, it, expect, beforeEach } from 'vitest';
import { AtmService } from '@/lib/services/atm-service';
import { memoryStore } from '@/lib/store/memory-store';

describe('AtmService - Transactions (Withdrawal, Deposit, Transfer)', () => {
  beforeEach(() => {
    memoryStore.reset();
  });

  describe('Withdrawal', () => {
    it('should withdraw cash and reduce account balance and ATM notes', () => {
      const initialAtmCash = memoryStore.getTotalAtmCash();
      const res = AtmService.withdraw('acc_demo_01', 5000);

      expect(res.success).toBe(true);
      expect(res.data?.transaction.amount).toBe(5000);
      expect(res.data?.transaction.balanceAfter).toBe(45000);
      expect(res.data?.receipt.newBalance).toBe(45000);

      const updatedAccount = memoryStore.getAccountById('acc_demo_01');
      expect(updatedAccount?.balance).toBe(45000);

      const newAtmCash = memoryStore.getTotalAtmCash();
      expect(newAtmCash).toBe(initialAtmCash - 5000);
    });

    it('should reject withdrawal if account balance is insufficient', () => {
      const res = AtmService.withdraw('acc_demo_01', 60000);
      expect(res.success).toBe(false);
      expect(res.error).toContain('Insufficient account balance');
    });

    it('should reject withdrawal exceeding daily limit of ₹20,000', () => {
      // First withdraw ₹15,000
      const res1 = AtmService.withdraw('acc_demo_01', 15000);
      expect(res1.success).toBe(true);

      // Attempting to withdraw ₹6,000 more exceeds ₹20,000 daily limit
      const res2 = AtmService.withdraw('acc_demo_01', 6000);
      expect(res2.success).toBe(false);
      expect(res2.error).toContain('Daily limit exceeded');
    });
  });

  describe('Deposit', () => {
    it('should deposit cash, increase account balance, and replenish ATM cash', () => {
      const initialAtmCash = memoryStore.getTotalAtmCash();
      const res = AtmService.deposit('acc_demo_01', 10000);

      expect(res.success).toBe(true);
      expect(res.data?.transaction.balanceAfter).toBe(60000);

      const updatedAccount = memoryStore.getAccountById('acc_demo_01');
      expect(updatedAccount?.balance).toBe(60000);

      const newAtmCash = memoryStore.getTotalAtmCash();
      expect(newAtmCash).toBe(initialAtmCash + 10000);
    });
  });

  describe('Money Transfer', () => {
    it('should transfer money between demo accounts atomically', () => {
      // Demo User (₹50,000) -> Alice Sharma (₹35,000) : ₹5,000
      const res = AtmService.transfer(
        'acc_demo_01',
        '9876543210',
        5000,
        'Rent payment'
      );

      expect(res.success).toBe(true);
      expect(res.data?.transaction.balanceAfter).toBe(45000);
      expect(res.data?.receipt.recipientInfo?.holderName).toBe('Alice Sharma');

      const sender = memoryStore.getAccountById('acc_demo_01');
      const receiver = memoryStore.getAccountById('acc_demo_02');

      expect(sender?.balance).toBe(45000);
      expect(receiver?.balance).toBe(40000);

      // Verify recipient received a transaction record
      const recvTxns = memoryStore.getTransactionsByAccountId('acc_demo_02');
      const receivedTxn = recvTxns.find((t) => t.type === 'TRANSFER_RECEIVED');
      expect(receivedTxn).toBeDefined();
      expect(receivedTxn?.amount).toBe(5000);
      expect(receivedTxn?.senderName).toBe('Demo User');
    });

    it('should reject self-transfer to own account', () => {
      const res = AtmService.transfer('acc_demo_01', '1234567890', 1000);
      expect(res.success).toBe(false);
      expect(res.error).toContain('same account');
    });

    it('should reject transfer to non-existent beneficiary account', () => {
      const res = AtmService.transfer('acc_demo_01', '9999999999', 1000);
      expect(res.success).toBe(false);
      expect(res.error).toContain('Beneficiary account not found');
    });
  });
});
