/** Page-level flows against a stubbed API: auth, search, booking, cancelling and admin actions. */
import { render, screen, within } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { MemoryRouter } from 'react-router-dom';
import { beforeEach, describe, expect, it, vi } from 'vitest';
import { App } from '../src/App';
import { AuthProvider } from '../src/lib/auth';

const event = {
  id: 1, code: 'ROCK-01', name: 'Rock Night', venue: 'City Arena', category: 'concert',
  startsAt: '2999-01-01T18:00:00.000Z', price: 500, seatsAvailable: 5,
};
const booking = {
  id: 7, tickets: 2, unitPrice: 500, totalPrice: 1000, status: 'confirmed', bookedAt: '2030-01-01T00:00:00.000Z',
  event: { id: 1, code: 'ROCK-01', name: 'Rock Night', venue: 'City Arena', startsAt: event.startsAt },
};

let calls: string[];
let role: 'user' | 'admin';
let failure: { route: string; status: number; error: string } | null;

beforeEach(() => {
  calls = [];
  role = 'user';
  failure = null;
  vi.stubGlobal('confirm', () => true);
  vi.stubGlobal('fetch', async (url: string, init: { method: string; body?: string }) => {
    const route = `${init.method} ${url}`;
    calls.push(init.body ? `${route} ${init.body}` : route);
    if (failure && route === failure.route) {
      return { ok: false, status: failure.status, json: async () => ({ error: failure!.error }) };
    }
    let data: unknown = {};
    if (url.startsWith('/api/auth/')) data = { token: 't', user: { id: 1, name: 'Priya', email: 'p@x.com', role } };
    else if (url === '/api/bookings/me') data = [booking];
    else if (init.method === 'GET') data = [event];
    return { ok: true, status: 200, json: async () => data };
  });
});

async function logIn() {
  render(<MemoryRouter><AuthProvider><App /></AuthProvider></MemoryRouter>);
  await userEvent.type(screen.getByLabelText('Email'), 'p@x.com');
  await userEvent.type(screen.getByLabelText('Password'), 'Passw0rd!');
  await userEvent.click(screen.getByRole('button', { name: 'Log in' }));
}

const click = (name: string | RegExp) => userEvent.click(screen.getByRole('button', { name }));

describe('app flows', () => {
  it('shows a login error from the server', async () => {
    failure = { route: 'POST /api/auth/login', status: 401, error: 'Invalid email or password' };
    await logIn();
    expect(await screen.findByRole('alert')).toHaveTextContent('Invalid email');
  });

  it('registers a new account', async () => {
    render(<MemoryRouter><AuthProvider><App /></AuthProvider></MemoryRouter>);
    await click(/create an account/i);
    await userEvent.type(screen.getByLabelText('Name'), 'Priya');
    await userEvent.type(screen.getByLabelText('Email'), 'p@x.com');
    await userEvent.type(screen.getByLabelText('Password'), 'Passw0rd!');
    await click('Sign up');
    expect(await screen.findByText('Rock Night')).toBeInTheDocument();
  });

  it('searches with the chosen filters and hides admin tools from users', async () => {
    await logIn();
    await screen.findByText('Rock Night');
    expect(screen.queryByRole('button', { name: '+ Add event' })).not.toBeInTheDocument();

    await userEvent.type(screen.getByLabelText('Name'), 'rock');
    await userEvent.selectOptions(screen.getByLabelText('Category'), 'concert');
    await click('Search');

    expect(calls).toContain('GET /api/events/search?name=rock&category=concert');
  });

  it('books tickets', async () => {
    await logIn();
    await screen.findByText('Rock Night');
    await click('Book');
    await click(/confirm booking/i);

    expect(await screen.findByRole('status')).toHaveTextContent('Booked 1 ticket');
    expect(calls).toContain('POST /api/events/1/book {"tickets":1}');
  });

  it('cancels a booking', async () => {
    await logIn();
    await userEvent.click(await screen.findByRole('link', { name: 'My bookings' }));
    await userEvent.click(await screen.findByRole('button', { name: /cancel booking/i }));

    expect(calls).toContain('POST /api/bookings/7/cancel');
  });

  it('logs out when the session expires', async () => {
    failure = { route: 'GET /api/events', status: 401, error: 'Please log in to continue' };
    await logIn();
    expect(await screen.findByRole('button', { name: 'Log in' })).toBeInTheDocument();
  });

  it('lets an admin add seats, edit and delete', async () => {
    role = 'admin';
    await logIn();
    await userEvent.type(await screen.findByLabelText('Seats to add to Rock Night'), '5');
    await click('Add seats');
    await click('Edit');
    await userEvent.click(within(screen.getByRole('dialog')).getByRole('button', { name: 'Save changes' }));
    await click('Delete');

    expect(calls).toContain('POST /api/events/1/add-seats {"seats":5}');
    expect(calls.some((c) => c.startsWith('PUT /api/events/1 ') && !c.includes('seatsAvailable'))).toBe(true);
    expect(calls).toContain('DELETE /api/events/1');
  });

  it('lets an admin create an event and shows a duplicate code error', async () => {
    role = 'admin';
    failure = { route: 'POST /api/events', status: 409, error: 'An event with event code ROCK-01 already exists' };
    await logIn();
    await userEvent.click(await screen.findByRole('button', { name: '+ Add event' }));
    const dialog = within(screen.getByRole('dialog'));
    await userEvent.type(dialog.getByLabelText('Event code'), 'ROCK-01');
    await userEvent.type(dialog.getByLabelText('Name'), 'Again');
    await userEvent.type(dialog.getByLabelText('Venue'), 'Hall');
    await userEvent.type(dialog.getByLabelText('Date and time'), '2999-02-01T10:00');
    await userEvent.type(dialog.getByLabelText('Price (₹)'), '10');
    await userEvent.type(dialog.getByLabelText('Seats'), '10');
    await userEvent.click(dialog.getByRole('button', { name: 'Create event' }));

    expect(await dialog.findByRole('alert')).toHaveTextContent('already exists');
  });
});
