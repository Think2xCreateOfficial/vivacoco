export type CoconutRenderFn = (
  p: number,
  angle: number,
  cssW: number,
  cssH: number,
) => void;

export function buildRenderer(
  cv: HTMLCanvasElement | OffscreenCanvas,
  palm: string,
  bitmap: ImageBitmap | HTMLImageElement | null,
): CoconutRenderFn | null {
  const ctx = cv.getContext("2d") as
    | CanvasRenderingContext2D
    | OffscreenCanvasRenderingContext2D
    | null;
  if (!ctx) return null;

  const surface = (w: number, h: number): HTMLCanvasElement | OffscreenCanvas =>
    typeof OffscreenCanvas !== "undefined"
      ? new OffscreenCanvas(w, h)
      : Object.assign(document.createElement("canvas"), { width: w, height: h });

  const texCanvas = surface(771, 522);
  const tex = texCanvas.getContext("2d") as
    | CanvasRenderingContext2D
    | OffscreenCanvasRenderingContext2D
    | null;
  if (!tex) return null;

  if (bitmap) {
    tex.drawImage(bitmap, 0, 0, 771, 522);
  } else {
    tex.fillStyle = "#92aa24";
    tex.fillRect(0, 0, 771, 522);
  }
  const skin = tex.getImageData(0, 0, 771, 522).data;

  const { sin, cos, PI, min, max, round } = Math;
  const clamp = (x: number) => min(1, max(0, x));
  const ease = (x: number) => {
    const t = clamp(x);
    return t * t * (3 - 2 * t);
  };

  let frame: ImageData | undefined;
  let zbuf: Float32Array;
  let pixels: Uint32Array;
  let S = 0;
  let X = 0;
  let Y = 0;
  let w = 0;
  let h = 0;
  let tilt = 0;
  let ct = 1;
  let st = 0;
  let seed = 41;

  function rand(): number {
    seed = (seed * 16807) % 2147483647;
    return seed / 2147483647;
  }

  const grain = Float32Array.from({ length: 1024 * 512 }, () => rand() - 0.5);
  const fibers = Float32Array.from({ length: 2048 }, () => rand() - 0.5);

  const label = surface(512, 256);
  label.width = 512;
  label.height = 256;
  const g = label.getContext("2d") as
    | CanvasRenderingContext2D
    | OffscreenCanvasRenderingContext2D;
  g.fillStyle = "#fffef0";
  g.beginPath();
  g.roundRect(2, 81, 508, 143, 60);
  g.fill();
  g.font = "italic 900 88px Arial";
  g.fillStyle = "#00632e";
  g.fillText("VIVA", 19, 182);
  g.fillStyle = "#662e09";
  g.fillText("COCO", 226, 182);
  const path = new Path2D(palm);
  g.translate(191, 7);
  g.scale(1.58, 1.58);
  g.lineWidth = 8;
  g.strokeStyle = "white";
  g.stroke(path);
  g.fillStyle = "green";
  g.fill(path);
  const logo = g.getImageData(0, 0, 512, 256).data;

  function point(x: number, y: number, z: number, r: number, gr: number, b: number) {
    const u = (X + x * S) | 0;
    const v = (Y + (z * st - y * ct) * S) | 0;
    const d = z * ct + y * st;
    if (u < 0 || u >= w - 2 || v < 0 || v >= h - 2) return;
    let i = v * w + u;
    const col =
      0xff000000 |
      (min(255, max(0, b)) << 16) |
      (min(255, max(0, gr)) << 8) |
      min(255, max(0, r));
    for (let j = 0; j < 2; j++, i += w) {
      if (d > zbuf[i]) {
        zbuf[i] = d;
        pixels[i] = col;
      }
      if (d > zbuf[i + 1]) {
        zbuf[i + 1] = d;
        pixels[i + 1] = col;
      }
    }
  }

  const mesh = new Float32Array(1541 * 721 * 7);
  let ready = false;

  function fruit(rot: number, lift: number) {
    let idx = 0;
    const N = 1540;
    const M = 720;
    for (let i = 0; i <= N; i++) {
      const a = (i * 2 * PI) / N - PI;
      const t = a + rot;
      const c = cos(t);
      const s = sin(t);
      const ridge = 0.012 * sin(6 * a) + 0.009 * cos(3 * a);
      const edge = 0.415 + 0.07 * sin(4 * a + 0.5);
      const f = fibers[i & 2047];
      const u = (a * 315 + 256) | 0;

      for (let j = 0; j <= M; j++) {
        if (ready) {
          const radius = mesh[idx++];
          const height = mesh[idx++];
          const nx = mesh[idx++];
          const ny = mesh[idx++];
          if (nx * c * ct + ny * st < -0.09) {
            idx += 3;
            continue;
          }
          let l =
            0.69 +
            0.49 * max(0, nx * (0.55 * c - 0.55 * s) + ny * 0.63) +
            0.085 * ny;
          if (height > 0.65) {
            l *= 1 - 0.21 * max(0, 1 - lift * 3) * max(0, 1 - (radius - 0.27) * 5);
          }
          point(
            s * radius,
            height,
            c * radius,
            mesh[idx++] * l,
            mesh[idx++] * l,
            mesh[idx++] * l,
          );
          continue;
        }

        const q = j / M;
        const top = q > 0.71;
        let y: number;
        let r: number;
        let ny: number;
        let nr: number;
        if (!top) {
          const l = -1.38 + q * 2.58;
          y = sin(l) + ((edge - 0.435) * q) / 0.71;
          r = cos(l) * (1 + ridge);
          ny = sin(l);
          nr = cos(l);
        } else {
          const l = (q - 0.71) / 0.29;
          y = edge + (0.94 - edge) * l;
          r = 0.9 * (1 + ridge) * (1 - l) + 0.273 * l;
          ny = 0.77;
          nr = 0.64;
        }

        let light =
          0.69 +
          0.49 * max(0, nr * (0.55 * c - 0.55 * s) + ny * 0.63) +
          0.085 * ny;
        const n = grain[(j % 512) * 1024 + (i % 1024)];
        const fib = fibers[(i + round(2 * sin(q * 12 + a * 17))) & 2047];
        const noise = n * 25 + fib * 13 + f * 9;
        let R: number;
        let G: number;
        let B: number;
        if (top) {
          light *= 1 - 0.21 * max(0, 1 - lift * 3) * max(0, 1 - (r - 0.27) * 5);
          R = 241 + noise;
          G = 218 + noise;
          B = 173 + noise;
        } else {
          const patch =
            sin(9 * a + q * 5) * 12 +
            sin(23 * a + q * 9) * 5 +
            cos(42 * a - q * 4) * 4;
          const column = i > 770 ? 1540 - i : i;
          const texel = ((520 - j) * 771 + column) * 4;
          R = skin[texel] * 0.88 + noise * 0.4 + patch * 0.32;
          G = skin[texel + 1] * 0.92 + noise * 0.36 + patch * 0.2;
          B = skin[texel + 2] * 0.91 + noise * 0.26;
          if (u >= 0 && u < 512) {
            const vCoord = (120 - y * 298) | 0;
            if (vCoord >= 0 && vCoord < 256) {
              const k = (vCoord * 512 + u) * 4;
              if (logo[k + 3] > 120) {
                R = logo[k];
                G = logo[k + 1];
                B = logo[k + 2];
              }
            }
          }
        }
        mesh[idx++] = r;
        mesh[idx++] = y;
        mesh[idx++] = nr;
        mesh[idx++] = ny;
        mesh[idx++] = R;
        mesh[idx++] = G;
        mesh[idx++] = B;
        if (nr * c * ct + ny * st >= -0.09) {
          point(s * r, y, c * r, R * light, G * light, B * light);
        }
      }
    }
    ready = true;
  }

  function lathe(
    profile: ReadonlyArray<readonly [number, number]>,
    rgb: readonly [number, number, number],
    offset = 0,
    bend = false,
  ) {
    for (let j = 1; j < profile.length; j++) {
      const [r0, y0] = profile[j - 1];
      const [r1, y1] = profile[j];
      const len = Math.hypot(r1 - r0, y1 - y0);
      const n = Math.ceil(len * S * 1.3);
      const m = Math.ceil(max(r0, r1) * S * 5);
      for (let i = 0; i <= m; i++) {
        const a = (2 * PI * i) / m;
        const s = sin(a);
        const c = cos(a);
        const L =
          0.66 +
          0.43 *
            max(
              0,
              ((0.55 * c - 0.58 * s) * (y1 - y0) - 0.65 * (r1 - r0)) / len,
            );
        const gloss =
          rgb[1] > 100 ? Math.pow(max(0, c * 0.9 - s * 0.435), 22) * 44 : 0;
        for (let k = 0; k <= n; k++) {
          const q = k / n;
          const r = r0 + (r1 - r0) * q;
          const y = y0 + (y1 - y0) * q;
          point(
            r * s + (bend ? (y + offset - 1.02) * 0.345 : 0),
            y + offset,
            r * c,
            rgb[0] * L + gloss,
            rgb[1] * L + gloss,
            rgb[2] * L + gloss,
          );
        }
      }
    }
  }

  const beads = Array.from({ length: 570 }, () => [
    rand() * 2 * PI - PI,
    rand() * 1.25 - 0.83,
    0.002 + Math.pow(rand(), 3) * 0.016,
  ]);

  function dew(rot: number) {
    for (const [a, y, size] of beads) {
      const z = cos(a + rot);
      const r = Math.sqrt(1 - y * y);
      if (
        z * r * ct + y * st < 0.23 ||
        (Math.abs(a) < 0.85 && y > -0.41 && y < 0.3)
      ) {
        continue;
      }
      const x = X + sin(a + rot) * r * S;
      const v = Y + (z * r * st - y * ct) * S;
      const d = S * size;
      const idx = round(v) * w + round(x);
      if (zbuf[idx] < 0.24) continue;
      const glint = ctx!.createRadialGradient(
        x - d * 0.35,
        v - d * 0.45,
        0,
        x,
        v,
        d,
      );
      glint.addColorStop(0, "#fffffff5");
      glint.addColorStop(0.24, "#ffffffaa");
      glint.addColorStop(0.42, "#15260433");
      glint.addColorStop(0.79, "#26390c4a");
      glint.addColorStop(1, "#fffffe66");
      ctx!.fillStyle = glint;
      ctx!.beginPath();
      ctx!.ellipse(x, v, d, d * 1.16, 0, 0, 2 * PI);
      ctx!.fill();
    }
  }

  return function render(p: number, angle: number, cssW: number, cssH: number) {
    if (!cssW || !cssH) return;
    const d = min(2.5, 865 / cssH, 965 / cssW);
    w = round(cssW * d);
    h = round(cssH * d);
    if (!w || !h) return;

    if (cv.width !== w || cv.height !== h || !frame) {
      cv.width = w;
      cv.height = h;
      frame = ctx.createImageData(w, h);
      pixels = new Uint32Array(frame.data.buffer);
      zbuf = new Float32Array(w * h);
    }

    pixels.fill(0);
    zbuf.fill(-10);

    const lift = 0.66 * (ease(p / 0.25) - ease((p - 0.34) / 0.23));
    const sip = ease((p - 0.65) / 0.31);
    tilt = 0.31 + 0.36 * lift - 0.1 * sip;
    st = sin(tilt);
    ct = cos(tilt);
    S = min(w * 0.43, h / (3.22 + 0.18 * lift));
    X = w * 0.5;
    Y = h * 0.55 + S * (0.24 * lift + 0.24 * sip);

    const rot =
      angle + 0.46 * sin(p * 2 * PI) - 0.22 * (1 - p) + PI * 2 * ease((p - 0.25) / 0.38);
    fruit(rot, lift);
    lathe(
      [
        [0.274, 0.938],
        [0.12, 0.94],
      ],
      [239, 211, 163],
    );
    lathe(
      [
        [0.12, 0.94],
        [0, 0.94],
      ],
      [75, 45, 17],
    );
    lathe(
      [
        [0.082, 0.62],
        [0.082, 0.946],
        [0.397, 0.946],
        [0.41, 0.96],
        [0.41, 1.005],
        [0.397, 1.02],
        [0.075, 1.02],
        [0.075, 1.016],
      ],
      [87, 191, 12],
      lift,
    );
    lathe(
      [
        [0.075, 1.016],
        [0, 1.016],
      ],
      [13, 64, 21],
      lift,
    );
    if (sip > 0) {
      const base = 1.0 + (1 - sip) * 0.71;
      lathe(
        [
          [0.053, 0.95],
          [0.053, 1.84],
          [0.041, 1.84],
        ],
        [14, 175, 33],
        base - 1,
        true,
      );
      lathe(
        [
          [0.041, 1.84],
          [0, 1.84],
        ],
        [11, 73, 23],
        base - 1,
        true,
      );
    }

    ctx.putImageData(frame, 0, 0);
    dew(rot);

    ctx.save();
    ctx.globalCompositeOperation = "destination-over";
    ctx.translate(X, Y + S * 1.05);
    ctx.scale(S, S * 0.13);
    const sh = ctx.createRadialGradient(0, 0, 0, 0, 0, 1);
    sh.addColorStop(0, "#344a1970");
    sh.addColorStop(1, "#44562000");
    ctx.fillStyle = sh;
    ctx.fillRect(-1, -1, 2, 2);
    ctx.restore();
  };
}
