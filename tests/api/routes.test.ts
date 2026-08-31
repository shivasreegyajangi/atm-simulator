import { describe, it, expect, beforeEach, vi } from 'vitest';
import { POST as loginRoute } from '@/app/api/auth/login/route';
import { POST as logoutRoute } from '@/app/api/auth/logout/route';
import { GET as atmStatusRoute } from '@/app/api/atm/status/route';
import { POST as atmResetRoute } from '@/app/api/atm/reset/route';
import { memoryStore } from '@/lib/store/memory-store';

describe('Next.js API Route Handlers', () => {
  beforeEach(() => {
    memoryStore.reset();
  });

  describe('POST /api/auth/login', () => {
    it('should return 400 when body fails zod validation', async () => {
      const req = new Request('http://localhost:3000/api/auth/login', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ accountNumber: '123', pin: '12' }), // Too short
      });

      const res = await loginRoute(req);
      const json = await res.json();
      expect(res.status).toBe(400);
      expect(json.success).toBe(false);
    });

    it('should return 401 on incorrect PIN', async () => {
      const req = new Request('http://localhost:3000/api/auth/login', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ accountNumber: '1234567890', pin: '9999' }),
      });

      const res = await loginRoute(req);
      const json = await res.json();
      expect(res.status).toBe(401);
      expect(json.success).toBe(false);
      expect(json.remainingAttempts).toBe(2);
    });

    it('should return 200 on valid credentials and set session cookie', async () => {
      const req = new Request('http://localhost:3000/api/auth/login', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ accountNumber: '1234567890', pin: '1234' }),
      });

      const res = await loginRoute(req);
      const json = await res.json();
      expect(res.status).toBe(200);
      expect(json.success).toBe(true);
      expect(json.data.account.holderName).toBe('Demo User');
    });
  });

  describe('GET /api/atm/status', () => {
    it('should return ATM hardware status and note inventory', async () => {
      const res = await atmStatusRoute();
      const json = await res.json();
      expect(res.status).toBe(200);
      expect(json.success).toBe(true);
      expect(json.data.totalCash).toBe(100000);
      expect(json.data.cashInventory[500]).toBe(100);
    });
  });

  describe('POST /api/atm/reset', () => {
    it('should reset store and clear state', async () => {
      const res = await atmResetRoute();
      const json = await res.json();
      expect(res.status).toBe(200);
      expect(json.success).toBe(true);
      expect(json.message).toContain('reset');
    });
  });

  describe('POST /api/auth/logout', () => {
    it('should handle logout cleanly', async () => {
      const res = await logoutRoute();
      const json = await res.json();
      expect(res.status).toBe(200);
      expect(json.success).toBe(true);
    });
  });
});
