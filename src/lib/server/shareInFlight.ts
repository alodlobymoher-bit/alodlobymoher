import 'server-only';

/**
 * Lets concurrent callers share one pending call instead of each starting their own. During a
 * build dozens of pages prerender at once; without this each would query the database and the
 * connection pool runs dry. The next call after it settles starts fresh.
 */
export function shareInFlight<T>(fn: () => Promise<T>): () => Promise<T> {
  let pending: Promise<T> | null = null;
  return () => {
    pending ??= fn().finally(() => {
      pending = null;
    });
    return pending;
  };
}
