import type { NextFunction, Request, RequestHandler, Response } from 'express';

/** Error carrying an HTTP status code; rendered by the central error handler. */
export class HttpError extends Error {
  status: number;
  details?: unknown;

  constructor(status: number, message: string, details?: unknown) {
    super(message);
    this.name = 'HttpError';
    this.status = status;
    this.details = details;
  }
}

export const httpError = (status: number, message: string, details?: unknown): HttpError =>
  new HttpError(status, message, details);

/** Wraps an async route so rejected promises reach Express' error handler. */
export const asyncHandler =
  (fn: (req: Request, res: Response, next: NextFunction) => Promise<unknown>): RequestHandler =>
  (req, res, next) => {
    Promise.resolve(fn(req, res, next)).catch(next);
  };
