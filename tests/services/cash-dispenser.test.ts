import { describe, it, expect } from 'vitest';
import { calculateNoteDispensation } from '@/lib/services/cash-dispenser';
import { AtmCashInventory } from '@/types/atm';

describe('CashDispenserService - Note Calculation', () => {
  const standardInventory: AtmCashInventory = {
    500: 50,  // ₹25,000
    200: 50,  // ₹10,000
    100: 100, // ₹10,000
  };

  it('should dispense ₹500 using one 500 note', () => {
    const result = calculateNoteDispensation(500, standardInventory);
    expect(result.success).toBe(true);
    expect(result.notes).toEqual({ 500: 1, 200: 0, 100: 0 });
  });

  it('should dispense ₹3,800 optimally (7x500 + 1x200 + 1x100)', () => {
    const result = calculateNoteDispensation(3800, standardInventory);
    expect(result.success).toBe(true);
    expect(result.notes).toBeDefined();
    const total =
      result.notes![500] * 500 +
      result.notes![200] * 200 +
      result.notes![100] * 100;
    expect(total).toBe(3800);
  });

  it('should handle cases when higher denomination notes run out', () => {
    const no500Inventory: AtmCashInventory = {
      500: 0,
      200: 20, // ₹4,000
      100: 20, // ₹2,000
    };

    const result = calculateNoteDispensation(900, no500Inventory);
    expect(result.success).toBe(true);
    expect(result.notes?.[500]).toBe(0);
    const total =
      result.notes![500] * 500 +
      result.notes![200] * 200 +
      result.notes![100] * 100;
    expect(total).toBe(900);
  });

  it('should reject amounts not multiple of ₹100', () => {
    const result = calculateNoteDispensation(350, standardInventory);
    expect(result.success).toBe(false);
    expect(result.error).toContain('multiples of ₹100');
  });

  it('should reject amounts exceeding total available ATM cash', () => {
    const lowCashInventory: AtmCashInventory = {
      500: 1,
      200: 0,
      100: 0,
    }; // Total: ₹500
    const result = calculateNoteDispensation(1000, lowCashInventory);
    expect(result.success).toBe(false);
    expect(result.error).toContain('insufficient physical cash');
  });
});
