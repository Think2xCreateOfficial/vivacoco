export interface MediaAsset {
  readonly id: string;
  readonly path: string;
  readonly kind: "image" | "video" | "font";
}

export const MEDIA_ASSETS: readonly MediaAsset[] = [
  { id: "tree-photo", path: "/tree.webp", kind: "image" },
  { id: "palm-hand", path: "/hand.webp", kind: "image" },
  { id: "raw-nut", path: "/raw.webp", kind: "image" },
  { id: "dew-nut", path: "/dew.webp", kind: "image" },
  { id: "press-cap", path: "/press.webp", kind: "image" },
  { id: "sip-portrait", path: "/sip.webp", kind: "image" },
  { id: "river-poster", path: "/river.webp", kind: "image" },
  { id: "river-video", path: "/river.mp4", kind: "video" },
  { id: "grove-image", path: "/grove.webp", kind: "image" },
  { id: "trim-image", path: "/trim.webp", kind: "image" },
  { id: "serve-poster", path: "/serve.webp", kind: "image" },
  { id: "serve-video", path: "/serve.mp4", kind: "video" },
  { id: "husk-texture", path: "/husk.webp", kind: "image" },
  { id: "gallery-home", path: "/home.webp", kind: "image" },
  { id: "gallery-hotel", path: "/hotel.webp", kind: "image" },
  { id: "gallery-tray", path: "/tray.webp", kind: "image" },
  { id: "font-dm-regular", path: "/DMSans_400Regular.ttf", kind: "font" },
  { id: "font-dm-bold", path: "/DMSans_700Bold.ttf", kind: "font" },
  { id: "font-fraunces-regular", path: "/Fraunces_400Regular.ttf", kind: "font" },
  {
    id: "font-fraunces-italic",
    path: "/Fraunces_400Regular_Italic.ttf",
    kind: "font",
  },
] as const;

export const MEDIA_BY_ID = new Map<string, MediaAsset>(
  MEDIA_ASSETS.map((asset) => [asset.id, asset]),
);
