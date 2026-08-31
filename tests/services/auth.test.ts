import { describe, it, expect, beforeEach } from 'vitest';
import { AtmService } from '@/lib/services/atm-service';
import { memoryStore } from '@/lib/store/memory-store';

describe('AtmService - Authentication & Sessions', () => {
  beforeEach(() => {
    memoryStore.reset();
  });

  it('should authenticate demo user with correct PIN', () => {
    const result = AtmService.authenticate('1234567890', '1234');
    expect(result.success).toBe(true);
    expect(result.data).toBeDefined();
    expect(result.data?.account.holderName).toBe('Demo User');
    expect(result.data?.account.balance).toBe(50000);
    expect(result.data?.session.id).toBeDefined();
  });

  it('should reject invalid account number', () => {
    const result = AtmService.authenticate('0000000000', '1234');
    expect(result.success).toBe(false);
    expect(result.error).toContain('Invalid Account Number or PIN');
  });

  it('should reject incorrect PIN and track remaining attempts', () => {
    const result1 = AtmService.authenticate('1234567890', '9999');
    expect(result1.success).toBe(false);
    expect(result1.remainingAttempts).toBe(2);

    const result2 = AtmService.authenticate('1234567890', '9999');
    expect(result2.success).toBe(false);
    expect(result2.remainingAttempts).toBe(1);
  });

  it('should lock account after 3 consecutive failed PIN attempts', () => {
    AtmService.authenticate('1234567890', '9999');
    AtmService.authenticate('1234567890', '9999');
    const result3 = AtmService.authenticate('1234567890', '9999');

    expect(result3.success).toBe(false);
    expect(result3.remainingAttempts).toBe(0);
    expect(result3.error).toContain('locked after 3 incorrect PIN attempts');

    // Attempting again even with correct PIN should now fail because account is locked
    const result4 = AtmService.authenticate('1234567890', '1234');
    expect(result4.success).toBe(false);
    expect(result4.error).toContain('locked');
  });

  it('should validate active sessions and destroy session on logout', () => {
    const login = AtmService.authenticate('1234567890', '1234');
    expect(login.success).toBe(true);
    const sessionId = login.data!.session.id;

    const validated = AtmService.validateSession(sessionId);
    expect(validated).toBeDefined();
    expect(validated?.accountId).toBe('acc_demo_01');

    AtmService.destroySession(sessionId);
    const afterDestroy = AtmService.validateSession(sessionId);
    expect(afterDestroy).toBeNull();
  });
});
