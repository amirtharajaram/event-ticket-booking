import { useState, type FormEvent } from 'react';
import { toLocalInput } from '../lib/format';
import { CATEGORIES, type Event } from '../lib/types';
import { ErrorNote } from './ErrorNote';
import { Modal } from './Modal';

interface Props {
  /** The event being edited, or undefined when adding a new one. */
  event?: Event;
  onSave: (values: Record<string, unknown>) => Promise<void>;
  onClose: () => void;
}

export function EventForm({ event, onSave, onClose }: Props) {
  const [error, setError] = useState('');

  async function submit(e: FormEvent<HTMLFormElement>) {
    e.preventDefault();
    const form = Object.fromEntries(new FormData(e.currentTarget)) as Record<string, string>;
    try {
      await onSave({
        ...form,
        startsAt: new Date(form.startsAt).toISOString(),
        price: Number(form.price),
        // Seats are only set on creation; afterwards "Add seats" changes them safely.
        ...(!event && { seatsAvailable: Number(form.seatsAvailable) }),
      });
    } catch (err) {
      setError((err as Error).message);
    }
  }

  return (
    <Modal title={event ? 'Edit event' : 'New event'} onClose={onClose}>
      <form onSubmit={submit} className="grid grid-cols-2 gap-3">
        <label className="label">Event code<input className="input" name="code" required maxLength={30} defaultValue={event?.code} /></label>
        <label className="label">Category
          <select className="input" name="category" defaultValue={event?.category ?? 'concert'}>
            {CATEGORIES.map((c) => <option key={c}>{c}</option>)}
          </select>
        </label>
        <label className="label col-span-2">Name<input className="input" name="name" required maxLength={150} defaultValue={event?.name} /></label>
        <label className="label col-span-2">Venue<input className="input" name="venue" required maxLength={150} defaultValue={event?.venue} /></label>
        <label className="label col-span-2">Date and time<input className="input" type="datetime-local" name="startsAt" required defaultValue={event && toLocalInput(event.startsAt)} /></label>
        <label className="label">Price (₹)<input className="input" type="number" name="price" required min="0" step="0.01" defaultValue={event?.price} /></label>
        {!event && <label className="label">Seats<input className="input" type="number" name="seatsAvailable" required min="0" step="1" /></label>}
        <div className="col-span-2 space-y-3">
          <ErrorNote message={error} />
          <button className="btn-primary w-full">{event ? 'Save changes' : 'Create event'}</button>
        </div>
      </form>
    </Modal>
  );
}
