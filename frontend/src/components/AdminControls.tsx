import { useState, type FormEvent } from 'react';
import type { Event } from '../lib/types';

interface Props {
  event: Event;
  onEdit: () => void;
  onDelete: () => void;
  onAddSeats: (seats: number) => void;
}

export function AdminControls({ event, onEdit, onDelete, onAddSeats }: Props) {
  const [seats, setSeats] = useState('');

  function submit(e: FormEvent) {
    e.preventDefault();
    onAddSeats(Number(seats));
    setSeats('');
  }

  return (
    <div className="mt-4 space-y-2 border-t border-ink/10 pt-4">
      <form onSubmit={submit} className="flex gap-2">
        <input className="input" type="number" min="1" step="1" required placeholder="Seats to add" aria-label={`Seats to add to ${event.name}`} value={seats} onChange={(e) => setSeats(e.target.value)} />
        <button className="btn-ghost shrink-0">Add seats</button>
      </form>
      <div className="flex gap-2">
        <button type="button" className="btn-ghost flex-1" onClick={onEdit}>Edit</button>
        <button type="button" className="btn-ghost flex-1 text-red-700" onClick={onDelete}>Delete</button>
      </div>
    </div>
  );
}
