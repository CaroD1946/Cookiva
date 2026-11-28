import { Router } from 'express';
import { prisma } from '../db';
import { asyncHandler } from '../lib/http';
import { toMe, toUserPublic, cardInclude, toRecipeCard } from '../lib/serialize';
import { attachUser, requireAuth, csrfProtection } from '../middleware/auth';
import { validate } from '../middleware/validate';
import { writeLimiter } from '../middleware/rateLimit';
import { collectionSchema, updateProfileSchema } from '../lib/schemas';
import { uniqueSlug } from '../lib/slug';

const router = Router();

/**
 * GET /users/me
 * Authenticated. Current user profile.
 */
router.get(
  '/me',
  attachUser,
  requireAuth,
  asyncHandler(async (req, res) => {
    const user = await prisma.user.findUniqueOrThrow({ where: { id: req.user!.id } });
    res.json({ user: toMe(user) });
  }),
);

/**
 * PATCH /users/me
 * Authenticated. Update profile.
 */
router.patch(
  '/me',
  attachUser,
  requireAuth,
  csrfProtection,
  validate(updateProfileSchema),
  asyncHandler(async (req, res) => {
    const updates = req.body as Partial<import('zod').infer<typeof updateProfileSchema>>;

    const user = await prisma.user.update({
      where: { id: req.user!.id },
      data: {
        ...(updates.name !== undefined && { name: updates.name }),
        ...(updates.bio !== undefined && { bio: updates.bio ?? null }),
        ...(updates.avatarUrl !== undefined && { avatarUrl: updates.avatarUrl }),
      },
    });

    res.json({ user: toMe(user) });
  }),
);

/**
 * GET /users/me/favorites
 * Authenticated. Paginated favorite recipes.
 */
router.get(
  '/me/favorites',
  attachUser,
  requireAuth,
  asyncHandler(async (req, res) => {
    const page = Math.max(1, parseInt(String(req.query.page ?? '1'), 10) || 1);
    const limit = 12;

    const [favs, total] = await Promise.all([
      prisma.favorite.findMany({
        where: { userId: req.user!.id },
        include: { recipe: { include: cardInclude } },
        orderBy: { createdAt: 'desc' },
        skip: (page - 1) * limit,
        take: limit,
      }),
      prisma.favorite.count({ where: { userId: req.user!.id } }),
    ]);

    res.json({
      recipes: favs.map((f) => toRecipeCard(f.recipe)),
      pagination: { page, limit, total, pages: Math.max(1, Math.ceil(total / limit)) },
    });
  }),
);

/**
 * GET /users/me/collections
 * Authenticated. Collections with recipe counts and covers.
 */
router.get(
  '/me/collections',
  attachUser,
  requireAuth,
  asyncHandler(async (req, res) => {
    const collections = await prisma.collection.findMany({
      where: { userId: req.user!.id },
      include: {
        _count: { select: { recipes: true } },
        recipes: {
          orderBy: { position: 'asc' },
          take: 1,
          include: { recipe: { select: { imageUrl: true } } },
        },
      },
      orderBy: { updatedAt: 'desc' },
    });

    res.json({
      collections: collections.map((c) => ({
        id: c.id,
        name: c.name,
        slug: c.slug,
        description: c.description,
        isPublic: c.isPublic,
        recipeCount: c._count.recipes,
        coverUrl: c.coverUrl ?? c.recipes[0]?.recipe.imageUrl ?? null,
      })),
    });
  }),
);

/**
 * POST /users/me/collections
 * Authenticated. Create a collection.
 */
router.post(
  '/me/collections',
  attachUser,
  requireAuth,
  csrfProtection,
  writeLimiter,
  validate(collectionSchema),
  asyncHandler(async (req, res, next) => {
    const input = req.body as import('zod').infer<typeof collectionSchema>;

    const slug = await uniqueSlug(input.name, async (s) =>
      Boolean(
        await prisma.collection.findFirst({
          where: { userId: req.user!.id, slug: s },
          select: { id: true },
        }),
      ),
    );

    const collection = await prisma.collection.create({
      data: {
        userId: req.user!.id,
        name: input.name,
        slug,
        description: input.description || null,
        coverUrl: input.coverUrl,
        isPublic: input.isPublic ?? true,
      },
    });

    res.status(201).json({
      collection: {
        id: collection.id,
        name: collection.name,
        slug: collection.slug,
        description: collection.description,
        isPublic: collection.isPublic,
        recipeCount: 0,
        coverUrl: collection.coverUrl,
      },
    });
  }),
);

/**
 * POST /users/me/collections/:collectionId/recipes
 * Authenticated (owner). Add a recipe to a collection.
 */
router.post(
  '/me/collections/:collectionId/recipes',
  attachUser,
  requireAuth,
  csrfProtection,
  asyncHandler(async (req, res, next) => {
    const { recipeId } = req.body as { recipeId?: string };

    if (!recipeId) {
      next(new (require('../lib/http').HttpError)(400, 'Thiếu recipeId.'));
      return;
    }

    const collection = await prisma.collection.findUnique({
      where: { id: req.params.collectionId },
      select: { id: true, userId: true },
    });

    if (!collection) {
      next(new (require('../lib/http').HttpError)(404, 'Không tìm thấy bộ sưu tập.'));
      return;
    }
    if (collection.userId !== req.user!.id) {
      next(new (require('../lib/http').HttpError)(403, 'Bạn không có quyền với bộ sưu tập này.'));
      return;
    }

    const recipe = await prisma.recipe.findUnique({
      where: { id: recipeId },
      select: { id: true, saveCount: true },
    });
    if (!recipe) {
      next(new (require('../lib/http').HttpError)(404, 'Không tìm thấy công thức.'));
      return;
    }

    await prisma.collectionRecipe.upsert({
      where: { collectionId_recipeId: { collectionId: collection.id, recipeId: recipe.id } },
      update: {},
      create: { collectionId: collection.id, recipeId: recipe.id },
    });

    res.json({ ok: true });
  }),
);

/**
 * GET /users/:id
 * Public. A user's profile and published recipes.
 */
router.get(
  '/:id',
  asyncHandler(async (req, res, next) => {
    const user = await prisma.user.findUnique({
      where: { id: req.params.id },
      select: { id: true, name: true, avatarUrl: true, bio: true, createdAt: true },
    });

    if (!user) {
      next(new (require('../lib/http').HttpError)(404, 'Không tìm thấy người dùng.'));
      return;
    }

    const recipes = await prisma.recipe.findMany({
      where: { authorId: user.id, status: 'PUBLISHED' },
      include: cardInclude,
      orderBy: { publishedAt: 'desc' },
      take: 24,
    });

    res.json({
      user: toUserPublic(user),
      recipes: recipes.map(toRecipeCard),
    });
  }),
);

export default router;
