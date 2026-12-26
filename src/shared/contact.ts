import { z } from "zod";
import { normalizeOptionalText, validatePhoneValue } from "./enquiry";

export const CONTACT_TOPICS = [
  "General question",
  "Product question",
  "Order support",
  "Delivery enquiry",
  "Bulk order",
  "Business partnership",
] as const;

export type ContactTopic = (typeof CONTACT_TOPICS)[number];

export const REPLY_CHANNELS = ["phone", "email"] as const;
export type ReplyChannel = (typeof REPLY_CHANNELS)[number];

export const CONTACT_LIMITS = {
  maxBodyBytes: 8192,
  nameMin: 2,
  nameMax: 80,
  messageMin: 10,
  messageMax: 1000,
  orderReferenceMax: 64,
  emailMax: 160,
  phoneMinLength: 10,
  phoneMaxLength: 22,
} as const;

export function createContactSchema() {
  const trimmed = z.string().trim();

  const common = {
    id: z
      .string()
      .uuid()
      .transform((v) => v.toLowerCase()),
    topic: z.enum(CONTACT_TOPICS),
    name: trimmed.min(CONTACT_LIMITS.nameMin).max(CONTACT_LIMITS.nameMax),
    message: z
      .string()
      .trim()
      .min(CONTACT_LIMITS.messageMin)
      .max(CONTACT_LIMITS.messageMax),
    orderReference: trimmed
      .max(CONTACT_LIMITS.orderReferenceMax)
      .optional()
      .nullable()
      .transform((v) => normalizeOptionalText(v)),
    website: z.literal(""),
  };

  const phoneBranch = z
    .object({
      ...common,
      replyChannel: z.literal("phone"),
      replyValue: trimmed.refine(
        validatePhoneValue,
        "Enter a valid phone number with 10–15 digits.",
      ),
    })
    .strict();

  const emailBranch = z
    .object({
      ...common,
      replyChannel: z.literal("email"),
      replyValue: trimmed
        .max(CONTACT_LIMITS.emailMax)
        .email("Enter a valid email address."),
    })
    .strict();

  return z.discriminatedUnion("replyChannel", [phoneBranch, emailBranch]);
}

export type ValidatedContactRequest = z.infer<
  ReturnType<typeof createContactSchema>
>;
