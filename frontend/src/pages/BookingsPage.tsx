import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { BookingCard } from '../components/BookingCard';
import { ErrorNote } from '../components/ErrorNote';
import { api } from '../lib/api';
import type { Booking } from '../lib/types';

export function BookingsPage() {
  const [bookings, setBookings] = useState<Booking[] | null>(null);
  const [error, setError] = useState('');

  const load = () => api<Booking[]>('/bookings/me').then(setBookings).catch((e: Error) => setError(e.message));
  useEffect(() => { void load(); }, []);

  async function cancel(booking: Booking) {
    if (!window.confirm(`Cancel your ${booking.tickets} ticket(s) for ${booking.event.name}?`)) return;
    setError('');
    try {
      await api(`/bookings/${booking.id}/cancel`, 'POST');
    } catch (e) {
      setError((e as Error).message);
    }
    await load();
  }

  return (
    <div className="space-y-4">
      <h1 className="font-display text-4xl font-black">My bookings</h1>
      <ErrorNote message={error} />
      {bookings === null && !error && <p className="text-ink/50">Loading bookings…</p>}
      {bookings?.length === 0 && (
        <p className="card p-8 text-center text-ink/60">No bookings yet. <Link to="/" className="font-semibold text-brand underline">Find an event</Link></p>
      )}
      {bookings?.map((b) => <BookingCard key={b.id} booking={b} onCancel={cancel} />)}
    </div>
  );
}
