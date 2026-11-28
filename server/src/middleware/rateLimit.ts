import rateLimit from 'express-rate-limit';

const message = { error: { message: 'Bạn thao tác quá nhanh. Vui lòng thử lại sau ít phút.' } };

/** Broad protection for the whole API surface. */
export const apiLimiter = rateLimit({
  windowMs: 60 * 1000,
  limit: 300,
  standardHeaders: 'draft-7',
  legacyHeaders: false,
  message,
});

/** Slow down credential stuffing on login/register. */
export const authLimiter = rateLimit({
  windowMs: 15 * 60 * 1000,
  limit: 20,
  standardHeaders: 'draft-7',
  legacyHeaders: false,
  skipSuccessfulRequests: true,
  message: { error: { message: 'Quá nhiều lần thử. Vui lòng đợi 15 phút.' } },
});

/** Extra guard for content-writing endpoints. */
export const writeLimiter = rateLimit({
  windowMs: 60 * 1000,
  limit: 60,
  standardHeaders: 'draft-7',
  legacyHeaders: false,
  message,
});

/** Protect AI endpoints from quota exhaustion / abuse. */
export const aiLimiter = rateLimit({
  windowMs: 60 * 1000,
  limit: 20,
  standardHeaders: 'draft-7',
  legacyHeaders: false,
  message: { error: { message: 'Bạn đang hỏi AI Chef quá nhanh. Vui lòng đợi 1 phút.' } },
});
