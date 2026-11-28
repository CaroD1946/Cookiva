import { Router } from 'express';
import { z } from 'zod';
import { prisma } from '../db';
import { asyncHandler, httpError } from '../lib/http';
import { validate } from '../middleware/validate';
import { authLimiter } from '../middleware/rateLimit';
import { attachUser, csrfProtection, requireAuth } from '../middleware/auth';
import { hashPassword, verifyPassword, issueSession, clearSession, refreshCsrfCookie } from '../lib/auth';
import { loginSchema, registerSchema, updateProfileSchema, changePasswordSchema } from '../lib/schemas';
import { toMe, toUserPublic } from '../lib/serialize';

const router = Router();

/**
 * POST /auth/register
 * Public. Creates a new user account.
 */
router.post(
  '/register',
  authLimiter,
  validate(registerSchema),
  asyncHandler(async (req, res, next) => {
    const { name, email, password } = req.body as z.infer<typeof registerSchema>;

    const existing = await prisma.user.findUnique({ where: { email } });
    if (existing) {
      next(httpError(409, 'Email này đã được sử dụng.'));
      return;
    }

    const user = await prisma.user.create({
      data: {
        email,
        name,
        passwordHash: await hashPassword(password),
      },
    });

    issueSession(res, user);
    res.status(201).json({ user: toMe(user) });
  }),
);

/**
 * POST /auth/login
 * Public. Authenticates an existing user.
 */
router.post(
  '/login',
  authLimiter,
  validate(loginSchema),
  asyncHandler(async (req, res, next) => {
    const { email, password } = req.body as z.infer<typeof loginSchema>;

    const user = await prisma.user.findUnique({ where: { email } });
    if (!user || !(await verifyPassword(password, user.passwordHash))) {
      next(httpError(401, 'Email hoặc mật khẩu không đúng.'));
      return;
    }

    issueSession(res, user);
    res.json({ user: toMe(user) });
  }),
);

/**
 * POST /auth/logout
 * Authenticated. Clears the session.
 */
router.post('/logout', attachUser, (req, res) => {
  clearSession(res);
  res.json({ ok: true });
});

/**
 * GET /auth/me
 * Authenticated. Returns the current user.
 */
router.get(
  '/me',
  attachUser,
  requireAuth,
  asyncHandler(async (req, res) => {
    const user = await prisma.user.findUniqueOrThrow({
      where: { id: req.user!.id },
    });
    res.json({ user: toMe(user) });
  }),
);

/**
 * POST /auth/refresh-csrf
 * Authenticated. Returns a fresh CSRF token.
 */
router.post('/refresh-csrf', attachUser, (req, res) => {
  const token = refreshCsrfCookie(res);
  res.json({ csrfToken: token });
});

/**
 * PATCH /auth/profile
 * Authenticated. Updates profile details.
 */
router.patch(
  '/profile',
  attachUser,
  requireAuth,
  csrfProtection,
  validate(updateProfileSchema),
  asyncHandler(async (req, res) => {
    const updates = req.body as z.infer<typeof updateProfileSchema>;

    const user = await prisma.user.update({
      where: { id: req.user!.id },
      data: {
        ...(updates.name !== undefined && { name: updates.name }),
        ...(updates.bio !== undefined && { bio: updates.bio }),
        ...(updates.avatarUrl !== undefined && { avatarUrl: updates.avatarUrl }),
      },
    });

    res.json({ user: toMe(user) });
  }),
);

/**
 * POST /auth/change-password
 * Authenticated. Changes the user's password.
 */
router.post(
  '/change-password',
  attachUser,
  requireAuth,
  csrfProtection,
  validate(changePasswordSchema),
  asyncHandler(async (req, res, next) => {
    const { currentPassword, newPassword } = req.body as z.infer<typeof changePasswordSchema>;

    const user = await prisma.user.findUniqueOrThrow({
      where: { id: req.user!.id },
    });

    if (!(await verifyPassword(currentPassword, user.passwordHash))) {
      next(httpError(401, 'Mật khẩu hiện tại không đúng.'));
      return;
    }

    const updated = await prisma.user.update({
      where: { id: req.user!.id },
      data: { passwordHash: await hashPassword(newPassword) },
    });

    res.json({ user: toMe(updated) });
  }),
);

export default router;
