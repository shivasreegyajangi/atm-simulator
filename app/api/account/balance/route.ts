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
        { success: false, error: 'Account not found.' },
        { status: 404 }
      );
    }

    const account = accountResult.data;

    return NextResponse.json({
      success: true,
      data: {
        balance: account.balance,
        availableBalance: account.balance,
        accountHolder: account.holderName,
        accountType: account.accountType,
        maskedAccountNumber: account.maskedAccountNumber,
        dailyWithdrawalLimit: account.dailyWithdrawalLimit,
        todayWithdrawals: account.todayWithdrawals,
        remainingDailyLimit: account.remainingDailyLimit,
        dateTime: new Date().toISOString(),
      },
    });
  } catch (error) {
    console.error('Balance enquiry error:', error);
    return NextResponse.json(
      { success: false, error: 'Failed to retrieve balance enquiry.' },
      { status: 500 }
    );
  }
}
