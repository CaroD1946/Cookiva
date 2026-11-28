import type { Role } from '@prisma/client';

declare global {
  namespace Express {
    interface Request {
      /** Populated by the `attachUser` middleware when a valid session exists. */
      user?: { id: string; role: Role };
    }
  }
}

export {};
