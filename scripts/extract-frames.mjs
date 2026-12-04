#!/usr/bin/env node
/**
 * BRIEF.md §3 frame extraction, using the bundled ffmpeg-static/ffprobe-static
 * binaries so no system ffmpeg is needed.
 *
 *   node scripts/extract-frames.mjs <scene> <clip.mp4> [--quality 76] [--fps 24] [--width 1600] [--drop-last]
 *
 * Replaces public/frames/<scene>/*.webp and poster.jpg, then rebuilds the manifest.
 * Weight ladder when a scene is over ~2.5 MB: --quality 66, then --fps 20, then --width 1280.
 */
import { execFileSync } from "node:child_process";
import { mkdirSync, readdirSync, rmSync, statSync } from "node:fs";
import { join } from "node:path";
import { fileURLToPath } from "node:url";
import ffmpeg from "ffmpeg-static";
import ffprobeStatic from "ffprobe-static";

const root = fileURLToPath(new URL("..", import.meta.url));
const [scene, clip, ...rest] = process.argv.slice(2);
if (!scene || !clip) {
  console.error("usage: node scripts/extract-frames.mjs <scene> <clip.mp4> [--quality 76] [--fps 24] [--width 1600] [--drop-last]");
  process.exit(1);
}

const opt = (name, fallback) => {
  const i = rest.indexOf(`--${name}`);
  return i >= 0 ? rest[i + 1] : fallback;
};
const quality = opt("quality", "76");
const fps = opt("fps", "24");
const width = opt("width", "1600");
const dropLast = rest.includes("--drop-last");

const run = (bin, args) => execFileSync(bin, args, { stdio: ["ignore", "pipe", "inherit"] }).toString();

console.log(
  run(ffprobeStatic.path, [
    "-v", "error", "-select_streams", "v:0",
    "-show_entries", "stream=codec_name,width,height,r_frame_rate,duration,nb_frames",
    "-of", "default=nw=1", clip,
  ]).trim(),
);

const out = join(root, "public", "frames", scene);
mkdirSync(out, { recursive: true });
for (const f of readdirSync(out)) if (/^\d{4}\.webp$/.test(f) || f === "poster.jpg") rmSync(join(out, f));

run(ffmpeg, [
  "-v", "error", "-i", clip, "-an",
  "-vf", `fps=${fps},scale=${width}:-2:flags=lanczos`,
  "-c:v", "libwebp", "-quality", quality, "-compression_level", "6",
  join(out, "%04d.webp"),
]);
// Poster stays at 1600px: next/image resizes it per device.
run(ffmpeg, ["-v", "error", "-i", clip, "-frames:v", "1", "-vf", "scale=1600:-2", "-q:v", "3", join(out, "poster.jpg")]);

let frames = readdirSync(out).filter((f) => /^\d{4}\.webp$/.test(f)).sort();
if (dropLast && frames.length) {
  rmSync(join(out, frames.at(-1)));
  frames = frames.slice(0, -1);
}

const bytes = frames.reduce((s, f) => s + statSync(join(out, f)).size, 0);
console.log(`${scene}: ${frames.length} frames, ${(bytes / 1024 / 1024).toFixed(2)} MB (q${quality}, ${fps} fps, ${width}px)`);

run(process.execPath, [join(root, "scripts", "build-frames.mjs")]);
