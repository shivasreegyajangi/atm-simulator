import { describe, it, expect, beforeEach } from 'vitest';
import { AtmService } from '@/lib/services/atm-service';
import { memoryStore } from '@/lib/store/memory-store';

describe('AtmService - Change PIN', () => {
  beforeEach(() => {
    memoryStore.reset();
  });

  it('should change PIN successfully when current PIN matches', () => {
    const res = AtmService.changePin('acc_demo_01', '1234', '4321');
    expect(res.success).toBe(true);

    // Old PIN should no longer authenticate
    const oldLogin = AtmService.authenticate('1234567890', '1234');
    expect(oldLogin.success).toBe(false);

    // New PIN should authenticate
    const newLogin = AtmService.authenticate('1234567890', '4321');
    expect(newLogin.success).toBe(true);
  });

  it('should reject PIN change if current PIN is incorrect', () => {
    const res = AtmService.changePin('acc_demo_01', '0000', '4321');
    expect(res.success).toBe(false);
    expect(res.error).toContain('Current PIN is incorrect');
  });

  it('should reject PIN change if new PIN is same as current PIN', () => {
    const res = AtmService.changePin('acc_demo_01', '1234', '1234');
    expect(res.success).toBe(false);
    expect(res.error).toContain('New PIN must be different');
  });

  it('should reject non-4-digit new PIN', () => {
    const res = AtmService.changePin('acc_demo_01', '1234', '12345');
    expect(res.success).toBe(false);
    expect(res.error).toContain('4 numeric digits');
  });
});
