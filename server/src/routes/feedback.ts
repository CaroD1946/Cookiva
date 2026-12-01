import { Router } from 'express';
import { z } from 'zod';
import { prisma } from '../db';
import { asyncHandler, httpError } from '../lib/http';
import { requireAdmin, requireAuth } from '../middleware/auth';

const router = Router();

const createFeedbackSchema = z.object({
  type: z.enum(['feedback', 'recipe_suggestion']),
  senderName: z.string().trim().min(1).max(80),
  senderEmail: z.string().trim().email().optional().or(z.literal('')),
  subject: z.string().trim().min(2).max(160),
  cuisine: z.string().trim().max(60).optional(),
  category: z.string().trim().max(60).optional(),
  message: z.string().trim().min(8).max(3000),
  referenceUrl: z.string().trim().url().optional().or(z.literal('')),
});

const patchStatusSchema = z.object({
  status: z.enum(['NEW', 'REVIEWED', 'APPROVED']),
});

/**
 * POST /api/feedback
 * Public. Allows any visitor or logged-in user to submit web feedback or suggest a new recipe.
 */
router.post(
  '/',
  asyncHandler(async (req, res) => {
    const parsed = createFeedbackSchema.safeParse(req.body);
    if (!parsed.success) {
      throw httpError(422, 'Vui lòng điền đầy đủ và hợp lệ các trường bắt buộc.', parsed.error.flatten());
    }

    const d = parsed.data;
    const created = await prisma.userFeedback.create({
      data: {
        type: d.type,
        senderName: d.senderName,
        senderEmail: d.senderEmail || null,
        subject: d.subject,
        cuisine: d.cuisine || null,
        category: d.category || null,
        message: d.message,
        referenceUrl: d.referenceUrl || null,
        userId: req.user?.id ?? null,
      },
    });

    res.status(201).json({ ok: true, feedback: created });
  }),
);

/**
 * GET /api/feedback
 * Admin only. Lists all user feedback and recipe suggestions.
 */
router.get(
  '/',
  requireAuth,
  requireAdmin,
  asyncHandler(async (_req, res) => {
    const items = await prisma.userFeedback.findMany({
      orderBy: { createdAt: 'desc' },
      take: 200,
    });
    res.json({ items });
  }),
);

/**
 * PATCH /api/feedback/:id
 * Admin only. Updates status (NEW | REVIEWED | APPROVED).
 */
router.patch(
  '/:id',
  requireAuth,
  requireAdmin,
  asyncHandler(async (req, res) => {
    const parsed = patchStatusSchema.safeParse(req.body);
    if (!parsed.success) {
      throw httpError(422, 'Trạng thái không hợp lệ.');
    }
    const updated = await prisma.userFeedback.update({
      where: { id: req.params.id },
      data: { status: parsed.data.status },
    });
    res.json({ ok: true, feedback: updated });
  }),
);

export default router;
