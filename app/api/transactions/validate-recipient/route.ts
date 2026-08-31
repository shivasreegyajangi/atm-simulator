import { NextResponse } from 'next/server';
import { getAuthenticatedSession } from '@/lib/auth/get-session';
import { AtmService } from '@/lib/services/atm-service';
import { ValidateRecipientSchema } from '@/lib/validation/schemas';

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
    const validation = ValidateRecipientSchema.safeParse(body);

    if (!validation.success) {
      const errorMessage =
        validation.error.issues[0]?.message || 'Invalid account number.';

      return NextResponse.json(
        {
          success: false,
          error: errorMessage,
        },
        { status: 400 }
      );
    }

    const { recipientAccountNumber } = validation.data;
    const result = AtmService.validateRecipient(session.accountId, recipientAccountNumber);

    if (!result.success || !result.data) {
      return NextResponse.json(
        {
          success: false,
          error: result.error || 'Beneficiary account verification failed.',
        },
        { status: 404 }
      );
    }

    return NextResponse.json({
      success: true,
      data: result.data,
    });
  } catch (error) {
    console.error('Validate recipient error:', error);
    return NextResponse.json(
      { success: false, error: 'Error validating beneficiary account.' },
      { status: 500 }
    );
  }
}
