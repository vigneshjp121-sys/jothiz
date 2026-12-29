#!/usr/bin/env node
/**
 * Builds a clean, production-ready `dist/` directory for Cloudflare Pages.
 * Excludes worker source, migrations, docs, tests, scripts, and unused marketing images.
 * Usage: node scripts/build.mjs
 */
import fs from "node:fs";
import path from "node:path";

const ROOT = process.cwd();
const DIST = path.join(ROOT, "dist");

const PUBLIC_FILES = [
  "index.html",
  "country-sugar.html",
  "retail.html",
  "wholesale.html",
  "about-us.html",
  "delivery-policy.html",
  "privacy-policy.html",
  "terms.html",
  "contact.html",
  "404.html",
  "config.js",
  "analytics.js",
  "app.js",
  "secure-form.js",
  "styles.css",
  "robots.txt",
  "sitemap.xml",
  "_headers",
  "_redirects",
  "jothiz_logo.png"
];

const PUBLIC_DIRS = ["blog", "admin"];

function minifyCss(css) {
  return css
    .replace(/\/\*[\s\S]*?\*\//g, "")
    .replace(/\s{2,}/g, " ")
    .replace(/\s*([{}:;,>~])\s*/g, "$1")
    .replace(/;}/g, "}")
    .trim();
}

fs.rmSync(DIST, { recursive: true, force: true });
fs.mkdirSync(DIST, { recursive: true });

for (const file of PUBLIC_FILES) {
  const src = path.join(ROOT, file);
  if (!fs.existsSync(src)) {
    console.warn(`[warn] Missing file skipped: ${file}`);
    continue;
  }
  const dest = path.join(DIST, file);
  if (file.endsWith(".css")) {
    fs.writeFileSync(dest, minifyCss(fs.readFileSync(src, "utf8")));
  } else {
    fs.copyFileSync(src, dest);
  }
}

for (const dir of PUBLIC_DIRS) {
  const srcDir = path.join(ROOT, dir);
  if (!fs.existsSync(srcDir)) continue;
  const destDir = path.join(DIST, dir);
  fs.mkdirSync(destDir, { recursive: true });
  for (const entry of fs.readdirSync(srcDir, { withFileTypes: true })) {
    const src = path.join(srcDir, entry.name);
    const dest = path.join(destDir, entry.name);
    if (entry.isFile()) {
      if (entry.name.endsWith(".css")) {
        fs.writeFileSync(dest, minifyCss(fs.readFileSync(src, "utf8")));
      } else {
        fs.copyFileSync(src, dest);
      }
    }
  }
}

// Copy images EXCEPT images/marketing (raw social media assets)
const imgSrc = path.join(ROOT, "images");
const imgDest = path.join(DIST, "images");
fs.mkdirSync(imgDest, { recursive: true });
for (const entry of fs.readdirSync(imgSrc, { withFileTypes: true })) {
  if (entry.isFile()) {
    fs.copyFileSync(path.join(imgSrc, entry.name), path.join(imgDest, entry.name));
  }
}

console.log(`Built clean Cloudflare Pages output in ${DIST}`);
