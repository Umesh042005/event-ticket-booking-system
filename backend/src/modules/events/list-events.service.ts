import { prisma } from '../../lib/prisma';

export function listUpcomingEvents() {
  return prisma.event.findMany({
    where: {
      dateTime: { gt: new Date() },
    },
    orderBy: { dateTime: 'asc' },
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
  });
}
