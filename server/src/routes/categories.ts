import { Router } from 'express';
import { prisma } from '../db';
import { asyncHandler, httpError } from '../lib/http';

const router = Router();

/**
 * GET /categories
 * Public. List all categories.
 */
router.get(
  '/',
  asyncHandler(async (req, res) => {
    const categories = await prisma.category.findMany({
      select: {
        id: true,
        name: true,
        slug: true,
        description: true,
        imageUrl: true,
        accent: true,
        sortOrder: true,
      },
      orderBy: { sortOrder: 'asc' },
    });

    res.json({ categories });
  }),
);

/**
 * GET /categories/:slug/recipes
 * Public. Get recipes in a category.
 */
router.get(
  '/:slug/recipes',
  asyncHandler(async (req, res, next) => {
    const category = await prisma.category.findFirst({
      where: { slug: req.params.slug },
      select: { id: true, name: true, description: true, imageUrl: true },
    });

    if (!category) {
      next(httpError(404, 'Danh mục không tìm thấy.'));
      return;
    }

    const page = Math.max(1, parseInt(req.query.page as string) || 1);
    const limit = 12;
    const skip = (page - 1) * limit;

    const [recipes, total] = await Promise.all([
      prisma.recipe.findMany({
        where: { categoryId: category.id, status: 'PUBLISHED' },
        include: {
          category: { select: { id: true, name: true, slug: true, accent: true } },
          cuisine: { select: { id: true, name: true, slug: true } },
          author: { select: { id: true, name: true, avatarUrl: true } },
        },
        orderBy: { publishedAt: 'desc' },
        skip,
        take: limit,
      }),
      prisma.recipe.count({
        where: { categoryId: category.id, status: 'PUBLISHED' },
      }),
    ]);

    res.json({
      category,
      recipes: recipes.map((r) => ({
        id: r.id,
        slug: r.slug,
        title: r.title,
        description: r.description,
        imageUrl: r.imageUrl,
        totalMinutes: r.totalMinutes,
        difficulty: r.difficulty,
        ratingAvg: r.ratingAvg,
        category: r.category,
        cuisine: r.cuisine,
        author: r.author,
      })),
      pagination: { page, limit, total, pages: Math.ceil(total / limit) },
    });
  }),
);

export default router;
