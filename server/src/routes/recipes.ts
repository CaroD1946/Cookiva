import { Router } from 'express';
import { z } from 'zod';
import { Prisma } from '@prisma/client';
import { prisma } from '../db';
import { asyncHandler, httpError } from '../lib/http';
import { validate } from '../middleware/validate';
import { attachUser, requireAuth, csrfProtection } from '../middleware/auth';
import { writeLimiter } from '../middleware/rateLimit';
import { slugify, uniqueSlug } from '../lib/slug';
import { cardInclude, detailInclude, toRecipeCard, toRecipeDetail, toReview } from '../lib/serialize';
import { recipeInputSchema, reviewSchema, matchIngredientsSchema } from '../lib/schemas';

const router = Router();

const optionalText = z
  .string()
  .trim()
  .max(160)
  .optional()
  .transform((v) => (v ? v : undefined));

const browseQuerySchema = z.object({
  page: z.coerce.number().int().min(1).default(1),
  limit: z.coerce.number().int().min(1).max(48).default(12),
  search: optionalText,
  categorySlug: optionalText,
  cuisineSlug: optionalText,
  difficulty: z.enum(['EASY', 'MEDIUM', 'HARD']).optional().catch(undefined),
  maxTime: z.coerce.number().int().min(1).max(2880).optional().catch(undefined),
  dietTag: optionalText,
  tag: optionalText,
  beginners: z.enum(['true', 'false']).optional(),
  sort: z.enum(['popular', 'newest', 'rating']).default('popular').catch('popular'),
});

export type BrowseQuery = z.infer<typeof browseQuerySchema>;

/**
 * GET /recipes/browse
 * Public. Search + filter + sort + paginate published recipes.
 */
router.get(
  '/browse',
  validate(browseQuerySchema, 'query'),
  asyncHandler(async (req, res) => {
    const q = req.query as unknown as BrowseQuery;
    const skip = (q.page - 1) * q.limit;

    const where: Prisma.RecipeWhereInput = {
      status: 'PUBLISHED',
      ...(q.categorySlug && { category: { slug: q.categorySlug } }),
      ...(q.cuisineSlug && { cuisine: { slug: q.cuisineSlug } }),
      ...(q.difficulty && { difficulty: q.difficulty }),
      ...(q.maxTime && { totalMinutes: { lte: q.maxTime } }),
      ...(q.dietTag && { dietTags: { has: q.dietTag } }),
      ...(q.tag && { tags: { some: { tag: { slug: q.tag } } } }),
      ...(q.beginners === 'true' && { isBeginner: true }),
      ...(q.search && {
        OR: [
          { title: { contains: q.search, mode: 'insensitive' } },
          { description: { contains: q.search, mode: 'insensitive' } },
          { ingredients: { some: { ingredient: { name: { contains: q.search, mode: 'insensitive' } } } } },
          { tags: { some: { tag: { name: { contains: q.search, mode: 'insensitive' } } } } },
        ],
      }),
    };

    const orderBy: Prisma.RecipeOrderByWithRelationInput =
      q.sort === 'newest'
        ? { publishedAt: 'desc' }
        : q.sort === 'rating'
          ? { ratingAvg: 'desc' }
          : { saveCount: 'desc' };

    const [recipes, total] = await Promise.all([
      prisma.recipe.findMany({ where, include: cardInclude, orderBy, take: q.limit, skip }),
      prisma.recipe.count({ where }),
    ]);

    res.json({
      recipes: recipes.map(toRecipeCard),
      pagination: { page: q.page, limit: q.limit, total, pages: Math.max(1, Math.ceil(total / q.limit)) },
    });
  }),
);

/**
 * GET /recipes/featured
 * Public. Editorial highlights for the homepage.
 */
router.get(
  '/featured',
  asyncHandler(async (_req, res) => {
    const recipes = await prisma.recipe.findMany({
      where: { status: 'PUBLISHED', featured: true },
      include: cardInclude,
      orderBy: { publishedAt: 'desc' },
      take: 8,
    });
    res.json({ recipes: recipes.map(toRecipeCard) });
  }),
);

