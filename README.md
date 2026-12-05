# COPPER CUP: Slow Roasted, Daily

A scroll-driven product site. Four AI-rendered clips are cut into WebP frames and scrubbed on a `<canvas>` as you scroll. All words are real HTML on top of the canvas.

- `/`: the scroll experience (GSAP ScrollTrigger + Lenis, canvas frame sequences)
- `/classic`: the same copy as a plain page with static images and no animation, the fallback for reduced-motion visitors. It isn't in the nav and nothing links to it; the URL still works.

Stack: Next.js 16 (App Router) · TypeScript · Tailwind CSS 4 · GSAP + ScrollTrigger · Lenis.

> **Branding.** COPPER CUP is an invented demo brand; the wordmark, tagline and copy are original to this build. The scroll technique is inspired by public scroll-driven product sites. No other studio's name, logo or copy is used. All copy lives in `lib/content.ts`.

## Run it

```bash
npm install
npm run dev      # http://localhost:3000  (rebuilds the frame manifest first)
npm run build    # production build, also rebuilds the manifest
npm start
```

`npm run frames` rebuilds `public/frames/manifest.json` by hand.

## Where frames go

```
assets-src/<scene>/<scene>-01.mp4      source clips, every take numbered (git-ignored)
public/frames/
  hero/       0001.webp … 0120.webp + poster.jpg
  goodstuff/  0001.webp … + poster.jpg
  sip/        0001.webp … + poster.jpg
  finale/     0001.webp … + poster.jpg
  manifest.json                        generated, do not edit
```

Extract a clip with the bundled ffmpeg (the `ffmpeg-static` devDependency, so no system install is needed). The script runs the `BRIEF.md` §3 commands, writes the frames and `poster.jpg`, then rebuilds the manifest:

```bash
node scripts/extract-frames.mjs hero assets-src/hero/hero-02.mp4                  # §3 defaults: q76, 24 fps, 1600px
node scripts/extract-frames.mjs hero assets-src/hero/hero-02.mp4 --quality 66 --fps 20 --width 1280
```

Add `--drop-last` when the clip's last frame repeats the first.

`scripts/build-frames.mjs` (also `npm run frames`) counts the frames in each folder and writes the manifest. Each poster URL gets a content hash (`poster.jpg?v=…`), so swapping a take never serves a stale optimized poster. The script warns about gaps, scenes outside 90–140 frames, scenes over 2.5 MB and a total over 10 MB. If a scene is too heavy, re-extract in this order: `--quality 66`, then `--fps 20`, then `--width 1280`.

### Trimming a scene without deleting frames

`lib/frames.ts` has a `RANGES` entry per scene:

- `startFrame` / `endFrame`: 1-based, inclusive, matching the file names. Only these frames are loaded and scrubbed.
- `hold`: the share of the scroll at the end that stays on `endFrame`.
- `focusX`: the product's horizontal position (0–1), used to centre the crop on portrait phones.

| Scene | Range | Why |
| --- | --- | --- |
| hero | 1–85, hold 0.15 | Frame 86 hard-cuts back to the wide opening shot; 85 is the push-in peak. |
| finale | 1–56, hold 0.2 | Steam is at full height by 56; from 57 it thins and the drinks change. |
| sip | all 101 | Visible cut between frames 41 and 42, left in for now. |

Current takes (all 20 fps, 1280px, 101 frames): hero `hero-02.mp4` q66 = 2.0 MB; goodstuff `goodstuff-01.mp4` q48 = 2.6 MB (liquid detail compresses poorly); sip `sip-01.mp4` q56 = 2.2 MB; finale `finale-01.mp4` q66 = 1.8 MB.

### Overlay copy that clears the render

Give `FrameSequence` a `copyHidden={[from, to]}` window (scrub progress 0–1) and add the class `seq-fade` to overlay elements. They fade out over `copyRamp` before `from`, stay hidden (and unclickable) until `to`, then fade back in. A window ending at `1` never comes back.

- Hero: `copyHidden={[0.5, 0.82]} copyRamp={0.15}`, with `scrim="strong"`. The copy leaves while the push-in runs under the headline, then returns over the held peak, so the section ends on the headline and Order Now.
- Section 03: `copyHidden={[0.5, 0.62]} copyRamp={0.1}`. The orbit swings the takeaway cup behind the copy mid-scrub, so the copy dips out and returns.

If you swap a take, re-check these windows: they depend on where the product moves in that specific clip.

### How the engine behaves

- Each scene is a section `100vh + scrollLength × 100vh` tall, with a CSS-sticky stage. ScrollTrigger (scrub 0.5) maps progress to a frame index, and the canvas only redraws when that index changes.
- The hero's frames preload on mount. The other scenes start loading when they come within 1.5 viewport heights (1 on phones, so only the current and next scene load). Six requests run in parallel, and a thin progress bar shows while they load.
- The poster shows until every frame for that scene has decoded. If a frame is missing or the folder is empty, the page keeps the poster and logs a console warning.
- Phones (below 768px) play the same sequence with every 2nd frame, the pixel density capped at 1.5 (2 on larger screens), and the crop centred on the product via `focusX`. The copy sits at the top over a cream wash.
- With `prefers-reduced-motion`, no canvas is rendered and no frames are downloaded: the poster shows instead (stacked under the copy on phones).
- Section heights come from CSS media queries, not JavaScript, so the page doesn't shift when it hydrates.

## Change the copy

All text lives in **`lib/content.ts`**: nav, hero, sections, reviews, footer and metadata. Edit it there. Both pages read from it, so no layout file changes.

Palette and type are in `app/globals.css` (`--cream`, `--sand`, `--caramel`, `--mocha`, `--espresso`, `--ink`) and `app/layout.tsx` (Baloo 2 + Inter via `next/font`). The glossy hero lettering is the `.bubble` block in `globals.css`.

## Files

| Path | What it does |
| --- | --- |
| `app/page.tsx` | Scroll page: composes the four `FrameSequence` scenes |
| `app/classic/page.tsx` | Static fallback page |
| `components/FrameSequence.tsx` | Canvas, preloading, ScrollTrigger and fallbacks |
| `components/SmoothScroll.tsx` | One Lenis instance on the GSAP ticker |
| `components/Nav.tsx` | Fixed nav; adds a blurred cream background after 40px of scroll; mobile menu |
| `components/BubbleType.tsx` | CSS 3D bubble headline |
| `components/Reviews.tsx` | Placeholder quotes after the finale (`#reviews`) |
| `lib/frames.ts` | Manifest access, per-scene frame ranges and the 6-request preload pool |
| `scripts/build-frames.mjs` | Writes `public/frames/manifest.json` |

## Deploy to Vercel

1. Push the repo to GitHub.
2. On vercel.com: **Add New → Project**, import the repo, and keep the detected Next.js settings. The build command `npm run build` runs `prebuild`, which regenerates the manifest.
3. Deploy. No environment variables are needed.

Or from the CLI: `npx vercel` (preview), then `npx vercel --prod`.

Frames are static files in `public/`, so Vercel serves them from its CDN with long cache headers. Keep `public/frames` under 10 MB.
