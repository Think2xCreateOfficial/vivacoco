import type { EnquiryPurpose, SupplyFrequency } from "./enquiry";

/**
 * Validates and normalizes a configured business WhatsApp number to international digits (10-15 digits, no '+').
 * Returns null if missing or invalid.
 */
export function normalizeWhatsAppDigits(
  raw: string | null | undefined,
): string | null {
  if (typeof raw !== "string") return null;
  const trimmed = raw.trim();
  if (!trimmed) return null;
  const stripped = trimmed.startsWith("+") ? trimmed.slice(1) : trimmed;
  if (!/^[1-9]\d{7,14}$/.test(stripped)) return null;
  return stripped;
}

/**
 * Strictly validates an explicit WhatsApp business number and returns https://wa.me/<digits>?text=<encoded>.
 */
export function createWhatsAppOrderUrl(
  businessNumber: string,
  message: string,
): string {
  const number = businessNumber.replace(/\D/g, "");
  if (!/^[1-9]\d{7,14}$/.test(number)) {
    throw new Error("Invalid WhatsApp business number");
  }
  return `https://wa.me/${number}?text=${encodeURIComponent(message)}`;
}

/**
 * Encodes a WhatsApp draft message exactly once for https://wa.me/<digits>?text=<encoded>.
 * Returns null when the business WhatsApp number is not configured or invalid.
 */
export function buildWhatsAppChatUrl(
  digits: string | null | undefined,
  message: string,
): string | null {
  const validDigits = normalizeWhatsAppDigits(digits);
  if (!validDigits) return null;
  const text = message.trim();
  if (!text) return null;
  return `https://wa.me/${validDigits}?text=${encodeURIComponent(text)}`;
}

export interface RetailWhatsAppDraftInput {
  readonly itemName: string;
  readonly quantity: number;
  readonly unitLabel?: string;
  readonly formattedSubtotal: string | null;
  readonly isPendingPrice: boolean;
  readonly isBuyNow?: boolean;
}

export function buildRetailWhatsAppMessage(
  input: RetailWhatsAppDraftInput,
): string {
  const qty = Math.max(1, Math.floor(input.quantity));
  const itemPhrase =
    input.itemName === "VivaCoco Tender Coconut"
      ? `${qty} tender ${qty === 1 ? "coconut" : "coconuts"}`
      : `${qty} × ${input.itemName}${input.unitLabel ? ` (${input.unitLabel})` : ""}`;

  const lines = [`Hello VivaCoco, I’d like to order ${itemPhrase}.`];
  if (input.formattedSubtotal && !input.isPendingPrice) {
    lines.push(
      `Estimated subtotal: ${input.formattedSubtotal} (delivery not included).`,
    );
  }
  lines.push("Please confirm availability, final price and delivery.");
  return lines.join("\n");
}

export interface FormattedWhatsAppOrderItem {
  readonly name: string;
  readonly quantity: number;
  readonly unitPriceText: string;
  readonly amountText: string;
}

export interface FormattedWhatsAppOrderCustomer {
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

export interface FormattedWhatsAppOrderInput {
  readonly items: readonly FormattedWhatsAppOrderItem[];
  readonly totalQuantity: number;
  readonly subtotalText: string;
  readonly customer: FormattedWhatsAppOrderCustomer;
}

/**
 * Generates the single-step WhatsApp order message matching the approved format,
 * omitting blank optional fields and never inventing missing totals.
 */
export function buildFormattedWhatsAppOrderMessage(
  input: FormattedWhatsAppOrderInput,
): string {
  const itemLines = input.items
    .map((item, idx) =>
      [
        `${idx + 1}. ${item.name}`,
        `   Quantity: ${item.quantity}`,
        `   Unit Price: ${item.unitPriceText}`,
        `   Amount: ${item.amountText}`,
      ].join("\n"),
    )
    .join("\n\n");

  const lines: string[] = [
    "Hello VivaCoco!",
    "",
    "I would like to place an order.",
    "",
    "*ORDER DETAILS*",
    "",
    itemLines,
    "",
    "----------------------------",
    "",
    `Total Quantity: ${input.totalQuantity}`,
    `Subtotal: ${input.subtotalText}`,
    "Delivery Charges: To be confirmed",
    "",
    "----------------------------",
    "",
    "*CUSTOMER DETAILS*",
    "",
    `Name: ${input.customer.fullName.trim()}`,
    `Mobile: ${input.customer.mobile.trim()}`,
  ];

  if (input.customer.alternateMobile?.trim()) {
    lines.push(`Alternate Mobile: ${input.customer.alternateMobile.trim()}`);
  }

  lines.push(
    "",
    "*DELIVERY ADDRESS*",
    "",
    `Door No: ${input.customer.doorNo.trim()}`,
    `Street: ${input.customer.streetArea.trim()}`,
  );

  if (input.customer.landmark?.trim()) {
    lines.push(`Landmark: ${input.customer.landmark.trim()}`);
  }

  lines.push(
    `City: ${input.customer.city.trim()}`,
    `State: ${input.customer.state.trim()}`,
    `PIN Code: ${input.customer.pinCode.trim()}`,
  );

  if (input.customer.preferredDate?.trim()) {
    lines.push("", `Preferred Delivery Date: ${input.customer.preferredDate.trim()}`);
  }

  if (input.customer.orderNotes?.trim()) {
    lines.push("", "*ORDER NOTES*", "", input.customer.orderNotes.trim());
  }

  lines.push(
    "",
    "----------------------------",
    "",
    "Please confirm product availability,",
    "delivery charges and final order amount.",
    "",
    "Thank you!",
  );

  return lines.join("\n");
}

export interface BulkWhatsAppDraftInput {
  readonly purpose: EnquiryPurpose;
  readonly quantity: number;
  readonly city?: string;
  readonly eventDate?: string;
  readonly company?: string;
  readonly frequency?: SupplyFrequency;
  readonly name?: string;
  readonly phone?: string;
  readonly notes?: string;
}

export function buildBulkWhatsAppMessage(
  input: BulkWhatsAppDraftInput,
): string {
  const qty = Math.max(1, Math.floor(input.quantity));
  const unitNoun = qty === 1 ? "coconut" : "coconuts";
  const isTrade =
    input.purpose === "Café or hotel" ||
    input.purpose === "Retail or distribution";

  const details: string[] = [
    `Occasion: ${input.purpose}`,
    `Quantity: ${qty} ${unitNoun}${isTrade ? " per delivery" : ""}`,
  ];
  if (input.city?.trim()) {
    details.push(`City: ${input.city.trim()}`);
  }
  if (input.purpose === "Event" && input.eventDate?.trim()) {
    details.push(`Event date: ${input.eventDate.trim()}`);
  }
  if (isTrade && input.frequency) {
    details.push(`Frequency: ${input.frequency}`);
  }
  if (isTrade && input.company?.trim()) {
    details.push(`Business: ${input.company.trim()}`);
  }
  if (input.name?.trim()) {
    details.push(`Contact: ${input.name.trim()}`);
  }
  if (input.phone?.trim()) {
    details.push(`Mobile: ${input.phone.trim()}`);
  }
  if (input.notes?.trim()) {
    details.push(`Notes: ${input.notes.trim()}`);
  }

  return [
    "Hello VivaCoco, I’d like to discuss a bulk supply order.",
    ...details,
    "Please confirm availability, final price and delivery.",
  ].join("\n");
}
