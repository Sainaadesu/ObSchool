// Teaching-only small cache: never used for authenticated API responses.
export function createTimedCache<T>(ttlMs: number, now: () => number = Date.now) {
  if (!Number.isFinite(ttlMs) || ttlMs < 0) throw new RangeError("TTL must be finite and nonnegative");
  let entries = new Map<string, { value: T; expires: number }>();
  return {
    get(key: string): T | undefined {
      const entry = entries.get(key);
      return entry && entry.expires > now() ? entry.value : undefined;
    },
    set(key: string, value: T): void {
      entries = new Map([...entries, [key, { value, expires: now() + ttlMs }]]);
    },
    invalidate(key: string): void {
      entries = new Map([...entries].filter(([known]) => known !== key));
    },
    clear(): void { entries = new Map(); },
  };
}
