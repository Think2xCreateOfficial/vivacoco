import {
  ENQUIRY_LIMITS,
  SUPPLY_FREQUENCIES,
  type EnquiryPurpose,
} from "../../shared/enquiry";
import type { RichHeading } from "./story";

export interface PurposeOption {
  readonly id: string;
  readonly value: EnquiryPurpose;
  readonly label: string;
  readonly iconKey: "home" | "event" | "cafe" | "retail";
}

export const PURPOSE_OPTIONS: readonly PurposeOption[] = [
  { id: "purpose-home", value: "Home", label: "Home", iconKey: "home" },
  { id: "purpose-event", value: "Event", label: "Event", iconKey: "event" },
  {
    id: "purpose-cafe",
    value: "Café or hotel",
    label: "Café / Hotel",
    iconKey: "cafe",
  },
  {
    id: "purpose-retail",
    value: "Retail or distribution",
    label: "Retail",
    iconKey: "retail",
  },
] as const;

export const QUOTE_CONTENT = {
  sectionAriaLabel: "Order enquiries",
  bannerEyebrow: "VivaCoco",
  bannerHeading: {
    before: "Fresh for ",
    lineBreak: true,
    emphasis: "every occasion.",
  } as RichHeading,
  stepOrigin: "Order enquiry",
  orderTitle: { before: "Plan your ", emphasis: "order." } as RichHeading,
  contactTitle: { before: "Your ", emphasis: "details." } as RichHeading,
  orderHelp: "Choose who you’re ordering for and how many coconuts you need.",
  contactHelp: "Who should we call about this order?",
  legend: "I'm ordering for",
  cityLabel: "Delivery city",
  cityPlaceholder: "City or town",
  quantityLabel: "Quantity",
  tradeQuantityLabel: "Qty per delivery",
  quantityPlaceholder: "No. of coconuts",
  eventDateLabel: "Event date",
  companyLabel: "Business name",
  frequencyLabel: "Supply frequency",
  continueLabel: "Continue",
  orderDisclaimer: "We’ll confirm availability and pricing by phone.",
  editLabel: "Edit",
  nameLabel: "Name",
  namePlaceholder: "Full name",
  phoneLabel: "Phone",
  phonePlaceholder: "+91 98765 43210",
  notesLabel: "Notes (optional)",
  notesPlaceholder: "Delivery date or special requests",
  submitLabel: "Request a quote",
  submittingLabel: "Sending…",
  consentDisclaimer: "By submitting, you agree to be contacted about this enquiry.",
  successHeading: "Request received.",
  againLabel: "Start another enquiry",
  faqTriggerLabel: "FAQs",
  limits: ENQUIRY_LIMITS,
  frequencies: SUPPLY_FREQUENCIES,
} as const;
