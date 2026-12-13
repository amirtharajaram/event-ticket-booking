import { useCallback, useEffect, useState } from 'react';
import { AdminControls } from '../components/AdminControls';
import { BookDialog } from '../components/BookDialog';
import { ErrorNote } from '../components/ErrorNote';
import { EventCard } from '../components/EventCard';
import { EventForm } from '../components/EventForm';
import { SearchBar } from '../components/SearchBar';
import { api } from '../lib/api';
import { useAuth } from '../lib/auth';
import type { Event } from '../lib/types';

export function EventsPage() {
  const isAdmin = useAuth().user?.role === 'admin';
  const [events, setEvents] = useState<Event[] | null>(null);
  const [query, setQuery] = useState('');
  const [error, setError] = useState('');
  const [notice, setNotice] = useState('');
  const [booking, setBooking] = useState<Event | null>(null);
  const [editing, setEditing] = useState<Event | 'new' | null>(null);

  const load = useCallback(async () => {
    try {
      setEvents(await api<Event[]>(query ? `/events/search?${query}` : '/events'));
      setError('');
    } catch (e) {
      setError((e as Error).message);
    }
  }, [query]);

  useEffect(() => { void load(); }, [load]);

  /** Runs an admin action, then refreshes and reports the outcome. */
  async function run(action: () => Promise<unknown>, success: string) {
    setNotice('');
    try {
      await action();
      await load();
      setNotice(success);
    } catch (e) {
      setError((e as Error).message);
    }
  }

  return (
    <div className="space-y-6">
      <header className="flex flex-wrap items-end justify-between gap-3">
        <div>
          <h1 className="font-display text-4xl font-black sm:text-5xl">What's on</h1>
          <p className="text-ink/60">Upcoming events, soonest first.</p>
        </div>
        {isAdmin && <button type="button" className="btn-primary" onClick={() => setEditing('new')}>+ Add event</button>}
      </header>

      <SearchBar onSearch={setQuery} />
      {notice && <p role="status" className="rounded-xl bg-emerald-50 px-3 py-2 text-sm text-emerald-800">{notice}</p>}
      <ErrorNote message={error} />

      {events === null && !error && <p className="text-ink/50">Loading events…</p>}
      {events?.length === 0 && <p className="card p-8 text-center text-ink/60">No events match. Try clearing the filters.</p>}

      <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
        {events?.map((event) => (
          <EventCard key={event.id} event={event} onBook={(e) => { setNotice(''); setBooking(e); }}>
            {isAdmin && (
              <AdminControls
                event={event}
                onEdit={() => setEditing(event)}
                onAddSeats={(seats) => run(() => api(`/events/${event.id}/add-seats`, 'POST', { seats }), `Added ${seats} seats to ${event.name}`)}
                onDelete={() => {
                  if (window.confirm(`Delete "${event.name}"? Its bookings will be cancelled.`)) {
                    void run(() => api(`/events/${event.id}`, 'DELETE'), `Deleted ${event.name}`);
                  }
                }}
              />
            )}
          </EventCard>
        ))}
      </div>

      {booking && (
        <BookDialog
          event={booking}
          onClose={() => { setBooking(null); void load(); }}
          onConfirm={async (tickets) => {
            await api(`/events/${booking.id}/book`, 'POST', { tickets });
            setBooking(null);
            setNotice(`Booked ${tickets} ticket(s) for ${booking.name}`);
            await load();
          }}
        />
      )}

      {editing && (
        <EventForm
          event={editing === 'new' ? undefined : editing}
          onClose={() => setEditing(null)}
          onSave={async (values) => {
            if (editing === 'new') await api('/events', 'POST', values);
            else await api(`/events/${editing.id}`, 'PUT', values);
            setEditing(null);
            setNotice('Event saved');
            await load();
          }}
        />
      )}
    </div>
  );
}
