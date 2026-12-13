import request from 'supertest';
import { createApp } from '../src/app';
import { createDatabase } from '../src/db';
import { createUser } from '../src/services/authService';

export const NOW = new Date('2030-01-01T12:00:00.000Z');

/** Builds an isolated app with its own database and a controllable clock. */
export function buildTestContext() {
  let now = NOW;
  const db = createDatabase(':memory:'); // tests only; the app itself uses a file
  const app = createApp({ db, clock: () => now, jwtSecret: 'test-secret' });
  const api = request(app);

  async function tokenFor(email: string, role: 'user' | 'admin' = 'user') {
    createUser(db, { name: 'Test', email, password: 'Passw0rd!' }, role);
    const res = await api.post('/api/auth/login').send({ email, password: 'Passw0rd!' });
    return `Bearer ${res.body.token}`;
  }

  return { api, db, tokenFor, setNow: (date: Date) => { now = date; } };
}

export type TestContext = ReturnType<typeof buildTestContext>;

export const eventPayload = (overrides: Record<string, unknown> = {}) => ({
  code: 'ROCK-01',
  name: 'Rock Night',
  venue: 'City Arena',
  category: 'concert',
  startsAt: '2030-06-01T18:00:00.000Z',
  price: 499.5,
  seatsAvailable: 100,
  ...overrides,
});
