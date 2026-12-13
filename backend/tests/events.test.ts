import { beforeEach, describe, expect, it } from 'vitest';
import { buildTestContext, eventPayload, type TestContext } from './helpers';

describe('event management', () => {
  let ctx: TestContext;
  let admin: string;
  let user: string;

  beforeEach(async () => {
    ctx = buildTestContext();
    admin = await ctx.tokenFor('admin@example.com', 'admin');
    user = await ctx.tokenFor('user@example.com');
  });

  const create = (overrides = {}, token = admin) =>
    ctx.api.post('/api/events').set('Authorization', token).send(eventPayload(overrides));

  const list = () => ctx.api.get('/api/events').set('Authorization', user);

  describe('access control', () => {
    it('requires a token', async () => {
      expect((await ctx.api.get('/api/events')).status).toBe(401);
    });

    it('rejects a forged token', async () => {
      const res = await ctx.api.get('/api/events').set('Authorization', 'Bearer nonsense');
      expect(res.status).toBe(401);
    });

    it.each([
      ['create', 'post', '/api/events'],
      ['update', 'put', '/api/events/1'],
      ['delete', 'delete', '/api/events/1'],
    ] as const)('forbids a normal user to %s events', async (_label, method, url) => {
      const res = await ctx.api[method](url).set('Authorization', user).send(eventPayload());
      expect(res.status).toBe(403);
    });
  });

  describe('POST /api/events', () => {
    it('creates an event with every required field', async () => {
      const res = await create();
      expect(res.status).toBe(201);
      expect(res.body).toEqual({ id: expect.any(Number), ...eventPayload() });
    });

    it('rejects a duplicate event code, ignoring case', async () => {
      await create();
      const res = await create({ code: 'rock-01', name: 'Other' });
      expect(res.status).toBe(409);
      expect(res.body.error).toMatch(/event code .* already exists/i);
    });

    it.each([
      ['an unknown category', { category: 'circus' }],
      ['a negative price', { price: -1 }],
      ['a price with fractions of a paisa', { price: 10.001 }],
      ['fractional seats', { seatsAvailable: 1.5 }],
      ['negative seats', { seatsAvailable: -1 }],
      ['a blank venue', { venue: '  ' }],
      ['a date without a time zone', { startsAt: '2030-06-01 18:00' }],
      ['a date in the past', { startsAt: '2029-01-01T00:00:00.000Z' }],
    ])('rejects %s', async (_label, override) => {
      expect((await create(override)).status).toBe(400);
    });
  });

  describe('GET /api/events', () => {
    it('lists only upcoming events, soonest first', async () => {
      await create({ code: 'LATE', startsAt: '2030-09-01T10:00:00.000Z' });
      await create({ code: 'SOON', startsAt: '2030-02-01T10:00:00.000Z' });

      expect((await list()).body.map((e: { code: string }) => e.code)).toEqual(['SOON', 'LATE']);

      ctx.setNow(new Date('2030-03-01T00:00:00.000Z'));
      expect((await list()).body.map((e: { code: string }) => e.code)).toEqual(['LATE']);
    });
  });

  describe('PUT /api/events/:id', () => {
    const update = (id: number, body: object) =>
      ctx.api.put(`/api/events/${id}`).set('Authorization', admin).send(body);

    it('updates the details and keeps seats when they are omitted', async () => {
      const { body: event } = await create();
      const { seatsAvailable, ...details } = eventPayload({ name: 'Renamed' });

      const res = await update(event.id, details);

      expect(res.status).toBe(200);
      expect(res.body).toMatchObject({ name: 'Renamed', seatsAvailable });
    });

    it('rejects taking another event code', async () => {
      await create();
      const { body: second } = await create({ code: 'TECH-01' });
      expect((await update(second.id, eventPayload())).status).toBe(409);
    });

    it('rejects moving an event into the past', async () => {
      const { body: event } = await create();
      const res = await update(event.id, eventPayload({ startsAt: '2029-01-01T00:00:00.000Z' }));
      expect(res.status).toBe(400);
    });

    it.each([999, 'abc'])('returns 404 for event id %s', async (id) => {
      expect((await update(id as number, eventPayload())).status).toBe(404);
    });
  });

  describe('DELETE /api/events/:id', () => {
    const remove = (id: number) => ctx.api.delete(`/api/events/${id}`).set('Authorization', admin);

    it('removes the event and frees its code', async () => {
      const { body: event } = await create();

      expect((await remove(event.id)).status).toBe(204);
      expect((await list()).body).toEqual([]);
      expect((await remove(event.id)).status).toBe(404);
      expect((await create()).status).toBe(201);
    });
  });
});
