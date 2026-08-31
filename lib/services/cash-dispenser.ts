import { AtmCashInventory, NoteBreakdown } from '@/types/atm';

export interface DispenseResult {
  success: boolean;
  notes?: NoteBreakdown;
  error?: string;
}

/**
 * Calculates optimal note breakdown for an ATM withdrawal.
 * Uses exact integer denomination solving considering note availability.
 */
export function calculateNoteDispensation(
  amount: number,
  available: AtmCashInventory
): DispenseResult {
  if (amount <= 0) {
    return { success: false, error: 'Withdrawal amount must be greater than zero.' };
  }

  if (amount % 100 !== 0) {
    return {
      success: false,
      error: 'Amount must be in multiples of ₹100 (e.g., ₹500, ₹700, ₹1,000).',
    };
  }

  const totalAvailable =
    available[500] * 500 + available[200] * 200 + available[100] * 100;

  if (amount > totalAvailable) {
    return {
      success: false,
      error: 'The ATM has insufficient physical cash to dispense this amount.',
    };
  }

  // Find optimal note combination: Try to prioritize larger notes (500s) while ensuring exact balance
  const max500 = Math.min(Math.floor(amount / 500), available[500]);

  for (let n500 = max500; n500 >= 0; n500--) {
    const remAfter500 = amount - n500 * 500;
    const max200 = Math.min(Math.floor(remAfter500 / 200), available[200]);

    for (let n200 = max200; n200 >= 0; n200--) {
      const remAfter200 = remAfter500 - n200 * 200;

      if (remAfter200 % 100 === 0) {
        const n100 = remAfter200 / 100;

        if (n100 <= available[100]) {
          return {
            success: true,
            notes: {
              500: n500,
              200: n200,
              100: n100,
            },
          };
        }
      }
    }
  }

  return {
    success: false,
    error:
      'Unable to dispense this amount with the currently available notes. Please try a different amount.',
  };
}
