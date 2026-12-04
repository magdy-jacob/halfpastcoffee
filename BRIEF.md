# MOCHI MOCHA: build brief for Claude Code + Higgsfield

Scroll-driven coffee site in the style of the reel. You (Magdy) run everything below in Claude Code on your machine; Higgsfield generates the stills and clips; I build, test and deploy the code with you afterwards.

---

## 0. Order of operations

1. Create the project:
   ```bash
   npx create-next-app@latest mochi-mocha --ts --tailwind --app --eslint
   cd mochi-mocha
   npm i gsap lenis
   ```
2. Save this file into the repo as `BRIEF.md` (Claude Code reads it by name).
3. Paste **§1 MASTER PROMPT** into Claude Code as your first message.
4. It scaffolds the code, then asks you for credit approval scene by scene. Approve one at a time; use the prompts in **§2**.
5. After each clip is approved, run the commands in **§3** to turn it into frames, then `node scripts/build-frames.mjs`.
6. Screenshot the four sections, send them to me, push to GitHub, send me the repo name. I test, we fix, then Vercel.

Higgsfield is already connected in your Claude Code, so nothing to install. If it ever asks again:
```bash
npm i -g @higgsfield/cli
higgsfield auth login
npx skills add higgsfield-ai/skills
```

---

## 1. MASTER PROMPT (paste this into Claude Code)

```text
Build a production-quality scroll-driven product site for a coffee brand in this Next.js repo. Read BRIEF.md first. Ask me anything you need before writing code, and never start a paid generation without my explicit OK.

STACK
- Next.js (App Router) + TypeScript + Tailwind CSS.
- GSAP + ScrollTrigger (npm i gsap) and Lenis (npm i lenis). No other animation libraries, no 3D engine, no Framer Motion.

BRAND
- Wordmark: MOCHI MOCHA. Tagline under it: "Coffee Made Happy".
- Palette as CSS variables in app/globals.css:
  --cream:#F8EDDF; --sand:#F1DCC2; --caramel:#C8874B; --mocha:#6B4227; --espresso:#2B1A11; --ink:#3A2417;
- Fonts via next/font: display = Baloo 2 (700/800) for headlines and the bubble hero, body = Inter (400/500/600).
- Feel: warm cream background, glossy 3D product renders, soft long shadows, pill buttons, generous whitespace, dark-brown text.

PAGE STRUCTURE (one page, top to bottom)
1. Sticky nav: wordmark + tagline stacked at left, links Home / Coffee / Brewing / Reviews / Shop, a search icon button, and a "Sign in" pill at right. Past 40px of scroll it gets a translucent cream background with backdrop blur and a hairline bottom border.
2. Hero, scene "hero": full-bleed pinned canvas playing the frame sequence. Overlay on the left third:
   eyebrow "SMALL-BATCH, MADE HAPPY"
   H1 "OH, HELLO COFFEE!" rendered as glossy 3D bubble type in CSS (gradient fill + layered text-shadows + a subtle inner highlight), never baked into the generated image.
   paragraph "Creamy, caramel-kissed cups pulled fresh every morning. Order in two taps."
   buttons: "Order Now" (solid espresso pill) and "Learn More" (underlined text link).
   A "Scroll to explore" hint with a small bouncing chevron at bottom centre.
3. Section 02, scene "goodstuff": label "SECTION 02", H2 "THE GOOD STUFF", paragraph "Espresso poured slow over cold milk and house-made caramel. No syrups you can't pronounce, no shortcuts, just the good stuff in every glass.", buttons "Order Now" + "Learn More". Copy sits on the left, the render owns the right 60%.
4. Section 03, scene "sip": label "SECTION 03", H2 "SIP SIP HOORAY", paragraph "Iced, hot, or straight from the takeaway cup on the way to work. Three sizes, one promise: it's made happy.", button "See the menu".
5. Finale, scene "finale": centred H2 "Ready when you are?", paragraph "Order for pickup in 15 minutes, or get it delivered to your door.", "Order Now" button. Then a footer with opening hours, address and social links.
6. A fixed round button bottom-right that opens a small "Cookie preferences" popover with Accept / Reject (local state only, no tracking).

FRAME-SEQUENCE ENGINE (the core of the build)
- Frames live at /public/frames/<scene>/0001.webp and up, one folder per scene: hero, goodstuff, sip, finale.
- Write scripts/build-frames.mjs: it scans /public/frames/*/, counts the files and writes /public/frames/manifest.json as { "hero": { "count": 120, "dir": "/frames/hero" }, ... }. Wire it into "predev" and "prebuild" in package.json so the manifest is always fresh.
- components/FrameSequence.tsx with props: scene, count, dir, poster, scrollLength (default 2.2), children.
  - Outer <section> height: calc(100vh + scrollLength * 100vh). Inside it, a sticky top-0 h-screen wrapper holding a <canvas> and the overlay content.
  - Canvas sized to its container times min(devicePixelRatio, 2); draw frames with object-fit: cover maths so nothing distorts.
  - ScrollTrigger: trigger the section, start "top top", end "bottom bottom", scrub 0.5, no pin (CSS sticky does the pinning). onUpdate maps progress to frame index with Math.round(progress * (count - 1)) and only redraws when the index changes.
  - Preloading: a pool of 6 parallel requests. Show a thin progress bar and hold the poster until that scene's frames are ready. Preload "hero" on mount; preload the other scenes when they come within 1.5 viewport heights, using an IntersectionObserver.
  - Fallback: if prefers-reduced-motion is set or the viewport is under 768px, render no canvas at all, just the poster <img> in a plain 100vh section with the same overlay copy.
  - Cleanup on unmount: kill the ScrollTrigger, cancel the pool, drop the image array.
- components/SmoothScroll.tsx: one Lenis instance; lenis.on('scroll', ScrollTrigger.update); gsap.ticker.add((t) => lenis.raf(t * 1000)); gsap.ticker.lagSmoothing(0).
- All copy lives in lib/content.ts as one exported object, so words change without touching layout.

PERFORMANCE BUDGET (hard)
- The whole /public/frames folder stays under 10 MB. Each scene 90-140 frames, 1600 px wide, WebP.
- No layout shift; the poster paints immediately so LCP is never a blank canvas.
- Mobile (reduced-motion path) Lighthouse performance >= 85.

ASSETS (Higgsfield, already connected in this session)
- Source clips go in /assets-src/<scene>/<scene>-01.mp4 (16:9, 5 s, 24 fps, no audio). Keep every take with a numbered suffix so we can pick the best one.
- Use the exact prompts in BRIEF.md §2 for the four scenes. Do not invent new visual directions.
- Before every generation: tell me the model, the duration, the resolution and the credit cost, then WAIT for my "go". One generation at a time, never batched.
- After I approve a clip, extract frames with BRIEF.md §3 into /public/frames/<scene>/ and rebuild the manifest.

DELIVERABLES
- components/Nav.tsx, components/FrameSequence.tsx, components/SmoothScroll.tsx, components/BubbleType.tsx, components/CookiePopover.tsx, lib/content.ts, lib/frames.ts, scripts/build-frames.mjs, app/page.tsx composing it all.
- app/classic/page.tsx: the same copy as a plain, fast, no-animation page (CV / recruiter / slow-phone fallback), with the same nav and footer.
- README.md: how to run it, where frames go, how to swap copy, how to deploy to Vercel.
- Responsive down to 360px. `npm run build` must pass with zero type errors.

ACCEPTANCE
- Scrolling the hero plays the sequence smoothly at 60fps on a laptop, and nothing pops or jumps at section boundaries.
- A missing frame or empty folder degrades to the poster with a console warning instead of a crash.
- When you finish, report the total frame weight and list every generated asset with its credit cost.
```

