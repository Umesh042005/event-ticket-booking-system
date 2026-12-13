import { prisma } from '../../lib/prisma';

export function getMyBookings(userId: number) {
  return prisma.booking.findMany({
    where: { userId },
    orderBy: { bookedAt: 'desc' },
    select: {
      id: true,
      userId: true,
      eventId: true,
      tickets: true,
      totalPrice: true,
      bookedAt: true,
      status: true,
      event: {
        select: {
          id: true,
          eventCode: true,
          name: true,
          venue: true,
          category: true,
          dateTime: true,
          ticketPrice: true,
          totalSeats: true,
          availableSeats: true,
        },
      },
    },
  });
}
