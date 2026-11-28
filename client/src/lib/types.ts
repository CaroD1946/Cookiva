import type { Role } from './shared';

export interface User {
  id: string;
  name: string;
  email: string;
  role: Role;
  avatarUrl: string | null;
  bio: string | null;
  createdAt: string;
}

export interface Recipe {
  id: string;
  slug: string;
  title: string;
  description: string;
  imageUrl: string | null;
  prepMinutes: number;
  cookMinutes: number;
  totalMinutes: number;
  servings: number;
  difficulty: 'EASY' | 'MEDIUM' | 'HARD';
  ratingAvg: number;
  ratingCount: number;
  saveCount: number;
  isBeginner: boolean;
  isSeasonal: boolean;
  featured: boolean;
  category: {
    id: string;
    name: string;
    slug: string;
    accent: string;
  };
  cuisine?: {
    id: string;
    name: string;
    slug: string;
  } | null;
  author: {
    id: string;
    name: string;
    avatarUrl: string | null;
  };
  publishedAt: string;
}

export interface RecipeIngredient {
  id: string;
  name: string;
  slug: string;
  imageUrl: string | null;
  quantity: number | null;
  unit: string | null;
  note: string | null;
  group?: string | null;
  isOptional: boolean;
}

export interface RecipeStep {
  id: string;
  position: number;
  description: string;
  imageUrl: string | null;
  durationMinutes: number | null;
}

export interface RecipeDetail extends Recipe {
  story: string | null;
  tips: string | null;
  substitutions: string | null;
  storage: string | null;
  rejectNote: string | null;
  viewCount: number;
  createdAt: string;
  updatedAt: string;
  nutrition: {
    calories: number | null;
    protein: number | null;
    carbs: number | null;
    fat: number | null;
  } | null;
  ingredients: RecipeIngredient[];
  steps: RecipeStep[];
  gallery: Array<{ id: string; url: string; alt: string | null }>;
  tags: Array<{ id: string; name: string; slug: string }>;
  isFavorited: boolean;
  isOwner: boolean;
  myReviewId: string | null;
}

export interface Review {
  id: string;
  rating: number;
  comment: string | null;
  hidden: boolean;
  createdAt: string;
  updatedAt: string;
  user: {
    id: string;
    name: string;
    avatarUrl: string | null;
  };
}

export interface Category {
  id: string;
  name: string;
  slug: string;
  description?: string | null;
  imageUrl?: string | null;
  accent: string;
  sortOrder: number;
}

export interface Article {
  id: string;
  slug: string;
  title: string;
  excerpt: string;
  content?: string;
  imageUrl: string | null;
  readMinutes: number;
  publishedAt: string;
  category: { name: string; slug: string };
  author?: { name: string; avatarUrl: string | null } | null;
}

export interface Collection {
  id: string;
  slug: string;
  name: string;
  description?: string | null;
  coverUrl?: string | null;
  isPublic: boolean;
  recipeCount: number;
}
