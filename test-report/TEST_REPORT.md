# Test report

Generated 13 Dec 2026 15:13 IST with `npm run test:coverage` in each folder.

## Backend

```text

 RUN  v3.2.7 backend
      Coverage enabled with v8

 ✓ tests/events.test.ts > event management > access control > requires a token 322ms
 ✓ tests/events.test.ts > event management > access control > rejects a forged token 281ms
 ✓ tests/events.test.ts > event management > access control > forbids a normal user to create events 278ms
 ✓ tests/events.test.ts > event management > access control > forbids a normal user to update events 277ms
 ✓ tests/events.test.ts > event management > access control > forbids a normal user to delete events 274ms
 ✓ tests/events.test.ts > event management > POST /api/events > creates an event with every required field 274ms
 ✓ tests/events.test.ts > event management > POST /api/events > rejects a duplicate event code, ignoring case 278ms
 ✓ tests/events.test.ts > event management > POST /api/events > rejects an unknown category 278ms
 ✓ tests/events.test.ts > event management > POST /api/events > rejects a negative price 277ms
 ✓ tests/events.test.ts > event management > POST /api/events > rejects a price with fractions of a paisa 278ms
 ✓ tests/events.test.ts > event management > POST /api/events > rejects fractional seats 277ms
 ✓ tests/events.test.ts > event management > POST /api/events > rejects negative seats 279ms
 ✓ tests/events.test.ts > event management > POST /api/events > rejects a blank venue 278ms
 ✓ tests/events.test.ts > event management > POST /api/events > rejects a date without a time zone 277ms
 ✓ tests/events.test.ts > event management > POST /api/events > rejects a date in the past 276ms
 ✓ tests/events.test.ts > event management > GET /api/events > lists only upcoming events, soonest first 282ms
 ✓ tests/events.test.ts > event management > PUT /api/events/:id > updates the details and keeps seats when they are omitted 279ms
 ✓ tests/events.test.ts > event management > PUT /api/events/:id > rejects taking another event code 280ms
 ✓ tests/events.test.ts > event management > PUT /api/events/:id > rejects moving an event into the past 278ms
 ✓ tests/events.test.ts > event management > PUT /api/events/:id > returns 404 for event id 999 277ms
 ✓ tests/events.test.ts > event management > PUT /api/events/:id > returns 404 for event id abc 276ms
 ✓ tests/events.test.ts > event management > DELETE /api/events/:id > removes the event and frees its code 287ms
 ✓ tests/bookings.test.ts > booking tickets and adding seats > records the booking and reduces the seats available 312ms
 ✓ tests/bookings.test.ts > booking tickets and adding seats > allows booking the last seat, then reports sold out 282ms
 ✓ tests/bookings.test.ts > booking tickets and adding seats > rejects a ticket count of 0 without touching seats 277ms
 ✓ tests/bookings.test.ts > booking tickets and adding seats > rejects a ticket count of -2 without touching seats 276ms
 ✓ tests/bookings.test.ts > booking tickets and adding seats > rejects a ticket count of 1.5 without touching seats 279ms
 ✓ tests/bookings.test.ts > booking tickets and adding seats > rejects a ticket count of 2 without touching seats 281ms
 ✓ tests/bookings.test.ts > booking tickets and adding seats > rejects a ticket count of null without touching seats 281ms
 ✓ tests/bookings.test.ts > booking tickets and adding seats > rejects a ticket count of undefined without touching seats 281ms
 ✓ tests/bookings.test.ts > booking tickets and adding seats > rejects more tickets than are available without touching seats 281ms
 ✓ tests/bookings.test.ts > booking tickets and adding seats > refuses to book once the event has started (2030-06-01T18:00:00.000Z) 281ms
 ✓ tests/bookings.test.ts > booking tickets and adding seats > refuses to book once the event has started (2030-07-01T00:00:00.000Z) 279ms
 ✓ tests/bookings.test.ts > booking tickets and adding seats > returns 404 for an unknown event 278ms
 ✓ tests/bookings.test.ts > booking tickets and adding seats > never oversells under simultaneous requests 290ms
 ✓ tests/bookings.test.ts > booking tickets and adding seats > lets an admin add seats 277ms
 ✓ tests/bookings.test.ts > booking tickets and adding seats > rejects adding 0 seats 290ms
 ✓ tests/bookings.test.ts > booking tickets and adding seats > rejects adding -1 seats 285ms
 ✓ tests/bookings.test.ts > booking tickets and adding seats > rejects adding 2.5 seats 286ms
 ✓ tests/bookings.test.ts > booking tickets and adding seats > rejects adding 5 seats 284ms
 ✓ tests/bookings.test.ts > booking tickets and adding seats > forbids a normal user to add seats 271ms
 ✓ tests/myBookings.test.ts > my bookings and cancellation > shows each user only their own bookings 477ms
 ✓ tests/myBookings.test.ts > my bookings and cancellation > keeps the price paid even if the event price changes 423ms
 ✓ tests/myBookings.test.ts > my bookings and cancellation > cancels a booking and returns its seats 425ms
 ✓ tests/myBookings.test.ts > my bookings and cancellation > cannot cancel twice 419ms
 ✓ tests/myBookings.test.ts > my bookings and cancellation > forbids another user to cancel 415ms
 ✓ tests/myBookings.test.ts > my bookings and cancellation > forbids an admin who did not book to cancel 413ms
 ✓ tests/myBookings.test.ts > my bookings and cancellation > cannot cancel once the event has started 417ms
 ✓ tests/myBookings.test.ts > my bookings and cancellation > returns 404 for an unknown booking 420ms
 ✓ tests/myBookings.test.ts > my bookings and cancellation > cancels outstanding bookings when an upcoming event is deleted, keeping history 434ms
 ✓ tests/myBookings.test.ts > my bookings and cancellation > leaves attended bookings confirmed when a past event is deleted 418ms
 ✓ tests/search.test.ts > GET /api/events/search > filters by partial name, any case 322ms
 ✓ tests/search.test.ts > GET /api/events/search > filters by venue 285ms
 ✓ tests/search.test.ts > GET /api/events/search > filters by category 281ms
 ✓ tests/search.test.ts > GET /api/events/search > filters by date range 283ms
 ✓ tests/search.test.ts > GET /api/events/search > filters by price range, inclusive 281ms
 ✓ tests/search.test.ts > GET /api/events/search > filters by combined filters 278ms
 ✓ tests/search.test.ts > GET /api/events/search > filters by a literal percent sign 280ms
 ✓ tests/search.test.ts > GET /api/events/search > filters by a literal underscore 278ms
 ✓ tests/search.test.ts > GET /api/events/search > filters by blank values are ignored 277ms
 ✓ tests/search.test.ts > GET /api/events/search > never returns past events 269ms
 ✓ tests/search.test.ts > GET /api/events/search > rejects a non-numeric price 281ms
 ✓ tests/search.test.ts > GET /api/events/search > rejects an invalid date 282ms
 ✓ tests/search.test.ts > GET /api/events/search > rejects an inverted price range 281ms
 ✓ tests/search.test.ts > GET /api/events/search > rejects an inverted date range 284ms
 ✓ tests/auth.test.ts > authentication > registers a user and returns a token without exposing the password 123ms
 ✓ tests/auth.test.ts > authentication > never lets a client choose the admin role 74ms
 ✓ tests/auth.test.ts > authentication > rejects a duplicate email regardless of letter case 75ms
 ✓ tests/auth.test.ts > authentication > rejects a missing name 4ms
 ✓ tests/auth.test.ts > authentication > rejects a malformed email 3ms
 ✓ tests/auth.test.ts > authentication > rejects a short password 2ms
 ✓ tests/auth.test.ts > authentication > logs in with correct credentials 147ms
 ✓ tests/auth.test.ts > authentication > gives the same 401 for a wrong password 142ms
 ✓ tests/auth.test.ts > authentication > gives the same 401 for a unknown email 74ms
 ✓ tests/auth.test.ts > authentication > returns a JSON error for a malformed body 4ms
 ✓ tests/config.test.ts > loadConfig > refuses to start in production without a JWT secret 2ms
 ✓ tests/config.test.ts > loadConfig > uses environment values when present 1ms
 ✓ tests/config.test.ts > loadConfig > generates a random development secret 0ms

 Test Files  6 passed (6)
      Tests  78 passed (78)
   Start at  15:13:14
   Duration  22.42s (transform 129ms, setup 0ms, collect 870ms, tests 20.42s, environment 1ms, prepare 338ms)

 % Coverage report from v8
-------------------|---------|----------|---------|---------|-------------------
File               | % Stmts | % Branch | % Funcs | % Lines | Uncovered Line #s 
-------------------|---------|----------|---------|---------|-------------------
All files          |    99.2 |    98.38 |     100 |    99.2 |                   
 src               |     100 |    96.77 |     100 |     100 |                   
  app.ts           |     100 |      100 |     100 |     100 |                   
  config.ts        |     100 |      100 |     100 |     100 |                   
  db.ts            |     100 |      100 |     100 |     100 |                   
  errors.ts        |     100 |      100 |     100 |     100 |                   
  schemas.ts       |     100 |      100 |     100 |     100 |                   
  validation.ts    |     100 |       90 |     100 |     100 | 6                 
 src/middleware    |   91.42 |    94.11 |     100 |   91.42 |                   
  auth.ts          |     100 |      100 |     100 |     100 |                   
  errorHandler.ts  |   72.72 |       75 |     100 |   72.72 | 10-12             
 src/routes        |     100 |      100 |     100 |     100 |                   
  auth.ts          |     100 |      100 |     100 |     100 |                   
  bookings.ts      |     100 |      100 |     100 |     100 |                   
  events.ts        |     100 |      100 |     100 |     100 |                   
 src/services      |     100 |      100 |     100 |     100 |                   
  authService.ts   |     100 |      100 |     100 |     100 |                   
  ...ingService.ts |     100 |      100 |     100 |     100 |                   
  eventService.ts  |     100 |      100 |     100 |     100 |                   
-------------------|---------|----------|---------|---------|-------------------
```

