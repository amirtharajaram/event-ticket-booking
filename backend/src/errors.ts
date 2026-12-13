/** An expected failure that maps directly to an HTTP response. */
export class AppError extends Error {
  constructor(readonly status: number, message: string) {
    super(message);
  }
}
