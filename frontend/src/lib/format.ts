const money = new Intl.NumberFormat('en-IN', { style: 'currency', currency: 'INR', maximumFractionDigits: 2 });
const dateTime = new Intl.DateTimeFormat('en-IN', { dateStyle: 'medium', timeStyle: 'short' });

export const formatPrice = (amount: number) => money.format(amount);
export const formatDateTime = (iso: string) => dateTime.format(new Date(iso));
export const hasStarted = (iso: string) => new Date(iso).getTime() <= Date.now();

/** Converts a stored UTC instant into the local value a datetime-local input expects. */
export function toLocalInput(iso: string): string {
  const date = new Date(iso);
  return new Date(date.getTime() - date.getTimezoneOffset() * 60_000).toISOString().slice(0, 16);
}
