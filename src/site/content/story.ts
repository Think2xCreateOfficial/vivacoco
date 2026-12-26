export type IconId = "palm" | "leaf" | "drop" | "bag" | "coco";

export interface RichHeading {
  readonly before: string;
  readonly lineBreak?: boolean;
  readonly emphasis: string;
  readonly after?: string;
}

export interface StudioVerse {
  readonly id: string;
  readonly icon: IconId;
  readonly origin: string;
  readonly headingTag: "h1" | "h2";
  readonly heading: RichHeading;
  readonly body: string;
  readonly jumpPosition: number;
  readonly boundaryStart: number;
  readonly boundaryEnd: number;
  readonly isServing?: boolean;
  readonly primaryAction?: {
    readonly id?: string;
    readonly label: string;
    readonly targetPage?: 0 | 1 | 2 | 3;
    readonly href?: string;
    readonly iconKind: "down" | "right";
  };
  readonly secondaryPlayLabel?: string;
}

export const STUDIO_VERSES: readonly StudioVerse[] = [
  {
    id: "verse-origin",
    icon: "leaf",
    origin: "First time in Tamil Nadu",
    headingTag: "h1",
    heading: { before: "From palm", lineBreak: true, emphasis: "to first sip." },
    body: "Fresh tender coconut water, served in the very shell it grew in.",
    jumpPosition: 0,
    boundaryStart: 0,
    boundaryEnd: 0.102,
    primaryAction: {
      id: "begin",
      label: "Explore the story",
      iconKind: "down",
    },
    secondaryPlayLabel: "Play story",
  },
  {
    id: "verse-palm",
    icon: "leaf",
    origin: "The palm",
    headingTag: "h2",
    heading: { before: "Up to", lineBreak: true, emphasis: "the sky." },
    body: "From the soil to the sunlight, the palm grows a little taller with each new frond.",
    jumpPosition: 0.146,
    boundaryStart: 0.102,
    boundaryEnd: 0.217,
  },
  {
    id: "verse-fruit",
    icon: "coco",
    origin: "The fruit",
    headingTag: "h2",
    heading: { before: "Green and", lineBreak: true, emphasis: "growing." },
    body: "Under the fronds, a young coconut fills with naturally sweet water.",
    jumpPosition: 0.292,
    boundaryStart: 0.217,
    boundaryEnd: 0.355,
  },
  {
    id: "verse-harvest",
    icon: "coco",
    origin: "The harvest",
    headingTag: "h2",
    heading: { before: "Picked", lineBreak: true, emphasis: "tender." },
    body: "We harvest it young. The coconut water stays inside its original shell.",
    jumpPosition: 0.447,
    boundaryStart: 0.355,
    boundaryEnd: 0.478,
  },
  {
    id: "verse-signature-cut",
    icon: "palm",
    origin: "The signature cut",
    headingTag: "h2",
    heading: { before: "Freshly", lineBreak: true, emphasis: "trimmed." },
    body: "We trim the crown and prepare a small opening. Look for the VivaCoco palm on the shell.",
    jumpPosition: 0.566,
    boundaryStart: 0.478,
    boundaryEnd: 0.596,
  },
  {
    id: "verse-serving-cap",
    icon: "coco",
    origin: "Easy serving · 01",
    headingTag: "h2",
    heading: { before: "Press the", lineBreak: true, emphasis: "green cap." },
    body: "Line up the stem with the opening. Press gently until the green disc rests on top.",
    jumpPosition: 0.65,
    boundaryStart: 0.596,
    boundaryEnd: 0.735,
    isServing: true,
  },
  {
    id: "verse-serving-straw",
    icon: "coco",
    origin: "Easy serving · 02",
    headingTag: "h2",
    heading: { before: "Slide in", lineBreak: true, emphasis: "the straw." },
    body: "Guide the green straw through the centre hole. The cap stays in place.",
    jumpPosition: 0.833,
    boundaryStart: 0.735,
    boundaryEnd: 0.878,
    isServing: true,
  },
  {
    id: "verse-serving-sip",
    icon: "drop",
    origin: "Easy serving · 03",
    headingTag: "h2",
    heading: { before: "Ready", lineBreak: true, emphasis: "to sip." },
    body: "Serve chilled, straight from the coconut. No knife, no pouring.",
    jumpPosition: 0.995,
    boundaryStart: 0.878,
    boundaryEnd: 1.1,
    primaryAction: {
      label: "Get a Quote",
      targetPage: 3,
      href: "/enquiry",
      iconKind: "right",
    },
  },
] as const;

