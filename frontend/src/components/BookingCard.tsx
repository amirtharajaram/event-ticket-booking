import { formatDateTime, formatPrice, hasStarted } from '../lib/format';
import type { Booking } from '../lib/types';

export function BookingCard({ booking, onCancel }: { booking: Booking; onCancel: (b: Booking) => void }) {
  const { event, status } = booking;
  const cancelled = status === 'cancelled';
  const cancellable = !cancelled && !hasStarted(event.startsAt);

  return (
    <article className={`card flex flex-col gap-4 p-5 sm:flex-row sm:items-center ${cancelled ? 'opacity-60' : ''}`}>
      <div className="flex-1">
        <span className={`rounded-full px-2 py-0.5 text-xs font-semibold uppercase ${cancelled ? 'bg-ink/10' : 'bg-emerald-100 text-emerald-800'}`}>{status}</span>
        <h3 className="mt-2 font-display text-xl font-bold break-words">{event.name}</h3>
        <p className="text-sm text-ink/60">{formatDateTime(event.startsAt)} · {event.venue}</p>
        <p className="mt-1 text-xs text-ink/50">Booked {formatDateTime(booking.bookedAt)}</p>
      </div>
      <div className="sm:text-right">
        <p className="text-lg font-bold">{formatPrice(booking.totalPrice)}</p>
        <p className="text-sm text-ink/60">{booking.tickets} × {formatPrice(booking.unitPrice)}</p>
        {cancellable && (
          <button type="button" className="btn-ghost mt-2" onClick={() => onCancel(booking)}>Cancel booking</button>
        )}
      </div>
    </article>
  );
}
