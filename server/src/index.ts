import 'dotenv/config';
import fs from 'node:fs';
import path from 'node:path';
import cors from 'cors';
import helmet from 'helmet';
import morgan from 'morgan';
import cookieParser from 'cookie-parser';
import express, { Router } from 'express';
import { env } from './env';
import { prisma } from './db';
import { apiLimiter } from './middleware/rateLimit';
import { attachUser } from './middleware/auth';
import { notFound, errorHandler } from './middleware/error';
import authRoutes from './routes/auth';
import recipeRoutes from './routes/recipes';
import userRoutes from './routes/users';
import adminRoutes from './routes/admin';
import articleRoutes from './routes/articles';
import categoryRoutes from './routes/categories';
import newsletterRoutes from './routes/newsletter';
import feedbackRoutes from './routes/feedback';
import aiRoutes from './routes/ai';

const app = express();

// Trust Render / reverse-proxy headers for rate-limiting & secure cookies
app.set('trust proxy', 1);

// Security & compression (CSP relaxed so external dish photos, Google Fonts, and WebGL work cleanly)
app.use(
  helmet({
    contentSecurityPolicy: false,
    crossOriginEmbedderPolicy: false,
  }),
);
app.use(cors({ origin: env.CLIENT_ORIGIN, credentials: true }));

// Logging
app.use(morgan('combined'));

// Parsing
app.use(express.json({ limit: '10mb' }));
app.use(express.urlencoded({ limit: '10mb', extended: true }));
app.use(cookieParser());

// Rate limiting
app.use(apiLimiter);

// Global middleware: session attachment
app.use(attachUser);

// Shared API router
const apiRouter = Router();
apiRouter.use('/auth', authRoutes);
apiRouter.use('/recipes', recipeRoutes);
apiRouter.use('/users', userRoutes);
apiRouter.use('/admin', adminRoutes);
apiRouter.use('/articles', articleRoutes);
apiRouter.use('/categories', categoryRoutes);
apiRouter.use('/newsletter', newsletterRoutes);
apiRouter.use('/feedback', feedbackRoutes);
apiRouter.use('/ai', aiRoutes);
apiRouter.get('/health', (req, res) => {
  res.json({ status: 'ok', timestamp: new Date().toISOString() });
});

// Mount under /api for production single-service hosting
app.use('/api', apiRouter);

// Locate built Vite frontend (works under both `tsx src/index.ts` and `node dist/src/index.js`)
const clientDist = [
  path.resolve(__dirname, '../../client/dist'),
  path.resolve(__dirname, '../../../client/dist'),
].find((p) => fs.existsSync(path.join(p, 'index.html')));

if (clientDist) {
  app.use(express.static(clientDist));

  // Serve SPA HTML on direct browser page navigations (e.g. /, /recipes, /ai-chef)
  app.get('*', (req, res, next) => {
    if (
      req.path.startsWith('/api') ||
      req.path === '/health' ||
      !(req.headers.accept || '').includes('text/html')
    ) {
      return next();
    }
    return res.sendFile(path.join(clientDist, 'index.html'));
  });
}

// Keep root-mounted routes as well for local Vite proxy (which strips /api)
app.use('/', apiRouter);

// 404 & error
app.use(notFound);
app.use(errorHandler);

// Graceful shutdown
async function shutdown() {
  // eslint-disable-next-line no-console
  console.log('[api] Shutting down gracefully...');
  await prisma.$disconnect();
  process.exit(0);
}

process.on('SIGTERM', shutdown);
process.on('SIGINT', shutdown);

const PORT = env.PORT;
app.listen(PORT, () => {
  // eslint-disable-next-line no-console
  console.log(`[api] 🍳 Cookiva API running at http://localhost:${PORT}`);
});
