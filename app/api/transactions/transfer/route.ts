import { NextResponse } from 'next/server';
import { getAuthenticatedSession } from '@/lib/auth/get-session';
import { AtmService } from '@/lib/services/atm-service';
import { TransferSchema } from '@/lib/validation/schemas';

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
    const validation = TransferSchema.safeParse(body);

    if (!validation.success) {
      const errorMessage =
        validation.error.issues[0]?.message || 'Invalid transfer data.';

      return NextResponse.json(
        {
          success: false,
          error: errorMessage,
        },
        { status: 400 }
      );
    }

    const { recipientAccountNumber, amount, description } = validation.data;
    const result = AtmService.transfer(
      session.accountId,
      recipientAccountNumber,
      amount,
      description
    );

    if (!result.success || !result.data) {
      return NextResponse.json(
        {
          success: false,
          error: result.error || 'Failed to complete money transfer.',
        },
        { status: 400 }
      );
    }

    return NextResponse.json({
      success: true,
      message: `₹${amount.toLocaleString('en-IN')} transferred successfully.`,
      data: result.data,
    });
  } catch (error) {
    console.error('Transfer error:', error);
    return NextResponse.json(
      { success: false, error: 'An unexpected error occurred during money transfer.' },
      { status: 500 }
    );
  }
}
