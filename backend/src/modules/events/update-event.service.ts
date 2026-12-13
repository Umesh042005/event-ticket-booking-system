import { prisma } from '../../lib/prisma';
import type { UpdateEventInput } from './update-event.schema';

export async function updateEvent(id: number, input: UpdateEventInput) {
  const existingEvent = await prisma.event.findUnique({
    where: { id },
    select: { id: true },
  });

  if (!existingEvent) {
    return null;
  }

  return prisma.event.update({
    where: { id },
    data: {
      eventCode: input.eventCode,
      name: input.name,
      venue: input.venue,
      category: input.category,
      dateTime: input.dateTime,
      ticketPrice: input.ticketPrice,
    },
  });
}
