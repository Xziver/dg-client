/**
 * Typed localStorage wrapper with JSON serialization
 */
export const storage = {
  get<T>(key: string, fallback?: T): T | null {
    try {
      const raw = localStorage.getItem(key);
      if (raw === null) return fallback ?? null;
      return JSON.parse(raw) as T;
    } catch {
      return fallback ?? null;
    }
  },

  set<T>(key: string, value: T): void {
    localStorage.setItem(key, JSON.stringify(value));
  },

  remove(key: string): void {
    localStorage.removeItem(key);
  },

  has(key: string): boolean {
    return localStorage.getItem(key) !== null;
  },
};
