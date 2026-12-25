/**
 * Border-seeded flood-fill background remover.
 * Strips connected near-white studio backgrounds from ImageData while
 * preserving internal bright highlights (turbans, cream domes, sandstone walls).
 */
export function stripWhiteBackground(
  imageData: ImageData,
  options?: {
    threshold?: number;
    softThreshold?: number;
    satTolerance?: number;
    bottomShadowTolerance?: number;
  }
): ImageData {
  const {
    threshold = 212,
    softThreshold = 236,
    satTolerance = 32,
    bottomShadowTolerance = 0,
  } = options || {};

  const { data, width, height } = imageData;
  const total = width * height;
  const visited = new Uint8Array(total);
  const removed = new Uint8Array(total);
  const queue = new Int32Array(total);
  let head = 0;
  let tail = 0;

  const isBg = (idx: number): boolean => {
    const p = idx * 4;
    const r = data[p];
    const g = data[p + 1];
    const b = data[p + 2];
    const max = Math.max(r, g, b);
    const min = Math.min(r, g, b);
    const sat = max - min;
    const lum = (r * 299 + g * 587 + b * 114) / 1000;

    // Optional slightly lower threshold near bottom edge to clear faint studio floor shadow
    const y = (idx / width) | 0;
    const localThresh =
      bottomShadowTolerance > 0 && y > height * 0.86
        ? threshold - bottomShadowTolerance
        : threshold;

    return lum >= localThresh && sat <= satTolerance;
  };

  const pushIfBg = (x: number, y: number) => {
    if (x < 0 || x >= width || y < 0 || y >= height) return;
    const idx = y * width + x;
    if (visited[idx]) return;
    visited[idx] = 1;
    if (isBg(idx)) {
      removed[idx] = 1;
      queue[tail++] = idx;
    }
  };

  // Seed from all 4 outer borders
  for (let x = 0; x < width; x++) {
    pushIfBg(x, 0);
    pushIfBg(x, height - 1);
  }
  for (let y = 1; y < height - 1; y++) {
    pushIfBg(0, y);
    pushIfBg(width - 1, y);
  }

  // BFS flood fill
  while (head < tail) {
    const idx = queue[head++];
    const x = idx % width;
    const y = (idx / width) | 0;
    pushIfBg(x - 1, y);
    pushIfBg(x + 1, y);
    pushIfBg(x, y - 1);
    pushIfBg(x, y + 1);
  }

  // Apply transparency and 1px edge feathering to remove any white halo
  for (let i = 0; i < total; i++) {
    const p = i * 4;
    if (removed[i]) {
      data[p + 3] = 0;
      continue;
    }

    const x = i % width;
    const y = (i / width) | 0;
    let touchesRemoved = false;
    if (x > 0 && removed[i - 1]) touchesRemoved = true;
    else if (x < width - 1 && removed[i + 1]) touchesRemoved = true;
    else if (y > 0 && removed[i - width]) touchesRemoved = true;
    else if (y < height - 1 && removed[i + width]) touchesRemoved = true;

    if (touchesRemoved) {
      const r = data[p];
      const g = data[p + 1];
      const b = data[p + 2];
      const max = Math.max(r, g, b);
      const min = Math.min(r, g, b);
      const sat = max - min;
      const lum = (r * 299 + g * 587 + b * 114) / 1000;
      if (lum > threshold - 26 && sat <= satTolerance + 14) {
        const t = Math.min(1, Math.max(0, (softThreshold - lum) / 48));
        data[p + 3] = Math.round(data[p + 3] * t * t);
      }
    }
  }

  return imageData;
}

const imageCutoutCache = new Map<string, string>();
const imagePendingCache = new Map<string, Promise<string>>();

/**
 * Loads an image URL, strips connected white background once, caches transparent PNG URL.
 */
export function loadTransparentBuilding(src: string): Promise<string> {
  const hit = imageCutoutCache.get(src);
  if (hit) return Promise.resolve(hit);
  const pending = imagePendingCache.get(src);
  if (pending) return pending;

  const task = new Promise<string>((resolve) => {
    const img = new Image();
    img.crossOrigin = "anonymous";
    img.onload = () => {
      try {
        const maxSide = 420;
        const scale = Math.min(1, maxSide / Math.max(img.width, img.height));
        const w = Math.max(1, Math.round(img.width * scale));
        const h = Math.max(1, Math.round(img.height * scale));
        const canvas = document.createElement("canvas");
        canvas.width = w;
        canvas.height = h;
        const ctx = canvas.getContext("2d", { willReadFrequently: true });
        if (!ctx) {
          resolve(src);
          return;
        }
        ctx.drawImage(img, 0, 0, w, h);
        const frame = ctx.getImageData(0, 0, w, h);
        stripWhiteBackground(frame, {
          threshold: 222,
          softThreshold: 242,
          satTolerance: 28,
        });
        ctx.putImageData(frame, 0, 0);
        const dataUrl = canvas.toDataURL("image/png");
        imageCutoutCache.set(src, dataUrl);
        resolve(dataUrl);
      } catch {
        resolve(src);
      }
    };
    img.onerror = () => resolve(src);
    img.src = src;
  });

  imagePendingCache.set(src, task);
  return task;
}
