import { Router } from 'express';
import { authenticate } from '../middleware/authenticate';
import { cancelBookingController } from '../modules/bookings/cancel-booking.controller';
import { myBookingsController } from '../modules/bookings/my-bookings.controller';

export const bookingsRouter = Router();

bookingsRouter.get('/bookings/me', authenticate, myBookingsController);
bookingsRouter.post('/bookings/:id/cancel', authenticate, cancelBookingController);