/**
 * POST /recipes/match-ingredients
 * Public. Recipes ranked by how many of the supplied ingredients they use.
 */
router.post(
  '/match-ingredients',
  validate(matchIngredientsSchema),
  asyncHandler(async (req, res) => {
    const { ingredients, limit } = req.body as z.infer<typeof matchIngredientsSchema>;

    const normalized = Array.from(new Set(ingredients.map((i) => i.toLowerCase().trim()))).filter(Boolean);

    const candidates = await prisma.recipe.findMany({
      where: {
        status: 'PUBLISHED',
        ingredients: {
          some: { ingredient: { name: { in: normalized, mode: 'insensitive' } } },
        },
      },
      include: {
        ...cardInclude,
        ingredients: {
          include: { ingredient: { select: { name: true } } },
        },
      },
      take: 120,
    });

    const results = candidates
      .map((recipe) => {
        const owned = new Set(recipe.ingredients.map((ri) => ri.ingredient.name.toLowerCase()));
        const matched = normalized.filter((name) => owned.has(name));
        const missing = normalized.filter((name) => !owned.has(name));
        return {
          ...toRecipeCard(recipe),
          matchCount: matched.length,
          matchPercent: Math.round((matched.length / normalized.length) * 100),
          matchedIngredients: matched,
          missingIngredients: missing,
        };
      })
      .filter((r) => r.matchCount > 0)
      .sort((a, b) => b.matchPercent - a.matchPercent || b.matchCount - a.matchCount)
      .slice(0, limit);

    res.json({ recipes: results, searched: normalized });
  }),
);

/**
 * GET /recipes/mine
 * Authenticated. Recipes owned by the current user (any status).
 */
router.get(
  '/mine',
  attachUser,
  requireAuth,
  asyncHandler(async (req, res) => {
    const recipes = await prisma.recipe.findMany({
      where: { authorId: req.user!.id },
      include: cardInclude,
      orderBy: { createdAt: 'desc' },
    });
    res.json({ recipes: recipes.map(toRecipeCard) });
  }),
);

/**
 * POST /recipes
 * Authenticated. Submit a recipe for moderation (status PENDING).
 */
router.post(
  '/',
  attachUser,
  requireAuth,
  csrfProtection,
  writeLimiter,
  validate(recipeInputSchema),
  asyncHandler(async (req, res, next) => {
    const input = req.body as z.infer<typeof recipeInputSchema>;

    const category = await prisma.category.findUnique({ where: { slug: input.categorySlug } });
    if (!category) {
      next(httpError(400, 'Danh mục không hợp lệ.'));
      return;
    }

    let cuisineId: string | null = null;
    if (input.cuisineSlug) {
      const cuisine = await prisma.cuisine.findUnique({ where: { slug: input.cuisineSlug } });
      if (!cuisine) {
        next(httpError(400, 'Ẩm thực không hợp lệ.'));
        return;
      }
      cuisineId = cuisine.id;
    }

    const slug = await uniqueSlug(input.title, async (s) =>
      Boolean(await prisma.recipe.findUnique({ where: { slug: s }, select: { id: true } })),
    );

    // Normalise ingredient names (case-insensitive de-duplication).
    const ingredientRows = await Promise.all(
      input.ingredients.map(async (ingr) => {
        const name = ingr.name.trim();
        const existing = await prisma.ingredient.findFirst({
          where: { name: { equals: name, mode: 'insensitive' } },
        });
        if (existing) return existing;
        return prisma.ingredient.create({ data: { name, slug: `${slugify(name)}-${Date.now().toString(36)}` } });
      }),
    );

    const tagRows = await Promise.all(
      Array.from(new Set(input.tags.map((t) => t.trim()).filter(Boolean))).map(async (name) => {
        const existing = await prisma.tag.findFirst({ where: { name: { equals: name, mode: 'insensitive' } } });
        if (existing) return existing;
        return prisma.tag.create({ data: { name, slug: `${slugify(name)}-${Date.now().toString(36)}` } });
      }),
    );

    const recipe = await prisma.recipe.create({
      data: {
        slug,
        title: input.title,
        description: input.description,
        story: input.story,
        imageUrl: input.imageUrl,
        authorId: req.user!.id,
        categoryId: category.id,
        cuisineId,
        prepMinutes: input.prepMinutes,
        cookMinutes: input.cookMinutes,
        totalMinutes: input.prepMinutes + input.cookMinutes,
        servings: input.servings,
        difficulty: input.difficulty,
        tips: input.tips,
        substitutions: input.substitutions,
        storage: input.storage,
        calories: input.calories ?? null,
        protein: input.protein ?? null,
        carbs: input.carbs ?? null,
        fat: input.fat ?? null,
        dietTags: input.dietTags,
        status: 'PENDING',
        ingredients: {
          create: input.ingredients.map((ingr, i) => ({
            ingredientId: ingredientRows[i].id,
            quantity: ingr.quantity ?? null,
            unit: ingr.unit || null,
            note: ingr.note || null,
            isOptional: ingr.isOptional ?? false,
            sortOrder: i,
          })),
        },
        steps: {
          create: input.steps.map((step, i) => ({
            position: i + 1,
            description: step.description,
            imageUrl: step.imageUrl ?? null,
            durationMinutes: step.durationMinutes ?? null,
          })),
        },
        tags: { create: tagRows.map((tag) => ({ tagId: tag.id })) },
      },
      include: cardInclude,
    });

    res.status(201).json({ recipe: toRecipeCard(recipe) });
  }),
);

