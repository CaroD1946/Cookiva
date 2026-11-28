import 'dotenv/config';
import cors from 'cors';
import helmet from 'helmet';
import morgan from 'morgan';
import cookieParser from 'cookie-parser';
import express from 'express';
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
import aiRoutes from './routes/ai';

const app = express();

// Security & compression
app.use(helmet());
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

// Routes
app.use('/auth', authRoutes);
app.use('/recipes', recipeRoutes);
app.use('/users', userRoutes);
app.use('/admin', adminRoutes);
app.use('/articles', articleRoutes);
app.use('/categories', categoryRoutes);
app.use('/newsletter', newsletterRoutes);
app.use('/ai', aiRoutes);

// Health check
app.get('/health', (req, res) => {
  res.json({ status: 'ok', timestamp: new Date().toISOString() });
});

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
