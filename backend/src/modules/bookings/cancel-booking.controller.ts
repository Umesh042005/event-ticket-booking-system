import type { NextFunction, Request, Response } from 'express';
import { ZodError } from 'zod';
import { AppError } from '../../middleware/errorHandler';
import { bookingIdSchema } from './cancel-booking.schema';
import { cancelBooking } from './cancel-booking.service';

export async function cancelBookingController(
  request: Request,
  response: Response,
  next: NextFunction,
) {
  try {
    const bookingId = bookingIdSchema.parse(request.params.id);
    const booking = await cancelBooking(bookingId, request.user!.id);

    response.status(200).json(booking);
  } catch (error) {
    if (error instanceof ZodError) {
      next(new AppError(400, 'Invalid booking ID'));
      return;
    }

    next(error);
  }
}
