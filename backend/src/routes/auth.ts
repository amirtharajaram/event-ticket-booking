import { Router } from 'express';
import { z } from 'zod';
import type { AppDeps } from '../app';
import { createUser, issueToken, verifyCredentials } from '../services/authService';
import { parse } from '../validation';

const registerSchema = z.object({
  name: z.string().trim().min(1, 'Name is required').max(100),
  email: z.string().trim().email('A valid email is required'),
  // bcrypt ignores everything past 72 bytes, so longer passwords are refused.
  password: z.string().min(8, 'Password must be at least 8 characters').max(72),
});

const loginSchema = z.object({ email: z.string().trim(), password: z.string() });

export function authRoutes({ db, jwtSecret }: AppDeps): Router {
  const router = Router();

  router.post('/register', (req, res) => {
    const user = createUser(db, parse(registerSchema, req.body));
    res.status(201).json({ user, token: issueToken(user, jwtSecret) });
  });

  router.post('/login', (req, res) => {
    const { email, password } = parse(loginSchema, req.body);
    const user = verifyCredentials(db, email, password);
    res.json({ user, token: issueToken(user, jwtSecret) });
  });

  return router;
}
