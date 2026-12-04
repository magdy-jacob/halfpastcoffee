#!/usr/bin/env node
/**
 * Scans public/frames/<scene>/ folders, counts the numbered WebP frames
 * (0001.webp, 0002.webp, ...) and writes public/frames/manifest.json:
 *
 *   { "hero": { "count": 120, "dir": "/frames/hero", "poster": "/frames/hero/poster.jpg?v=1a2b3c4d" }, ... }
 *
 * Runs automatically before `npm run dev` and `npm run build`.
 * Warns (never fails) on gaps, odd frame counts and the 10 MB budget.
 */
import { createHash } from "node:crypto";
import { existsSync, mkdirSync, readdirSync, readFileSync, statSync, writeFileSync } from "node:fs";
import { join } from "node:path";
import { fileURLToPath } from "node:url";

const root = fileURLToPath(new URL("..", import.meta.url));
const framesDir = join(root, "public", "frames");
const manifestPath = join(framesDir, "manifest.json");

const FRAME_RE = /^(\d{4})\.webp$/;
const POSTERS = ["poster.jpg", "poster.webp", "poster.png"];
const SCENE_BUDGET = 2.5 * 1024 * 1024;
const TOTAL_BUDGET = 10 * 1024 * 1024;
const MIN_FRAMES = 90;
const MAX_FRAMES = 140;

const mb = (bytes) => `${(bytes / 1024 / 1024).toFixed(2)} MB`;
const warn = (msg) => console.warn(`[build-frames] warning: ${msg}`);

if (!existsSync(framesDir)) mkdirSync(framesDir, { recursive: true });

const manifest = {};
let total = 0;

const scenes = readdirSync(framesDir, { withFileTypes: true })
  .filter((d) => d.isDirectory())
  .map((d) => d.name)
  .sort();

for (const scene of scenes) {
  const dir = join(framesDir, scene);
  const files = readdirSync(dir);

  const indices = files
    .map((f) => FRAME_RE.exec(f))
    .filter(Boolean)
    .map((m) => Number(m[1]))
    .sort((a, b) => a - b);

  const poster = POSTERS.find((p) => files.includes(p)) ?? null;
  const bytes = files.reduce((sum, f) => sum + statSync(join(dir, f)).size, 0);
  total += bytes;

  // The highest index is the frame count; any gap is reported here and
  // degrades to the poster at runtime instead of crashing.
  const count = indices.length ? indices[indices.length - 1] : 0;
  const present = new Set(indices);
  const missing = [];
  for (let i = 1; i <= count; i++) if (!present.has(i)) missing.push(i);

  if (count === 0) warn(`${scene}: no frames yet, the page will show the poster.`);
  if (missing.length)
    warn(`${scene}: ${missing.length} missing frame(s), e.g. ${missing.slice(0, 5).map((n) => String(n).padStart(4, "0")).join(", ")}.`);
  if (count && (count < MIN_FRAMES || count > MAX_FRAMES))
    warn(`${scene}: ${count} frames, outside the ${MIN_FRAMES}-${MAX_FRAMES} target.`);
  if (bytes > SCENE_BUDGET) warn(`${scene}: ${mb(bytes)}, over the 2.5 MB per-scene guide (see BRIEF.md §3).`);
  if (!poster) warn(`${scene}: no poster.jpg, mobile and reduced-motion visitors will see a plain placeholder.`);

  // The content hash busts next/image's optimizer cache when a take is replaced.
  const posterHash = poster
    ? createHash("sha1").update(readFileSync(join(dir, poster))).digest("hex").slice(0, 8)
    : null;

  manifest[scene] = {
    count,
    dir: `/frames/${scene}`,
    poster: poster ? `/frames/${scene}/${poster}?v=${posterHash}` : null,
  };

  console.log(`[build-frames] ${scene.padEnd(10)} ${String(count).padStart(4)} frames  ${mb(bytes)}`);
}

if (total > TOTAL_BUDGET) warn(`public/frames is ${mb(total)}, over the 10 MB budget.`);
console.log(`[build-frames] total ${mb(total)} -> public/frames/manifest.json`);

writeFileSync(manifestPath, `${JSON.stringify(manifest, null, 2)}\n`);
