/**
 * Cryptographic helpers built exclusively on the Web Crypto API (Workers native).
 */

const enc = new TextEncoder();

export function toHex(bytes) {
  return Array.from(new Uint8Array(bytes))
    .map((b) => b.toString(16).padStart(2, "0"))
    .join("");
}

export function fromHex(hex) {
  if (typeof hex !== "string" || hex.length % 2 !== 0 || !/^[0-9a-fA-F]+$/.test(hex)) {
    throw new Error("Invalid hex input");
  }
  const out = new Uint8Array(hex.length / 2);
  for (let i = 0; i < out.length; i++) {
    out[i] = parseInt(hex.slice(i * 2, i * 2 + 2), 16);
  }
  return out;
}

export function timingSafeEqual(a, b) {
  if (typeof a !== "string" || typeof b !== "string") return false;
  const ba = enc.encode(a);
  const bb = enc.encode(b);
  if (ba.length !== bb.length) return false;
  let diff = 0;
  for (let i = 0; i < ba.length; i++) {
    diff |= ba[i] ^ bb[i];
  }
  return diff === 0;
}

export async function sha256Hex(input) {
  const digest = await crypto.subtle.digest("SHA-256", enc.encode(String(input)));
  return toHex(digest);
}

export function randomTokenHex(byteLength = 32) {
  const bytes = new Uint8Array(byteLength);
  crypto.getRandomValues(bytes);
  return toHex(bytes);
}

export function generateOrderRef() {
  const now = new Date();
  const y = now.getUTCFullYear();
  const m = String(now.getUTCMonth() + 1).padStart(2, "0");
  const d = String(now.getUTCDate()).padStart(2, "0");
  const alphabet = "ABCDEFGHJKLMNPQRSTUVWXYZ23456789"; // Ambiguous chars omitted
  const bytes = new Uint8Array(5);
  crypto.getRandomValues(bytes);
  let suffix = "";
  for (let i = 0; i < bytes.length; i++) {
    suffix += alphabet[bytes[i] % alphabet.length];
  }
  return `JTZ-${y}${m}${d}-${suffix}`;
}

export function getIpPrefix(request) {
  const ip = request.headers.get("CF-Connecting-IP") || "";
  if (!ip) return "unknown";
  if (ip.includes(":")) {
    // IPv6: keep first 3 groups only (privacy-preserving)
    return ip.split(":").slice(0, 3).join(":") + "::";
  }
  // IPv4: keep /24 prefix only
  const parts = ip.split(".");
  return parts.length === 4 ? `${parts[0]}.${parts[1]}.${parts[2]}.0` : "unknown";
}
