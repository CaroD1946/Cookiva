import bcrypt from 'bcryptjs';
import jwt from 'jsonwebtoken';
import { randomBytes, timingSafeEqual } from 'node:crypto';
import type { Request, Response } from 'express';
import type { Role } from '@prisma/client';
import { env } from '../env';

export const AUTH_COOKIE = 'ck_token';
export const CSRF_COOKIE = 'ck_csrf';

const SESSION_TTL_MS = 7 * 24 * 60 * 60 * 1000;

export type SessionPayload = { sub: string; role: Role };

export function hashPassword(password: string): Promise<string> {
  return bcrypt.hash(password, 12);
}

export function verifyPassword(password: string, hash: string): Promise<boolean> {
  return bcrypt.compare(password, hash);
}

export function signToken(payload: SessionPayload): string {
  return jwt.sign(payload, env.JWT_SECRET, { expiresIn: '7d' });
}

export function readSession(req: Request): SessionPayload | null {
  const token = req.cookies?.[AUTH_COOKIE] as string | undefined;
  if (!token) return null;

  try {
    const decoded = jwt.verify(token, env.JWT_SECRET) as jwt.JwtPayload & { role?: Role };
    if (!decoded.sub) return null;
    if (decoded.role !== 'USER' && decoded.role !== 'ADMIN') return null;
    return { sub: String(decoded.sub), role: decoded.role };
  } catch {
    return null;
  }
}

const baseCookie = {
  sameSite: 'lax' as const,
  secure: env.cookieSecure,
  path: '/',
};

/** Sets the httpOnly session cookie plus the readable double-submit CSRF token. */
export function issueSession(res: Response, user: { id: string; role: Role }): string {
  const csrfToken = randomBytes(24).toString('hex');

  res.cookie(AUTH_COOKIE, signToken({ sub: user.id, role: user.role }), {
    ...baseCookie,
    httpOnly: true,
    maxAge: SESSION_TTL_MS,
  });

  res.cookie(CSRF_COOKIE, csrfToken, {
    ...baseCookie,
    httpOnly: false,
    maxAge: SESSION_TTL_MS,
  });

  return csrfToken;
}

export function refreshCsrfCookie(res: Response): string {
  const csrfToken = randomBytes(24).toString('hex');
  res.cookie(CSRF_COOKIE, csrfToken, { ...baseCookie, httpOnly: false, maxAge: SESSION_TTL_MS });
  return csrfToken;
}

export function clearSession(res: Response): void {
  res.clearCookie(AUTH_COOKIE, { path: '/' });
  res.clearCookie(CSRF_COOKIE, { path: '/' });
}

/** Constant-time string comparison for CSRF tokens. */
export function safeEqual(a: string, b: string): boolean {
  const bufA = Buffer.from(a);
  const bufB = Buffer.from(b);
  return bufA.length === bufB.length && timingSafeEqual(bufA, bufB);
}
