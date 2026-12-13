import { z } from 'zod';
import { AppError } from './errors';

/** Parses untrusted input, turning schema failures into a readable 400. */
export function parse<T extends z.ZodTypeAny>(schema: T, input: unknown): z.infer<T> {
  const result = schema.safeParse(input ?? {});
  if (!result.success) {
    const message = result.error.issues
      .map((issue) => (issue.path.length ? `${issue.path.join('.')}: ${issue.message}` : issue.message))
      .join('; ');
    throw new AppError(400, message);
  }
  return result.data;
}

/** Route ids must be positive integers; anything else cannot exist. */
export function parseId(raw: string): number {
  if (!/^[1-9]\d*$/.test(raw)) throw new AppError(404, 'Not found');
  return Number(raw);
}
