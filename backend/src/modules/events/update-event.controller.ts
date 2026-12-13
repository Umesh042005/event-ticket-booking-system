import type { NextFunction, Request, Response } from 'express';
import { ZodError } from 'zod';
import { AppError } from '../../middleware/errorHandler';
import { eventIdSchema, updateEventSchema } from './update-event.schema';
import { updateEvent } from './update-event.service';

export async function updateEventController(
  request: Request,
  response: Response,
  next: NextFunction,
) {
  try {
    const id = eventIdSchema.parse(request.params.id);
    const input = updateEventSchema.parse(request.body);
    const event = await updateEvent(id, input);

    if (!event) {
      next(new AppError(404, 'Event not found'));
      return;
    }

    response.status(200).json(event);
  } catch (error) {
    if (error instanceof ZodError) {
      next(new AppError(400, 'Invalid event data'));
      return;
    }

    next(error);
  }
}
