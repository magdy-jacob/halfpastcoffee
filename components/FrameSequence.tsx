"use client";

import { useEffect, useRef, useState, type CSSProperties, type ReactNode } from "react";
import Image from "next/image";
import { gsap } from "@/lib/gsap";
import { loadFrames, type SceneName } from "@/lib/frames";
import { MOTION_CANVAS_QUERY, useMediaQuery } from "@/lib/media";
import { content } from "@/lib/content";

type Props = {
  scene: SceneName;
  count: number;
  dir: string;
  poster: string | null;
  /** Extra viewport heights of scroll the sequence spans. */
  scrollLength?: number;
  /** Start loading frames on mount instead of when the section gets near. */
  eager?: boolean;
  /** Section id, used as the nav anchor. */
  id?: string;
  /** Soft cream wash behind the copy so it stays legible over any render. */
  scrim?: "left" | "top" | "none";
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

const SCRIMS = {
  left: "md:bg-linear-to-r md:from-cream/80 md:via-cream/35 md:via-40% md:to-transparent md:to-65%",
  top: "md:bg-linear-to-b md:from-cream/80 md:via-cream/30 md:via-30% md:to-transparent md:to-55%",
  none: "",
} as const;

export default function FrameSequence({
  scene,
  count,
  dir,
  poster,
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

  const motionAllowed = useMediaQuery(MOTION_CANVAS_QUERY);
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

    let frames: HTMLImageElement[] | null = null;
    let drawn = -1;
    let target = 0;

    const draw = (index: number) => {
      const img = frames?.[index];
      if (!img) return;
      const cw = canvas.width;
      const ch = canvas.height;
      // object-fit: cover
      const scale = Math.max(cw / img.naturalWidth, ch / img.naturalHeight);
      const dw = img.naturalWidth * scale;
      const dh = img.naturalHeight * scale;
      ctx.drawImage(img, (cw - dw) / 2, (ch - dh) / 2, dw, dh);
      drawn = index;
    };

    const resize = () => {
      const dpr = Math.min(window.devicePixelRatio || 1, 2);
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
        target = Math.round(proxy.progress * (count - 1));
        if (target !== drawn) draw(target);
      },
    });

    let pool: ReturnType<typeof loadFrames> | null = null;
    const start = () => {
      if (pool) return;
      pool = loadFrames(dir, count, setLoaded);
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
        { rootMargin: "150% 0px 150% 0px" },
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
  }, [playable, count, dir, scene, eager, hideFrom, hideTo, copyRamp]);

  const ready = playable && status === "ready";
  const showProgress = playable && status === "loading";
  const pct = count ? Math.round((loaded / count) * 100) : 0;

  return (
    <section
      ref={sectionRef}
      id={id}
      data-scene={scene}
      className="seq"
      style={{ "--scroll-len": scrollLength } as CSSProperties}
    >
      <div ref={stageRef} className="seq-stage">
        {/* Media: below the copy on phones, full-bleed behind it from md up. */}
        <div className="relative min-h-[46svh] flex-1 overflow-hidden md:absolute md:inset-0 md:min-h-0">
          {poster ? (
            <Image
              src={poster}
              alt=""
              fill
              sizes="(max-width: 767px) 170vw, 100vw"
              preload={eager}
              loading={eager ? "eager" : "lazy"}
              fetchPriority={eager ? "high" : "auto"}
              className="object-cover object-[68%_50%] md:object-center"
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

          {/* Fades the top edge of the stacked poster into the copy on phones. */}
          <div aria-hidden="true" className="absolute inset-x-0 top-0 h-32 bg-linear-to-b from-cream via-cream/60 to-transparent md:hidden" />
        </div>

        <div aria-hidden="true" className={`pointer-events-none absolute inset-0 hidden md:block ${SCRIMS[scrim]}`} />

        <div className="relative z-10 order-first md:h-full">{children}</div>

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
