import { PrismaClient } from '@prisma/client';
import { env } from './env';

/**
 * Single Prisma client instance shared across the process.
 * `globalThis` caching prevents hot-reload from opening a new pool per recompile.
 */
const globalForPrisma = globalThis as unknown as { prisma?: PrismaClient };

export const prisma =
  globalForPrisma.prisma ??
  new PrismaClient({
    log: env.isProd ? ['error'] : ['warn', 'error'],
  });

if (!env.isProd) globalForPrisma.prisma = prisma;
