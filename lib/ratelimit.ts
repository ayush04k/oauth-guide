// In-memory sliding window. Per server instance only; see README limitations.
const hits = new Map<string, number[]>();
const WINDOW_MS = 60 * 60 * 1000;

export function allow(key: string, limit: number, now = Date.now()): boolean {
  if (hits.size > 5000) {
    for (const [k, times] of hits) if (times.every((t) => now - t >= WINDOW_MS)) hits.delete(k);
  }
  const recent = (hits.get(key) ?? []).filter((t) => now - t < WINDOW_MS);
  const ok = recent.length < limit;
  if (ok) recent.push(now);
  hits.set(key, recent);
  return ok;
}
