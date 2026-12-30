#!/usr/bin/env node
/**
 * Build-time image optimizer for JOTHIZ static export.
 * Generates WebP and AVIF variants alongside original JPEGs in `public/images/`.
 * Usage: npm run optimize:images
 */
import fs from "node:fs";
import path from "node:path";
import sharp from "sharp";

const IMG_DIR = path.join(process.cwd(), "public", "images");

if (!fs.existsSync(IMG_DIR)) {
  console.error("public/images directory not found.");
  process.exit(1);
}

const files = fs
  .readdirSync(IMG_DIR, { withFileTypes: true })
  .filter((e) => e.isFile() && /\.(jpe?g|png)$/i.test(e.name))
  .map((e) => e.name);

let savedBytes = 0;

for (const file of files) {
  const srcPath = path.join(IMG_DIR, file);
  const base = file.replace(/\.(jpe?g|png)$/i, "");
  const origSize = fs.statSync(srcPath).size;

  const webpPath = path.join(IMG_DIR, `${base}.webp`);
  await sharp(srcPath).webp({ quality: 80 }).toFile(webpPath);
  const webpSize = fs.statSync(webpPath).size;

  const avifPath = path.join(IMG_DIR, `${base}.avif`);
  await sharp(srcPath).avif({ quality: 60 }).toFile(avifPath);
  const avifSize = fs.statSync(avifPath).size;

  savedBytes += Math.max(0, origSize - webpSize);
  console.log(
    `${file}: orig ${(origSize / 1024).toFixed(1)}KB | webp ${(webpSize / 1024).toFixed(1)}KB | avif ${(avifSize / 1024).toFixed(1)}KB`
  );
}

console.log(`Done! Estimated WebP savings: ${(savedBytes / 1024).toFixed(1)} KB across ${files.length} images.`);
