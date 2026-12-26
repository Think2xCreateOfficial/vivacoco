import { eq } from "drizzle-orm";
import type { DrizzleD1Database } from "drizzle-orm/d1";
import * as schema from "../../../db/schema";
import { enquiries } from "../../../db/schema";
import type { ValidatedEnquiry } from "../../shared/enquiry";

export interface NormalizedBusinessFields {
  name: string;
  phone: string;
  city: string;
  purpose: string;
  quantity: number;
  company: string | null;
  frequency: string | null;
  eventDate: string | null;
  notes: string | null;
}

export function toNormalizedBusinessFields(
  data: ValidatedEnquiry | NormalizedBusinessFields,
): NormalizedBusinessFields {
  return {
    name: data.name.trim(),
    phone: data.phone.trim(),
    city: data.city.trim(),
    purpose: data.purpose,
    quantity: data.quantity,
    company: "company" in data && data.company ? data.company.trim() : null,
    frequency: "frequency" in data && data.frequency ? data.frequency : null,
    eventDate: "eventDate" in data && data.eventDate ? data.eventDate.trim() : null,
    notes: data.notes ? data.notes.trim() : null,
  };
}

export function areBusinessFieldsEqual(
  a: NormalizedBusinessFields,
  b: NormalizedBusinessFields,
): boolean {
  return (
    a.name === b.name &&
    a.phone === b.phone &&
    a.city === b.city &&
    a.purpose === b.purpose &&
    a.quantity === b.quantity &&
    a.company === b.company &&
    a.frequency === b.frequency &&
    a.eventDate === b.eventDate &&
    a.notes === b.notes
  );
}

export type PersistEnquiryOutcome =
  | { status: "created"; id: string }
  | { status: "duplicate_match"; id: string }
  | { status: "conflict" };

export async function persistEnquiry(
  db: DrizzleD1Database<typeof schema>,
  data: ValidatedEnquiry,
  submittedUtc: string,
): Promise<PersistEnquiryOutcome> {
  const normalized = toNormalizedBusinessFields(data);

  const inserted = await db
    .insert(enquiries)
    .values({
      id: data.id,
      created: submittedUtc,
      name: normalized.name,
      phone: normalized.phone,
      city: normalized.city,
      purpose: normalized.purpose,
      quantity: normalized.quantity,
      company: normalized.company,
      frequency: normalized.frequency,
      eventDate: normalized.eventDate,
      notes: normalized.notes,
    })
    .onConflictDoNothing({ target: enquiries.id })
    .returning({ id: enquiries.id });

  if (inserted.length > 0 && inserted[0]?.id) {
    return { status: "created", id: inserted[0].id };
  }

  const [stored] = await db
    .select({
      id: enquiries.id,
      name: enquiries.name,
      phone: enquiries.phone,
      city: enquiries.city,
      purpose: enquiries.purpose,
      quantity: enquiries.quantity,
      company: enquiries.company,
      frequency: enquiries.frequency,
      eventDate: enquiries.eventDate,
      notes: enquiries.notes,
    })
    .from(enquiries)
    .where(eq(enquiries.id, data.id))
    .limit(1);

  if (!stored) {
    throw new Error("Enquiry persistence confirmation failed.");
  }

  const storedNormalized = toNormalizedBusinessFields(stored);
  if (areBusinessFieldsEqual(normalized, storedNormalized)) {
    return { status: "duplicate_match", id: stored.id };
  }

  return { status: "conflict" };
}
