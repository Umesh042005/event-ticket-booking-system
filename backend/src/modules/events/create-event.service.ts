import { prisma } from '../../lib/prisma';
import type { CreateEventInput } from './create-event.schema';

export function createEvent(input: CreateEventInput) {
  return prisma.event.create({
    data: {
      eventCode: input.eventCode,
      name: input.name,
      venue: input.venue,
      category: input.category,
      dateTime: input.dateTime,
      ticketPrice: input.ticketPrice,
      totalSeats: input.totalSeats,
      availableSeats: input.totalSeats,
    },
  });
}
