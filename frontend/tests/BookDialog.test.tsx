import { render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { describe, expect, it, vi } from 'vitest';
import { BookDialog } from '../src/components/BookDialog';

const event = {
  id: 1, code: 'ROCK-01', name: 'Rock Night', venue: 'City Arena', category: 'concert' as const,
  startsAt: '2999-01-01T18:00:00.000Z', price: 500, seatsAvailable: 2,
};

describe('BookDialog', () => {
  it('limits tickets to the seats available and confirms the chosen number', async () => {
    const onConfirm = vi.fn().mockResolvedValue(undefined);
    render(<BookDialog event={event} onConfirm={onConfirm} onClose={vi.fn()} />);
    const more = screen.getByRole('button', { name: 'More tickets' });

    await userEvent.click(more);
    expect(more).toBeDisabled();
    await userEvent.click(screen.getByRole('button', { name: /confirm/i }));

    expect(onConfirm).toHaveBeenCalledWith(2);
  });

  it('shows the server error', async () => {
    const onConfirm = vi.fn().mockRejectedValue(new Error('Only 0 seat(s) are available'));
    render(<BookDialog event={event} onConfirm={onConfirm} onClose={vi.fn()} />);

    await userEvent.click(screen.getByRole('button', { name: /confirm/i }));

    expect(await screen.findByRole('alert')).toHaveTextContent('Only 0 seat');
  });
});
