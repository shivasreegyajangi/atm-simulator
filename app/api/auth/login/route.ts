import { NextResponse } from 'next/server';
import { cookies } from 'next/headers';
import { AtmService } from '@/lib/services/atm-service';
import { LoginSchema } from '@/lib/validation/schemas';
import { SESSION_COOKIE_NAME, SESSION_MAX_AGE_SECONDS } from '@/lib/auth/security';

export async function POST(request: Request) {
  try {
    const body = await request.json();
    const validation = LoginSchema.safeParse(body);

    if (!validation.success) {
      const errorMessage =
        validation.error.issues[0]?.message || 'Invalid input data';

      return NextResponse.json(
        {
          success: false,
          error: errorMessage,
        },
        { status: 400 }
      );
    }

    const { accountNumber, pin } = validation.data;
    const authResult = AtmService.authenticate(accountNumber, pin);

    if (!authResult.success || !authResult.data) {
      return NextResponse.json(
        {
          success: false,
          error: authResult.error || 'Authentication failed',
          remainingAttempts: authResult.remainingAttempts,
        },
        { status: 401 }
      );
    }

    const { session, account } = authResult.data;

    try {
      const cookieStore = await cookies();
      cookieStore.set(SESSION_COOKIE_NAME, session.id, {
        httpOnly: true,
        secure: process.env.NODE_ENV === 'production',
        sameSite: 'lax',
        path: '/',
        maxAge: SESSION_MAX_AGE_SECONDS,
      });
    } catch {
      // In isolated test environments without cookies request store
    }

    return NextResponse.json({
      success: true,
      message: 'Authentication successful',
      data: {
        account,
        sessionId: session.id,
      },
    });
  } catch (error) {
    console.error('Login error:', error);
    return NextResponse.json(
      {
        success: false,
        error: 'An unexpected error occurred during authentication.',
      },
      { status: 500 }
    );
  }
}
