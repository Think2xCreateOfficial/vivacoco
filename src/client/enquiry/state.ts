import { type EnquiryPurpose } from "../../shared/enquiry";

export type QuoteStage = "order" | "contact" | "submitting" | "success";

export interface EnquiryState {
  stage: QuoteStage;
  draftRevision: number;
  requestId: string;
}

export function createEnquiryState(
  newUuid: () => string = () => crypto.randomUUID(),
): EnquiryState {
  return {
    stage: "order",
    draftRevision: 0,
    requestId: newUuid(),
  };
}

export function markMaterialChange(
  state: EnquiryState,
  newUuid: () => string = () => crypto.randomUUID(),
): boolean {
  if (state.stage === "submitting") return false;
  state.draftRevision += 1;
  state.requestId = newUuid();
  return true;
}

export function rotateRequestId(
  state: EnquiryState,
  newUuid: () => string = () => crypto.randomUUID(),
): void {
  state.requestId = newUuid();
}

export interface SnapshotPayload {
  id: string;
  purpose: EnquiryPurpose;
  city: string;
  quantity: string;
  eventDate?: string;
  company?: string;
  frequency?: string;
  name: string;
  phone: string;
  notes?: string;
  website: string;
}

export function buildEnquiryPayload(
  fd: FormData,
  requestId: string,
): Record<string, string> {
  const payload: Record<string, string> = {};
  for (const [key, rawValue] of fd.entries()) {
    const val = String(rawValue);
    if (key === "notes") {
      if (val.trim()) payload.notes = val.trim();
      continue;
    }
    payload[key] = val;
  }

  if (payload.purpose === "Home") {
    delete payload.eventDate;
    delete payload.company;
    delete payload.frequency;
  } else if (payload.purpose === "Event") {
    delete payload.company;
    delete payload.frequency;
  } else {
    delete payload.eventDate;
  }

  payload.id = requestId;
  payload.website = String(fd.get("website") ?? "");
  return payload;
}
