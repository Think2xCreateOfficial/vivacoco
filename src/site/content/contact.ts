import { CONTACT_LIMITS, CONTACT_TOPICS } from "../../shared/contact";

export interface SupportPathItem {
  readonly id: string;
  readonly label: string;
  readonly description: string;
  readonly topic: (typeof CONTACT_TOPICS)[number];
  readonly linkLabel?: string;
  readonly linkHref?: string;
}

export const SUPPORT_PATHS: readonly SupportPathItem[] = [
  {
    id: "support-order-followup",
    label: "Order assistance",
    description:
      "Share your VC- or CS- reference if you submitted a request and need an update.",
    topic: "Order support",
  },
  {
    id: "support-delivery-questions",
    label: "Delivery assistance",
    description:
      "Ask about city coverage, celebration windows or scheduled delivery options.",
    topic: "Delivery enquiry",
  },
  {
    id: "support-product-issues",
    label: "Product & freshness support",
    description:
      "Questions about chilling, crown preparation or reporting an issue with a coconut.",
    topic: "Product question",
    linkLabel: "View tender coconut details",
    linkHref: "/product",
  },
  {
    id: "support-opening-help",
    label: "How to open & FAQ",
    description:
      "See the step-by-step green cap and straw guide or browse common questions.",
    topic: "Product question",
    linkLabel: "Read FAQ & 3D guide",
    linkHref: "/faq",
  },
] as const;

export const CONTACT_CONTENT = {
  topics: CONTACT_TOPICS,
  limits: CONTACT_LIMITS,
  channelsHeading: "Talk to us",
  channelsIntro:
    "Call or email our team directly, or send a customer enquiry below for order follow-up and product questions.",
  enquiryHeading: "Customer enquiry",
  enquiryIntro:
    "Choose your enquiry type and preferred reply channel. You will receive a reference once your request is saved.",
  supportHeading: "Customer support",
  supportIntro:
    "Pick an issue below to prefill the support form, or jump directly to our opening guide and answers.",
  bulkHeading: "Business & bulk enquiries",
  bulkIntro:
    "Planning tender coconuts for a wedding, café, hotel or retail counter? Jump straight to the bulk planner with your occasion selected.",
} as const;
