import { z } from "zod";

export const ENQUIRY_PURPOSES = [
  "Home",
  "Event",
  "Café or hotel",
  "Retail or distribution",
] as const;

export type EnquiryPurpose = (typeof ENQUIRY_PURPOSES)[number];

export const SUPPLY_FREQUENCIES = [
  "Once",
  "Daily",
  "Weekly",
  "Monthly",
] as const;

export type SupplyFrequency = (typeof SUPPLY_FREQUENCIES)[number];

export const ENQUIRY_LIMITS = {
  maxBodyBytes: 8192,
  nameMin: 2,
  nameMax: 80,
  cityMin: 2,
  cityMax: 90,
  companyMin: 2,
  companyMax: 100,
  quantityMin: 1,
  quantityMax: 1_000_000,
  notesMax: 500,
  phoneMinLength: 10,
  phoneMaxLength: 22,
  phoneMinDigits: 10,
  phoneMaxDigits: 15,
} as const;

export const PHONE_FORMAT_REGEX = /^[+]?[0-9 ()-]{10,22}$/;
export const PHONE_DIGITS_REGEX = /^\d{10,15}$/;
export const PHONE_REPEATED_REGEX = /^(\d)\1+$/;
export const ISO_DATE_REGEX = /^(\d{4})-(\d{2})-(\d{2})$/;

const istDateFormatter = new Intl.DateTimeFormat("en-CA", {
  timeZone: "Asia/Kolkata",
  year: "numeric",
  month: "2-digit",
  day: "2-digit",
});

/**
 * Returns today's calendar date (YYYY-MM-DD) in Asia/Kolkata at the given instant.
 */
export function getTodayInIST(now: Date = new Date()): string {
  const parts = istDateFormatter.formatToParts(now);
  const year = parts.find((p) => p.type === "year")?.value ?? "";
  const month = parts.find((p) => p.type === "month")?.value ?? "";
  const day = parts.find((p) => p.type === "day")?.value ?? "";
  return `${year}-${month}-${day}`;
}

/**
 * Validates that a YYYY-MM-DD string represents an actual Gregorian calendar date.
 */
export function isValidCalendarDate(value: string): boolean {
  const match = ISO_DATE_REGEX.exec(value);
  if (!match) return false;
  const year = Number(match[1]);
  const month = Number(match[2]);
  const day = Number(match[3]);
  const probe = new Date(Date.UTC(year, month - 1, day));
  return (
    probe.getUTCFullYear() === year &&
    probe.getUTCMonth() === month - 1 &&
    probe.getUTCDate() === day
  );
}

/**
 * Validates phone characters, 10-15 digit count, and excludes repeated identical digits.
 */
export function validatePhoneValue(value: string): boolean {
  const trimmed = value.trim();
  if (!PHONE_FORMAT_REGEX.test(trimmed)) return false;
  const digits = trimmed.replace(/\D/g, "");
  return PHONE_DIGITS_REGEX.test(digits) && !PHONE_REPEATED_REGEX.test(digits);
}

/**
 * Accepts a positive integer number or decimal digit string in [1, 1_000_000].
 * Rejects booleans, arrays, fractions, scientific notation, and implicit coercion.
 */
export function parseEnquiryQuantity(value: unknown): number | null {
  if (typeof value === "number") {
    if (!Number.isInteger(value)) return null;
    return value >= ENQUIRY_LIMITS.quantityMin && value <= ENQUIRY_LIMITS.quantityMax
      ? value
      : null;
  }
  if (typeof value === "string") {
    const trimmed = value.trim();
    if (!/^\d+$/.test(trimmed)) return null;
    const parsed = Number(trimmed);
    if (!Number.isSafeInteger(parsed)) return null;
    return parsed >= ENQUIRY_LIMITS.quantityMin && parsed <= ENQUIRY_LIMITS.quantityMax
      ? parsed
      : null;
  }
  return null;
}

export function normalizeOptionalText(value: string | null | undefined): string | null {
  if (typeof value !== "string") return null;
  const trimmed = value.trim();
  return trimmed.length > 0 ? trimmed : null;
}

export function formatReferenceHint(uuid: string): string {
  return uuid.slice(0, 8).toUpperCase();
}

export function isBusinessPurpose(purpose: EnquiryPurpose): boolean {
  return purpose === "Café or hotel" || purpose === "Retail or distribution";
}

export function createEnquirySchema(now: Date = new Date()) {
  const todayIst = getTodayInIST(now);
  const trimmedString = z.string().trim();

  const baseFields = {
    id: z
      .string()
      .uuid()
      .transform((v) => v.toLowerCase()),
    name: trimmedString.min(ENQUIRY_LIMITS.nameMin).max(ENQUIRY_LIMITS.nameMax),
    phone: trimmedString.refine(
      validatePhoneValue,
      "Enter a valid phone number with 10–15 digits.",
    ),
    city: trimmedString.min(ENQUIRY_LIMITS.cityMin).max(ENQUIRY_LIMITS.cityMax),
    quantity: z.unknown().transform((val, ctx) => {
      const parsed = parseEnquiryQuantity(val);
      if (parsed === null) {
        ctx.addIssue({
          code: z.ZodIssueCode.custom,
          message: "Enter a whole number of coconuts between 1 and 1,000,000.",
        });
        return z.NEVER;
      }
      return parsed;
    }),
    notes: trimmedString
      .max(ENQUIRY_LIMITS.notesMax)
      .optional()
      .nullable()
      .transform((v) => normalizeOptionalText(v)),
    website: z.literal(""),
  };

  const homeSchema = z
    .object({
      ...baseFields,
      purpose: z.literal("Home"),
    })
    .strict();

  const eventSchema = z
    .object({
      ...baseFields,
      purpose: z.literal("Event"),
      eventDate: trimmedString
        .refine(isValidCalendarDate, "Choose an event date from today onwards.")
        .refine(
          (value) => value >= todayIst,
          "Choose an event date from today onwards.",
        ),
    })
    .strict();

  const cafeSchema = z
    .object({
      ...baseFields,
      purpose: z.literal("Café or hotel"),
      company: trimmedString
        .min(ENQUIRY_LIMITS.companyMin)
        .max(ENQUIRY_LIMITS.companyMax),
      frequency: z.enum(SUPPLY_FREQUENCIES),
    })
    .strict();

  const retailSchema = z
    .object({
      ...baseFields,
      purpose: z.literal("Retail or distribution"),
      company: trimmedString
        .min(ENQUIRY_LIMITS.companyMin)
        .max(ENQUIRY_LIMITS.companyMax),
      frequency: z.enum(SUPPLY_FREQUENCIES),
    })
    .strict();

  return z.discriminatedUnion("purpose", [
    homeSchema,
    eventSchema,
    cafeSchema,
    retailSchema,
  ]);
}

export type ValidatedEnquiry = z.infer<ReturnType<typeof createEnquirySchema>>;
