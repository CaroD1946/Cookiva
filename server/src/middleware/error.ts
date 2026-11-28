import type { NextFunction, Request, Response } from 'express';
import { Prisma } from '@prisma/client';
import multer from 'multer';
import { ZodError } from 'zod';
import { env } from '../env';
import { HttpError } from '../lib/http';

type ErrorBody = { error: { message: string; code?: string; details?: unknown } };

export function notFound(req: Request, res: Response): void {
  const body: ErrorBody = {
    error: { message: `Không tìm thấy ${req.method} ${req.originalUrl}`, code: 'NOT_FOUND' },
  };
  res.status(404).json(body);
}

export function errorHandler(err: unknown, _req: Request, res: Response, _next: NextFunction): void {
  if (err instanceof HttpError) {
    const body: ErrorBody = { error: { message: err.message } };
    if (err.details !== undefined) body.error.details = err.details;
    res.status(err.status).json(body);
    return;
  }

  if (err instanceof ZodError) {
    res.status(422).json({
      error: {
        message: 'Dữ liệu không hợp lệ.',
        details: err.issues.map((i) => ({ field: i.path.join('.'), message: i.message })),
      },
    } satisfies ErrorBody);
    return;
  }

  if (err instanceof multer.MulterError) {
    const message =
      err.code === 'LIMIT_FILE_SIZE'
        ? `Ảnh vượt quá dung lượng cho phép (${env.MAX_UPLOAD_MB}MB).`
        : 'Tải ảnh lên thất bại.';
    res.status(err.code === 'LIMIT_FILE_SIZE' ? 413 : 400).json({ error: { message } } satisfies ErrorBody);
    return;
  }

  if (err instanceof Prisma.PrismaClientKnownRequestError) {
    if (err.code === 'P2002') {
      res.status(409).json({ error: { message: 'Dữ liệu này đã tồn tại.', code: 'CONFLICT' } } satisfies ErrorBody);
      return;
    }
    if (err.code === 'P2025') {
      res.status(404).json({ error: { message: 'Không tìm thấy dữ liệu yêu cầu.', code: 'NOT_FOUND' } } satisfies ErrorBody);
      return;
    }
    if (err.code === 'P2003') {
      res.status(400).json({ error: { message: 'Dữ liệu tham chiếu không hợp lệ.', code: 'BAD_REFERENCE' } } satisfies ErrorBody);
      return;
    }
  }

  // eslint-disable-next-line no-console
  console.error('[api] Unhandled error:', err);

  res.status(500).json({
    error: {
      message: env.isProd ? 'Đã xảy ra lỗi máy chủ. Vui lòng thử lại sau.' : (err as Error)?.message ?? 'Unknown error',
      code: 'INTERNAL',
    },
  } satisfies ErrorBody);
}
