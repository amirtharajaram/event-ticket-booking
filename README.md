# Stubhouse: Event Ticket Booking System

A full-stack app for browsing events and booking tickets. Users register, search
upcoming events, book and cancel tickets. Admins manage events and add seats.

| Layer | Technology |
|---|---|
| API | Node.js, TypeScript, Express, zod |
| Database | SQLite (file-based) via better-sqlite3 |
| Auth | JWT bearer tokens, bcrypt password hashes |
| Frontend | React, TypeScript, Tailwind CSS, Vite |
| Tests | Vitest, Supertest, Testing Library |

## Run it locally

Needs Node.js 20 or newer (developed on Node 22).

**Backend** (terminal 1)

```bash
cd backend
npm install
npm run seed   # creates the demo admin and sample events
npm run dev    # http://localhost:4000
```

**Frontend** (terminal 2)

```bash
cd frontend
npm install
npm run dev    # http://localhost:5173
```

Open http://localhost:5173. Register for a normal account, or log in as the demo
admin: `admin@example.com` / `Admin@12345`. These credentials are for local demos
only. Set `ADMIN_EMAIL` and `ADMIN_PASSWORD` before seeding to choose your own.
Registration can never create an admin.

### Environment variables

| Variable | Default | Purpose |
|---|---|---|
| `PORT` | `4000` | API port |
| `DATABASE_FILE` | `data.db` | SQLite file |
| `JWT_SECRET` | random per start | Required when `NODE_ENV=production`. Without it, logins end when the server restarts |
| `VITE_API_URL` | same origin | Frontend build-time API address |

## Tests

```bash
cd backend  && npm run test:coverage
cd frontend && npm run test:coverage
```

Results are in [test-report/TEST_REPORT.md](test-report/TEST_REPORT.md).

## API

All routes except register and login need `Authorization: Bearer <token>`.

| Method and path | Who | Body or query |
|---|---|---|
| `POST /api/auth/register` | anyone | `name`, `email`, `password` (8 to 72 characters) |
| `POST /api/auth/login` | anyone | `email`, `password` |
| `GET /api/events` | user | |
| `GET /api/events/search` | user | `name`, `venue`, `category`, `from`, `to`, `minPrice`, `maxPrice` |
| `POST /api/events` | admin | `code`, `name`, `venue`, `category`, `startsAt`, `price`, `seatsAvailable` |
| `PUT /api/events/:id` | admin | same as above; `seatsAvailable` optional |
| `DELETE /api/events/:id` | admin | |
| `POST /api/events/:id/book` | user | `{ "tickets": 2 }` |
| `POST /api/events/:id/add-seats` | admin | `{ "seats": 50 }` |
| `GET /api/bookings/me` | user | |
| `POST /api/bookings/:id/cancel` | booking owner | |

`category` is one of `concert`, `conference`, `sports`, `theatre`, `other`.
Errors are returned as `{ "error": "message" }`.

## Design decisions

- **No overselling:** the seat check, decrement and booking record run in one transaction.
- **Exact money:** prices are stored as integer paise.
- **Event codes** are unique among live events, ignoring case.
- **Deleting an event** hides it but keeps booking history. If it has not started,
  its bookings are cancelled.
- **Editing an event** leaves seats alone unless they are sent, so an edit cannot
  overwrite bookings made in the meantime.

## Structure

```text
backend/src    routes (HTTP) -> services (business rules) -> db (SQLite)
backend/tests  API-level tests with an injected clock
frontend/src   pages, components, lib (API client, auth, formatting)
```

## Known limitations

- No pagination or login rate limiting.
- Admins can only manage upcoming events from the UI.
- The token is kept in `localStorage`.
- Not deployed.

## Screenshots

| Log in | Events |
|---|---|
| ![Login](docs/screenshots/01-login.png) | ![Events](docs/screenshots/02-events.png) |

| Book tickets | Search |
|---|---|
| ![Book](docs/screenshots/03-book.png) | ![Search](docs/screenshots/04-search.png) |

| My bookings | Admin |
|---|---|
| ![Bookings](docs/screenshots/05-my-bookings.png) | ![Admin](docs/screenshots/06-admin.png) |

| Duplicate event code | Mobile |
|---|---|
| ![Duplicate code](docs/screenshots/07-duplicate-code.png) | ![Mobile](docs/screenshots/08-mobile.png) |

## My AI Usage

**Tool used:** Claude (Anthropic), working as a coding agent in a cloud workspace.

**How it was used:** I gave Claude the assessment PDF and asked for the complete
project. Claude chose the stack and design, wrote the code, tests and this README,
ran the tests, took the screenshots and made the commits. Each AI commit carries a
`Co-authored-by: Claude` trailer.

**About the history:** the commits were made in a single short automated session.
Backend features were committed as failing tests first, then the implementation.
The config tests and the frontend page-flow tests were written after their code.

**My reflection:** _TODO: write this yourself. What did you review or change, what
did you learn, and how did AI affect your workflow?_

The chat history belongs in [prompts/](prompts/).
