import { beforeEach, describe, expect, it } from 'vitest';
import { buildTestContext, eventPayload, type TestContext } from './helpers';

describe('GET /api/events/search', () => {
  let ctx: TestContext;
  let user: string;

  beforeEach(async () => {
    ctx = buildTestContext();
    const admin = await ctx.tokenFor('admin@example.com', 'admin');
    user = await ctx.tokenFor('user@example.com');
    const events = [
      { code: 'ROCK', name: 'Rock Night', venue: 'City Arena', category: 'concert', price: 500, startsAt: '2030-02-10T18:00:00.000Z' },
      { code: 'JS', name: 'JS Summit', venue: 'Tech Park', category: 'conference', price: 1500, startsAt: '2030-03-15T09:00:00.000Z' },
      { code: 'CUP', name: 'City Cup 100%', venue: 'Stadium', category: 'sports', price: 200, startsAt: '2030-04-20T15:00:00.000Z' },
    ];
    for (const event of events) {
      await ctx.api.post('/api/events').set('Authorization', admin).send(eventPayload(event));
    }
  });

  const search = (query: Record<string, string>) =>
    ctx.api.get('/api/events/search').query(query).set('Authorization', user);
  const codes = async (query: Record<string, string>) =>
    (await search(query)).body.map((e: { code: string }) => e.code);

  it.each<[string, Record<string, string>, string[]]>([
    ['partial name, any case', { name: 'rock' }, ['ROCK']],
    ['venue', { venue: 'tech' }, ['JS']],
    ['category', { category: 'sports' }, ['CUP']],
    ['date range', { from: '2030-03-01T00:00:00Z', to: '2030-03-31T23:59:59Z' }, ['JS']],
    ['price range, inclusive', { minPrice: '200', maxPrice: '500' }, ['ROCK', 'CUP']],
    ['combined filters', { venue: 'a', maxPrice: '300' }, ['CUP']],
    ['a literal percent sign', { name: '%' }, ['CUP']],
    ['a literal underscore', { name: '_' }, []],
    ['blank values are ignored', { name: '', minPrice: '' }, ['ROCK', 'JS', 'CUP']],
  ])('filters by %s', async (_label, query, expected) => {
    expect(await codes(query)).toEqual(expected);
  });

  it('never returns past events', async () => {
    ctx.setNow(new Date('2030-03-01T00:00:00.000Z'));
    expect(await codes({})).toEqual(['JS', 'CUP']);
  });

  it.each<[string, Record<string, string>]>([
    ['a non-numeric price', { minPrice: 'cheap' }],
    ['an invalid date', { from: 'soon' }],
    ['an inverted price range', { minPrice: '10', maxPrice: '5' }],
    ['an inverted date range', { from: '2030-05-01T00:00:00Z', to: '2030-04-01T00:00:00Z' }],
  ])('rejects %s', async (_label, query) => {
    expect((await search(query)).status).toBe(400);
  });
});
