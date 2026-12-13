import { Prisma } from '@prisma/client';
import { prisma } from '../../lib/prisma';
import type { AddSeatsInput } from './add-seats.schema';

export async function addSeats(id: number, input: AddSeatsInput) {
  try {
    return await prisma.event.update({
      where: { id },
      data: {
        totalSeats: { increment: input.seats },
        availableSeats: { increment: input.seats },
      },
    });
  } catch (error) {
    if (error instanceof Prisma.PrismaClientKnownRequestError && error.code === 'P2025') {
      return null;
    }

    throw error;
  }
}
