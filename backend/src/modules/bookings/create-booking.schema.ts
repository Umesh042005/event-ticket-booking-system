import { z } from 'zod';

export const createBookingSchema = z.object({
  tickets: z.coerce.number().int().positive(),
});

export type CreateBookingInput = z.infer<typeof createBookingSchema>;