## Frontend

```text

 RUN  v3.2.7 frontend
      Coverage enabled with v8

 ✓ tests/app.test.tsx > app flows > shows a login error from the server 153ms
 ✓ tests/app.test.tsx > app flows > registers a new account 117ms
 ✓ tests/app.test.tsx > app flows > searches with the chosen filters and hides admin tools from users 130ms
 ✓ tests/app.test.tsx > app flows > books tickets 106ms
 ✓ tests/app.test.tsx > app flows > cancels a booking 94ms
 ✓ tests/app.test.tsx > app flows > logs out when the session expires 74ms
 ✓ tests/app.test.tsx > app flows > lets an admin add seats, edit and delete 179ms
 ✓ tests/app.test.tsx > app flows > lets an admin create an event and shows a duplicate code error 245ms
 ✓ tests/BookDialog.test.tsx > BookDialog > limits tickets to the seats available and confirms the chosen number 110ms
 ✓ tests/BookDialog.test.tsx > BookDialog > shows the server error 24ms
 ✓ tests/EventCard.test.tsx > EventCard > books an available event 83ms
 ✓ tests/EventCard.test.tsx > EventCard > disables booking when sold out 8ms
 ✓ tests/EventCard.test.tsx > EventCard > disables booking once the event has started 6ms
 ✓ tests/BookingCard.test.tsx > BookingCard > offers cancellation for an upcoming confirmed booking 57ms
 ✓ tests/BookingCard.test.tsx > BookingCard > hides it for a cancelled booking 3ms
 ✓ tests/BookingCard.test.tsx > BookingCard > hides it once the event has started 3ms

 Test Files  4 passed (4)
      Tests  16 passed (16)
   Start at  15:13:37
   Duration  4.19s (transform 155ms, setup 353ms, collect 349ms, tests 1.40s, environment 1.02s, prepare 236ms)

 % Coverage report from v8
-------------------|---------|----------|---------|---------|-------------------
File               | % Stmts | % Branch | % Funcs | % Lines | Uncovered Line #s 
-------------------|---------|----------|---------|---------|-------------------
All files          |   98.92 |    91.46 |   90.56 |   98.92 |                   
 src               |     100 |      100 |     100 |     100 |                   
  App.tsx          |     100 |      100 |     100 |     100 |                   
 src/components    |     100 |    93.75 |      90 |     100 |                   
  ...nControls.tsx |     100 |      100 |     100 |     100 |                   
  BookDialog.tsx   |     100 |      100 |      75 |     100 |                   
  BookingCard.tsx  |     100 |      100 |     100 |     100 |                   
  ErrorNote.tsx    |     100 |      100 |     100 |     100 |                   
  EventCard.tsx    |     100 |       90 |     100 |     100 | 41                
  EventForm.tsx    |     100 |      100 |     100 |     100 |                   
  Modal.tsx        |     100 |       80 |     100 |     100 | 5                 
  SearchBar.tsx    |     100 |    81.81 |      75 |     100 | 10-11             
 src/lib           |     100 |     87.5 |   92.85 |     100 |                   
  api.ts           |     100 |    83.33 |   83.33 |     100 | 6,27,30           
  auth.tsx         |     100 |       90 |     100 |     100 | 31                
  format.ts        |     100 |      100 |     100 |     100 |                   
  types.ts         |     100 |      100 |     100 |     100 |                   
 src/pages         |   96.93 |    90.16 |   88.23 |   96.93 |                   
  AuthPage.tsx     |     100 |    94.11 |     100 |     100 | 38                
  BookingsPage.tsx |      90 |       75 |     100 |      90 | 21-22,32          
  EventsPage.tsx   |   97.82 |    93.75 |   81.81 |   97.82 | 40-41             
-------------------|---------|----------|---------|---------|-------------------
```
