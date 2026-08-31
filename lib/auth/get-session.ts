import { cookies } from 'next/headers';
import { AtmService } from '@/lib/services/atm-service';
import { SESSION_COOKIE_NAME } from '@/lib/auth/security';
import { Session } from '@/types/atm';

/**
 * Helper to retrieve and validate active session from HTTP-only cookie
 */
export async function getAuthenticatedSession(): Promise<Session | null> {
  const cookieStore = await cookies();
  const sessionToken = cookieStore.get(SESSION_COOKIE_NAME)?.value;

  if (!sessionToken) {
    return null;
  }

  const session = AtmService.validateSession(sessionToken);
  return session;
}
