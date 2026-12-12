import { z } from 'zod';

export const createEventSchema = z.object({
  eventCode: z.string().trim().min(1),
  name: z.string().trim().min(1),
  venue: z.string().trim().min(1),
  category: z.string().trim().min(1),
  dateTime: z.coerce.date(),
  ticketPrice: z.coerce.number().positive(),
  totalSeats: z.coerce.number().int().positive(),
});

export type CreateEventInput = z.infer<typeof createEventSchema>;
