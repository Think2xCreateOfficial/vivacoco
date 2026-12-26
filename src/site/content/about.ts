import type { RichHeading } from "./story";

export interface StorySectionProps {
  readonly id: string;
  readonly path: string;
  readonly eyebrow: string;
  readonly heading: RichHeading;
  readonly paragraphs: readonly string[];
  readonly imageSrc: string;
  readonly imageAlt: string;
  readonly imagePosition: "left" | "right";
}

export const ABOUT_SECTIONS: readonly StorySectionProps[] = [
  {
    id: "about-our-story",
    path: "/about/our-story",
    eyebrow: "Our Story",
    heading: { before: "From palm ", emphasis: "to first sip." },
    paragraphs: [
      "VivaCoco brings fresh tender coconut water to your table inside the very shell it grew in. Instead of cracking open husks with a heavy blade or pouring water into single-use bottles, we keep the coconut intact until the moment you sip.",
      "Every coconut is prepared for effortless serving at home, in cafés and hotels, and at celebrations across Tamil Nadu.",
    ],
    imageSrc: "/grove.webp",
    imageAlt: "Sunlit coconut palm grove with green tender coconuts",
    imagePosition: "left",
  },
  {
    id: "about-the-palm",
    path: "/about/the-palm",
    eyebrow: "Our Coconut Journey",
    heading: { before: "Rooted in ", emphasis: "nature." },
    paragraphs: [
      "Each palm rises frond by frond toward the sun while young green coconuts fill naturally with sweet, clear water under the husk.",
      "We harvest the fruit while tender so the water remains bright, refreshing and sealed inside its own natural shell.",
    ],
    imageSrc: "/raw.webp",
    imageAlt: "Whole green tender coconut freshly harvested from the palm",
    imagePosition: "right",
  },
  {
    id: "about-preparation",
    path: "/about/preparation",
    eyebrow: "Preparation",
    heading: { before: "The signature ", emphasis: "crown trim." },
    paragraphs: [
      "We trim the crown cleanly and create a neat opening at the top of the shell—no machete or awkward kitchen tools required on your end.",
      "Look for the VivaCoco palm mark on the trimmed coconut before fitting the cap.",
    ],
    imageSrc: "/trim.webp",
    imageAlt: "Trimmed tender coconut crown prepared with the VivaCoco signature cut",
    imagePosition: "left",
  },
  {
    id: "about-serving",
    path: "/about/serving",
    eyebrow: "Serving Experience",
    heading: { before: "Cap, straw, ", emphasis: "first sip." },
    paragraphs: [
      "Three quick actions turn a chilled tender coconut into a clean, spill-free drink: check the opening, press the green cap until it rests flat on the rim, and slide the green straw straight through the centre hole.",
      "Explore the interactive 3D opening guide whenever you want to preview the fit up close.",
    ],
    imageSrc: "/sip.webp",
    imageAlt: "Chilled VivaCoco tender coconut with green cap and straw ready to sip",
    imagePosition: "right",
  },
  {
    id: "about-our-customers",
    path: "/about/our-customers",
    eyebrow: "Our Commitment",
    heading: { before: "Fresh for ", emphasis: "every table." },
    paragraphs: [
      "From quiet morning breakfasts to poolside hospitality and wedding receptions, VivaCoco adapts easily whether you need a few coconuts for home or scheduled deliveries for your venue.",
      "Reach our team directly for availability, unit orders or recurring bulk supply.",
    ],
    imageSrc: "/hotel.webp",
    imageAlt: "VivaCoco tender coconuts served chilled poolside for hospitality guests",
    imagePosition: "left",
  },
] as const;

export const ABOUT_SERVING_STEPS = [
  {
    id: "about-step-1",
    title: "01 · Check the cap",
    body: "Ensure the trimmed opening is clean or the fitted green cap sits cleanly on the rim.",
    imageSrc: "/dew.webp",
    imageAlt: "Trimmed tender coconut crown ready for the cap",
  },
  {
    id: "about-step-2",
    title: "02 · Press the green cap",
    body: "Align the stem with the opening and press gently until the green disc rests flat.",
    imageSrc: "/press.webp",
    imageAlt: "VivaCoco easy-open green cap and stem",
  },
  {
    id: "about-step-3",
    title: "03 · Slide in the straw",
    body: "Guide the green straw through the centre opening and serve chilled.",
    imageSrc: "/sip.webp",
    imageAlt: "Tender coconut served with green cap and straw in place",
  },
] as const;
