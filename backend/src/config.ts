import { randomBytes } from 'node:crypto';

/** Reads settings from the environment, with safe local-development defaults. */
export function loadConfig(env: NodeJS.ProcessEnv = process.env) {
  if (!env.JWT_SECRET && env.NODE_ENV === 'production') {
    throw new Error('JWT_SECRET must be set in production');
  }
  return {
    port: Number(env.PORT ?? 4000),
    databaseFile: env.DATABASE_FILE ?? 'data.db',
    // A random development secret means tokens expire when the server restarts.
    jwtSecret: env.JWT_SECRET ?? randomBytes(32).toString('hex'),
  };
}
