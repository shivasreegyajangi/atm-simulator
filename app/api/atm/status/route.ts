import { NextResponse } from 'next/server';
import { AtmService } from '@/lib/services/atm-service';

export async function GET() {
  try {
    const status = AtmService.getAtmStatus();
    return NextResponse.json({
      success: true,
      data: status,
    });
  } catch (error) {
    console.error('ATM status error:', error);
    return NextResponse.json(
      { success: false, error: 'Failed to retrieve ATM hardware status.' },
      { status: 500 }
    );
  }
}
