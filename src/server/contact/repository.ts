import { eq } from "drizzle-orm";
import type { DrizzleD1Database } from "drizzle-orm/d1";
import * as schema from "../../../db/schema";
import { supportRequests } from "../../../db/schema";
import type { ValidatedContactRequest } from "../../shared/contact";

export interface NormalizedContactFields {
  topic: string;
  name: string;
  replyChannel: string;
  replyValue: string;
  message: string;
  orderReference: string | null;
}

export function toNormalizedContactFields(
  data: ValidatedContactRequest | NormalizedContactFields,
): NormalizedContactFields {
  return {
    topic: data.topic,
    name: data.name.trim(),
    replyChannel: data.replyChannel,
    replyValue: data.replyValue.trim(),
    message: data.message.trim(),
    orderReference: data.orderReference ? data.orderReference.trim() : null,
  };
}

export function areContactFieldsEqual(
  a: NormalizedContactFields,
  b: NormalizedContactFields,
): boolean {
  return (
    a.topic === b.topic &&
    a.name === b.name &&
    a.replyChannel === b.replyChannel &&
    a.replyValue === b.replyValue &&
    a.message === b.message &&
    a.orderReference === b.orderReference
  );
}

export type PersistContactOutcome =
  | { status: "created"; id: string }
  | { status: "duplicate_match"; id: string }
  | { status: "conflict" };

export async function persistSupportRequest(
  db: DrizzleD1Database<typeof schema>,
  data: ValidatedContactRequest,
  submittedUtc: string,
): Promise<PersistContactOutcome> {
  const normalized = toNormalizedContactFields(data);

  const inserted = await db
    .insert(supportRequests)
    .values({
      id: data.id,
      created: submittedUtc,
      topic: normalized.topic,
      name: normalized.name,
      replyChannel: normalized.replyChannel,
      replyValue: normalized.replyValue,
      message: normalized.message,
      orderReference: normalized.orderReference,
    })
    .onConflictDoNothing({ target: supportRequests.id })
    .returning({ id: supportRequests.id });

  if (inserted.length > 0 && inserted[0]?.id) {
    return { status: "created", id: inserted[0].id };
  }

  const [stored] = await db
    .select({
      id: supportRequests.id,
      topic: supportRequests.topic,
      name: supportRequests.name,
      replyChannel: supportRequests.replyChannel,
      replyValue: supportRequests.replyValue,
      message: supportRequests.message,
      orderReference: supportRequests.orderReference,
    })
    .from(supportRequests)
    .where(eq(supportRequests.id, data.id))
    .limit(1);

  if (!stored) {
    throw new Error("Support request confirmation failed.");
  }

  if (areContactFieldsEqual(normalized, toNormalizedContactFields(stored))) {
    return { status: "duplicate_match", id: stored.id };
  }

  return { status: "conflict" };
}
