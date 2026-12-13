import { z } from 'zod';

export const CATEGORIES = ['concert', 'conference', 'sports', 'theatre', 'other'] as const;

const text = (label: string, max = 150) =>
  z.string().trim().min(1, `${label} is required`).max(max);

export const price = z
  .number()
  .min(0)
  .max(10_000_000)
  .refine((value) => Math.abs(value * 100 - Math.round(value * 100)) < 1e-6, 'At most 2 decimal places');

/** ISO-8601 with an explicit zone, normalised to UTC. */
export const instant = z
  .string()
  .datetime({ offset: true, message: 'Use an ISO date-time with a time zone' })
  .transform((value) => new Date(value).toISOString());

export const eventSchema = z.object({
  code: text('Event code', 30).transform((value) => value.toUpperCase()),
  name: text('Name'),
  venue: text('Venue'),
  category: z.enum(CATEGORIES),
  startsAt: instant,
  price,
  seatsAvailable: z.number().int().min(0).max(1_000_000),
});

/** On update, seats may be omitted so an edit cannot overwrite live availability. */
export const eventUpdateSchema = eventSchema.partial({ seatsAvailable: true });

export type EventInput = z.infer<typeof eventSchema>;
export type EventUpdate = z.infer<typeof eventUpdateSchema>;
