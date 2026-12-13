import { Router } from 'express';
import type { AppDeps } from '../app';
import { currentUser, requireAdmin, requireAuth } from '../middleware/auth';
import { addSeatsSchema, bookSchema, eventSchema, eventUpdateSchema, searchSchema } from '../schemas';
import { bookTickets } from '../services/bookingService';
import { addSeats, createEvent, deleteEvent, listUpcomingEvents, searchEvents, updateEvent } from '../services/eventService';
import { parse, parseId } from '../validation';

export function eventRoutes(deps: AppDeps): Router {
  const { db, clock } = deps;
  const router = Router();
  router.use(requireAuth(deps));

  router.get('/', (_req, res) => {
    res.json(listUpcomingEvents(db, clock()));
  });

  router.get('/search', (req, res) => {
    // Empty form fields arrive as "", which means "no filter".
    const query = Object.fromEntries(Object.entries(req.query).filter(([, value]) => value !== ''));
    res.json(searchEvents(db, parse(searchSchema, query), clock()));
  });

  router.post('/', requireAdmin, (req, res) => {
    res.status(201).json(createEvent(db, parse(eventSchema, req.body), clock()));
  });

  router.put('/:id', requireAdmin, (req, res) => {
    const id = parseId(req.params.id);
    res.json(updateEvent(db, id, parse(eventUpdateSchema, req.body), clock()));
  });

  router.delete('/:id', requireAdmin, (req, res) => {
    deleteEvent(db, parseId(req.params.id), clock());
    res.status(204).end();
  });

  router.post('/:id/book', (req, res) => {
    const id = parseId(req.params.id);
    const { tickets } = parse(bookSchema, req.body);
    res.status(201).json(bookTickets(db, currentUser(res).id, id, tickets, clock()));
  });

  router.post('/:id/add-seats', requireAdmin, (req, res) => {
    const id = parseId(req.params.id);
    res.json(addSeats(db, id, parse(addSeatsSchema, req.body).seats));
  });

  return router;
}
