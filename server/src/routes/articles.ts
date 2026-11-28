import { Router } from 'express';
import { prisma } from '../db';
import { asyncHandler, httpError, HttpError } from '../lib/http';
import { attachUser, requireAuth, csrfProtection } from '../middleware/auth';
import { validate } from '../middleware/validate';
import { writeLimiter } from '../middleware/rateLimit';
import { articleSchema } from '../lib/schemas';
import { slugify, uniqueSlug } from '../lib/slug';

const router = Router();

/**
 * GET /articles
 * Public. Paginated published articles, optional category filter.
 */
router.get(
  '/',
  asyncHandler(async (req, res) => {
    const page = Math.max(1, parseInt(String(req.query.page ?? '1'), 10) || 1);
    const limit = 9;
    const categorySlug = typeof req.query.category === 'string' ? req.query.category : undefined;

    const where = {
      status: 'PUBLISHED' as const,
      ...(categorySlug && { category: { slug: categorySlug } }),
    };

    const [articles, total, categories] = await Promise.all([
      prisma.article.findMany({
        where,
        select: {
          id: true,
          slug: true,
          title: true,
          excerpt: true,
          imageUrl: true,
          readMinutes: true,
          publishedAt: true,
          category: { select: { name: true, slug: true } },
          author: { select: { name: true, avatarUrl: true } },
        },
        orderBy: { publishedAt: 'desc' },
        skip: (page - 1) * limit,
        take: limit,
      }),
      prisma.article.count({ where }),
      prisma.articleCategory.findMany({ orderBy: { name: 'asc' } }),
    ]);

    res.json({
      articles,
      categories,
      pagination: { page, limit, total, pages: Math.max(1, Math.ceil(total / limit)) },
    });
  }),
);

/**
 * GET /articles/:slug
 * Public. Single article plus related articles in the same category.
 */
router.get(
  '/:slug',
  asyncHandler(async (req, res, next) => {
    const article = await prisma.article.findFirst({
      where: { slug: req.params.slug, status: 'PUBLISHED' },
      include: {
        category: { select: { name: true, slug: true } },
        author: { select: { name: true, avatarUrl: true } },
      },
    });

    if (!article) {
      next(httpError(404, 'Không tìm thấy bài viết.'));
      return;
    }

    const related = await prisma.article.findMany({
      where: {
        status: 'PUBLISHED',
        categoryId: article.categoryId,
        id: { not: article.id },
      },
      select: {
        id: true,
        slug: true,
        title: true,
        excerpt: true,
        imageUrl: true,
        readMinutes: true,
        publishedAt: true,
      },
      orderBy: { publishedAt: 'desc' },
      take: 3,
    });

    res.json({ article, related });
  }),
);

/**
 * POST /articles
 * Admin. Create an article (draft or published).
 */
router.post(
  '/',
  attachUser,
  requireAuth,
  csrfProtection,
  writeLimiter,
  validate(articleSchema),
  asyncHandler(async (req, res, next) => {
    const input = req.body as import('zod').infer<typeof articleSchema>;

    const category = await prisma.articleCategory.findUnique({ where: { slug: input.categorySlug } });
    if (!category) {
      next(httpError(400, 'Chuyên mục không hợp lệ.'));
      return;
    }

    const slug = await uniqueSlug(input.title, async (s) =>
      Boolean(await prisma.article.findUnique({ where: { slug: s }, select: { id: true } })),
    );

    const article = await prisma.article.create({
      data: {
        slug,
        title: input.title,
        excerpt: input.excerpt,
        content: input.content,
        imageUrl: input.imageUrl,
        readMinutes: input.readMinutes,
        status: input.status,
        categoryId: category.id,
        authorId: req.user!.id,
        publishedAt: input.status === 'PUBLISHED' ? new Date() : null,
      },
      select: { id: true, slug: true, title: true, status: true },
    });

    if (article instanceof HttpError) throw article; // unreachable; keeps types simple

    res.status(201).json({ article });
  }),
);

export default router;