/**
 * GET /recipes/:slug
 * Public. Full recipe detail plus visible reviews.
 */
router.get(
  '/:slug',
  attachUser,
  asyncHandler(async (req, res, next) => {
    const recipe = await prisma.recipe.findUnique({
      where: { slug: req.params.slug },
      include: detailInclude,
    });

    if (!recipe) {
      next(httpError(404, 'Không tìm thấy công thức.'));
      return;
    }

    const isOwner = req.user?.id === recipe.authorId;
    const isAdmin = req.user?.role === 'ADMIN';

    if (recipe.status !== 'PUBLISHED' && !isOwner && !isAdmin) {
      next(httpError(404, 'Không tìm thấy công thức.'));
      return;
    }

    const [favorite, myReview, reviews] = await Promise.all([
      req.user
        ? prisma.favorite.findUnique({
            where: { userId_recipeId: { userId: req.user.id, recipeId: recipe.id } },
          })
        : null,
      req.user
        ? prisma.review.findUnique({
            where: { userId_recipeId: { userId: req.user.id, recipeId: recipe.id } },
            select: { id: true },
          })
        : null,
      prisma.review.findMany({
        where: { recipeId: recipe.id, hidden: false },
        include: { user: { select: { id: true, name: true, avatarUrl: true } } },
        orderBy: { createdAt: 'desc' },
        take: 20,
      }),
    ]);

    // Fire-and-forget view counter (does not block the response).
    prisma.recipe
      .update({ where: { id: recipe.id }, data: { viewCount: { increment: 1 } } })
      .catch(() => undefined);

    res.json({
      recipe: toRecipeDetail(recipe, {
        isFavorited: Boolean(favorite),
        isOwner,
        myReviewId: myReview?.id ?? null,
      }),
      reviews: reviews.map(toReview),
    });
  }),
);

/**
 * PATCH /recipes/:id
 * Owner or admin. Update status-neutral fields of an existing recipe.
 */
