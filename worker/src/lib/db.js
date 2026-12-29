/**
 * D1 database helpers: audit logging and lightweight rate limiting.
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
  } catch (err) {
    // Non-fatal: avoid breaking primary flow, log minimal info
    console.error("audit_log_failed", action);
  }
}

/**
 * Fixed-window rate limiter backed by Cloudflare D1.
 * Returns { allowed: boolean, remaining: number }.
 */
export async function checkRateLimit(env, request, scope, maxRequests, windowSeconds) {
  const ipPrefix = getIpPrefix(request);
  const nowSec = Math.floor(Date.now() / 1000);
  const windowStart = Math.floor(nowSec / windowSeconds) * windowSeconds;
  const bucketKey = `${scope}:${ipPrefix}:${windowStart}`;

  try {
    const existing = await env.DB.prepare(
      "SELECT count FROM rate_limits WHERE bucket_key = ?"
    )
      .bind(bucketKey)
      .first();

    if (!existing) {
      await env.DB.prepare(
        "INSERT INTO rate_limits (bucket_key, count, window_start) VALUES (?, 1, ?)"
      )
        .bind(bucketKey, windowStart)
        .run();
      // Opportunistic cleanup of old buckets (low cost)
      if (nowSec % 20 === 0) {
        await env.DB.prepare("DELETE FROM rate_limits WHERE window_start < ?")
          .bind(nowSec - 3600)
          .run();
      }
      return { allowed: true, remaining: maxRequests - 1 };
    }

    if (existing.count >= maxRequests) {
      return { allowed: false, remaining: 0 };
    }

    await env.DB.prepare(
      "UPDATE rate_limits SET count = count + 1 WHERE bucket_key = ?"
    )
      .bind(bucketKey)
      .run();

    return { allowed: true, remaining: Math.max(0, maxRequests - existing.count - 1) };
  } catch {
    // Fail open only on transient DB limiter errors so legitimate orders aren't dropped
    return { allowed: true, remaining: 1 };
  }
}
