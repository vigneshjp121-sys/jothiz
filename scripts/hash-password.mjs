#!/usr/bin/env node
/**
 * Generate a secure PBKDF2-SHA256 admin password hash and SQL snippet for D1.
 * Usage: node scripts/hash-password.mjs "owner@jothiz.com" "Owner Name" "StrongPass!123" owner
 */
import { webcrypto } from "node:crypto";

const [email, fullName, password, role = "owner"] = process.argv.slice(2);
if (!email || !fullName || !password || password.length < 10) {
  console.error('Usage: node scripts/hash-password.mjs <email> "<Full Name>" "<Password min 10 chars>" [owner|admin|staff|editor]');
  process.exit(1);
}
if (!["owner", "admin", "staff", "editor"].includes(role)) {
  console.error("Invalid role. Allowed: owner, admin, staff, editor");
  process.exit(1);
}

const enc = new TextEncoder();
const salt = new Uint8Array(16);
webcrypto.getRandomValues(salt);
const key = await webcrypto.subtle.importKey("raw", enc.encode(password), "PBKDF2", false, ["deriveBits"]);
const bits = await webcrypto.subtle.deriveBits(
  { name: "PBKDF2", hash: "SHA-256", salt, iterations: 100000 },
  key,
  256
);
const hex = (buf) => Array.from(new Uint8Array(buf)).map((b) => b.toString(16).padStart(2, "0")).join("");
const hash = `pbkdf2_sha256$100000$${hex(salt)}$${hex(bits)}`;
const esc = (s) => s.replace(/'/g, "''");

console.log("\n-- Run this via: npx wrangler d1 execute jothiz-db --remote --command=\"...\"");
console.log(
  `INSERT INTO users (email, full_name, password_hash, role, is_active) VALUES ('${esc(email)}', '${esc(fullName)}', '${hash}', '${role}', 1);`
);
console.log("\n-- Do NOT commit this output or password to Git.");
