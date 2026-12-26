import { clamp, smoothstep } from "../../shared/math";

export type TurntableRotator = (angle: number) => void;

/**
 * Keys neutral white studio background while preserving white coconut flesh.
 */
export function keyStudioBackground(source: HTMLImageElement): HTMLCanvasElement {
  const texture = document.createElement("canvas");
  const w = source.naturalWidth;
  const h = source.naturalHeight;
  texture.width = w;
  texture.height = h;
  const c = texture.getContext("2d");
  if (!c || !w || !h) return texture;

  c.drawImage(source, 0, 0);
  const frame = c.getImageData(0, 0, w, h);
  const d = frame.data;
  for (let i = 0; i < d.length; i += 4) {
    const lum = Math.min(d[i], d[i + 1], d[i + 2]);
    d[i + 3] = 255 * smoothstep((250 - lum) / 21);
  }
  c.putImageData(frame, 0, 0);
  return texture;
}

/**
 * Projects a rotating shell onto the photographed silhouette while keeping
 * studio lighting in camera space.
 */
export function createTurntable(
  photo: HTMLCanvasElement,
  canvas: HTMLCanvasElement,
): TurntableRotator | null {
  const n = canvas.width;
  const ctx = canvas.getContext("2d", { willReadFrequently: true });
  if (!ctx || !n) return null;

  ctx.drawImage(photo, 0, 0, n, n);
  const source = ctx.getImageData(0, 0, n, n);
  const src = source.data;
  const frame = ctx.createImageData(n, n);
  const out = frame.data;
  out.set(src);

  const left = new Int32Array(n);
  const right = new Int32Array(n);
  for (let y = 0; y < n; y++) {
    let a = 0;
    let b = n - 1;
    while (a < b && src[(y * n + a) * 4 + 3] < 240) a++;
    while (b > a && src[(y * n + b) * 4 + 3] < 240) b--;
    left[y] = a;
    right[y] = b;
  }

  const width = 1024;
  const detail = new Int16Array(width * n);
  const idx = new Uint32Array(n * n);
  const uv = new Uint32Array(n * n);
  const gain = new Float32Array(n * n);
  const base = new Float32Array(n * n);
  let count = 0;

  for (let y = 0; y < n; y++) {
    const lo = left[y];
    const hi = right[y];
    const r = (hi - lo) * 0.5;
    if (r < n * 0.19) continue;

    const lum = new Float32Array(n);
    const sum = new Float32Array(n + 1);
    let last = 135;
    for (let x = 0; x < n; x++) {
      const p = (y * n + x) * 4;
      if (src[p + 3] >= 245) {
        last = 0.33 * src[p] + 0.61 * src[p + 1] + 0.06 * src[p + 2];
      }
      lum[x] = last;
      sum[x + 1] = sum[x] + last;
    }

    const mean = (x: number, reach: number) => {
      const a = clamp(x - reach, lo, hi);
      const b = clamp(x + reach, lo, hi);
      return (sum[b + 1] - sum[a]) / (b - a + 1);
    };

    for (let u = 0; u < width; u++) {
      const a = (u * 2 * Math.PI) / width;
      const x = Math.round(lo + r * (1 + 0.87 * Math.sin(a)));
      const residual = lum[x] - mean(x, Math.round(n * 0.055));
      detail[y * width + u] = clamp(residual, -24, 78);
    }

    for (let x = lo; x <= hi; x++) {
      const p = (y * n + x) * 4;
      if (src[p + 3] < 250) continue;
      const normal = (x - lo - r) / r;
      const z = Math.sqrt(Math.max(0, 1 - normal * normal));
      const ring = clamp(Math.round(y + (1 - z) * n * 0.043), 0, n - 1);
      const az = Math.atan2(normal, z);
      idx[count] = p;
      uv[count] =
        ring * width + ((Math.round((az * width) / (2 * Math.PI)) + width) & 1023);
      base[count] = clamp(mean(x, 10) - lum[x], -55, 16);
      gain[count++] =
        smoothstep((z - 0.1) / 0.34) *
        smoothstep((y / n - 0.095) / 0.13) *
        smoothstep((0.963 - y / n) / 0.085);
    }
  }

  return (angle: number) => {
    const offset = Math.round(angle * width);
    const blend = smoothstep(Math.min(angle, 1 - angle) * 11);
    if (!blend) {
      ctx.putImageData(source, 0, 0);
      return;
    }
    for (let i = 0; i < count; i++) {
      const p = idx[i];
      const coord = uv[i];
      const sample = (coord & ~1023) | ((coord + offset) & 1023);
      const change = gain[i] * blend * (base[i] + detail[sample]);
      const delta = Math.max(change, -src[p + 1] * 0.28);
      out[p] = src[p] + delta;
      out[p + 1] = src[p + 1] + delta;
      out[p + 2] = src[p + 2] + delta * 0.76;
    }
    ctx.putImageData(frame, 0, 0);
  };
}
