import type { Db } from '../db';
import { AppError } from '../errors';
import { findLiveEvent } from './eventService';

export interface Booking {
  id: number;
  tickets: number;
  unitPrice: number;
  totalPrice: number;
  bookedAt: string;
  status: 'confirmed' | 'cancelled';
  event: { id: number; code: string; name: string; venue: string; startsAt: string };
}

interface BookingRow {
  id: number;
  tickets: number;
  unit_price_paise: number;
  total_paise: number;
  booked_at: string;
  status: Booking['status'];
  event_id: number;
  code: string;
  name: string;
  venue: string;
  starts_at: string;
}

const SELECT_BOOKING = `
  SELECT b.*, e.code, e.name, e.venue, e.starts_at
  FROM bookings b JOIN events e ON e.id = b.event_id`;

const toBooking = (row: BookingRow): Booking => ({
  id: row.id,
  tickets: row.tickets,
  unitPrice: row.unit_price_paise / 100,
  totalPrice: row.total_paise / 100,
  bookedAt: row.booked_at,
  status: row.status,
  event: { id: row.event_id, code: row.code, name: row.name, venue: row.venue, startsAt: row.starts_at },
});

const getBooking = (db: Db, id: number): Booking =>
  toBooking(db.prepare(`${SELECT_BOOKING} WHERE b.id = ?`).get(id) as BookingRow);

/**
 * Books tickets atomically: the seat check, seat decrement and booking record
 * happen in one write transaction, so an event can never be oversold.
 */
export function bookTickets(db: Db, userId: number, eventId: number, tickets: number, now: Date): Booking {
  const book = db.transaction(() => {
    const event = findLiveEvent(db, eventId);
    if (event.starts_at <= now.toISOString()) {
      throw new AppError(409, 'This event has already started and cannot be booked');
    }
    if (tickets > event.seats_available) {
      throw new AppError(409, `Only ${event.seats_available} seat(s) are available`);
    }
    db.prepare('UPDATE events SET seats_available = seats_available - ? WHERE id = ?').run(tickets, eventId);
    const { lastInsertRowid } = db
      .prepare(
        `INSERT INTO bookings (user_id, event_id, tickets, unit_price_paise, total_paise, booked_at, status)
         VALUES (?, ?, ?, ?, ?, ?, 'confirmed')`,
      )
      .run(userId, eventId, tickets, event.price_paise, event.price_paise * tickets, now.toISOString());
    return Number(lastInsertRowid);
  });
  // "immediate" takes the write lock before reading, which also protects multiple processes.
  return getBooking(db, book.immediate());
}

export function listBookings(db: Db, userId: number): Booking[] {
  const rows = db
    .prepare(`${SELECT_BOOKING} WHERE b.user_id = ? ORDER BY b.booked_at DESC, b.id DESC`)
    .all(userId) as BookingRow[];
  return rows.map(toBooking);
}

/** Cancels a booking and returns its seats, as one atomic step. */
export function cancelBooking(db: Db, userId: number, bookingId: number, now: Date): Booking {
  const cancel = db.transaction(() => {
    const row = db.prepare(`${SELECT_BOOKING} WHERE b.id = ?`).get(bookingId) as
      (BookingRow & { user_id: number }) | undefined;
    if (!row) throw new AppError(404, 'Booking not found');
    if (row.user_id !== userId) throw new AppError(403, 'You can only cancel your own bookings');
    if (row.status === 'cancelled') throw new AppError(409, 'This booking is already cancelled');
    if (row.starts_at <= now.toISOString()) {
      throw new AppError(409, 'Bookings cannot be cancelled after the event has started');
    }
    db.prepare("UPDATE bookings SET status = 'cancelled' WHERE id = ?").run(bookingId);
    db.prepare('UPDATE events SET seats_available = seats_available + ? WHERE id = ?')
      .run(row.tickets, row.event_id);
  });
  cancel.immediate();
  return getBooking(db, bookingId);
}
