/**
 * Secure Admin Authentication & RBAC (PBKDF2-SHA256 + opaque hashed DB sessions).
 */

import { fromHex, toHex, timingSafeEqual, sha256Hex, randomTokenHex, getIpPrefix } from "./crypto.js";

const enc = new TextEncoder();
const SESSION_COOKIE_NAME = "jothiz_session";
const SESSION_TTL_HOURS = 12;
const PBKDF2_ITERATIONS = 100000;
const MAX_FAILED_ATTEMPTS = 5;
const LOCKOUT_MINUTES = 15;

export const ROLE_RANK = {
  staff: 1,
  editor: 2,
  admin: 3,
  owner: 4
};

export async function hashPassword(password) {
  if (typeof password !== "string" || password.length < 10) {
    throw new Error("Password must be at least 10 characters");
  }
  const salt = new Uint8Array(16);
  crypto.getRandomValues(salt);
  const key = await crypto.subtle.importKey("raw", enc.encode(password), "PBKDF2", false, [
    "deriveBits"
  ]);
  const bits = await crypto.subtle.deriveBits(
    { name: "PBKDF2", hash: "SHA-256", salt, iterations: PBKDF2_ITERATIONS },
    key,
    256
  );
  return `pbkdf2_sha256$${PBKDF2_ITERATIONS}$${toHex(salt)}$${toHex(bits)}`;
}

export async function verifyPassword(password, storedHash) {
  if (typeof password !== "string" || typeof storedHash !== "string") return false;
  const parts = storedHash.split("$");
  if (parts.length !== 4 || parts[0] !== "pbkdf2_sha256") return false;
  const iterations = parseInt(parts[1], 10);
  if (!Number.isInteger(iterations) || iterations < 50000 || iterations > 500000) return false;
  let salt;
  try {
    salt = fromHex(parts[2]);
  } catch {
    return false;
  }
  const key = await crypto.subtle.importKey("raw", enc.encode(password), "PBKDF2", false, [
    "deriveBits"
  ]);
  const bits = await crypto.subtle.deriveBits(
    { name: "PBKDF2", hash: "SHA-256", salt, iterations },
    key,
    256
  );
  return timingSafeEqual(toHex(bits), parts[3]);
}

export function extractSessionToken(request) {
  // Prefer HttpOnly cookie; also allow Bearer header for API testing
  const cookieHeader = request.headers.get("Cookie") || "";
  const match = cookieHeader.match(new RegExp(`(?:^|;\\s*)${SESSION_COOKIE_NAME}=([^;]+)`));
  if (match && match[1]) return match[1].trim();

  const auth = request.headers.get("Authorization") || "";
  if (auth.startsWith("Bearer ")) {
    const token = auth.slice(7).trim();
    if (token.length >= 32) return token;
  }
  return null;
}

function getCookieDomain(env) {
  const domain = (env.SESSION_COOKIE_DOMAIN || "").trim();
  if (!domain || !/^\.?[a-zA-Z0-9.-]+\.[a-zA-Z]{2,}$/.test(domain)) return "";
  return domain;
}

export function buildSessionCookie(token, env) {
  const maxAge = SESSION_TTL_HOURS * 3600;
  const isDev = env.ENVIRONMENT === "development";
  const domain = !isDev ? getCookieDomain(env) : "";
  // When sharing a parent domain (e.g. .jothiz.com for jothiz.com + api.jothiz.com),
  // SameSite=Lax works across subdomains and avoids third-party cookie blocking.
  const sameSite = isDev ? "Lax" : domain ? "Lax" : "None";
  const attrs = [
    `${SESSION_COOKIE_NAME}=${token}`,
    "Path=/",
    domain ? `Domain=${domain}` : "",
    `Max-Age=${maxAge}`,
    "HttpOnly",
    `SameSite=${sameSite}`,
    isDev ? "" : "Secure"
  ].filter(Boolean);
  return attrs.join("; ");
}

export function buildClearSessionCookie(env) {
  const isDev = env.ENVIRONMENT === "development";
  const domain = !isDev ? getCookieDomain(env) : "";
  const sameSite = isDev ? "Lax" : domain ? "Lax" : "None";
  return [
    `${SESSION_COOKIE_NAME}=`,
    "Path=/",
    domain ? `Domain=${domain}` : "",
    "Max-Age=0",
    "HttpOnly",
    `SameSite=${sameSite}`,
    isDev ? "" : "Secure"
  ].filter(Boolean).join("; ");
}

export async function createSession(env, request, userId) {
  const rawToken = randomTokenHex(32);
  const tokenHash = await sha256Hex(rawToken);
  const expiresAt = new Date(Date.now() + SESSION_TTL_HOURS * 3600 * 1000).toISOString();
  const ua = (request.headers.get("User-Agent") || "").slice(0, 200);
  await env.DB.prepare(
    "INSERT INTO sessions (user_id, token_hash, expires_at, ip_prefix, user_agent) VALUES (?, ?, ?, ?, ?)"
  )
    .bind(userId, tokenHash, expiresAt, getIpPrefix(request), ua)
    .run();

  // Opportunistic expired-session hygiene
  env.DB.prepare("DELETE FROM sessions WHERE expires_at <= ?")
    .bind(new Date().toISOString())
    .run()
    .catch(() => {});

  return { rawToken, expiresAt };
}

export async function getAuthenticatedUser(request, env) {
  const rawToken = extractSessionToken(request);
  if (!rawToken) return null;
  const tokenHash = await sha256Hex(rawToken);
  const nowIso = new Date().toISOString();

  const row = await env.DB.prepare(
    `SELECT u.id, u.email, u.full_name, u.role, u.is_active, s.id AS session_id, s.expires_at
     FROM sessions s
     JOIN users u ON u.id = s.user_id
     WHERE s.token_hash = ? AND s.expires_at > ? AND u.is_active = 1
     LIMIT 1`
  )
    .bind(tokenHash, nowIso)
    .first();

  return row || null;
}

export function hasRole(user, allowedRoles) {
  if (!user || !user.role) return false;
  if (Array.isArray(allowedRoles)) {
    return allowedRoles.includes(user.role);
  }
  return (ROLE_RANK[user.role] || 0) >= (ROLE_RANK[allowedRoles] || 99);
}

export async function isAccountLocked(user) {
  if (!user.locked_until) return false;
  return new Date(user.locked_until).getTime() > Date.now();
}

export async function recordFailedLogin(env, user) {
  const attempts = (user.failed_login_attempts || 0) + 1;
  let lockedUntil = null;
  if (attempts >= MAX_FAILED_ATTEMPTS) {
    lockedUntil = new Date(Date.now() + LOCKOUT_MINUTES * 60 * 1000).toISOString();
  }
  await env.DB.prepare(
    "UPDATE users SET failed_login_attempts = ?, locked_until = ?, updated_at = ? WHERE id = ?"
  )
    .bind(attempts, lockedUntil, new Date().toISOString(), user.id)
    .run();
}

export async function clearFailedLogins(env, userId) {
  await env.DB.prepare(
    "UPDATE users SET failed_login_attempts = 0, locked_until = NULL, last_login_at = ?, updated_at = ? WHERE id = ?"
  )
    .bind(new Date().toISOString(), new Date().toISOString(), userId)
    .run();
}
