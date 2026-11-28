import type { NextFunction, Request, Response } from 'express';
import { CSRF_COOKIE, readSession, safeEqual } from '../lib/auth';
import { httpError } from '../lib/http';

/** Reads the session cookie once per request and exposes `req.user`. */
export function attachUser(req: Request, _res: Response, next: NextFunction): void {
  const session = readSession(req);
  if (session) req.user = { id: session.sub, role: session.role };
  next();
}

export function requireAuth(req: Request, _res: Response, next: NextFunction): void {
  if (!req.user) {
    next(httpError(401, 'Bạn cần đăng nhập để thực hiện thao tác này.'));
    return;
  }
  next();
}

export function requireAdmin(req: Request, _res: Response, next: NextFunction): void {
  if (!req.user) {
    next(httpError(401, 'Bạn cần đăng nhập để thực hiện thao tác này.'));
    return;
  }
  if (req.user.role !== 'ADMIN') {
    next(httpError(403, 'Bạn không có quyền truy cập chức năng này.'));
    return;
  }
  next();
}

const SAFE_METHODS = new Set(['GET', 'HEAD', 'OPTIONS']);

/**
 * Double-submit-cookie CSRF protection: state-changing requests must echo the
 * `ck_csrf` cookie in the `x-csrf-token` header. Combined with SameSite=Lax this
 * blocks cross-site form forgery.
 */
export function csrfProtection(req: Request, _res: Response, next: NextFunction): void {
  if (SAFE_METHODS.has(req.method)) {
    next();
    return;
  }

  const cookieToken = req.cookies?.[CSRF_COOKIE] as string | undefined;
  const headerToken = req.get('x-csrf-token');

  if (!cookieToken || !headerToken || !safeEqual(cookieToken, headerToken)) {
    next(httpError(403, 'Phiên làm việc không hợp lệ. Vui lòng tải lại trang và thử lại.'));
    return;
  }

  next();
}
