import type { Prisma } from '@prisma/client';

const round1 = (n: number): number => Math.round(n * 10) / 10;

export const cardInclude = {
  category: { select: { id: true, name: true, slug: true, accent: true } },
  cuisine: { select: { id: true, name: true, slug: true } },
  author: { select: { id: true, name: true, avatarUrl: true } },
} satisfies Prisma.RecipeInclude;

export type RecipeCardRow = Prisma.RecipeGetPayload<{ include: typeof cardInclude }>;

export function toRecipeCard(r: RecipeCardRow) {
  return {
    id: r.id,
    slug: r.slug,
    title: r.title,
    description: r.description,
    imageUrl: r.imageUrl,
    prepMinutes: r.prepMinutes,
    cookMinutes: r.cookMinutes,
    totalMinutes: r.totalMinutes,
    servings: r.servings,
    difficulty: r.difficulty,
    status: r.status,
    ratingAvg: round1(r.ratingAvg),
    ratingCount: r.ratingCount,
    saveCount: r.saveCount,
    isBeginner: r.isBeginner,
    isSeasonal: r.isSeasonal,
    featured: r.featured,
    dietTags: r.dietTags,
    category: r.category,
    cuisine: r.cuisine,
    author: r.author,
    publishedAt: r.publishedAt,
  };
}

export type RecipeCardDto = ReturnType<typeof toRecipeCard>;

export const detailInclude = {
  ...cardInclude,
  ingredients: {
    include: {
      ingredient: { select: { id: true, name: true, slug: true, imageUrl: true } },
    },
    orderBy: { sortOrder: 'asc' },
  },
  steps: { orderBy: { position: 'asc' } },
  gallery: { orderBy: { position: 'asc' } },
  tags: { include: { tag: { select: { id: true, name: true, slug: true } } } },
} satisfies Prisma.RecipeInclude;

export type RecipeDetailRow = Prisma.RecipeGetPayload<{ include: typeof detailInclude }>;

export type ReviewRow = Prisma.ReviewGetPayload<{
  include: { user: { select: { id: true; name: true; avatarUrl: true } } };
}>;

export function toReview(r: ReviewRow) {
  return {
    id: r.id,
    rating: r.rating,
    comment: r.comment,
    hidden: r.hidden,
    createdAt: r.createdAt,
    updatedAt: r.updatedAt,
    user: r.user,
  };
}

export function toRecipeDetail(
  r: RecipeDetailRow,
  extras: { isFavorited: boolean; isOwner: boolean; myReviewId?: string | null },
) {
  const hasNutrition = [r.calories, r.protein, r.carbs, r.fat].some((v) => v !== null && v !== undefined);

  return {
    ...toRecipeCard(r),
    story: r.story,
    tips: r.tips,
    substitutions: r.substitutions,
    storage: r.storage,
    rejectNote: r.rejectNote,
    viewCount: r.viewCount,
    createdAt: r.createdAt,
    updatedAt: r.updatedAt,
    nutrition: hasNutrition
      ? { calories: r.calories, protein: r.protein, carbs: r.carbs, fat: r.fat }
      : null,
    ingredients: r.ingredients.map((ri) => ({
      id: ri.id,
      name: ri.ingredient.name,
      slug: ri.ingredient.slug,
      imageUrl: ri.ingredient.imageUrl,
      quantity: ri.quantity,
      unit: ri.unit,
      note: ri.note,
      group: ri.group,
      isOptional: ri.isOptional,
    })),
    steps: r.steps.map((s) => ({
      id: s.id,
      position: s.position,
      description: s.description,
      imageUrl: s.imageUrl,
      durationMinutes: s.durationMinutes,
    })),
    gallery: r.gallery.map((g) => ({ id: g.id, url: g.url, alt: g.alt })),
    tags: r.tags.map((rt) => rt.tag),
    isFavorited: extras.isFavorited,
    isOwner: extras.isOwner,
    myReviewId: extras.myReviewId ?? null,
  };
}

export type RecipeDetailDto = ReturnType<typeof toRecipeDetail>;

export function toUserPublic(u: {
  id: string;
  name: string;
  avatarUrl: string | null;
  bio?: string | null;
}) {
  return { id: u.id, name: u.name, avatarUrl: u.avatarUrl, bio: u.bio ?? null };
}

export function toMe(u: {
  id: string;
  name: string;
  email: string;
  role: string;
  avatarUrl: string | null;
  bio: string | null;
  createdAt: Date;
}) {
  return {
    id: u.id,
    name: u.name,
    email: u.email,
    role: u.role,
    avatarUrl: u.avatarUrl,
    bio: u.bio,
    createdAt: u.createdAt,
  };
}
