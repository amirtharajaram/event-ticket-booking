import { describe, expect, it } from 'vitest';
import { loadConfig } from '../src/config';

describe('loadConfig', () => {
  it('refuses to start in production without a JWT secret', () => {
    expect(() => loadConfig({ NODE_ENV: 'production' })).toThrow(/JWT_SECRET/);
  });

  it('uses environment values when present', () => {
    expect(loadConfig({ PORT: '5000', JWT_SECRET: 's', DATABASE_FILE: 'x.db' }))
      .toEqual({ port: 5000, jwtSecret: 's', databaseFile: 'x.db' });
  });

  it('generates a random development secret', () => {
    expect(loadConfig({}).jwtSecret).not.toBe(loadConfig({}).jwtSecret);
  });
});
