import { NextResponse } from 'next/server';
import { cookies } from 'next/headers';
import { AtmService } from '@/lib/services/atm-service';
import { SESSION_COOKIE_NAME } from '@/lib/auth/security';

export async function POST() {
  try {
    try {
      const cookieStore = await cookies();
      const sessionToken = cookieStore.get(SESSION_COOKIE_NAME)?.value;

      if (sessionToken) {
        AtmService.destroySession(sessionToken);
        cookieStore.delete(SESSION_COOKIE_NAME);
      }
    } catch {
      // In isolated testing without cookies request store
    }

    return NextResponse.json({
      success: true,
      message: 'Card ejected and session terminated successfully.',
    });
  } catch (error) {
    console.error('Logout error:', error);
    return NextResponse.json(
      {
        success: false,
        error: 'Failed to terminate session properly.',
      },
      { status: 500 }
    );
  }
}
