/** Creates a demo admin account and a few upcoming events. Safe to run repeatedly. */
import { loadConfig } from './config';
import { createDatabase } from './db';
import { createUser } from './services/authService';
import { createEvent, listUpcomingEvents } from './services/eventService';

const db = createDatabase(loadConfig().databaseFile);
const email = process.env.ADMIN_EMAIL ?? 'admin@example.com';
const password = process.env.ADMIN_PASSWORD ?? 'Admin@12345';

if (!db.prepare('SELECT 1 FROM users WHERE email = ?').get(email)) {
  createUser(db, { name: 'Admin', email, password }, 'admin');
  console.log(`Admin created: ${email}`);
}

const now = new Date();
const inDays = (days: number) => new Date(now.getTime() + days * 86_400_000).toISOString();
const samples = [
  ['CNC-001', 'Monsoon Strings Live', 'Phoenix Arena, Pune', 'concert', 9, 1499, 240],
  ['CNF-001', 'DevCraft Summit', 'Expo Centre, Bengaluru', 'conference', 21, 2999, 500],
  ['SPT-001', 'Coastal Derby Final', 'Marine Stadium, Mumbai', 'sports', 14, 799, 12],
  ['THR-001', 'The Last Lantern', 'Black Box Theatre, Ahmedabad', 'theatre', 32, 450, 0],
  ['CNC-002', 'Indie Nights Vol. 4', 'The Courtyard, Delhi', 'concert', 45, 650, 120],
  ['OTH-001', 'Street Food Carnival', 'Riverfront, Ahmedabad', 'other', 60, 199, 1000],
] as const;

const existing = new Set(listUpcomingEvents(db, now).map((event) => event.code));
for (const [code, name, venue, category, days, price, seatsAvailable] of samples) {
  if (existing.has(code)) continue;
  createEvent(db, { code, name, venue, category, startsAt: inDays(days), price, seatsAvailable }, now);
}
console.log('Sample events ready');
db.close();
