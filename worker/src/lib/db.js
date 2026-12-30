/**
 * D1 database helpers: audit logging and atomic rate limiting.
 */

import { getIpPrefix } from "./crypto.js";

export async function writeAuditLog(env, request, { actorUserId = null, action, entityType, entityId = null, summary }) {
  try {
    await env.DB.prepare(
      `INSERT INTO audit_logs (actor_user_id, action, entity_type, entity_id, summary, ip_prefix)
       VALUES (?, ?, ?, ?, ?, ?)`
    )
      .bind(
        actorUserId,
        String(action).slice(0, 80),
        String(entityType).slice(0, 60),
        entityId === null ? null : String(entityId).slice(0, 80),
        String(summary).slice(0, 300),
        getIpPrefix(request)
      )
      .run();
  } catch {
    // Non-fatal: avoid breaking primary flow, log minimal info
    console.error("audit_log_failed", action);
  }
}

/**
 * Atomic fixed-window rate limiter backed by Cloudflare D1.
 * Uses INSERT ... ON CONFLICT DO UPDATE ... RETURNING to prevent concurrent bypass races.
 * Set failClosed=true on authentication/sensitive endpoints.
 */
export async function checkRateLimit(env, request, scope, maxRequests, windowSeconds, options = {}) {
  const { failClosed = false } = options;
  const ipPrefix = getIpPrefix(request);
  const nowSec = Math.floor(Date.now() / 1000);
  const windowStart = Math.floor(nowSec / windowSeconds) * windowSeconds;
  const bucketKey = `${scope}:${ipPrefix}:${windowStart}`;

  try {
    const row = await env.DB.prepare(
      `INSERT INTO rate_limits (bucket_key, count, window_start)
       VALUES (?, 1, ?)
       ON CONFLICT(bucket_key) DO UPDATE SET count = count + 1
       RETURNING count`
    )
      .bind(bucketKey, windowStart)
      .first();

    const count = Number(row?.count || 1);

    // Opportunistic cleanup of old buckets (low cost)
    if (nowSec % 20 === 0) {
      await env.DB.prepare("DELETE FROM rate_limits WHERE window_start < ?")
        .bind(nowSec - 7200)
        .run();
    }

    if (count > maxRequests) {
      return { allowed: false, remaining: 0 };
    }
    return { allowed: true, remaining: Math.max(0, maxRequests - count) };
  } catch {
    console.error("rate_limit_error", scope);
    return failClosed ? { allowed: false, remaining: 0 } : { allowed: true, remaining: 1 };
  }
}
