/**
 * Standardized API response helpers with strict OWASP security headers & CSRF origin guard.
 */

export function getAllowedOrigins(env) {
  return (env.ALLOWED_ORIGINS || "https://jothiz.com,https://www.jothiz.com")
    .split(",")
    .map((s) => s.trim())
    .filter(Boolean);
}

export function isOriginAllowed(origin, env) {
  if (!origin) return false;
  if (getAllowedOrigins(env).includes(origin)) return true;
  if (
    env.ENVIRONMENT === "development" &&
    /^http:\/\/(localhost|127\.0\.0\.1)(:\d+)?$/.test(origin)
  ) {
    return true;
  }
  return false;
}

export function getCorsOrigin(request, env) {
  const origin = request.headers.get("Origin");
  if (!origin) return null;
  return isOriginAllowed(origin, env) ? origin : null;
}

/**
 * CSRF protection for state-changing requests:
 * if a browser sends an Origin header, it must match an explicitly allowed origin.
 */
export function isValidMutationOrigin(request, env) {
  const method = request.method.toUpperCase();
  if (method === "GET" || method === "HEAD" || method === "OPTIONS") return true;
  const origin = request.headers.get("Origin");
  if (!origin) return true; // Non-browser API clients (curl/tests) do not send Origin
  return isOriginAllowed(origin, env);
}

export function buildSecurityHeaders(request, env, extra = {}) {
  const corsOrigin = getCorsOrigin(request, env);
  const headers = new Headers({
    "Content-Type": "application/json; charset=utf-8",
    "X-Content-Type-Options": "nosniff",
    "X-Frame-Options": "DENY",
    "Referrer-Policy": "strict-origin-when-cross-origin",
    "Permissions-Policy": "camera=(), microphone=(), geolocation=(), payment=()",
    "Strict-Transport-Security": "max-age=31536000; includeSubDomains; preload",
    "Content-Security-Policy": "default-src 'none'; frame-ancestors 'none'; base-uri 'none'",
    "Cache-Control": "no-store",
    ...extra
  });

  if (corsOrigin) {
    headers.set("Access-Control-Allow-Origin", corsOrigin);
    headers.set("Access-Control-Allow-Credentials", "true");
    headers.set("Access-Control-Allow-Methods", "GET, POST, PUT, PATCH, DELETE, OPTIONS");
    headers.set(
      "Access-Control-Allow-Headers",
      "Content-Type, Authorization, Idempotency-Key, X-Requested-With"
    );
    headers.set("Access-Control-Max-Age", "86400");
    headers.set("Vary", "Origin");
  }

  return headers;
}

export function jsonResponse(request, env, data, status = 200, extraHeaders = {}) {
  return new Response(JSON.stringify(data), {
    status,
    headers: buildSecurityHeaders(request, env, extraHeaders)
  });
}

export function errorResponse(request, env, message, status = 400, code = "BAD_REQUEST") {
  return jsonResponse(request, env, { ok: false, error: { code, message } }, status);
}

export function csvResponse(request, env, filename, csvBody) {
  const safeName = filename.replace(/[^a-zA-Z0-9._-]/g, "_");
  return new Response(csvBody, {
    status: 200,
    headers: buildSecurityHeaders(request, env, {
      "Content-Type": "text/csv; charset=utf-8",
      "Content-Disposition": `attachment; filename="${safeName}"`,
      "Cache-Control": "no-store"
    })
  });
}

export function escapeCsvCell(value) {
  const str = value === null || value === undefined ? "" : String(value);
  // Prevent CSV formula injection (=, +, -, @, tab, CR)
  const neutralized = /^[=+\-@\t\r]/.test(str) ? "'" + str : str;
  return `"${neutralized.replace(/"/g, '""')}"`;
}
