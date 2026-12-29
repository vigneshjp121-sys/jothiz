/**
 * Strict server-side input validation & sanitization helpers.
 * Never rely on frontend validation for security.
 */

export function cleanText(value, maxLen = 500) {
  if (typeof value !== "string") return "";
  // Strip control characters and angle brackets to neutralize raw HTML injection
  return value
    .replace(/[\u0000-\u0008\u000B\u000C\u000E-\u001F\u007F]/g, "")
    .replace(/[<>]/g, "")
    .trim()
    .slice(0, maxLen);
}

export function cleanMarkdown(value, maxLen = 30000) {
  if (typeof value !== "string") return "";
  return value
    .replace(/[\u0000-\u0008\u000B\u000C\u000E-\u001F\u007F]/g, "")
    .replace(/<\s*script[^>]*>[\s\S]*?<\s*\/\s*script\s*>/gi, "")
    .replace(/on[a-z]+\s*=/gi, "")
    .trim()
    .slice(0, maxLen);
}

export function normalizeIndianPhone(value) {
  if (typeof value !== "string") return "";
  let digits = value.replace(/\D/g, "");
  if (digits.length === 12 && digits.startsWith("91")) digits = digits.slice(2);
  if (digits.length === 11 && digits.startsWith("0")) digits = digits.slice(1);
  return /^[6-9][0-9]{9}$/.test(digits) ? digits : "";
}

export function normalizePincode(value) {
  if (typeof value !== "string") return "";
  const digits = value.replace(/\D/g, "");
  return /^[1-9][0-9]{5}$/.test(digits) ? digits : "";
}

export function normalizeEmail(value) {
  if (typeof value !== "string") return "";
  const email = value.trim().toLowerCase().slice(0, 160);
  if (!email) return "";
  return /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(email) ? email : null;
}

export function normalizeSlug(value) {
  if (typeof value !== "string") return "";
  return value
    .toLowerCase()
    .trim()
    .replace(/[^a-z0-9-]+/g, "-")
    .replace(/-+/g, "-")
    .replace(/^-|-$/g, "")
    .slice(0, 100);
}

export function parsePositiveInt(value, min = 1, max = 100000) {
  const n = Number(value);
  if (!Number.isInteger(n) || n < min || n > max) return null;
  return n;
}

export function parseNonNegativeNumber(value, max = 1000000) {
  const n = Number(value);
  if (!Number.isFinite(n) || n < 0 || n > max) return null;
  return n;
}

export async function readJsonBody(request, maxBytes = 65536) {
  const contentType = request.headers.get("Content-Type") || "";
  if (!contentType.toLowerCase().includes("application/json")) {
    throw new Error("UNSUPPORTED_MEDIA_TYPE");
  }
  const text = await request.text();
  if (text.length > maxBytes) {
    throw new Error("PAYLOAD_TOO_LARGE");
  }
  try {
    const parsed = JSON.parse(text);
    if (!parsed || typeof parsed !== "object" || Array.isArray(parsed)) {
      throw new Error("INVALID_JSON");
    }
    return parsed;
  } catch {
    throw new Error("INVALID_JSON");
  }
}

export async function verifyRecaptchaIfConfigured(token, env) {
  if (!env.RECAPTCHA_SECRET_KEY) {
    return { ok: true, skipped: true };
  }
  if (!token || typeof token !== "string") {
    return { ok: false, reason: "Missing verification token" };
  }
  try {
    const body = new URLSearchParams({
      secret: env.RECAPTCHA_SECRET_KEY,
      response: token
    });
    const resp = await fetch("https://www.google.com/recaptcha/api/siteverify", {
      method: "POST",
      headers: { "Content-Type": "application/x-www-form-urlencoded" },
      body
    });
    const data = await resp.json();
    if (!data.success || (typeof data.score === "number" && data.score < 0.4)) {
      return { ok: false, reason: "Verification failed" };
    }
    return { ok: true, score: data.score };
  } catch {
    return { ok: false, reason: "Verification service unavailable" };
  }
}
