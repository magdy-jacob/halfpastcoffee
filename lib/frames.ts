import rawManifest from "@/public/frames/manifest.json";

export type SceneName = "hero" | "goodstuff" | "sip" | "finale";

export type SceneFrames = {
  count: number;
  dir: string;
  poster: string | null;
};

const manifest = rawManifest as Partial<Record<string, SceneFrames>>;

/** Frame info for a scene; an absent scene reads as zero frames, no poster. */
export function getScene(scene: SceneName): SceneFrames {
  return manifest[scene] ?? { count: 0, dir: `/frames/${scene}`, poster: null };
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
 * Loads `count` frames with at most `concurrency` requests in flight.
 * Frames are decoded before they count as loaded, so drawing never stalls.
 */
export function loadFrames(
  dir: string,
  count: number,
  onProgress: (loaded: number) => void,
  concurrency = 6,
): FramePool {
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
      img.src = frameUrl(dir, index);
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
