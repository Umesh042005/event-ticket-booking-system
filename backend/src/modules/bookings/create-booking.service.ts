import { prisma } from '../../lib/prisma';
import { AppError } from '../../middleware/errorHandler';
import type { CreateBookingInput } from './create-booking.schema';

export async function createBooking(
  userId: number,
  eventId: number,
  input: CreateBookingInput,
) {
  return prisma.$transaction(async (transaction) => {
    const now = new Date();
    const event = await transaction.event.findUnique({
      where: { id: eventId },
      select: { dateTime: true, ticketPrice: true },
    });

    if (!event) {
      throw new AppError(404, 'Event not found');
    }

    if (event.dateTime <= now) {
      throw new AppError(400, 'Past events cannot be booked');
    }

    const seatUpdate = await transaction.event.updateMany({
      where: {
        id: eventId,
        dateTime: { gt: now },
        availableSeats: { gte: input.tickets },
      },
      data: {
        availableSeats: { decrement: input.tickets },
      },
    });

    if (seatUpdate.count !== 1) {
      throw new AppError(409, 'Insufficient seats available');
    }

    return transaction.booking.create({
      data: {
        userId,
        eventId,
        tickets: input.tickets,
        totalPrice: event.ticketPrice.mul(input.tickets),
        status: 'CONFIRMED',
      },
    });
  });
}
