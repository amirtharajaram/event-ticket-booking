import type { Db } from '../db';
import { AppError } from '../errors';
import type { EventInput, EventUpdate, SearchFilters } from '../schemas';

export interface Event extends EventInput { id: number }

export interface EventRow {
  id: number;
  code: string;
  name: string;
  venue: string;
  category: EventInput['category'];
  starts_at: string;
  price_paise: number;
  seats_available: number;
}

const toEvent = (row: EventRow): Event => ({
  id: row.id,
  code: row.code,
  name: row.name,
  venue: row.venue,
  category: row.category,
  startsAt: row.starts_at,
  price: row.price_paise / 100,
  seatsAvailable: row.seats_available,
});

export function findLiveEvent(db: Db, id: number): EventRow {
  const row = db.prepare('SELECT * FROM events WHERE id = ? AND deleted_at IS NULL').get(id) as
    EventRow | undefined;
  if (!row) throw new AppError(404, 'Event not found');
  return row;
}

export const getEvent = (db: Db, id: number): Event => toEvent(findLiveEvent(db, id));

/** Makes user text match literally inside a LIKE pattern. */
const contains = (value: string) => `%${value.replace(/[\\%_]/g, '\\$&')}%`;

/** Upcoming events matching every supplied filter, soonest first. */
export function searchEvents(db: Db, filters: SearchFilters, now: Date): Event[] {
  const clauses = ['deleted_at IS NULL', 'starts_at > ?'];
  const params: unknown[] = [now.toISOString()];
  const where = (clause: string, value: unknown) => {
    if (value === undefined || value === '') return;
    clauses.push(clause);
    params.push(value);
  };

  where("name LIKE ? ESCAPE '\\'", filters.name && contains(filters.name));
  where("venue LIKE ? ESCAPE '\\'", filters.venue && contains(filters.venue));
  where('category = ?', filters.category);
  where('starts_at >= ?', filters.from);
  where('starts_at <= ?', filters.to);
  where('price_paise >= ?', filters.minPrice === undefined ? undefined : filters.minPrice * 100);
  where('price_paise <= ?', filters.maxPrice === undefined ? undefined : filters.maxPrice * 100);

  const rows = db
    .prepare(`SELECT * FROM events WHERE ${clauses.join(' AND ')} ORDER BY starts_at`)
    .all(...params) as EventRow[];
  return rows.map(toEvent);
}

export const listUpcomingEvents = (db: Db, now: Date): Event[] => searchEvents(db, {}, now);

function assertCodeIsFree(db: Db, code: string, ownId = 0): void {
  const clash = db
    .prepare('SELECT 1 FROM events WHERE code = ? AND id <> ? AND deleted_at IS NULL')
    .get(code, ownId);
  if (clash) throw new AppError(409, `An event with event code ${code} already exists`);
}

function assertInFuture(startsAt: string, now: Date): void {
  if (startsAt <= now.toISOString()) throw new AppError(400, 'Event date and time must be in the future');
}

const toParams = (input: EventInput) => ({ ...input, pricePaise: Math.round(input.price * 100) });

export function createEvent(db: Db, input: EventInput, now: Date): Event {
  assertInFuture(input.startsAt, now);
  assertCodeIsFree(db, input.code);
  const { lastInsertRowid } = db
    .prepare(
      `INSERT INTO events (code, name, venue, category, starts_at, price_paise, seats_available)
       VALUES (@code, @name, @venue, @category, @startsAt, @pricePaise, @seatsAvailable)`,
    )
    .run(toParams(input));
  return getEvent(db, Number(lastInsertRowid));
}

export function updateEvent(db: Db, id: number, input: EventUpdate, now: Date): Event {
  const existing = findLiveEvent(db, id);
  // A past event may still be corrected, but its date cannot be newly set to the past.
  if (input.startsAt !== existing.starts_at) assertInFuture(input.startsAt, now);
  assertCodeIsFree(db, input.code, id);
  db.prepare(
    `UPDATE events SET code = @code, name = @name, venue = @venue, category = @category,
       starts_at = @startsAt, price_paise = @pricePaise, seats_available = @seatsAvailable
     WHERE id = @id`,
  ).run({ ...toParams({ ...input, seatsAvailable: input.seatsAvailable ?? existing.seats_available }), id });
  return getEvent(db, id);
}

/**
 * Soft-deletes an event so booking history survives. If it has not started,
 * nobody can attend any more, so its confirmed bookings are cancelled.
 */
export function deleteEvent(db: Db, id: number, now: Date): void {
  db.transaction(() => {
    const event = findLiveEvent(db, id);
    if (event.starts_at > now.toISOString()) {
      db.prepare("UPDATE bookings SET status = 'cancelled' WHERE event_id = ?").run(id);
    }
    db.prepare('UPDATE events SET deleted_at = ? WHERE id = ?').run(now.toISOString(), id);
  }).immediate();
}

export function addSeats(db: Db, id: number, seats: number): Event {
  findLiveEvent(db, id);
  db.prepare('UPDATE events SET seats_available = seats_available + ? WHERE id = ?').run(seats, id);
  return getEvent(db, id);
}
