import type { NextFunction, Request, Response } from 'express';
import { ZodError } from 'zod';
import { AppError } from '../../middleware/errorHandler';
import { eventIdSchema } from './update-event.schema';
import { addSeatsSchema } from './add-seats.schema';
import { addSeats } from './add-seats.service';

export async function addSeatsController(
  request: Request,
  response: Response,
  next: NextFunction,
) {
  try {
    const id = eventIdSchema.parse(request.params.id);
    const input = addSeatsSchema.parse(request.body);
    const event = await addSeats(id, input);

    if (!event) {
      next(new AppError(404, 'Event not found'));
      return;
    }

    response.status(200).json(event);
  } catch (error) {
    if (error instanceof ZodError) {
      next(new AppError(400, 'Invalid seat data'));
      return;
    }

    next(error);
  }
}
