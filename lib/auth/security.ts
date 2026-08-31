import crypto from 'crypto';

const PEPPER = process.env.ATM_SECURITY_PEPPER || 'atm-simulator-secret-pepper-2026';
export const SESSION_COOKIE_NAME = 'atm_session_token';
export const SESSION_MAX_AGE_SECONDS = 15 * 60; // 15 minutes session

/**
 * Generate a random salt for PIN hashing
 */
export function generateSalt(): string {
  return crypto.randomBytes(16).toString('hex');
}

/**
 * Hash a 4-digit PIN with account-specific salt and server pepper
 */
export function hashPin(pin: string, salt: string): string {
  return crypto
    .createHmac('sha256', PEPPER)
    .update(`${salt}:${pin}`)
    .digest('hex');
}

/**
 * Compare plain text PIN against stored hashed PIN using constant-time comparison
 */
export function verifyPin(pin: string, salt: string, storedHash: string): boolean {
  const computedHash = hashPin(pin, salt);
  const computedBuf = Buffer.from(computedHash, 'hex');
  const storedBuf = Buffer.from(storedHash, 'hex');

  if (computedBuf.length !== storedBuf.length) {
    return false;
  }

  return crypto.timingSafeEqual(computedBuf, storedBuf);
}

/**
 * Generate a secure cryptographically random session ID
 */
export function generateSessionId(): string {
  return crypto.randomBytes(32).toString('hex');
}

/**
 * Generate a unique transaction reference number (e.g. TXN-92847163)
 */
export function generateReferenceNumber(): string {
  const timestamp = Date.now().toString().slice(-4);
  const random = crypto.randomBytes(3).toString('hex').toUpperCase();
  return `TXN-${timestamp}${random}`;
}

/**
 * Mask account number to show only last 4 digits (e.g. **** **** 7890)
 */
export function maskAccountNumber(accountNumber: string): string {
  if (!accountNumber || accountNumber.length < 4) return '****';
  const last4 = accountNumber.slice(-4);
  const hiddenLength = Math.max(0, accountNumber.length - 4);
  const maskedPrefix = '*'.repeat(hiddenLength);
  
  // Format into blocks of 4
  const fullMasked = (maskedPrefix + last4).replace(/(.{4})/g, '$1 ').trim();
  return fullMasked;
}
