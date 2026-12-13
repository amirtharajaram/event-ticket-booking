const TOKEN_KEY = 'stubhouse.session';
const BASE = import.meta.env.VITE_API_URL ?? '';

export const session = {
  read: <T>(): T | null => {
    try { return JSON.parse(localStorage.getItem(TOKEN_KEY) ?? 'null'); } catch { return null; }
  },
  write: (value: unknown) => localStorage.setItem(TOKEN_KEY, JSON.stringify(value)),
  clear: () => localStorage.removeItem(TOKEN_KEY),
};

/** Called when the server says the stored session is no longer valid. */
let onExpired = () => {};
export const setSessionExpiredHandler = (handler: () => void) => { onExpired = handler; };

/** Sends an authenticated JSON request and throws the server's message on failure. */
export async function api<T>(path: string, method = 'GET', body?: unknown): Promise<T> {
  const token = session.read<{ token: string }>()?.token;
  const response = await fetch(`${BASE}/api${path}`, {
    method,
    headers: {
      ...(body !== undefined && { 'Content-Type': 'application/json' }),
      ...(token && { Authorization: `Bearer ${token}` }),
    },
    body: body === undefined ? undefined : JSON.stringify(body),
  });
  const data = response.status === 204 ? null : await response.json().catch(() => null);
  if (!response.ok) {
    if (response.status === 401 && token) onExpired();
    throw new Error(data?.error ?? 'Could not reach the server');
  }
  return data as T;
}
