import { smoothstep } from "../../shared/math";

const TRUNK_PROFILE: ReadonlyArray<readonly [number, number, number]> = [
  [257, 299, 12],
  [284, 295, 12],
  [330, 286, 11],
  [368, 277, 12],
  [400, 270, 13],
  [430, 264, 15],
  [465, 261, 17],
  [495, 262, 18],
  [520, 265, 21],
  [548, 273, 29],
  [562, 276, 40],
];

function sampleBark(y: number): readonly [number, number] {
  let i = 1;
  while (i < TRUNK_PROFILE.length - 1 && TRUNK_PROFILE[i][0] < y) i++;
  const [a, b, c] = TRUNK_PROFILE[i - 1];
  const [d, e, f] = TRUNK_PROFILE[i];
  const t = (y - a) / (d - a);
  return [b + (e - b) * t, c + (f - c) * t];
}

export type PalmDrawer = (
  age: number,
  rise: number,
  focus: number,
  exit: number,
) => void;

export function makePalm(
  img: HTMLImageElement,
  canvas: HTMLCanvasElement,
): PalmDrawer | null {
  const g = canvas.getContext("2d");
  if (!g || !img.naturalWidth) return null;

  const s = img.naturalWidth / 600;
  const zoom = canvas.width / 600;

  function region(pathData: string): HTMLCanvasElement {
    const layer = document.createElement("canvas");
    layer.width = img.naturalWidth;
    layer.height = img.naturalWidth;
    const c = layer.getContext("2d");
    if (!c) return layer;

    c.scale(s, s);
    c.clip(new Path2D(pathData));
    c.drawImage(img, 0, 0, 600, 600);
    const px = c.getImageData(0, 0, layer.width, layer.height);
    for (let i = 0; i < px.data.length; i += 4) {
      const d = px.data;
      d[i + 3] *= smoothstep((250 - Math.min(d[i], d[i + 1], d[i + 2])) / 42);
    }
    c.putImageData(px, 0, 0);
    return layer;
  }

  const grass = region(
    "M0 526L241 526 241 538 265 550 301 540 305 526H600V600H0Z",
  );
  const crown = region(
    "M0 0H600V450H296L296 391 307 318 313 265 286 265 275 305 254 387 229 450H0Z",
  );

  return (age: number, rise: number, focus: number, exit: number) => {
    g.setTransform(zoom, 0, 0, zoom, 0, 0);
    g.clearRect(0, 0, 600, 600);
    if (exit >= 1) return;

    const height = age * (274 + rise * 467);
    const view = 1 + focus * 1.68;
    const baseY = 557 + Math.max(0, height - 270) * 0.99 + rise * 17;

    const project = (t: number): readonly [number, number, number] => {
      const depth = age * t * (55 * Math.sin(t * 3 + rise * 1.7) + rise * 91);
      const k = 1060 / (1060 - depth);
      const x =
        (274 +
          age *
            (t * 29 -
              28 * Math.sin(t * Math.PI) +
              rise * Math.sin(t * 6) * 8) -
          300) *
        k;
      return [300 + x, baseY - height * t * k, k];
    };

    const apex = project(1);
    const cw = (0.035 + 0.891 * Math.sqrt(age) + 0.014 * rise) * apex[2];
    const dx = 300 - (apex[0] + 20 * cw);
    const dy = 180 - (apex[1] - 26 * cw);

    g.save();
    g.translate(300, 213 - exit * 575);
    g.scale(view, view);
    g.translate(-300 + focus * dx, -213 + focus * dy);
    g.drawImage(grass, 0, baseY - 557, 600, 600);

    if (age > 0.004) {
      let last = project(0);
      for (let i = 1; i <= 170; i++) {
        const t = i / 170;
        const point = project(t);
        const y = 557 - t * 297;
        const [cx, rad] = sampleBark(y);
        const r = rad * point[2] * (0.77 + age * 0.23);
        g.drawImage(
          img,
          (cx - rad) * s,
          y * s,
          rad * 2 * s,
          2.5 * s,
          point[0] - r,
          point[1] - 0.45,
          2 * r,
          Math.max(1, last[1] - point[1] + 1.1),
        );
        last = point;
      }
      g.translate(apex[0], apex[1] + 6);
      g.rotate((1 - age) * -0.28 + 0.04 * Math.sin(5 * rise));
      g.scale(cw, cw * (0.74 + 0.26 * age));
      g.drawImage(crown, -299, -266, 600, 600);
    }
    g.restore();
  };
}
