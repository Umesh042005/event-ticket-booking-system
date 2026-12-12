import type { NextFunction, Request, Response } from 'express';
import { ZodError } from 'zod';
import { AppError } from '../../middleware/errorHandler';
import { createEventSchema } from './create-event.schema';
import { createEvent } from './create-event.service';

export async function createEventController(
  request: Request,
  response: Response,
  next: NextFunction,
) {
  try {
    const input = createEventSchema.parse(request.body);
    const event = await createEvent(input);

    response.status(201).json(event);
  } catch (error) {
    if (error instanceof ZodError) {
      next(new AppError(400, 'Invalid event data'));
      return;
    }

    next(error);
  }
}
