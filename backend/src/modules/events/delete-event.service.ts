import { prisma } from '../../lib/prisma';

export async function deleteEvent(id: number) {
  const existingEvent = await prisma.event.findUnique({
    where: { id },
    select: { id: true },
  });

  if (!existingEvent) {
    return false;
  }

  await prisma.event.delete({ where: { id } });
  return true;
}
