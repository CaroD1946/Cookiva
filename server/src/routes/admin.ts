import { Router } from 'express';
import { prisma } from '../db';
import { asyncHandler, httpError } from '../lib/http';
import { attachUser, requireAdmin, csrfProtection } from '../middleware/auth';
import { toRecipeCard, cardInclude } from '../lib/serialize';

const router = Router();

// All admin routes: attachUser → requireAdmin → csrfProtection

/**
 * GET /admin/recipes/pending
 * Admin. List pending recipe submissions.
 */
router.get(
  '/recipes/pending',
  attachUser,
  requireAdmin,
  asyncHandler(async (req, res) => {
    const recipes = await prisma.recipe.findMany({
      where: { status: 'PENDING' },
      include: cardInclude,
      orderBy: { createdAt: 'asc' },
    });

    res.json({ recipes: recipes.map(toRecipeCard) });
  }),
);

/**
 * POST /admin/recipes/:recipeId/approve
 * Admin. Approve and publish a recipe.
 */
router.post(
  '/recipes/:recipeId/approve',
  attachUser,
  requireAdmin,
  csrfProtection,
  asyncHandler(async (req, res, next) => {
    const recipe = await prisma.recipe.findUnique({
      where: { id: req.params.recipeId },
      select: { id: true, status: true },
    });

    if (!recipe) {
      next(httpError(404, 'Công thức không tìm thấy.'));
      return;
    }

    if (recipe.status !== 'PENDING') {
      next(httpError(400, 'Công thức không ở trạng thái đợi phê duyệt.'));
      return;
    }

    const updated = await prisma.recipe.update({
      where: { id: recipe.id },
      data: { status: 'PUBLISHED', publishedAt: new Date(), rejectNote: null },
      include: cardInclude,
    });

    res.json({ recipe: toRecipeCard(updated) });
  }),
);

/**
 * POST /admin/recipes/:recipeId/reject
 * Admin. Reject a recipe submission.
 */
router.post(
  '/recipes/:recipeId/reject',
  attachUser,
  requireAdmin,
  csrfProtection,
  asyncHandler(async (req, res, next) => {
    const { note } = req.body;

    if (!note || typeof note !== 'string' || note.length < 5) {
      res.status(422).json({
        error: { message: 'Vui lòng nhập lý do từ chối (tối thiểu 5 ký tự).' },
      });
      return;
    }

    const recipe = await prisma.recipe.findUnique({
      where: { id: req.params.recipeId },
      select: { id: true, status: true },
    });

    if (!recipe) {
      next(httpError(404, 'Công thức không tìm thấy.'));
      return;
    }

    const updated = await prisma.recipe.update({
      where: { id: recipe.id },
      data: { status: 'REJECTED', rejectNote: note },
      include: cardInclude,
    });

    res.json({ recipe: toRecipeCard(updated) });
  }),
);

/**
 * GET /admin/stats
 * Admin. Get platform statistics.
 */
router.get(
  '/stats',
  attachUser,
  requireAdmin,
  asyncHandler(async (req, res) => {
    const stats = await Promise.all([
      prisma.user.count(),
      prisma.recipe.count({ where: { status: 'PUBLISHED' } }),
      prisma.recipe.count({ where: { status: 'PENDING' } }),
      prisma.review.count(),
      prisma.favorite.count(),
    ]);

    res.json({
      userCount: stats[0],
      publishedRecipeCount: stats[1],
      pendingRecipeCount: stats[2],
      reviewCount: stats[3],
      favoriteCount: stats[4],
    });
  }),
);

export default router;
