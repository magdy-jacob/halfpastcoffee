# MOCHI MOCHA: Coffee Made Happy

A scroll-driven product site. Four AI-rendered clips are cut into WebP frames and scrubbed on a `<canvas>` as you scroll. All words are real HTML on top of the canvas.

- `/`: the scroll experience (GSAP ScrollTrigger + Lenis, canvas frame sequences)
- `/classic`: the same copy as a plain, fast page with no animation (for CVs, recruiters and slow phones)

Stack: Next.js 16 (App Router) · TypeScript · Tailwind CSS 4 · GSAP + ScrollTrigger · Lenis.

> **Name notice.** MOCHI MOCHA is a demo brand from another studio's reel. Keep this build private. Before any public deploy, change the wordmark and copy in `lib/content.ts`.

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

Current takes (all 20 fps, 1280px, 101 frames): hero `hero-02.mp4` q66 = 2.0 MB; goodstuff `goodstuff-01.mp4` q48 = 2.6 MB (liquid detail compresses poorly); sip `sip-01.mp4` q56 = 2.2 MB; finale `finale-01.mp4` q66 = 1.8 MB.

### Overlay copy that clears the render

Give `FrameSequence` a `copyHidden={[from, to]}` window (scrub progress 0–1) and add the class `seq-fade` to overlay elements. They fade out over `copyRamp` before `from`, stay hidden (and unclickable) until `to`, then fade back in. A window ending at `1` never comes back.

- Hero: `copyHidden={[0.37, 1]} copyRamp={0.25}`. The push-in runs under the headline, so the copy leaves for good.
- Section 03: `copyHidden={[0.45, 0.68]} copyRamp={0.1}`. The orbit swings the takeaway cup behind the copy mid-scrub, so the copy dips out and returns.

If you swap a take, re-check these windows: they depend on where the product moves in that specific clip.

### How the engine behaves

- Each scene is a section `100vh + scrollLength × 100vh` tall, with a CSS-sticky stage. ScrollTrigger (scrub 0.5) maps progress to a frame index, and the canvas only redraws when that index changes.
- The hero's frames preload on mount. The other scenes start loading when they come within 1.5 viewport heights. Six requests run in parallel, and a thin progress bar shows while they load.
- The poster shows until every frame for that scene has decoded. If a frame is missing or the folder is empty, the page keeps the poster and logs a console warning.
- Below 768px, or with `prefers-reduced-motion`, no canvas is rendered and no frames are downloaded. Phones get the copy stacked above the poster.
- Section heights come from CSS media queries, not JavaScript, so the page doesn't shift when it hydrates.

## Change the copy

All text lives in **`lib/content.ts`**: nav, hero, sections, footer, the cookie popover and metadata. Edit it there. Both pages read from it, so no layout file changes.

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
| `components/CookiePopover.tsx` | Accept/Reject in local state only (nothing stored or sent) |
| `lib/frames.ts` | Manifest access and the 6-request preload pool |
| `scripts/build-frames.mjs` | Writes `public/frames/manifest.json` |

## Deploy to Vercel

1. Push the repo to GitHub.
2. On vercel.com: **Add New → Project**, import the repo, and keep the detected Next.js settings. The build command `npm run build` runs `prebuild`, which regenerates the manifest.
3. Deploy. No environment variables are needed.

Or from the CLI: `npx vercel` (preview), then `npx vercel --prod`.

Frames are static files in `public/`, so Vercel serves them from its CDN with long cache headers. Keep `public/frames` under 10 MB.
