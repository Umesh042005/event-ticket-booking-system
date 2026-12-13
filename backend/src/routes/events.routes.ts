import { Router } from 'express';
import { authenticate } from '../middleware/authenticate';
import { authorize } from '../middleware/authorize';
import { createBookingController } from '../modules/bookings/create-booking.controller';
import { createEventController } from '../modules/events/create-event.controller';
import { addSeatsController } from '../modules/events/add-seats.controller';
import { deleteEventController } from '../modules/events/delete-event.controller';
import { listEventsController } from '../modules/events/list-events.controller';
import { searchEventsController } from '../modules/events/search-events.controller';
import { updateEventController } from '../modules/events/update-event.controller';

export const eventsRouter = Router();

eventsRouter.post('/events', authenticate, authorize('ADMIN'), createEventController);
eventsRouter.get('/events/search', authenticate, searchEventsController);
eventsRouter.post('/events/:id/book', authenticate, createBookingController);
eventsRouter.post('/events/:id/add-seats', authenticate, authorize('ADMIN'), addSeatsController);
eventsRouter.put('/events/:id', authenticate, authorize('ADMIN'), updateEventController);
eventsRouter.delete('/events/:id', authenticate, authorize('ADMIN'), deleteEventController);
eventsRouter.get('/events', authenticate, listEventsController);
