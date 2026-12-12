import { Router } from 'express';
import { authenticate } from '../middleware/authenticate';
import { authorize } from '../middleware/authorize';
import { createEventController } from '../modules/events/create-event.controller';
import { listEventsController } from '../modules/events/list-events.controller';

export const eventsRouter = Router();

eventsRouter.post('/events', authenticate, authorize('ADMIN'), createEventController);
eventsRouter.get('/events', authenticate, listEventsController);
