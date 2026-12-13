import type { NextFunction, Request, Response } from 'express';
import { ZodError } from 'zod';
import { AppError } from '../../middleware/errorHandler';
import { eventIdSchema } from '../events/update-event.schema';
import { createBookingSchema } from './create-booking.schema';
import { createBooking } from './create-booking.service';

export async function createBookingController(
  request: Request,
  response: Response,
  next: NextFunction,
) {
  try {
    const eventId = eventIdSchema.parse(request.params.id);
    const input = createBookingSchema.parse(request.body);
    const booking = await createBooking(request.user!.id, eventId, input);

    response.status(201).json(booking);
  } catch (error) {
    if (error instanceof ZodError) {
      next(new AppError(400, 'Invalid booking data'));
      return;
    }

    next(error);
  }
}
