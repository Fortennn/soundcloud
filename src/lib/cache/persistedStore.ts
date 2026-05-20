/**
 * Tiny wrapper around localStorage with namespace + JSON encoding.
 *
 * We deliberately avoid `electron-store` from the renderer so the same code
 * path works in Vite preview / web builds.
 */

const NS = 'soundwave:v1:';

export function getPersisted<T>(key: string, fallback: T): T {
  if (typeof window === 'undefined') return fallback;
  try {
    const raw = window.localStorage.getItem(NS + key);
    if (!raw) return fallback;
    return JSON.parse(raw) as T;
  } catch {
    return fallback;
  }
}

export function setPersisted<T>(key: string, value: T): void {
  if (typeof window === 'undefined') return;
  try {
    window.localStorage.setItem(NS + key, JSON.stringify(value));
  } catch {
    // ignore quota errors
  }
}

export function removePersisted(key: string): void {
  if (typeof window === 'undefined') return;
  try {
    window.localStorage.removeItem(NS + key);
  } catch {
    // ignore
  }
}
