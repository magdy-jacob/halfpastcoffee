import rawManifest from "@/public/frames/manifest.json";

export type SceneName = "hero" | "goodstuff" | "sip" | "finale";

type ManifestEntry = {
  count: number;
  dir: string;
  poster: string | null;
};

/**
 * How a scene uses its frames. Files are never deleted: a range just limits
 * which frames are loaded and scrubbed.
 * - startFrame / endFrame: 1-based, inclusive, matching the file names (0001.webp).
 * - hold: share of the scroll (0-1) at the end that stays on endFrame.
 * - focusX: horizontal focal point (0-1) of the product, used to centre the
 *   cover crop on portrait screens.
 */
type SceneRange = {
  startFrame?: number;
  endFrame?: number;
  hold?: number;
  focusX?: number;
  cut?: SceneCut;
};

/**
 * A visible cut in the source clip. `at` is the 1-based frame number of the
 * first frame after the jump (frame 42 = the jump sits between 41 and 42), and
 * `blend` is how many frames either side the cross-dissolve spans.
 */
type SceneCut = {
  at: number;
  blend: number;
};

const RANGES: Record<SceneName, SceneRange> = {
  // Frame 86 hard-cuts back to the wide opening shot; 85 is the push-in peak.
  hero: { endFrame: 85, hold: 0.15, focusX: 0.66 },
  goodstuff: { focusX: 0.6 },
  // Visible cut between frames 41 and 42, dissolved across a few frames.
  sip: { focusX: 0.62, cut: { at: 42, blend: 3 } },
  // Steam is at full height by 56; from 57 it thins and the drinks change.
  finale: { endFrame: 56, hold: 0.2, focusX: 0.66 },
};

export type SceneFrames = ManifestEntry & {
  /** 0-based index of the first and last frame to play. */
  first: number;
  last: number;
  hold: number;
  focusX: number;
  cut: SceneCut | null;
};

const manifest = rawManifest as Partial<Record<string, ManifestEntry>>;

/** Frame info for a scene; an absent scene reads as zero frames, no poster. */
export function getScene(scene: SceneName): SceneFrames {
  const entry = manifest[scene] ?? { count: 0, dir: `/frames/${scene}`, poster: null };
  const range = RANGES[scene];
  const first = Math.min(Math.max((range.startFrame ?? 1) - 1, 0), Math.max(entry.count - 1, 0));
  const last = Math.min(Math.max((range.endFrame ?? entry.count) - 1, first), Math.max(entry.count - 1, 0));
  return { ...entry, first, last, hold: range.hold ?? 0, focusX: range.focusX ?? 0.5, cut: range.cut ?? null };
}

/** 0-based frame indices from `first` to `last` (always included), every `step`th. */
export function frameIndices(first: number, last: number, step = 1): number[] {
  const out: number[] = [];
  for (let i = first; i < last; i += step) out.push(i);
  out.push(last);
  return out;
}

export function frameUrl(dir: string, index: number): string {
  return `${dir}/${String(index + 1).padStart(4, "0")}.webp`;
}

export type FramePool = {
  /** Resolves with every frame once all have loaded; rejects if any fail or the pool is cancelled. */
  done: Promise<HTMLImageElement[]>;
  cancel: () => void;
};

/**
 * Loads the frames at `indices` (0-based) with at most `concurrency` requests
 * in flight; the result is in the same order as `indices`.
 * Frames are decoded before they count as loaded, so drawing never stalls.
 */
export function loadFrames(
  dir: string,
  indices: readonly number[],
  onProgress: (loaded: number) => void,
  concurrency = 6,
): FramePool {
  const count = indices.length;
  const images: HTMLImageElement[] = new Array(count);
  const inFlight = new Set<HTMLImageElement>();
  let next = 0;
  let loaded = 0;
  let cancelled = false;
  let reject: (reason: Error) => void = () => {};

  const done = new Promise<HTMLImageElement[]>((resolve, rej) => {
    reject = rej;
    if (count <= 0) return rej(new Error("no frames"));

    const startNext = () => {
      if (cancelled || next >= count) return;
      const index = next++;
      const img = new Image();
      img.decoding = "async";
      inFlight.add(img);

      img.onload = () => {
        img
          .decode()
          .catch(() => undefined)
          .then(() => {
            inFlight.delete(img);
            if (cancelled) return;
            images[index] = img;
            loaded++;
            onProgress(loaded);
            if (loaded === count) resolve(images);
            else startNext();
          });
      };
      img.onerror = () => {
        inFlight.delete(img);
        if (cancelled) return;
        cancelled = true;
        rej(new Error(`frame failed to load: ${img.src}`));
      };
      img.src = frameUrl(dir, indices[index]);
    };

    for (let i = 0; i < Math.min(concurrency, count); i++) startNext();
  });

  // Callers that cancel don't care about the rejection.
  done.catch(() => undefined);

  return {
    done,
    cancel: () => {
      if (cancelled) return;
      cancelled = true;
      for (const img of inFlight) {
        img.onload = null;
        img.onerror = null;
        img.src = "";
      }
      inFlight.clear();
      images.length = 0;
      reject(new Error("cancelled"));
    },
  };
}
