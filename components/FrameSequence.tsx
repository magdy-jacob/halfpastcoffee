"use client";

import { useEffect, useRef, useState, type CSSProperties, type ReactNode } from "react";
import Image from "next/image";
import { gsap } from "@/lib/gsap";
import { frameIndices, loadFrames, type SceneName } from "@/lib/frames";
import { MOTION_QUERY, PHONE_QUERY, useMediaQuery } from "@/lib/media";
import { content } from "@/lib/content";

type Props = {
  scene: SceneName;
  count: number;
  dir: string;
  poster: string | null;
  /** 0-based first and last frame to play (see `getScene`). */
  first: number;
  last: number;
  /** Share of the scroll at the end that holds on the last frame. */
  hold?: number;
  /** Product's horizontal focal point (0-1), centred on portrait screens. */
  focusX?: number;
  /** A visible cut in the source clip, softened with a cross-dissolve across the pair. */
  cut?: { at: number; blend: number } | null;
  /** Scrub progress at which the scroll hint has faded out; omit to keep it visible. */
  hintHide?: number;
  hintRamp?: number;
  /** Extra viewport heights of scroll the sequence spans. */
  scrollLength?: number;
  /** Start loading frames on mount instead of when the section gets near. */
  eager?: boolean;
  /** Section id, used as the nav anchor. */
  id?: string;
  /** Soft cream wash behind the copy so it stays legible over any render. */
  scrim?: "left" | "strong" | "top" | "none";
  /**
   * Scrub-progress window [from, to] in which overlay elements marked
   * `seq-fade` are hidden, e.g. while the render passes behind the copy.
   * They fade over `copyRamp` on each side; a window ending at 1 never comes back.
   */
  copyHidden?: readonly [number, number];
  copyRamp?: number;
  children?: ReactNode;
};

type Status = "loading" | "ready" | "failed";

/** Phones: every 2nd frame and a lower pixel-density cap keep memory and bytes down. */
const PHONE_STEP = 2;
const PHONE_DPR = 1.5;
const DESKTOP_DPR = 2;

const SCRIMS = {
  left: "md:bg-linear-to-r md:from-cream/80 md:via-cream/35 md:via-40% md:to-transparent md:to-65%",
  // For renders that end with the product (or beans) behind the copy.
  strong: "md:bg-linear-to-r md:from-cream/95 md:via-cream/75 md:via-35% md:to-transparent md:to-60%",
  top: "md:bg-linear-to-b md:from-cream/80 md:via-cream/30 md:via-30% md:to-transparent md:to-55%",
  none: "",
} as const;

