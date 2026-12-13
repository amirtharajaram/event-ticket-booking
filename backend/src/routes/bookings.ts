import { Router } from 'express';
import type { AppDeps } from '../app';
import { currentUser, requireAuth } from '../middleware/auth';
import { cancelBooking, listBookings } from '../services/bookingService';
import { parseId } from '../validation';

export function bookingRoutes(deps: AppDeps): Router {
  const { db, clock } = deps;
  const router = Router();
  router.use(requireAuth(deps));

  router.get('/me', (_req, res) => {
    res.json(listBookings(db, currentUser(res).id));
  });

  router.post('/:id/cancel', (req, res) => {
    res.json(cancelBooking(db, currentUser(res).id, parseId(req.params.id), clock()));
  });

  return router;
}
