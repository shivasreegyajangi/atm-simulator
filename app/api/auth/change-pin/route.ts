import { NextResponse } from 'next/server';
import { getAuthenticatedSession } from '@/lib/auth/get-session';
import { AtmService } from '@/lib/services/atm-service';
import { ChangePinSchema } from '@/lib/validation/schemas';

export async function POST(request: Request) {
  try {
    const session = await getAuthenticatedSession();
    if (!session) {
      return NextResponse.json(
        { success: false, error: 'Unauthorized. Please insert your card and enter PIN.' },
        { status: 401 }
      );
    }

    const body = await request.json();
    const validation = ChangePinSchema.safeParse(body);

    if (!validation.success) {
      const errorMessage =
        validation.error.issues[0]?.message || 'Invalid PIN input.';

      return NextResponse.json(
        {
          success: false,
          error: errorMessage,
        },
        { status: 400 }
      );
    }

    const { currentPin, newPin } = validation.data;
    const result = AtmService.changePin(session.accountId, currentPin, newPin);

    if (!result.success) {
      return NextResponse.json(
        { success: false, error: result.error || 'Failed to update PIN.' },
        { status: 400 }
      );
    }

    return NextResponse.json({
      success: true,
      message: 'ATM PIN updated successfully. Please use your new PIN for future transactions.',
    });
  } catch (error) {
    console.error('Change PIN error:', error);
    return NextResponse.json(
      { success: false, error: 'An error occurred while changing PIN.' },
      { status: 500 }
    );
  }
}
