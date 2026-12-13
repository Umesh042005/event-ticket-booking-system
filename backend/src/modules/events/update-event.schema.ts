import { z } from 'zod';

export const eventIdSchema = z.coerce.number().int().positive();

export const updateEventSchema = z.object({
  eventCode: z.string().trim().min(1),
  name: z.string().trim().min(1),
  venue: z.string().trim().min(1),
  category: z.string().trim().min(1),
  dateTime: z.coerce.date(),
  ticketPrice: z.coerce.number().positive(),
});

export type UpdateEventInput = z.infer<typeof updateEventSchema>;
