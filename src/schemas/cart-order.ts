import { z } from "zod";
import { getTodayInIST, isValidCalendarDate, validatePhoneValue } from "../shared/enquiry";

export interface CartCustomerDetailsInput {
  readonly fullName: string;
  readonly mobile: string;
  readonly alternateMobile?: string;
  readonly doorNo: string;
  readonly streetArea: string;
  readonly landmark?: string;
  readonly city: string;
  readonly state: string;
  readonly pinCode: string;
  readonly preferredDate?: string;
  readonly orderNotes?: string;
}

export function createCartCustomerSchema(now: Date = new Date()) {
  const trimmed = z.string().trim();
  const optionalText = (max: number) =>
    trimmed
      .max(max)
      .optional()
      .transform((val) => {
        if (!val) return undefined;
        return val.length > 0 ? val : undefined;
      });

  return z.object({
    fullName: trimmed.min(2, "Enter your full name (at least 2 characters).").max(80),
    mobile: trimmed.refine(
      validatePhoneValue,
      "Enter a valid mobile number with 10–15 digits.",
    ),
    alternateMobile: trimmed
      .max(22)
      .optional()
      .transform((val) => (val && val.length > 0 ? val : undefined))
      .refine(
        (val) => !val || validatePhoneValue(val),
        "Alternate mobile must have 10–15 valid digits.",
      ),
    doorNo: trimmed.min(1, "Enter your house, flat or door number.").max(60),
    streetArea: trimmed.min(3, "Enter your street, road or area name.").max(140),
    landmark: optionalText(100),
    city: trimmed.min(2, "Enter your delivery city.").max(90),
    state: trimmed.min(2, "Enter your state.").max(60),
    pinCode: trimmed.regex(/^\d{6}$/, "Enter a valid 6-digit PIN code."),
    preferredDate: trimmed
      .optional()
      .transform((val) => (val && val.length > 0 ? val : undefined))
      .refine((val) => {
        if (!val) return true;
        if (!isValidCalendarDate(val)) return false;
        return val >= getTodayInIST(now);
      }, "Preferred delivery date cannot be in the past."),
    orderNotes: optionalText(500),
  });
}

export function validateCartCustomerDetails(
  input: CartCustomerDetailsInput,
  now: Date = new Date(),
): {
  success: true;
  data: CartCustomerDetailsInput;
} | {
  success: false;
  fieldErrors: Partial<Record<keyof CartCustomerDetailsInput, string>>;
  message: string;
} {
  const parsed = createCartCustomerSchema(now).safeParse(input);
  if (parsed.success) {
    return { success: true, data: parsed.data };
  }
  const fieldErrors: Partial<Record<keyof CartCustomerDetailsInput, string>> = {};
  let firstMessage = "Please check the highlighted delivery details.";
  for (const issue of parsed.error.issues) {
    const key = issue.path[0];
    if (typeof key === "string" && !(key in fieldErrors)) {
      fieldErrors[key as keyof CartCustomerDetailsInput] = issue.message;
      if (firstMessage === "Please check the highlighted delivery details.") {
        firstMessage = issue.message;
      }
    }
  }
  return {
    success: false,
    fieldErrors,
    message: firstMessage,
  };
}