export interface FilmScene {
  readonly id: string;
  readonly className: string;
  readonly sectionClassName: string;
  readonly layerKind: "video" | "image";
  readonly mediaSrc: string;
  readonly posterSrc?: string;
  readonly mediaAlt?: string;
  readonly eyebrow: string;
  readonly eyebrowIcon?: IconId;
  readonly heading: RichHeading;
  readonly body: string;
  readonly reelLabel: string;
  readonly jumpLabel: string;
  readonly benefits?: readonly { readonly icon: IconId; readonly label: string }[];
  readonly primaryCta?: {
    readonly label: string;
    readonly targetPage: 0 | 1 | 2 | 3;
    readonly href: string;
  };
  readonly secondaryCta?:
    | { readonly kind: "watch"; readonly label: string; readonly href: string }
    | {
        readonly kind: "page";
        readonly label: string;
        readonly targetPage: 0 | 1 | 2 | 3;
        readonly href: string;
      };
  readonly faqButtonLabel?: string;
}

export const FILM_SCENES: readonly FilmScene[] = [
  {
    id: "scene-waterfall",
    className: "layer first",
    sectionClassName: "lead",
    layerKind: "video",
    mediaSrc: "/river.mp4",
    posterSrc: "/river.webp",
    eyebrow: "Straight from the shell",
    eyebrowIcon: "leaf",
    heading: { before: "Freshness in", lineBreak: true, emphasis: "every drop." },
    body: "Natural tender coconut water, ready to sip straight from the shell.",
    reelLabel: "Waterfall",
    jumpLabel: "Scroll to explore",
    primaryCta: {
      label: "Our Coconut",
      targetPage: 1,
      href: "/coconut",
    },
    secondaryCta: {
      kind: "watch",
      label: "Watch 3D demo",
      href: "/how-to-open",
    },
  },
  {
    id: "scene-grove",
    className: "layer scene grove",
    sectionClassName: "chapter tree",
    layerKind: "image",
    mediaSrc: "/grove.webp",
    mediaAlt: "",
    eyebrow: "The tender coconut",
    heading: { before: "It starts ", lineBreak: true, emphasis: "on the palm." },
    body: "Under that green husk, the coconut holds its own naturally sweet water. We leave it right there.",
    reelLabel: "Coconut grove",
    jumpLabel: "The signature cut",
  },
  {
    id: "scene-trim",
    className: "layer scene trim",
    sectionClassName: "chapter crown",
    layerKind: "image",
    mediaSrc: "/trim.webp",
    mediaAlt: "",
    eyebrow: "The signature cut",
    heading: { before: "One little ", lineBreak: true, emphasis: "green cap." },
    body: "We trim the crown and fit a cap with a small opening for your straw.",
    reelLabel: "Green cap",
    jumpLabel: "Ready to serve",
  },
  {
    id: "scene-serve",
    className: "layer final",
    sectionClassName: "ready",
    layerKind: "video",
    mediaSrc: "/serve.mp4",
    posterSrc: "/serve.webp",
    eyebrow: "VivaCoco Tender Coconut",
    heading: { before: "Ready to ", emphasis: "serve." },
    body: "Chill it, slide in the straw and sip straight from the coconut.",
    reelLabel: "Ready to serve",
    jumpLabel: "How to open",
    benefits: [
      { icon: "leaf", label: "100% natural" },
      { icon: "coco", label: "No knife needed" },
    ],
    primaryCta: {
      label: "Get a Quote",
      targetPage: 3,
      href: "/enquiry",
    },
    secondaryCta: {
      kind: "page",
      label: "See how it works",
      targetPage: 2,
      href: "/how-to-open",
    },
    faqButtonLabel: "Common questions",
  },
] as const;

export const STUDIO_UI = {
  sectionAriaLabel: "From the palm to the first sip",
  scrollLabel: "Scroll to explore",
  pauseStoryLabel: "Pause story",
  playStoryLabel: "Play story",
  pauseButtonShort: "Pause",
  previousLabel: "Previous scene",
  nextLabel: "Next scene",
} as const;
