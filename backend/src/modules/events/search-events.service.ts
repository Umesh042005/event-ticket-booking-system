import { prisma } from '../../lib/prisma';
import type { SearchEventsInput } from './search-events.schema';

export function searchEvents(input: SearchEventsInput) {
  return prisma.event.findMany({
    where: {
      dateTime: {
        gt: new Date(),
        ...(input.fromDate ? { gte: input.fromDate } : {}),
        ...(input.toDate ? { lte: input.toDate } : {}),
      },
      ...(input.name
        ? { name: { contains: input.name, mode: 'insensitive' as const } }
        : {}),
      ...(input.venue
        ? { venue: { contains: input.venue, mode: 'insensitive' as const } }
        : {}),
      ...(input.category
        ? { category: { contains: input.category, mode: 'insensitive' as const } }
        : {}),
      ...(input.minPrice !== undefined || input.maxPrice !== undefined
        ? {
            ticketPrice: {
              ...(input.minPrice !== undefined ? { gte: input.minPrice } : {}),
              ...(input.maxPrice !== undefined ? { lte: input.maxPrice } : {}),
            },
          }
        : {}),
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
