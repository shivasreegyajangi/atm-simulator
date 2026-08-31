import { NextRequest, NextResponse } from 'next/server';
import { getAuthenticatedSession } from '@/lib/auth/get-session';
import { AtmService } from '@/lib/services/atm-service';
import { TransactionType } from '@/types/atm';

export async function GET(request: NextRequest) {
  try {
    const session = await getAuthenticatedSession();
    if (!session) {
      return NextResponse.json(
        { success: false, error: 'Unauthorized. Active ATM session required.' },
        { status: 401 }
      );
    }

    const { searchParams } = new URL(request.url);
    const filter = searchParams.get('type') as TransactionType | 'ALL' | null;
    const limit = parseInt(searchParams.get('limit') || '20', 10);

    const result = AtmService.getTransactions(session.accountId, filter || 'ALL', limit);

    if (!result.success || !result.data) {
      return NextResponse.json(
        { success: false, error: result.error || 'Failed to retrieve statement.' },
        { status: 400 }
      );
    }

    return NextResponse.json({
      success: true,
      data: {
        transactions: result.data,
      },
    });
  } catch (error) {
    console.error('Get transactions error:', error);
    return NextResponse.json(
      { success: false, error: 'Failed to retrieve transactions.' },
      { status: 500 }
    );
  }
}
