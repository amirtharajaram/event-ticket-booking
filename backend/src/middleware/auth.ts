import type { RequestHandler, Response } from 'express';
import jwt from 'jsonwebtoken';
import type { AppDeps } from '../app';
import { AppError } from '../errors';
import { findUser, type User } from '../services/authService';

/** Verifies the bearer token and loads the current user for later handlers. */
export function requireAuth({ db, jwtSecret }: AppDeps): RequestHandler {
  return (req, res, next) => {
    const [scheme, token] = req.headers.authorization?.split(' ') ?? [];
    let user: User | undefined;
    if (scheme === 'Bearer' && token) {
      try {
        const payload = jwt.verify(token, jwtSecret, { algorithms: ['HS256'] });
        user = findUser(db, Number(payload.sub));
      } catch {
        // An invalid or expired token is treated the same as no token.
      }
    }
    if (!user) throw new AppError(401, 'Please log in to continue');
    res.locals.user = user;
    next();
  };
}

export const currentUser = (res: Response): User => res.locals.user;

export const requireAdmin: RequestHandler = (_req, res, next) => {
  if (currentUser(res).role !== 'admin') throw new AppError(403, 'Admin access required');
  next();
};
