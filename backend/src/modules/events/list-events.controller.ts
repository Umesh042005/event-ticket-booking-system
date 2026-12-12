import type { NextFunction, Request, Response } from 'express';
import { listUpcomingEvents } from './list-events.service';

export async function listEventsController(
  _request: Request,
  response: Response,
  next: NextFunction,
) {
  try {
    const events = await listUpcomingEvents();
    response.status(200).json(events);
  } catch (error) {
    next(error);
  }
}
