import { render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { describe, expect, it, vi } from 'vitest';
import { EventCard } from '../src/components/EventCard';
import type { Event } from '../src/lib/types';

const event: Event = {
  id: 1, code: 'ROCK-01', name: 'Rock Night', venue: 'City Arena', category: 'concert',
  startsAt: '2999-01-01T18:00:00.000Z', price: 500, seatsAvailable: 3,
};

const renderCard = (overrides: Partial<Event> = {}, onBook = vi.fn()) => {
  render(<EventCard event={{ ...event, ...overrides }} onBook={onBook} />);
  return onBook;
};

describe('EventCard', () => {
  it('books an available event', async () => {
    const onBook = renderCard();
    await userEvent.click(screen.getByRole('button', { name: 'Book' }));
    expect(onBook).toHaveBeenCalledWith(expect.objectContaining({ id: 1 }));
  });

  it('disables booking when sold out', () => {
    renderCard({ seatsAvailable: 0 });
    expect(screen.getByRole('button', { name: 'Sold out' })).toBeDisabled();
  });

  it('disables booking once the event has started', () => {
    renderCard({ startsAt: '2000-01-01T00:00:00.000Z' });
    expect(screen.getByRole('button', { name: 'Started' })).toBeDisabled();
  });
});
