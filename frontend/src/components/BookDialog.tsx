import { useState } from 'react';
import { formatDateTime, formatPrice } from '../lib/format';
import type { Event } from '../lib/types';
import { ErrorNote } from './ErrorNote';
import { Modal } from './Modal';

interface Props {
  event: Event;
  onConfirm: (tickets: number) => Promise<void>;
  onClose: () => void;
}

export function BookDialog({ event, onConfirm, onClose }: Props) {
  const [tickets, setTickets] = useState(1);
  const [error, setError] = useState('');
  const [busy, setBusy] = useState(false);

  async function confirm() {
    setBusy(true);
    setError('');
    try {
      await onConfirm(tickets);
    } catch (e) {
      setError((e as Error).message);
      setBusy(false);
    }
  }

  return (
    <Modal title={event.name} onClose={onClose}>
      <p className="text-sm text-ink/60">{formatDateTime(event.startsAt)} · {event.venue}</p>
      <div className="my-6 flex items-center justify-center gap-6">
        <button type="button" className="btn-ghost text-xl" aria-label="Fewer tickets" disabled={tickets <= 1} onClick={() => setTickets(tickets - 1)}>−</button>
        <output aria-label="Tickets" className="w-16 text-center font-display text-5xl font-bold">{tickets}</output>
        <button type="button" className="btn-ghost text-xl" aria-label="More tickets" disabled={tickets >= event.seatsAvailable} onClick={() => setTickets(tickets + 1)}>+</button>
      </div>
      <div className="mb-4 flex justify-between border-t-2 border-dashed border-ink/15 pt-4 font-bold">
        <span>Total</span>
        <span>{formatPrice(tickets * event.price)}</span>
      </div>
      <ErrorNote message={error} />
      <button type="button" className="btn-primary mt-3 w-full" disabled={busy} onClick={confirm}>
        {busy ? 'Booking…' : 'Confirm booking'}
      </button>
    </Modal>
  );
}
