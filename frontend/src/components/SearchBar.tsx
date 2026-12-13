import type { FormEvent } from 'react';
import { CATEGORIES } from '../lib/types';

/** Turns the form into query parameters; dates cover whole local days. */
function toQuery(form: HTMLFormElement): string {
  const query = new URLSearchParams();
  new FormData(form).forEach((raw, key) => {
    let value = String(raw).trim();
    if (!value) return;
    if (key === 'from') value = new Date(`${value}T00:00:00`).toISOString();
    if (key === 'to') value = new Date(`${value}T23:59:59.999`).toISOString();
    query.set(key, value);
  });
  return query.toString();
}

export function SearchBar({ onSearch }: { onSearch: (query: string) => void }) {
  function submit(e: FormEvent<HTMLFormElement>) {
    e.preventDefault();
    onSearch(toQuery(e.currentTarget));
  }

  return (
    <form onSubmit={submit} onReset={() => onSearch('')} className="card grid grid-cols-2 gap-3 p-4 md:grid-cols-4">
      <label className="label">Name<input className="input" name="name" placeholder="Any event" /></label>
      <label className="label">Venue<input className="input" name="venue" placeholder="Anywhere" /></label>
      <label className="label">Category
        <select className="input" name="category">
          <option value="">All</option>
          {CATEGORIES.map((c) => <option key={c}>{c}</option>)}
        </select>
      </label>
      <div className="grid grid-cols-2 gap-2">
        <label className="label">Min ₹<input className="input" type="number" min="0" name="minPrice" /></label>
        <label className="label">Max ₹<input className="input" type="number" min="0" name="maxPrice" /></label>
      </div>
      <label className="label">From<input className="input" type="date" name="from" /></label>
      <label className="label">To<input className="input" type="date" name="to" /></label>
      <div className="col-span-2 flex items-end justify-end gap-2">
        <button type="reset" className="btn-ghost">Clear</button>
        <button className="btn-primary">Search</button>
      </div>
    </form>
  );
}
