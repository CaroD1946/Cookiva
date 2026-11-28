import { z } from 'zod';

export const DIET_TAGS = [
  'vegetarian',
  'vegan',
  'gluten-free',
  'dairy-free',
  'low-carb',
  'high-protein',
] as const;

const imageUrlField = z
  .string()
  .trim()
  .max(600)
  .optional()
  .nullable()
  .transform((v) => (v === undefined || v === null || v === '' ? null : v))
  .refine((v) => v === null || /^(https?:\/\/|\/)/i.test(v), {
    message: 'URL ảnh phải bắt đầu bằng http(s):// hoặc /',
  });

export const registerSchema = z.object({
  name: z.string().trim().min(2, 'Tên tối thiểu 2 ký tự').max(60, 'Tên tối đa 60 ký tự'),
  email: z.string().trim().toLowerCase().email('Email không hợp lệ').max(160),
  password: z.string().min(8, 'Mật khẩu tối thiểu 8 ký tự').max(72, 'Mật khẩu tối đa 72 ký tự'),
});

export const loginSchema = z.object({
  email: z.string().trim().toLowerCase().email('Email không hợp lệ'),
  password: z.string().min(1, 'Vui lòng nhập mật khẩu'),
});

export const updateProfileSchema = z.object({
  name: z.string().trim().min(2, 'Tên tối thiểu 2 ký tự').max(60).optional(),
  bio: z.string().trim().max(500).optional().nullable(),
  avatarUrl: imageUrlField,
});

export const changePasswordSchema = z.object({
  currentPassword: z.string().min(1, 'Vui lòng nhập mật khẩu hiện tại'),
  newPassword: z.string().min(8, 'Mật khẩu mới tối thiểu 8 ký tự').max(72),
});

const optionalText = (max: number) =>
  z
    .string()
    .trim()
    .max(max)
    .optional()
    .nullable()
    .transform((v) => (v ? v : null));

export const recipeInputSchema = z.object({
  title: z.string().trim().min(4, 'Tên món tối thiểu 4 ký tự').max(140),
  description: z.string().trim().min(20, 'Mô tả tối thiểu 20 ký tự').max(400),
  story: optionalText(4000),
  imageUrl: imageUrlField,
  categorySlug: z.string().trim().min(1, 'Chọn danh mục'),
  cuisineSlug: z.string().trim().optional().nullable(),
  prepMinutes: z.coerce.number().int().min(0).max(2880),
  cookMinutes: z.coerce.number().int().min(0).max(2880),
  servings: z.coerce.number().int().min(1, 'Tối thiểu 1 khẩu phần').max(50),
  difficulty: z.enum(['EASY', 'MEDIUM', 'HARD']),
  tips: optionalText(2000),
  substitutions: optionalText(2000),
  storage: optionalText(2000),
  calories: z.coerce.number().int().min(0).max(5000).optional().nullable(),
  protein: z.coerce.number().min(0).max(500).optional().nullable(),
  carbs: z.coerce.number().min(0).max(500).optional().nullable(),
  fat: z.coerce.number().min(0).max(500).optional().nullable(),
  dietTags: z.array(z.enum(DIET_TAGS)).max(6).default([]),
  tags: z.array(z.string().trim().min(1).max(30)).max(10).default([]),
  ingredients: z
    .array(
      z.object({
        name: z.string().trim().min(1, 'Tên nguyên liệu không được để trống').max(80),
        quantity: z.coerce.number().min(0).max(100000).optional().nullable(),
        unit: z.string().trim().max(30).optional().nullable(),
        note: z.string().trim().max(120).optional().nullable(),
        isOptional: z.boolean().optional().default(false),
      }),
    )
    .min(1, 'Cần ít nhất 1 nguyên liệu')
    .max(60),
  steps: z
    .array(
      z.object({
        description: z.string().trim().min(5, 'Mô tả bước tối thiểu 5 ký tự').max(2000),
        durationMinutes: z.coerce.number().int().min(0).max(600).optional().nullable(),
        imageUrl: imageUrlField,
      }),
    )
    .min(1, 'Cần ít nhất 1 bước nấu')
    .max(40),
});

export type RecipeInput = z.infer<typeof recipeInputSchema>;

export const reviewSchema = z.object({
  rating: z.coerce.number().int().min(1, 'Chọn số sao').max(5),
  comment: z.string().trim().max(1200).optional().nullable(),
});

export const collectionSchema = z.object({
  name: z.string().trim().min(2, 'Tên bộ sưu tập tối thiểu 2 ký tự').max(60),
  description: z.string().trim().max(300).optional().nullable(),
  isPublic: z.boolean().optional().default(true),
  coverUrl: imageUrlField,
});

export const articleSchema = z.object({
  title: z.string().trim().min(4).max(160),
  excerpt: z.string().trim().min(10).max(400),
  content: z.string().trim().min(50, 'Nội dung tối thiểu 50 ký tự').max(40000),
  imageUrl: imageUrlField,
  categorySlug: z.string().trim().min(1),
  readMinutes: z.coerce.number().int().min(1).max(60).default(4),
  status: z.enum(['DRAFT', 'PUBLISHED']).default('DRAFT'),
});

export const categorySchema = z.object({
  name: z.string().trim().min(2, 'Tên danh mục tối thiểu 2 ký tự').max(60),
  description: z.string().trim().max(400).optional().nullable(),
  imageUrl: imageUrlField,
  accent: z.enum(['forest', 'sage', 'terracotta', 'amber', 'clay', 'olive']).default('sage'),
  sortOrder: z.coerce.number().int().min(0).max(999).default(0),
});

export const newsletterSchema = z.object({
  email: z.string().trim().toLowerCase().email('Email không hợp lệ').max(160),
});

export const matchIngredientsSchema = z.object({
  ingredients: z.array(z.string().trim().min(1).max(60)).min(1, 'Nhập ít nhất 1 nguyên liệu').max(20),
  limit: z.coerce.number().int().min(1).max(48).optional().default(12),
});
