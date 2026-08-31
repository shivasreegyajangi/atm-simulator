import { NextResponse } from 'next/server';
import { getAuthenticatedSession } from '@/lib/auth/get-session';
import { AtmService } from '@/lib/services/atm-service';

export async function GET() {
  try {
    const session = await getAuthenticatedSession();
    if (!session) {
      return NextResponse.json(
        { success: false, error: 'Unauthorized. Active ATM session required.' },
        { status: 401 }
      );
    }

    const accountResult = AtmService.getAccount(session.accountId);
    if (!accountResult.success || !accountResult.data) {
      return NextResponse.json(
        { success: false, error: 'Account information not found.' },
        { status: 404 }
      );
    }

    return NextResponse.json({
      success: true,
      data: accountResult.data,
    });
  } catch (error) {
    console.error('Get account error:', error);
    return NextResponse.json(
      { success: false, error: 'Failed to retrieve account details.' },
      { status: 500 }
    );
  }
}
