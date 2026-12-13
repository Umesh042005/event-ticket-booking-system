import { prisma } from '../../lib/prisma';
import { AppError } from '../../middleware/errorHandler';

export async function cancelBooking(bookingId: number, userId: number) {
  return prisma.$transaction(async (transaction) => {
    const booking = await transaction.booking.findUnique({
      where: { id: bookingId },
      select: {
        userId: true,
        eventId: true,
        tickets: true,
        status: true,
        event: { select: { dateTime: true } },
      },
    });

    if (!booking) {
      throw new AppError(404, 'Booking not found');
    }

    if (booking.userId !== userId) {
      throw new AppError(403, 'You can only cancel your own bookings');
    }

    if (booking.status === 'CANCELLED') {
      throw new AppError(409, 'Booking is already cancelled');
    }

    if (booking.event.dateTime <= new Date()) {
      throw new AppError(400, 'Bookings cannot be cancelled after the event starts');
    }

    const bookingUpdate = await transaction.booking.updateMany({
      where: {
        id: bookingId,
        userId,
        status: 'CONFIRMED',
      },
      data: {
        status: 'CANCELLED',
        cancelledAt: new Date(),
      },
    });

    if (bookingUpdate.count !== 1) {
      throw new AppError(409, 'Booking is already cancelled');
    }

    await transaction.event.update({
      where: { id: booking.eventId },
      data: {
        availableSeats: { increment: booking.tickets },
      },
    });

    return transaction.booking.findUniqueOrThrow({
      where: { id: bookingId },
    });
  });
}