---

## 2. Higgsfield prompts (per scene)

Generate the still first, then animate that same still (image-to-video). One scene at a time, keep the best take.

**Shared style line (put it at the end of every image prompt):**
```text
Style: premium 3D product render, soft studio lighting from the top right, warm cream background (#F8EDDF), caramel and mocha tones, matte ceramic and glossy liquid, subtle film grain, shallow depth of field, octane-render look, 16:9, 2560x1440. No text, no letters, no logo, no watermark, no people, no hands. Keep the left third of the frame empty cream so HTML copy can sit over it.
```

### Scene 1: hero
Image:
```text
A single cream matte ceramic coffee mug filled with a glossy caramel latte with a delicate swirl on the surface, floating roasted coffee beans suspended in mid-air around it at different depths, gentle contact shadow on a seamless cream backdrop, hero product shot, mug positioned right of centre, empty cream space on the left.
```
Video (image-to-video, 5 s):
```text
5 seconds, 24 fps, seamless loop: the camera pushes in very slowly toward the mug while the floating beans drift and rotate, faint steam curls upward, one caramel droplet falls slowly into the cup. Locked, stable camera, no shake, no text, no morphing of the mug shape. Last frame matches the first for a clean loop.
```

### Scene 2: "THE GOOD STUFF"
Image:
```text
Two clear glasses on a cream surface: the left one receiving a thick ribbon of milk, the right one receiving a dark espresso pour. Milk and coffee frozen mid-splash with droplets suspended in the air, a caramel swirl forming in the milk, warm rim light on the glass edges, product photography from a slight low angle, glasses on the right two-thirds, empty cream on the left.
```
Video:
```text
5 seconds, 24 fps: slow-motion continuous pour: milk streams into the left glass while espresso streams into the right, the splashes rise and settle, a thin caramel ribbon curls through the milk. Camera locked off with a very slow push in. Liquid physics must stay realistic; no text, no new objects appearing. End close to the opening frame for a loop.
```

