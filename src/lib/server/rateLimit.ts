import 'server-only';
import { db } from './db';

/**
 * Fixed-window limiter. The in-memory layer rejects floods on a warm instance without
 * touching the database; the Postgres row keeps the count shared across instances.
 */
const memory = new Map<string, { count: number; resetAt: number }>();

export async function rateLimit(
  key: string,
  limit: number,
  windowSeconds: number
): Promise<{ ok: boolean; retryAfter: number }> {
  const now = Date.now();
  if (memory.size > 5000) memory.clear();

  let local = memory.get(key);
  if (!local || local.resetAt <= now) {
    local = { count: 0, resetAt: now + windowSeconds * 1000 };
    memory.set(key, local);
  }
  local.count += 1;
  if (local.count > limit) {
    return { ok: false, retryAfter: Math.ceil((local.resetAt - now) / 1000) };
  }

  const rows = await db.$queryRaw<{ count: number; resetAt: Date }[]>`
    INSERT INTO "RateLimit" ("key", "count", "resetAt")
    VALUES (${key}, 1, now() + ${windowSeconds}::int * interval '1 second')
    ON CONFLICT ("key") DO UPDATE SET
      "count" = CASE WHEN "RateLimit"."resetAt" <= now() THEN 1 ELSE "RateLimit"."count" + 1 END,
      "resetAt" = CASE WHEN "RateLimit"."resetAt" <= now() THEN EXCLUDED."resetAt" ELSE "RateLimit"."resetAt" END
    RETURNING "count", "resetAt"
  `;
  const row = rows[0];
  if (row.count > limit) {
    return { ok: false, retryAfter: Math.max(1, Math.ceil((row.resetAt.getTime() - now) / 1000)) };
  }
  return { ok: true, retryAfter: 0 };
}
