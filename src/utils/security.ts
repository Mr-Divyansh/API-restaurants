import crypto from 'node:crypto';
import bcrypt from 'bcryptjs';

const RANDOM_ID_ALPHABET = 'ABCDEFGHJKLMNPQRSTUVWXYZ23456789';

// Ephemeral fallback secret per server process when SESSION_SECRET env var is unset
const EPHEMERAL_SESSION_SECRET = crypto.randomBytes(32).toString('hex');

function getSessionSecret(): string {
  const configured = process.env['SESSION_SECRET']?.trim();
  if (configured && configured.length >= 16) {
    return configured;
  }
  return EPHEMERAL_SESSION_SECRET;
}

export function generatePublicRestaurantId(length = 7): string {
  const bytes = crypto.randomBytes(length);
  let out = '';
  for (let i = 0; i < length; i++) {
    out += RANDOM_ID_ALPHABET[bytes[i] % RANDOM_ID_ALPHABET.length];
  }
  return out;
}

export function normalizePublicRestaurantId(raw: string): string {
  return raw.trim().toUpperCase().replace(/[^A-Z0-9]/g, '');
}

export function isValidPublicRestaurantId(raw: string): boolean {
  return /^[A-Z0-9]{5,12}$/.test(raw);
}

export function sanitizeText(value: unknown, maxLen = 200): string {
  if (typeof value !== 'string') return '';
  return value.replace(/[\u0000-\u001F\u007F]/g, '').trim().slice(0, maxLen);
}

export async function hashPassword(plainText: string): Promise<string> {
  return bcrypt.hash(plainText, 12);
}

export async function verifyPassword(
  plainText: string,
  storedHash: string | null | undefined,
): Promise<boolean> {
  if (!storedHash) return false;
  return bcrypt.compare(plainText, storedHash);
}

export interface SignedSessionPayload {
  sub: number; // users.id
  rid: number; // restaurants.id
  pub: string; // restaurants.publicId
  role: string;
  exp: number; // epoch ms
  iat: number; // epoch ms
}

export function signSessionToken(
  payload: Omit<SignedSessionPayload, 'iat' | 'exp'>,
  ttlMs: number,
): string {
  const fullPayload: SignedSessionPayload = {
    ...payload,
    iat: Date.now(),
    exp: Date.now() + ttlMs,
  };
  const body = Buffer.from(JSON.stringify(fullPayload)).toString('base64url');
  const sig = crypto
    .createHmac('sha256', getSessionSecret())
    .update(body)
    .digest('base64url');
  return `${body}.${sig}`;
}

export function verifySessionToken(token: string): SignedSessionPayload | null {
  try {
    const parts = token.split('.');
    if (parts.length !== 2) return null;
    const [body, sig] = parts;
    const expectedSig = crypto
      .createHmac('sha256', getSessionSecret())
      .update(body)
      .digest('base64url');

    const sigBuf = Buffer.from(sig);
    const expBuf = Buffer.from(expectedSig);
    if (sigBuf.length !== expBuf.length) return null;
    if (!crypto.timingSafeEqual(sigBuf, expBuf)) return null;

    const parsed = JSON.parse(
      Buffer.from(body, 'base64url').toString('utf8'),
    ) as SignedSessionPayload;
    if (!parsed || typeof parsed.exp !== 'number' || Date.now() > parsed.exp) {
      return null;
    }
    if (
      typeof parsed.sub !== 'number' ||
      typeof parsed.rid !== 'number' ||
      typeof parsed.pub !== 'string' ||
      typeof parsed.role !== 'string'
    ) {
      return null;
    }
    return parsed;
  } catch {
    return null;
  }
}

interface RateLimitBucket {
  count: number;
  resetAt: number;
  lockedUntil: number;
}

const loginAttempts = new Map<string, RateLimitBucket>();
const WINDOW_MS = 15 * 60 * 1000;
const MAX_FAILED_ATTEMPTS = 5;
const LOCKOUT_MS = 5 * 60 * 1000;

export function checkLoginRateLimit(key: string): {
  allowed: boolean;
  retryAfterSeconds: number;
} {
  const now = Date.now();
  const bucket = loginAttempts.get(key);
  if (!bucket) return { allowed: true, retryAfterSeconds: 0 };

  if (bucket.lockedUntil > now) {
    return {
      allowed: false,
      retryAfterSeconds: Math.ceil((bucket.lockedUntil - now) / 1000),
    };
  }

  if (bucket.resetAt <= now) {
    loginAttempts.delete(key);
    return { allowed: true, retryAfterSeconds: 0 };
  }

  return { allowed: true, retryAfterSeconds: 0 };
}

export function recordFailedLoginAttempt(key: string): void {
  const now = Date.now();
  const existing = loginAttempts.get(key);
  if (!existing || existing.resetAt <= now) {
    loginAttempts.set(key, {
      count: 1,
      resetAt: now + WINDOW_MS,
      lockedUntil: 0,
    });
    return;
  }
  const nextCount = existing.count + 1;
  loginAttempts.set(key, {
    count: nextCount,
    resetAt: existing.resetAt,
    lockedUntil: nextCount >= MAX_FAILED_ATTEMPTS ? now + LOCKOUT_MS : 0,
  });
}

export function clearLoginRateLimit(key: string): void {
  loginAttempts.delete(key);
}
