import type { RichHeading } from "./story";

export interface FaqItem {
  readonly id: string;
  readonly question: string;
  readonly answer: string;
  readonly defaultOpen?: boolean;
}

export const FAQ_CONTENT = {
  heading: { before: "Good to ", emphasis: "know." } as RichHeading,
  closeAriaLabel: "Close",
} as const;

export const FAQ_ITEMS: readonly FaqItem[] = [
  {
    id: "faq-inside",
    question: "What’s inside VivaCoco?",
    answer:
      "Just the water naturally found inside a tender coconut. We trim the top and fit a green cap so you can drink straight from the shell.",
    defaultOpen: true,
  },
  {
    id: "faq-knife",
    question: "Do I need a knife?",
    answer:
      "No. Leave the green cap in place and insert a straw through the centre hole. If you lift the cap, press it back in before inserting the straw.",
  },
  {
    id: "faq-serve",
    question: "How should I serve it?",
    answer:
      "Chill the coconut before serving. Keep it upright while you insert the straw and enjoy it fresh once opened.",
  },
  {
    id: "faq-order",
    question: "Can I order for a café or an event?",
    answer:
      "Contact us with the number of coconuts, your location and the date you need them. We’ll confirm availability and pricing.",
  },
] as const;
