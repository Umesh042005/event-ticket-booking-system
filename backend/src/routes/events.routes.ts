import { Router } from 'express';
import { authenticate } from '../middleware/authenticate';
import { authorize } from '../middleware/authorize';
import { createEventController } from '../modules/events/create-event.controller';

export const eventsRouter = Router();

eventsRouter.post('/events', authenticate, authorize('ADMIN'), createEventController);
