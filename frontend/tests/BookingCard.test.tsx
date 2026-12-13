import { render, screen } from '@testing-library/react';
import { describe, expect, it, vi } from 'vitest';
import { BookingCard } from '../src/components/BookingCard';
import type { Booking } from '../src/lib/types';

const booking = (status: Booking['status'], startsAt: string): Booking => ({
  id: 1, tickets: 2, unitPrice: 500, totalPrice: 1000, status,
  bookedAt: '2030-01-01T00:00:00.000Z',
  event: { id: 1, code: 'ROCK-01', name: 'Rock Night', venue: 'City Arena', startsAt },
});

const cancelButton = (b: Booking) => {
  render(<BookingCard booking={b} onCancel={vi.fn()} />);
  return screen.queryByRole('button', { name: /cancel booking/i });
};

describe('BookingCard', () => {
  it('offers cancellation for an upcoming confirmed booking', () => {
    expect(cancelButton(booking('confirmed', '2999-01-01T00:00:00.000Z'))).toBeInTheDocument();
  });

  it('hides it for a cancelled booking', () => {
    expect(cancelButton(booking('cancelled', '2999-01-01T00:00:00.000Z'))).not.toBeInTheDocument();
  });

  it('hides it once the event has started', () => {
    expect(cancelButton(booking('confirmed', '2000-01-01T00:00:00.000Z'))).not.toBeInTheDocument();
  });
});
