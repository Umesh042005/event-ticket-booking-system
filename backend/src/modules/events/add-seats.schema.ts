import { z } from 'zod';

export const addSeatsSchema = z.object({
  seats: z.coerce.number().int().positive(),
});

export type AddSeatsInput = z.infer<typeof addSeatsSchema>;
