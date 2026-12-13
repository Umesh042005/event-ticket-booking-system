import type { NextFunction, Request, Response } from 'express';
import { ZodError } from 'zod';
import { AppError } from '../../middleware/errorHandler';
import { searchEventsSchema } from './search-events.schema';
import { searchEvents } from './search-events.service';

export async function searchEventsController(
  request: Request,
  response: Response,
  next: NextFunction,
) {
  try {
    const input = searchEventsSchema.parse(request.query);
    const events = await searchEvents(input);

    response.status(200).json(events);
  } catch (error) {
    if (error instanceof ZodError) {
      next(new AppError(400, 'Invalid event search parameters'));
      return;
    }

    next(error);
  }
}