export default function FrameSequence({
  scene,
  count,
  dir,
  poster,
  first,
  last,
  hold = 0,
  focusX = 0.5,
  cut = null,
  hintHide,
  hintRamp = 0.08,
  scrollLength = 2.2,
  eager = scene === "hero",
  id,
  scrim = "left",
  copyHidden,
  copyRamp = 0.2,
  children,
}: Props) {
  // Primitives, so the effect below doesn't re-run on a new array identity.
  const hideFrom = copyHidden?.[0] ?? 2;
  const hideTo = copyHidden?.[1] ?? 2;
  const sectionRef = useRef<HTMLElement>(null);
  const stageRef = useRef<HTMLDivElement>(null);
  const canvasRef = useRef<HTMLCanvasElement>(null);

  const motionAllowed = useMediaQuery(MOTION_QUERY);
  const phone = useMediaQuery(PHONE_QUERY);
  // Primitives, so the effect below doesn't re-run on a new object identity.
  const cutAt = cut?.at ?? 0;
  const cutBlend = cut?.blend ?? 0;
  const playable = motionAllowed && count > 0;

  const [status, setStatus] = useState<Status>("loading");
  const [loaded, setLoaded] = useState(0);

  useEffect(() => {
    if (motionAllowed && count === 0) {
      console.warn(`[FrameSequence] "${scene}" has no frames in ${dir}; showing the poster.`);
    }
  }, [motionAllowed, count, scene, dir]);

  useEffect(() => {
    if (!playable) return;
    const section = sectionRef.current;
    const stage = stageRef.current;
    const canvas = canvasRef.current;
    const ctx = canvas?.getContext("2d");
    if (!section || !stage || !canvas || !ctx) return;

    const indices = frameIndices(first, last, phone ? PHONE_STEP : 1);
    const span = indices.length - 1;
    let frames: HTMLImageElement[] | null = null;
    let drawn = -1;
    let target = 0;

    const drawFrame = (img: HTMLImageElement) => {
      const cw = canvas.width;
      const ch = canvas.height;
      // object-fit: cover
      const scale = Math.max(cw / img.naturalWidth, ch / img.naturalHeight);
      const dw = img.naturalWidth * scale;
      const dh = img.naturalHeight * scale;
      // Centred from md up; on portrait screens the crop follows the product.
      const x = phone ? Math.min(0, Math.max(cw - dw, cw / 2 - focusX * dw)) : (cw - dw) / 2;
      ctx.drawImage(img, x, (ch - dh) / 2, dw, dh);
    };

    const draw = (index: number) => {
      const img = frames?.[index];
      if (!img) return;
      ctx.globalAlpha = 1;
      drawFrame(img);
      // A cut in the source clip reads as a jump; dissolve across the pair instead.
      if (cutAt > 0) {
        const after = cutAt - 1;
        const before = after - 1;
        const from = after - cutBlend;
        const to = after + cutBlend;
        const prev = frames?.[before];
        const next = frames?.[after];
        if (prev && next && index >= from && index <= to) {
          const t = Math.min(1, Math.max(0, (index - from) / (to - from)));
          ctx.globalAlpha = 1;
          drawFrame(prev);
          ctx.globalAlpha = t;
          drawFrame(next);
          ctx.globalAlpha = 1;
        }
      }
      drawn = index;
    };

    const resize = () => {
      const dpr = Math.min(window.devicePixelRatio || 1, phone ? PHONE_DPR : DESKTOP_DPR);
      const { width, height } = stage.getBoundingClientRect();
      canvas.width = Math.round(width * dpr);
      canvas.height = Math.round(height * dpr);
      ctx.imageSmoothingEnabled = true;
      ctx.imageSmoothingQuality = "high";
      drawn = -1;
      draw(target);
    };
    const ro = new ResizeObserver(resize);
    ro.observe(stage);

    // A tween on a proxy lets `scrub` smooth the progress; the frame index is
    // derived from it and the canvas is only touched when the index changes.
    const proxy = { progress: 0 };
    const tween = gsap.to(proxy, {
      progress: 1,
      ease: "none",
      scrollTrigger: {
        trigger: section,
        start: "top top",
        end: "bottom bottom",
        scrub: 0.5,
      },
      onUpdate: () => {
        // Copy opacity for `.seq-fade` elements (see globals.css).
        const p = proxy.progress;
        const fadeOut = (hideFrom - p) / copyRamp;
        const fadeBack = hideTo >= 1 ? -Infinity : (p - hideTo) / copyRamp;
        const copy = Math.min(1, Math.max(0, fadeOut, fadeBack));
        stage.style.setProperty("--copy", copy.toFixed(3));
        stage.toggleAttribute("data-copy-hidden", copy === 0);
        // The scroll hint leaves once and stays gone, whatever the copy does.
        const hint = hintHide === undefined ? 1 : Math.min(1, Math.max(0, (hintHide - p) / hintRamp));
        stage.style.setProperty("--hint", hint.toFixed(3));
        stage.toggleAttribute("data-hint-hidden", hint === 0);
        // Frames play over the first (1 - hold) of the scroll, then hold.
        const fp = hold < 1 ? Math.min(1, p / (1 - hold)) : 1;
        target = Math.round(fp * span);
        if (target !== drawn) draw(target);
      },
    });

    let pool: ReturnType<typeof loadFrames> | null = null;
    const start = () => {
      if (pool) return;
      pool = loadFrames(dir, indices, setLoaded);
      pool.done.then(
        (images) => {
          frames = images;
          drawn = -1;
          draw(target);
          setStatus("ready");
        },
        (err: Error) => {
          if (err.message === "cancelled") return;
          console.warn(`[FrameSequence] "${scene}": ${err.message}; showing the poster.`);
          setStatus("failed");
        },
      );
    };

    let io: IntersectionObserver | null = null;
    if (eager) {
      start();
    } else {
      io = new IntersectionObserver(
        (entries) => {
          if (entries.some((e) => e.isIntersecting)) {
            io?.disconnect();
            start();
          }
        },
        // Within reach of the current scene only: the next scene, not the whole page.
        { rootMargin: phone ? "100% 0px 100% 0px" : "150% 0px 150% 0px" },
      );
      io.observe(section);
    }

    return () => {
      io?.disconnect();
      ro.disconnect();
      tween.scrollTrigger?.kill();
      tween.kill();
      pool?.cancel();
      frames = null;
    };
  }, [playable, phone, first, last, hold, focusX, cutAt, cutBlend, hintHide, hintRamp, dir, scene, eager, hideFrom, hideTo, copyRamp]);

  const ready = playable && status === "ready";
  const showProgress = playable && status === "loading";
  const total = frameIndices(first, last, phone ? PHONE_STEP : 1).length;
  const pct = Math.round((loaded / total) * 100);

  return (
    <section
      ref={sectionRef}
      id={id}
      data-scene={scene}
      className="seq"
      style={{ "--scroll-len": scrollLength, "--focus-x": `${focusX * 100}%` } as CSSProperties}
    >
      <div ref={stageRef} className="seq-stage">
        {/* Media: full-bleed behind the copy; stacked below it on reduced-motion phones. */}
        <div className="seq-media">
          {poster ? (
            <Image
              src={poster}
              alt=""
              fill
              sizes="(max-width: 767px) 170vw, 100vw"
              preload={eager}
              loading={eager ? "eager" : "lazy"}
              fetchPriority={eager ? "high" : "auto"}
              className="object-cover object-[var(--focus-x)_50%] md:object-center"
            />
          ) : (
            <div
              aria-hidden="true"
              className="absolute inset-0 bg-[radial-gradient(60%_70%_at_70%_55%,var(--sand)_0%,var(--cream)_70%)]"
            />
          )}

          {playable && (
            <canvas
              ref={canvasRef}
              aria-hidden="true"
              className={`absolute inset-0 size-full transition-opacity duration-500 ${ready ? "opacity-100" : "opacity-0"}`}
            />
          )}

          {/* Phones: cream wash behind the copy at the top of the stage. */}
          <div aria-hidden="true" className="seq-topfade" />
        </div>

        <div aria-hidden="true" className={`pointer-events-none absolute inset-0 hidden md:block ${SCRIMS[scrim]}`} />

        <div className="seq-copy">{children}</div>

        {showProgress && (
          <div
            role="progressbar"
            aria-label={content.loading}
            aria-valuemin={0}
            aria-valuemax={100}
            aria-valuenow={pct}
            className="absolute inset-x-0 bottom-0 z-20 h-0.5 bg-espresso/10"
          >
            <div className="h-full bg-caramel transition-[width] duration-200" style={{ width: `${pct}%` }} />
          </div>
        )}
      </div>
    </section>
  );
}
