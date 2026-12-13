import { z } from 'zod';

export const bookingIdSchema = z.coerce.number().int().positive();
