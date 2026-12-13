import { z } from 'zod';

const optionalText = z.string().trim().min(1).optional();
const optionalDate = z.coerce.date().optional();
const optionalPrice = z.coerce.number().finite().nonnegative().optional();

export const searchEventsSchema = z.object({
  name: optionalText,
  venue: optionalText,
  category: optionalText,
  fromDate: optionalDate,
  toDate: optionalDate,
  minPrice: optionalPrice,
  maxPrice: optionalPrice,
});

export type SearchEventsInput = z.infer<typeof searchEventsSchema>;
