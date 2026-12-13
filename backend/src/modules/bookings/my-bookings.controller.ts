import type { NextFunction, Request, Response } from 'express';
import { getMyBookings } from './my-bookings.service';

export async function myBookingsController(
  request: Request,
  response: Response,
  next: NextFunction,
) {
  try {
    const bookings = await getMyBookings(request.user!.id);
    response.status(200).json(bookings);
  } catch (error) {
    next(error);
  }
}
