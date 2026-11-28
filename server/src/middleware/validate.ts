import type { NextFunction, Request, RequestHandler, Response } from 'express';
import type { ZodTypeAny } from 'zod';
import { httpError } from '../lib/http';

type Source = 'body' | 'query' | 'params';

/**
 * Parses and *replaces* the request part with the schema output, so downstream
 * handlers only ever see validated, coerced data.
 */
export function validate(schema: ZodTypeAny, source: Source = 'body'): RequestHandler {
  return (req: Request, _res: Response, next: NextFunction) => {
    const result = schema.safeParse(req[source]);

    if (!result.success) {
      const fieldErrors = result.error.issues.map((issue) => ({
        field: issue.path.join('.') || source,
        message: issue.message,
      }));
      next(httpError(422, 'Dữ liệu không hợp lệ.', { fields: fieldErrors }));
      return;
    }

    Object.assign(req, { [source]: result.data });
    next();
  };
}
