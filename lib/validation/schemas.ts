import { z } from 'zod';

export const LoginSchema = z.object({
  accountNumber: z
    .string()
    .trim()
    .min(8, 'Account number must be at least 8 digits')
    .max(16, 'Account number must not exceed 16 digits')
    .regex(/^\d+$/, 'Account number must contain only numbers'),
  pin: z
    .string()
    .trim()
    .length(4, 'PIN must be exactly 4 digits')
    .regex(/^\d{4}$/, 'PIN must contain only numbers'),
});

export const WithdrawSchema = z.object({
  amount: z
    .number()
    .int('Amount must be a whole number')
    .positive('Amount must be greater than zero')
    .min(100, 'Minimum withdrawal is ₹100')
    .max(20000, 'Maximum single withdrawal is ₹20,000')
    .refine((val) => val % 100 === 0, {
      message: 'Amount must be in multiples of ₹100',
    }),
});

export const DepositSchema = z.object({
  amount: z
    .number()
    .int('Amount must be a whole number')
    .positive('Amount must be greater than zero')
    .min(100, 'Minimum deposit is ₹100')
    .max(50000, 'Maximum single deposit is ₹50,000')
    .refine((val) => val % 100 === 0, {
      message: 'Deposit amount must be in multiples of ₹100',
    }),
});

export const TransferSchema = z.object({
  recipientAccountNumber: z
    .string()
    .trim()
    .min(8, 'Beneficiary account number must be at least 8 digits')
    .max(16, 'Beneficiary account number must not exceed 16 digits')
    .regex(/^\d+$/, 'Beneficiary account number must contain only numbers'),
  amount: z
    .number()
    .int('Amount must be a whole number')
    .positive('Transfer amount must be greater than zero')
    .min(100, 'Minimum transfer amount is ₹100')
    .max(50000, 'Maximum single transfer limit is ₹50,000'),
  description: z
    .string()
    .max(100, 'Description cannot exceed 100 characters')
    .optional()
    .default('Fund Transfer'),
});

export const ValidateRecipientSchema = z.object({
  recipientAccountNumber: z
    .string()
    .trim()
    .min(8, 'Account number must be at least 8 digits')
    .max(16, 'Account number must not exceed 16 digits')
    .regex(/^\d+$/, 'Account number must contain only numbers'),
});

export const ChangePinSchema = z
  .object({
    currentPin: z
      .string()
      .trim()
      .length(4, 'Current PIN must be 4 digits')
      .regex(/^\d{4}$/, 'PIN must contain only numbers'),
    newPin: z
      .string()
      .trim()
      .length(4, 'New PIN must be exactly 4 digits')
      .regex(/^\d{4}$/, 'New PIN must contain only numbers'),
    confirmPin: z
      .string()
      .trim()
      .length(4, 'Confirm PIN must be 4 digits')
      .regex(/^\d{4}$/, 'Confirm PIN must contain only numbers'),
  })
  .refine((data) => data.newPin === data.confirmPin, {
    message: 'New PIN and Confirm PIN do not match',
    path: ['confirmPin'],
  })
  .refine((data) => data.currentPin !== data.newPin, {
    message: 'New PIN cannot be the same as your current PIN',
    path: ['newPin'],
  });

export type LoginInput = z.infer<typeof LoginSchema>;
export type WithdrawInput = z.infer<typeof WithdrawSchema>;
export type DepositInput = z.infer<typeof DepositSchema>;
export type TransferInput = z.infer<typeof TransferSchema>;
export type ChangePinInput = z.infer<typeof ChangePinSchema>;
