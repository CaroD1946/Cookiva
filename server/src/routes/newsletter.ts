import { Router } from 'express';
import { prisma } from '../db';
import { asyncHandler, httpError } from '../lib/http';

const router = Router();

/**
 * POST /newsletter/subscribe
 * Public. Subscribe to the newsletter.
 */
router.post(
  '/subscribe',
  asyncHandler(async (req, res) => {
    const { email } = req.body;

    if (!email || typeof email !== 'string' || !email.includes('@')) {
      res.status(422).json({ error: { message: 'Email không hợp lệ.' } });
      return;
    }

    const existing = await prisma.subscriber.findUnique({ where: { email } });
    if (existing) {
      res.status(409).json({ error: { message: 'Email này đã đăng ký.' } });
      return;
    }

    await prisma.subscriber.create({ data: { email } });
    res.status(201).json({ ok: true });
  }),
);

export default router;
