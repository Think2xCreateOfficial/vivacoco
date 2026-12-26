import { ENQUIRY_LIMITS, SUPPLY_FREQUENCIES, type EnquiryPurpose } from "../../shared/enquiry";

export interface BulkOccasionCard {
  readonly id: string;
  readonly purpose: EnquiryPurpose;
  readonly label: string;
  readonly subtitle: string;
}

export const BULK_OCCASIONS: readonly BulkOccasionCard[] = [
  {
    id: "bulk-event",
    purpose: "Event",
    label: "Weddings & Events",
    subtitle: "Weddings, parties and celebrations",
  },
  {
    id: "bulk-cafe",
    purpose: "Café or hotel",
    label: "Café & Hotel",
    subtitle: "Hospitality supply",
  },
  {
    id: "bulk-retail",
    purpose: "Retail or distribution",
    label: "Retail & Distribution",
    subtitle: "Regular business orders",
  },
  {
    id: "bulk-home",
    purpose: "Home",
    label: "Home Gathering",
    subtitle: "Personal celebrations",
  },
] as const;

export const BULK_PLANNER_CONTENT = {
  eyebrow: "Bulk Orders",
  heading: "More coconuts. More reasons to celebrate.",
  intro:
    "From weddings to cafés, plan your chilled tender coconut supply cleanly in one screen. Our team confirms availability, pricing and delivery timing directly.",
  imageSrc: "/tray.webp",
  imageAlt: "Chilled VivaCoco tender coconuts arranged on a serving tray",
  quickQuantities: [25, 50, 100, 250] as const,
  frequencies: SUPPLY_FREQUENCIES,
  limits: ENQUIRY_LIMITS,
} as const;
