import type { RichHeading } from "./story";

export interface DemoStep {
  readonly id: string;
  readonly label: string;
  readonly hint: string;
  readonly seekTarget: number;
  readonly thresholdMax: number;
}

export const DEMO_STEPS: readonly DemoStep[] = [
  {
    id: "step-check-cap",
    label: "Check the cap",
    hint: "If the green cap is already fitted, go straight to the straw.",
    seekTarget: 0.26,
    thresholdMax: 0.34,
  },
  {
    id: "step-fit-cap",
    label: "Fit the green cap",
    hint: "Line up the stem with the opening. Press gently until the cap sits flat.",
    seekTarget: 0.58,
    thresholdMax: 0.65,
  },
  {
    id: "step-slide-straw",
    label: "Slide in the straw",
    hint: "Slide the green straw through the centre of the green cap. Enjoy chilled, straight from the shell.",
    seekTarget: 0.98,
    thresholdMax: 1.01,
  },
] as const;

export const DEMO_CONTENT = {
  eyebrow: "The easy-open cap",
  heading: { before: "A closer ", emphasis: "look." } as RichHeading,
  ctaLabel: "Request a quote",
  ctaHref: "/enquiry",
  ctaTargetPage: 3 as const,
  canvasAriaLabel: "Drag horizontally to rotate the 3D coconut",
  huskTextureSrc: "/husk.webp",
  fallbackAlt: "Freshly trimmed VivaCoco tender coconut with easy-open green cap",
  fallbackImageSrc: "/dew.webp",
  durationMs: 12000,
  playLabel: "Play demo",
  pauseLabel: "Pause demo",
  resumeLabel: "Resume demo",
  replayLabel: "Replay demo",
  dragHint: "Drag to rotate",
  resetLabel: "Reset view",
} as const;
