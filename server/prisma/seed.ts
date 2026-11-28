import { PrismaClient } from '@prisma/client';

const prisma = new PrismaClient();

interface SeedStep {
  name: string;
  run: () => Promise<void>;
}

const steps: SeedStep[] = [
  {
    name: 'Categories',
    run: async () => {
      const categories = [
        { name: 'Cơm, Mì, Bánh', slug: 'rice-noodle-bread', accent: 'sage' },
        { name: 'Canh, Súp', slug: 'soup-broth', accent: 'forest' },
        { name: 'Món Khai Vị', slug: 'appetizer', accent: 'terracotta' },
        { name: 'Thịt', slug: 'meat', accent: 'clay' },
        { name: 'Cá & Hải Sản', slug: 'seafood', accent: 'amber' },
        { name: 'Rau & Đậu', slug: 'vegetables-legumes', accent: 'olive' },
        { name: 'Tráng Miệng', slug: 'dessert', accent: 'forest' },
        { name: 'Đồ Uống', slug: 'beverage', accent: 'sage' },
      ];

      for (const cat of categories) {
        await prisma.category.upsert({
          where: { slug: cat.slug },
          update: {},
          create: {
            name: cat.name,
            slug: cat.slug,
            accent: cat.accent,
            sortOrder: categories.indexOf(cat),
          },
        });
      }

      // eslint-disable-next-line no-console
      console.log('  ✓ Created 8 categories');
    },
  },
  {
    name: 'Cuisines',
    run: async () => {
      const cuisines = [
        { name: 'Việt Nam', slug: 'vietnamese' },
        { name: 'Trung Quốc', slug: 'chinese' },
        { name: 'Nhật Bản', slug: 'japanese' },
        { name: 'Hàn Quốc', slug: 'korean' },
        { name: 'Thái Lan', slug: 'thai' },
        { name: 'Ấn Độ', slug: 'indian' },
        { name: 'Tây Ban Nha', slug: 'spanish' },
        { name: 'Ý', slug: 'italian' },
        { name: 'Pháp', slug: 'french' },
        { name: 'Mỹ', slug: 'american' },
      ];

      for (const cuisine of cuisines) {
        await prisma.cuisine.upsert({
          where: { slug: cuisine.slug },
          update: {},
          create: { name: cuisine.name, slug: cuisine.slug },
        });
      }

      // eslint-disable-next-line no-console
      console.log('  ✓ Created 10 cuisines');
    },
  },
  {
    name: 'Demo Admin User',
    run: async () => {
      const adminEmail = 'admin@carod.local';
      const existing = await prisma.user.findUnique({ where: { email: adminEmail } });

      if (!existing) {
        await prisma.user.create({
          data: {
            email: adminEmail,
            name: 'Admin',
            role: 'ADMIN',
            passwordHash:
              '$2a$12$3xAG6/G0B38VQJ7uTYwKIeWWccwvKCPBz0W8DKE3SfvB5mDWxNFIK', // bcrypt('123456')
          },
        });
      }

      // eslint-disable-next-line no-console
      console.log('  ✓ Created demo admin (email: admin@carod.local, password: 123456)');
    },
  },
  {
    name: 'Article Categories',
    run: async () => {
      const cats = [
        { name: 'Kỹ Thuật Nấu Ăn', slug: 'cooking-technique' },
        { name: 'Chuẩn Bị Nguyên Liệu', slug: 'ingredient-prep' },
        { name: 'Mẹo Phòng Bếp', slug: 'kitchen-tips' },
        { name: 'Hướng Dẫn Cho Người Mới', slug: 'beginner-guide' },
      ];

      for (const cat of cats) {
        await prisma.articleCategory.upsert({
          where: { slug: cat.slug },
          update: {},
          create: { name: cat.name, slug: cat.slug },
        });
      }

      // eslint-disable-next-line no-console
      console.log('  ✓ Created 4 article categories');
    },
  },
  {
    name: 'Sample Recipes',
    run: async () => {
      const vietnamese = await prisma.cuisine.findFirst({
        where: { slug: 'vietnamese' },
      });

      const riceCategory = await prisma.category.findFirst({
        where: { slug: 'rice-noodle-bread' },
      });

      if (!vietnamese || !riceCategory) {
        throw new Error('Missing cuisine or category');
      }

      const sampleRecipes = [
        {
          title: 'Phở Bò Hà Nội',
          slug: 'pho-bo-ha-noi',
          description: 'Canh thơm ngon với nước dùng hầm 12 tiếng từ xương bò',
          status: 'PUBLISHED' as const,
          categoryId: riceCategory.id,
          cuisineId: vietnamese.id,
          authorId: (await prisma.user.findFirst({ where: { role: 'ADMIN' } }))!.id,
          prepMinutes: 30,
          cookMinutes: 720,
          totalMinutes: 750,
          servings: 4,
          difficulty: 'MEDIUM' as const,
          featured: true,
          isBeginner: false,
          ratingAvg: 4.8,
          ratingCount: 342,
          saveCount: 1200,
          imageUrl:
            'https://images.unsplash.com/photo-1557872552-2b96c3c00e88?w=600&h=400&fit=crop',
          publishedAt: new Date('2024-01-15'),
        },
        {
          title: 'Cơm Chiên Dương Châu',
          slug: 'com-chien-duong-chau',
          description: 'Cơm chiên với tôm, cá mực, trứng và các loại rau',
          status: 'PUBLISHED' as const,
          categoryId: riceCategory.id,
          cuisineId: vietnamese.id,
          authorId: (await prisma.user.findFirst({ where: { role: 'ADMIN' } }))!.id,
          prepMinutes: 15,
          cookMinutes: 15,
          totalMinutes: 30,
          servings: 2,
          difficulty: 'EASY' as const,
          featured: true,
          isBeginner: true,
          ratingAvg: 4.6,
          ratingCount: 256,
          saveCount: 890,
          imageUrl:
            'https://images.unsplash.com/photo-1512621776951-a57141f2eefd?w=600&h=400&fit=crop',
          publishedAt: new Date('2024-01-10'),
        },
        {
          title: 'Bánh Mì Thịt Nạc',
          slug: 'banh-mi-thit-nac',
          description: 'Bánh mì giòn với thịt nạc, pâté, dưa chua và tương ớt',
          status: 'PUBLISHED' as const,
          categoryId: riceCategory.id,
          cuisineId: vietnamese.id,
          authorId: (await prisma.user.findFirst({ where: { role: 'ADMIN' } }))!.id,
          prepMinutes: 20,
          cookMinutes: 10,
          totalMinutes: 30,
          servings: 1,
          difficulty: 'EASY' as const,
          featured: false,
          isBeginner: true,
          ratingAvg: 4.5,
          ratingCount: 178,
          saveCount: 650,
          imageUrl:
            'https://images.unsplash.com/photo-1555939594-58d7cb561d1a?w=600&h=400&fit=crop',
          publishedAt: new Date('2024-01-08'),
        },
        {
          title: 'Bún Chả Hà Nội',
          slug: 'bun-cha-ha-noi',
          description: 'Bún tươi với chả nướng, sốt chuối không có đường',
          status: 'PUBLISHED' as const,
          categoryId: riceCategory.id,
          cuisineId: vietnamese.id,
          authorId: (await prisma.user.findFirst({ where: { role: 'ADMIN' } }))!.id,
          prepMinutes: 25,
          cookMinutes: 20,
          totalMinutes: 45,
          servings: 2,
          difficulty: 'MEDIUM' as const,
          featured: true,
          isBeginner: false,
          ratingAvg: 4.7,
          ratingCount: 298,
          saveCount: 1050,
          imageUrl:
            'https://images.unsplash.com/photo-1612874742237-415c69b41c91?w=600&h=400&fit=crop',
          publishedAt: new Date('2024-01-05'),
        },
      ];

      for (const recipe of sampleRecipes) {
        await prisma.recipe.upsert({
          where: { slug: recipe.slug },
          update: {},
          create: recipe,
        });
      }

      // eslint-disable-next-line no-console
      console.log('  ✓ Created 4 sample recipes');
    },
  },
];

async function main() {
  // eslint-disable-next-line no-console
  console.log('🌱 Seeding database...\n');

  for (const step of steps) {
    try {
      // eslint-disable-next-line no-console
      console.log(`[${step.name}]`);
      await step.run();
    } catch (error) {
      // eslint-disable-next-line no-console
      console.error(`  ✗ Error: ${error}`);
      throw error;
    }
  }

  // eslint-disable-next-line no-console
  console.log('\n✅ Seed complete!\n');
}

main()
  .catch((error) => {
    // eslint-disable-next-line no-console
    console.error(error);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });
