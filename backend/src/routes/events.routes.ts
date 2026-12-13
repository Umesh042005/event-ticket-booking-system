import { Router } from 'express';
import { authenticate } from '../middleware/authenticate';
import { authorize } from '../middleware/authorize';
import { createEventController } from '../modules/events/create-event.controller';
import { deleteEventController } from '../modules/events/delete-event.controller';
import { listEventsController } from '../modules/events/list-events.controller';
import { searchEventsController } from '../modules/events/search-events.controller';
import { updateEventController } from '../modules/events/update-event.controller';

export const eventsRouter = Router();

eventsRouter.post('/events', authenticate, authorize('ADMIN'), createEventController);
eventsRouter.get('/events/search', authenticate, searchEventsController);
eventsRouter.put('/events/:id', authenticate, authorize('ADMIN'), updateEventController);
eventsRouter.delete('/events/:id', authenticate, authorize('ADMIN'), deleteEventController);
eventsRouter.get('/events', authenticate, listEventsController);
