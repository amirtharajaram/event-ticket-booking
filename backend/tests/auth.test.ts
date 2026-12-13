import { beforeEach, describe, expect, it } from 'vitest';
import { buildTestContext, type TestContext } from './helpers';

const alice = { name: 'Alice', email: 'alice@example.com', password: 'Passw0rd!' };

describe('authentication', () => {
  let ctx: TestContext;
  beforeEach(() => { ctx = buildTestContext(); });

  it('registers a user and returns a token without exposing the password', async () => {
    const res = await ctx.api.post('/api/auth/register').send(alice);

    expect(res.status).toBe(201);
    expect(res.body.token).toEqual(expect.any(String));
    expect(res.body.user).toEqual({ id: expect.any(Number), name: 'Alice', email: alice.email, role: 'user' });
  });

  it('never lets a client choose the admin role', async () => {
    const res = await ctx.api.post('/api/auth/register').send({ ...alice, role: 'admin' });
    expect(res.body.user.role).toBe('user');
  });

  it('rejects a duplicate email regardless of letter case', async () => {
    await ctx.api.post('/api/auth/register').send(alice);
    const res = await ctx.api.post('/api/auth/register').send({ ...alice, email: 'ALICE@example.com' });

    expect(res.status).toBe(409);
    expect(res.body.error).toMatch(/already registered/i);
  });

  it.each([
    ['a missing name', { name: '' }],
    ['a malformed email', { email: 'nope' }],
    ['a short password', { password: 'short' }],
  ])('rejects %s', async (_label, override) => {
    const res = await ctx.api.post('/api/auth/register').send({ ...alice, ...override });
    expect(res.status).toBe(400);
  });

  it('logs in with correct credentials', async () => {
    await ctx.api.post('/api/auth/register').send(alice);
    const res = await ctx.api.post('/api/auth/login').send({ email: alice.email, password: alice.password });

    expect(res.status).toBe(200);
    expect(res.body.token).toEqual(expect.any(String));
  });

  it.each([
    ['wrong password', alice.email, 'WrongPass1'],
    ['unknown email', 'ghost@example.com', alice.password],
  ])('gives the same 401 for a %s', async (_label, email, password) => {
    await ctx.api.post('/api/auth/register').send(alice);
    const res = await ctx.api.post('/api/auth/login').send({ email, password });

    expect(res.status).toBe(401);
    expect(res.body.error).toBe('Invalid email or password');
  });

  it('returns a JSON error for a malformed body', async () => {
    const res = await ctx.api.post('/api/auth/login').set('Content-Type', 'application/json').send('{bad');
    expect(res.status).toBe(400);
  });
});
