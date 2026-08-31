import { NextResponse } from 'next/server';
import { getAuthenticatedSession } from '@/lib/auth/get-session';
import { AtmService } from '@/lib/services/atm-service';
import { DepositSchema } from '@/lib/validation/schemas';

export async function POST(request: Request) {
  try {
    const session = await getAuthenticatedSession();
    if (!session) {
      return NextResponse.json(
        { success: false, error: 'Unauthorized. Active ATM session required.' },
        { status: 401 }
      );
    }

    const body = await request.json();
    const validation = DepositSchema.safeParse(body);

    if (!validation.success) {
      const errorMessage =
        validation.error.issues[0]?.message || 'Invalid deposit amount.';

      return NextResponse.json(
        {
          success: false,
          error: errorMessage,
        },
        { status: 400 }
      );
    }

    const { amount } = validation.data;
    const result = AtmService.deposit(session.accountId, amount);

    if (!result.success || !result.data) {
      return NextResponse.json(
        {
          success: false,
          error: result.error || 'Failed to complete deposit.',
        },
        { status: 400 }
      );
    }

    return NextResponse.json({
      success: true,
      message: `₹${amount.toLocaleString('en-IN')} deposited successfully.`,
      data: result.data,
    });
  } catch (error) {
    console.error('Deposit error:', error);
    return NextResponse.json(
      { success: false, error: 'An unexpected error occurred during cash deposit.' },
      { status: 500 }
    );
  }
}
