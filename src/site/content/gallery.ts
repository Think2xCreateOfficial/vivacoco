import type { EnquiryPurpose } from "../../shared/enquiry";
import type { RichHeading } from "./story";

export interface GalleryCard {
  readonly id: string;
  readonly tabLabel: string;
  readonly heading: string;
  readonly body: string;
  readonly imageSrc: string;
  readonly imageAlt: string;
  readonly ctaLabel: string;
  readonly purpose: EnquiryPurpose;
}

export const GALLERY_CONTENT = {
  sectionAriaLabel: "Serving occasions",
  heading: { before: "Where will you ", emphasis: "sip?" } as RichHeading,
} as const;

export const GALLERY_CARDS: readonly GalleryCard[] = [
  {
    id: "occasion-home",
    tabLabel: "At home",
    heading: "Slow mornings.",
    body: "Serve chilled alongside your favourite breakfast.",
    imageSrc: "/home.webp",
    imageAlt: "A fresh VivaCoco served with breakfast",
    ctaLabel: "Enquire for home",
    purpose: "Home",
  },
  {
    id: "occasion-hospitality",
    tabLabel: "Hospitality",
    heading: "By the pool.",
    body: "A welcome drink for cafés, hotels and resorts.",
    imageSrc: "/hotel.webp",
    imageAlt: "Two tender coconuts at a poolside bar",
    ctaLabel: "Plan regular supply",
    purpose: "Café or hotel",
  },
  {
    id: "occasion-events",
    tabLabel: "Events",
    heading: "A toast together.",
    body: "Bring fresh coconuts to your wedding or celebration.",
    imageSrc: "/tray.webp",
    imageAlt: "VivaCoco on a tray at a garden reception",
    ctaLabel: "Plan an event",
    purpose: "Event",
  },
] as const;
