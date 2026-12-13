import { beforeEach, describe, expect, it } from 'vitest';
import { buildTestContext, eventPayload, type TestContext } from './helpers';

describe('my bookings and cancellation', () => {
  let ctx: TestContext;
  let admin: string;
  let alice: string;
  let bob: string;
  let eventId: number;
  let bookingId: number;

  beforeEach(async () => {
    ctx = buildTestContext();
    admin = await ctx.tokenFor('admin@example.com', 'admin');
    alice = await ctx.tokenFor('alice@example.com');
    bob = await ctx.tokenFor('bob@example.com');
    const event = await ctx.api.post('/api/events').set('Authorization', admin)
      .send(eventPayload({ seatsAvailable: 10, price: 100 }));
    eventId = event.body.id;
    const booking = await ctx.api.post(`/api/events/${eventId}/book`).set('Authorization', alice).send({ tickets: 4 });
    bookingId = booking.body.id;
  });

  const mine = async (token: string) =>
    (await ctx.api.get('/api/bookings/me').set('Authorization', token)).body;
  const cancel = (token: string, id = bookingId) =>
    ctx.api.post(`/api/bookings/${id}/cancel`).set('Authorization', token);
  const seatsLeft = async () =>
    (await ctx.api.get('/api/events').set('Authorization', alice)).body[0].seatsAvailable;

  it('shows each user only their own bookings', async () => {
    expect(await mine(alice)).toHaveLength(1);
    expect(await mine(bob)).toEqual([]);
  });

  it('keeps the price paid even if the event price changes', async () => {
    await ctx.api.put(`/api/events/${eventId}`).set('Authorization', admin).send(eventPayload({ price: 900 }));
    expect((await mine(alice))[0]).toMatchObject({ unitPrice: 100, totalPrice: 400 });
  });

  it('cancels a booking and returns its seats', async () => {
    const res = await cancel(alice);

    expect(res.status).toBe(200);
    expect(res.body.status).toBe('cancelled');
    expect(await seatsLeft()).toBe(10);
  });

  it('cannot cancel twice', async () => {
    await cancel(alice);
    const res = await cancel(alice);

    expect(res.status).toBe(409);
    expect(await seatsLeft()).toBe(10);
  });

  it.each([['another user', () => bob], ['an admin who did not book', () => admin]])(
    'forbids %s to cancel', async (_label, token) => {
      expect((await cancel(token())).status).toBe(403);
      expect(await seatsLeft()).toBe(6);
    });

  it('cannot cancel once the event has started', async () => {
    ctx.setNow(new Date('2030-06-01T18:00:00.000Z'));
    expect((await cancel(alice)).status).toBe(409);
    expect((await mine(alice))[0].status).toBe('confirmed');
  });

  it('returns 404 for an unknown booking', async () => {
    expect((await cancel(alice, 999)).status).toBe(404);
  });

  it('cancels outstanding bookings when an upcoming event is deleted, keeping history', async () => {
    await ctx.api.delete(`/api/events/${eventId}`).set('Authorization', admin);
    expect((await mine(alice))[0]).toMatchObject({ status: 'cancelled', event: { code: 'ROCK-01' } });
  });

  it('leaves attended bookings confirmed when a past event is deleted', async () => {
    ctx.setNow(new Date('2030-07-01T00:00:00.000Z'));
    await ctx.api.delete(`/api/events/${eventId}`).set('Authorization', admin);
    expect((await mine(alice))[0].status).toBe('confirmed');
  });
});
