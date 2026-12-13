import { beforeEach, describe, expect, it } from 'vitest';
import { buildTestContext, eventPayload, NOW, type TestContext } from './helpers';

const START = '2030-06-01T18:00:00.000Z';

describe('booking tickets and adding seats', () => {
  let ctx: TestContext;
  let admin: string;
  let user: string;
  let eventId: number;

  beforeEach(async () => {
    ctx = buildTestContext();
    admin = await ctx.tokenFor('admin@example.com', 'admin');
    user = await ctx.tokenFor('user@example.com');
    const res = await ctx.api.post('/api/events').set('Authorization', admin)
      .send(eventPayload({ seatsAvailable: 5, price: 19.99, startsAt: START }));
    eventId = res.body.id;
  });

  const book = (tickets: unknown, id = eventId) =>
    ctx.api.post(`/api/events/${id}/book`).set('Authorization', user).send({ tickets });
  const addSeats = (seats: unknown, token = admin) =>
    ctx.api.post(`/api/events/${eventId}/add-seats`).set('Authorization', token).send({ seats });
  const seatsLeft = async () =>
    (await ctx.api.get('/api/events').set('Authorization', user)).body[0].seatsAvailable;

  it('records the booking and reduces the seats available', async () => {
    const res = await book(3);

    expect(res.status).toBe(201);
    expect(res.body).toMatchObject({
      id: expect.any(Number),
      tickets: 3,
      unitPrice: 19.99,
      totalPrice: 59.97,
      status: 'confirmed',
      bookedAt: NOW.toISOString(),
      event: { id: eventId, code: 'ROCK-01' },
    });
    expect(await seatsLeft()).toBe(2);
  });

  it('allows booking the last seat, then reports sold out', async () => {
    expect((await book(5)).status).toBe(201);
    const res = await book(1);
    expect(res.status).toBe(409);
    expect(res.body.error).toMatch(/only 0 seat/i);
  });

  it.each([0, -2, 1.5, '2', null, undefined])('rejects a ticket count of %s without touching seats', async (tickets) => {
    const res = await book(tickets);
    expect(res.status).toBe(400);
    expect(res.body.error).toMatch(/tickets/);
    expect(await seatsLeft()).toBe(5);
  });

  it('rejects more tickets than are available without touching seats', async () => {
    expect((await book(6)).status).toBe(409);
    expect(await seatsLeft()).toBe(5);
  });

  it.each([START, '2030-07-01T00:00:00.000Z'])('refuses to book once the event has started (%s)', async (now) => {
    ctx.setNow(new Date(now));
    const res = await book(1);
    expect(res.status).toBe(409);
    expect(res.body.error).toMatch(/already started/i);
  });

  it('returns 404 for an unknown event', async () => {
    expect((await book(1, 999)).status).toBe(404);
  });

  it('never oversells under simultaneous requests', async () => {
    const results = await Promise.all(Array.from({ length: 8 }, () => book(1)));
    expect(results.filter((r) => r.status === 201)).toHaveLength(5);
    expect(await seatsLeft()).toBe(0);
  });

  it('lets an admin add seats', async () => {
    const res = await addSeats(50);
    expect(res.status).toBe(200);
    expect(res.body.seatsAvailable).toBe(55);
  });

  it.each([0, -1, 2.5, '5'])('rejects adding %s seats', async (seats) => {
    expect((await addSeats(seats)).status).toBe(400);
    expect(await seatsLeft()).toBe(5);
  });

  it('forbids a normal user to add seats', async () => {
    expect((await addSeats(5, user)).status).toBe(403);
  });
});