router.patch(
  '/:id',
  attachUser,
  requireAuth,
  csrfProtection,
  writeLimiter,
  validate(recipeInputSchema.partial()),
  asyncHandler(async (req, res, next) => {
    const recipe = await prisma.recipe.findUnique({ where: { id: req.params.id }, select: { id: true, authorId: true } });
    if (!recipe) {
      next(httpError(404, 'Không tìm thấy công thức.'));
      return;
    }
    if (recipe.authorId !== req.user!.id && req.user!.role !== 'ADMIN') {
      next(httpError(403, 'Bạn không có quyền sửa công thức này.'));
      return;
    }

    const input = req.body as Partial<z.infer<typeof recipeInputSchema>>;
    const prep = input.prepMinutes;
    const cook = input.cookMinutes;

    const updated = await prisma.recipe.update({
      where: { id: recipe.id },
      data: {
        ...(input.title !== undefined && { title: input.title }),
        ...(input.description !== undefined && { description: input.description }),
        ...(input.story !== undefined && { story: input.story }),
        ...(input.imageUrl !== undefined && { imageUrl: input.imageUrl }),
        ...(input.prepMinutes !== undefined && { prepMinutes: input.prepMinutes }),
        ...(input.cookMinutes !== undefined && { cookMinutes: input.cookMinutes }),
        ...(prep !== undefined && cook !== undefined && { totalMinutes: prep + cook }),
        ...(input.servings !== undefined && { servings: input.servings }),
        ...(input.difficulty !== undefined && { difficulty: input.difficulty }),
        ...(input.tips !== undefined && { tips: input.tips }),
        ...(input.substitutions !== undefined && { substitutions: input.substitutions }),
        ...(input.storage !== undefined && { storage: input.storage }),
        ...(input.dietTags !== undefined && { dietTags: input.dietTags }),
      },
      include: cardInclude,
    });

    res.json({ recipe: toRecipeCard(updated) });
  }),
);

/**
 * DELETE /recipes/:id
 * Owner or admin.
 */
router.delete(
  '/:id',
  attachUser,
  requireAuth,
  csrfProtection,
  asyncHandler(async (req, res, next) => {
    const recipe = await prisma.recipe.findUnique({ where: { id: req.params.id }, select: { id: true, authorId: true } });
    if (!recipe) {
      next(httpError(404, 'Không tìm thấy công thức.'));
      return;
    }
    if (recipe.authorId !== req.user!.id && req.user!.role !== 'ADMIN') {
      next(httpError(403, 'Bạn không có quyền xoá công thức này.'));
      return;
    }
    await prisma.recipe.delete({ where: { id: recipe.id } });
    res.json({ ok: true });
  }),
);

/**
 * POST /recipes/:id/reviews
 * Authenticated. Create or update the user's review and recompute the average.
 */
router.post(
  '/:id/reviews',
  attachUser,
  requireAuth,
  csrfProtection,
  writeLimiter,
  validate(reviewSchema),
  asyncHandler(async (req, res, next) => {
    const recipe = await prisma.recipe.findUnique({
      where: { id: req.params.id },
      select: { id: true, status: true },
    });
    if (!recipe || recipe.status !== 'PUBLISHED') {
      next(httpError(404, 'Không tìm thấy công thức.'));
      return;
    }

    const input = req.body as z.infer<typeof reviewSchema>;

    await prisma.review.upsert({
      where: { userId_recipeId: { userId: req.user!.id, recipeId: recipe.id } },
      update: { rating: input.rating, comment: input.comment || null },
      create: {
        userId: req.user!.id,
        recipeId: recipe.id,
        rating: input.rating,
        comment: input.comment || null,
      },
    });

    // Recompute aggregate from source rows — avoids drift from incremental maths.
    const aggregate = await prisma.review.aggregate({
      where: { recipeId: recipe.id, hidden: false },
      _avg: { rating: true },
      _count: { _all: true },
    });

    await prisma.recipe.update({
      where: { id: recipe.id },
      data: {
        ratingAvg: aggregate._avg.rating ?? 0,
        ratingCount: aggregate._count._all,
      },
    });

    const reviews = await prisma.review.findMany({
      where: { recipeId: recipe.id, hidden: false },
      include: { user: { select: { id: true, name: true, avatarUrl: true } } },
      orderBy: { createdAt: 'desc' },
      take: 20,
    });

    res.json({ reviews: reviews.map(toReview) });
  }),
);

export default router;