### Scene 3: "SIP SIP HOORAY"
Image:
```text
A tall clear glass of iced latte with visible layers, ice cubes and a caramel drizzle, next to a cream takeaway cup with a caramel swirl band and a lid, roasted coffee beans scattered on a cream surface, soft warm shadows, editorial product shot, glass and cup on the right two-thirds.
```
Video:
```text
5 seconds, 24 fps: the camera orbits slowly left to right around the glass and the takeaway cup while the ice shifts slightly and the caramel band catches the light. Stable, no camera shake, no text, no warping of the cup geometry. Loop back to the start.
```

### Scene 4: finale
Image:
```text
Three coffee drinks arranged on a cream plinth in front of soft cream arches: a small espresso cup, a tall iced latte, a takeaway cup. Warm caramel lighting, long soft shadows, calm editorial product shot, centred composition with breathing room on both sides.
```
Video:
```text
5 seconds, 24 fps: a slow lateral dolly to the right past the three drinks with subtle parallax between the drinks and the arches, faint steam on the espresso. No text, no shake, no new objects. End framed like the opening for a clean loop.
```

If your model has a negative-prompt field:
```text
text, letters, typography, watermark, logo, hands, people, extra cups, clutter, blue tones, harsh contrast, cartoon, low-poly
```

Rules that keep the result close to the reel:
- Text is never generated. All words are real HTML over the canvas. AI text comes out as gibberish, which is why the copy in that reel turns to nonsense when you zoom in.
- 16:9 only. The reel is a vertical phone mockup of a desktop site; the site itself is desktop-first.
- 90-140 frames per scene, 5 seconds, 24 fps. More frames is not smoother, just heavier.
- Expect 1-3 takes per scene. Approve the still before you pay for the video.

---

## 3. Frame extraction (run from the repo root, once per scene)

```bash
# 0. Check the clip you got back
ffprobe -v error -select_streams v:0 \
  -show_entries stream=width,height,r_frame_rate,duration \
  -of default=nw=1 assets-src/hero/hero-01.mp4

# 1. Extract: 24 fps, 1600 px wide, WebP, no audio
mkdir -p public/frames/hero
ffmpeg -i assets-src/hero/hero-01.mp4 \
  -an -vf "fps=24,scale=1600:-2:flags=lanczos" \
  -c:v libwebp -quality 76 -compression_level 6 \
  public/frames/hero/%04d.webp

# 2. Poster for the phone / reduced-motion fallback
ffmpeg -i assets-src/hero/hero-01.mp4 -frames:v 1 \
  -vf "scale=1600:-2" -q:v 3 public/frames/hero/poster.jpg

# 3. Count and weight
ls public/frames/hero/*.webp | wc -l
du -sh public/frames/hero
```

Repeat with `goodstuff`, `sip`, `finale` in place of `hero`. Then:

```bash
node scripts/build-frames.mjs   # rebuilds public/frames/manifest.json
du -sh public/frames            # must stay under 10 MB total
```

If a folder is heavier than about 2.5 MB, in this order: drop `-quality 76` to `66`, then `fps=24` to `20`, then `scale=1600` to `1280`. Re-run the extraction, do not hand-edit frames.

If the last frame duplicates the first (a loop), delete it: `rm public/frames/hero/0120.webp`.

Folder layout the code expects:
```
public/frames/
  hero/      0001.webp … 0120.webp + poster.jpg
  goodstuff/ 0001.webp … + poster.jpg
  sip/       0001.webp … + poster.jpg
  finale/    0001.webp … + poster.jpg
  manifest.json
assets-src/
  hero/hero-01.mp4  goodstuff/goodstuff-01.mp4  sip/sip-01.mp4  finale/finale-01.mp4
```

---

## 4. What to send me, and what happens next

1. Four screenshots, one per section, at 1440 px wide (hero, section 02, section 03, finale), plus one with the browser narrowed to 390 px to show the phone fallback.
2. The output of `du -sh public/frames` and the frame count per scene.
3. Push to GitHub and send me the repo name and branch.
4. I clone it, run the build, test the four sequences, the reduced-motion and phone paths, `/classic`, and the frame weight, then we fix whatever breaks and deploy to Vercel.

---

## 5. Three things to know before you spend credits

1. **The name.** MOCHI MOCHA is another studio's demo brand in that reel. For a private demo to show Malek's client it's fine, but the moment it goes public, or if that client keeps the name, swap the wordmark and the copy, otherwise the first thing anyone says is "this is a copy of that reel". The layout and the technique are fair game; the name and the exact renders are not.
2. **Credits.** Each scene is a paid generation and usually takes 1-3 tries. Approve the still before animating it, and ask Claude Code for the credit cost every single time. There is no hard cap on the account, only your instruction.
3. **First clip will not look like the reel.** The reel is a studio's showreel take, not a first attempt. The prompts above are tuned for composition and lighting; judge the still, re-roll the video, and only then cut frames.
