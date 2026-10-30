// Per-instance bound on public read work. This supplements the CDN/data cache;
// private and authenticated payloads must never enter it.
export class PublicReadCapacityError extends Error {}
export function publicReadCache({maximum = 128, freshMs = 60_000, staleMs = 300_000, now = Date.now} = {}) {
  if (!Number.isInteger(maximum) || maximum < 1 || freshMs < 0 || staleMs < freshMs) throw new Error('Invalid public cache bounds');
  type Entry = { value?: unknown; loaded?: number; pending?: Promise<unknown>; retryAt?: number; error?: unknown };
  const entries = new Map<string, Entry>();
  return async function read<T>(key: string, load: () => Promise<T>, retryable: (error: unknown) => boolean): Promise<T> {
    let entry = entries.get(key);
    if (!entry) {
      if (entries.size >= maximum) {
        // Never evict active work: otherwise an attacker can defeat coalescing.
        const victim = [...entries].find(([, value]) => !value.pending)?.[0];
        if (victim === undefined) throw new PublicReadCapacityError('Public read capacity exhausted');
        entries.delete(victim);
      }
      entry = {}; entries.set(key, entry);
    }
    const row = entry;
    const usable = () => row.loaded !== undefined && now() - row.loaded <= staleMs;
    if (row.loaded !== undefined && now() - row.loaded < freshMs) return row.value as T;
    if (row.retryAt && now() < row.retryAt) {
      if (usable()) return row.value as T;
      throw row.error;
    }
    if (!row.pending) {
      row.pending = load().then(value => {
        row.value = value; row.loaded = now(); row.retryAt = undefined; row.error = undefined;
        return value;
      }).catch(error => {
        if (retryable(error)) {
          row.retryAt = now() + 60_000; row.error = error;
          if (usable()) return row.value;
        } else { row.value = undefined; row.loaded = undefined; }
        throw error;
      }).finally(() => { row.pending = undefined; });
    }
    return row.pending as Promise<T>;
  };
}
