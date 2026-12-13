import { Router } from 'express';
import type { AppDeps } from '../app';
import { requireAdmin, requireAuth } from '../middleware/auth';
import { eventSchema, eventUpdateSchema, searchSchema } from '../schemas';
import { createEvent, deleteEvent, searchEvents, updateEvent } from '../services/eventService';
import { parse, parseId } from '../validation';

export function eventRoutes(deps: AppDeps): Router {
  const { db, clock } = deps;
  const router = Router();
  router.use(requireAuth(deps));

  router.get('/', (_req, res) => {
    res.json(searchEvents(db, {}, clock()));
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

  return router;
}
