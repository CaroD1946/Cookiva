import { z } from 'zod';

export const recipeInputSchema = z.object({
  title: z.string().min(4).max(140),
  description: z.string().min(20).max(400),
  story: z.string().max(4000).optional().nullable(),
  imageUrl: z.string().url().optional().nullable(),
  categorySlug: z.string().min(1),
  cuisineSlug: z.string().optional().nullable(),
  prepMinutes: z.coerce.number().int().min(0).max(2880),
  cookMinutes: z.coerce.number().int().min(0).max(2880),
  servings: z.coerce.number().int().min(1).max(50),
  difficulty: z.enum(['EASY', 'MEDIUM', 'HARD']),
  tips: z.string().max(2000).optional().nullable(),
  substitutions: z.string().max(2000).optional().nullable(),
  storage: z.string().max(2000).optional().nullable(),
  calories: z.coerce.number().int().min(0).max(5000).optional().nullable(),
  protein: z.coerce.number().min(0).max(500).optional().nullable(),
  carbs: z.coerce.number().min(0).max(500).optional().nullable(),
  fat: z.coerce.number().min(0).max(500).optional().nullable(),
  dietTags: z.array(z.string()).max(6).default([]),
  tags: z.array(z.string().min(1).max(30)).max(10).default([]),
  ingredients: z.array(
    z.object({
      name: z.string().min(1).max(80),
      quantity: z.coerce.number().min(0).max(100000).optional().nullable(),
      unit: z.string().max(30).optional().nullable(),
      note: z.string().max(120).optional().nullable(),
      isOptional: z.boolean().optional().default(false),
    }),
  ).min(1).max(60),
  steps: z.array(
    z.object({
      description: z.string().min(5).max(2000),
      imageUrl: z.string().url().optional().nullable(),
      durationMinutes: z.coerce.number().int().min(0).max(600).optional().nullable(),
    }),
  ).min(1).max(40),
});

export type RecipeInput = z.infer<typeof recipeInputSchema>;
