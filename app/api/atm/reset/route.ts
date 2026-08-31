import { NextResponse } from 'next/server';
import { cookies } from 'next/headers';
import { memoryStore } from '@/lib/store/memory-store';
import { SESSION_COOKIE_NAME } from '@/lib/auth/security';

export async function POST() {
  try {
    memoryStore.reset();
    try {
      const cookieStore = await cookies();
      cookieStore.delete(SESSION_COOKIE_NAME);
    } catch {
      // In isolated test context
    }

    return NextResponse.json({
      success: true,
      message: 'ATM demo store and accounts have been reset to default state.',
    });
  } catch (error) {
    console.error('Reset error:', error);
    return NextResponse.json(
      { success: false, error: 'Failed to reset ATM simulator memory store.' },
      { status: 500 }
    );
  }
}
