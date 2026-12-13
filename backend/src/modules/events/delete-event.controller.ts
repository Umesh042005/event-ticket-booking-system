import type { NextFunction, Request, Response } from 'express';
import { ZodError } from 'zod';
import { AppError } from '../../middleware/errorHandler';
import { eventIdSchema } from './update-event.schema';
import { deleteEvent } from './delete-event.service';

export async function deleteEventController(
  request: Request,
  response: Response,
  next: NextFunction,
) {
  try {
    const id = eventIdSchema.parse(request.params.id);
    const deleted = await deleteEvent(id);

    if (!deleted) {
      next(new AppError(404, 'Event not found'));
      return;
    }

    response.status(204).send();
  } catch (error) {
    if (error instanceof ZodError) {
      next(new AppError(400, 'Invalid event ID'));
      return;
    }

    next(error);
  }
}
