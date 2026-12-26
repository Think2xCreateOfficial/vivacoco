export function clamp(value: number, min: number, max: number): number {
  if (!Number.isFinite(value)) return min;
  return Math.max(min, Math.min(max, value));
}

export function unit(value: number): number {
  return clamp(value, 0, 1);
}

export function smoothstep(x: number): number {
  const t = unit(x);
  return t * t * (3 - 2 * t);
}

export function easeRange(progress: number, start: number, end: number): number {
  const span = end - start;
  if (!(span > 0)) return progress >= end ? 1 : 0;
  return smoothstep((progress - start) / span);
}

export function safeRatio(numerator: number, denominator: number): number {
  if (!(denominator > 0) || !Number.isFinite(numerator)) return 0;
  return unit(numerator / denominator);
}

export function expSmooth(
  current: number,
  target: number,
  dtMs: number,
  tauMs: number = 65,
  reducedMotion: boolean = false,
): number {
  if (reducedMotion || Math.abs(target - current) > 1) {
    return target;
  }
  const safeDt = Math.max(0, Math.min(120, dtMs));
  const next = current + (target - current) * (1 - Math.exp(-safeDt / tauMs));
  return Math.abs(target - next) < 0.001 ? target : next;
}

export function easeSpin(t: number): number {
  return smoothstep((t - 0.25) / 0.38);
}
