import type { ReactNode } from 'react';
import { formatDateTime, formatPrice, hasStarted } from '../lib/format';
import type { Category, Event } from '../lib/types';

const STRIPES: Record<Category, string> = {
  concert: 'bg-rose-500',
  conference: 'bg-sky-600',
  sports: 'bg-emerald-600',
  theatre: 'bg-violet-600',
  other: 'bg-amber-500',
};

interface Props {
  event: Event;
  onBook: (event: Event) => void;
  /** Extra controls, used for admin actions. */
  children?: ReactNode;
}

/** An event drawn as a ticket stub: details on top, price and action below the tear line. */
export function EventCard({ event, onBook, children }: Props) {
  const started = hasStarted(event.startsAt);
  const soldOut = event.seatsAvailable === 0;

  return (
    <article className="card flex flex-col overflow-hidden transition hover:-translate-y-1 hover:shadow-lg">
      <div className={`h-2 ${STRIPES[event.category]}`} />
      <div className="flex-1 p-5">
        <div className="flex justify-between text-xs font-semibold uppercase tracking-wider text-ink/50">
          <span>{event.category}</span>
          <span className="font-mono">{event.code}</span>
        </div>
        <h3 className="mt-2 font-display text-2xl font-bold leading-tight break-words">{event.name}</h3>
        <p className="mt-2 text-sm">{formatDateTime(event.startsAt)}</p>
        <p className="text-sm text-ink/60">{event.venue}</p>
      </div>
      <div className="border-t-2 border-dashed border-ink/15 p-5">
        <div className="flex items-center justify-between gap-3">
          <div>
            <p className="text-lg font-bold">{formatPrice(event.price)}</p>
            <p className={`text-xs ${event.seatsAvailable <= 20 ? 'font-semibold text-brand-dark' : 'text-ink/50'}`}>
              {soldOut ? 'No seats left' : `${event.seatsAvailable} seats left`}
            </p>
          </div>
          <button type="button" className="btn-primary" disabled={soldOut || started} onClick={() => onBook(event)}>
            {started ? 'Started' : soldOut ? 'Sold out' : 'Book'}
          </button>
        </div>
        {children}
      </div>
    </article>
  );
}
