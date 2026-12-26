import type { ZodIssue } from "zod";
import { ENQUIRY_LIMITS } from "../../shared/enquiry";

export function isJsonMediaType(contentTypeHeader: string | null): boolean {
  if (!contentTypeHeader) return false;
  const parts = contentTypeHeader.split(";").map((part) => part.trim());
  const mediaType = parts[0]?.toLowerCase() ?? "";
  if (mediaType !== "application/json") return false;

  for (const param of parts.slice(1)) {
    if (!param) continue;
    const eqIdx = param.indexOf("=");
    if (eqIdx === -1) return false;
    const key = param.slice(0, eqIdx).trim().toLowerCase();
    const rawVal = param.slice(eqIdx + 1).trim();
    const val = rawVal.replace(/^"|"$/g, "").toLowerCase();
    if (key === "charset" && val !== "utf-8") {
      return false;
    }
  }
  return true;
}

export type ReadBodyResult =
  | { ok: true; data: Record<string, unknown> }
  | { ok: false; status: 400 | 413; error: string };

async function cancelBodySafely(req: Request): Promise<void> {
  try {
    await req.body?.cancel();
  } catch {
    // Ignore stream cancellation errors.
  }
}

export async function readBoundedJsonObject(
  req: Request,
  maxBytes: number = ENQUIRY_LIMITS.maxBodyBytes,
): Promise<ReadBodyResult> {
  const contentLengthHeader = req.headers.get("content-length");
  if (contentLengthHeader !== null) {
    const trimmedLength = contentLengthHeader.trim();
    if (!/^\d+$/.test(trimmedLength)) {
      await cancelBodySafely(req);
      return { ok: false, status: 400, error: "Invalid form." };
    }
    if (Number(trimmedLength) > maxBytes) {
      await cancelBodySafely(req);
      return { ok: false, status: 413, error: "Request too large." };
    }
  }

  let bytes: Uint8Array;
  if (req.body) {
    const reader = req.body.getReader();
    const chunks: Uint8Array[] = [];
    let totalBytes = 0;

    try {
      while (true) {
        const { done, value } = await reader.read();
        if (done) break;
        if (!value || value.byteLength === 0) continue;

        if (totalBytes + value.byteLength > maxBytes) {
          await reader.cancel().catch(() => {});
          return { ok: false, status: 413, error: "Request too large." };
        }
        chunks.push(value);
        totalBytes += value.byteLength;
      }
    } catch {
      await reader.cancel().catch(() => {});
      return { ok: false, status: 400, error: "Invalid form." };
    }

    bytes = new Uint8Array(totalBytes);
    let offset = 0;
    for (const chunk of chunks) {
      bytes.set(chunk, offset);
      offset += chunk.byteLength;
    }
  } else {
    try {
      const buffer = await req.arrayBuffer();
      if (buffer.byteLength > maxBytes) {
        return { ok: false, status: 413, error: "Request too large." };
      }
      bytes = new Uint8Array(buffer);
    } catch {
      return { ok: false, status: 400, error: "Invalid form." };
    }
  }

  let text: string;
  try {
    text = new TextDecoder("utf-8", { fatal: true }).decode(bytes);
  } catch {
    return { ok: false, status: 400, error: "Invalid form." };
  }

  let parsed: unknown;
  try {
    parsed = JSON.parse(text);
  } catch {
    return { ok: false, status: 400, error: "Invalid form." };
  }

  if (parsed === null || typeof parsed !== "object" || Array.isArray(parsed)) {
    return { ok: false, status: 400, error: "Invalid form." };
  }

  return { ok: true, data: parsed as Record<string, unknown> };
}

export function mapSafeValidationError(issues: ZodIssue[]): string {
  const paths = new Set(issues.map((issue) => String(issue.path[0] ?? "")));

  if (paths.has("eventDate")) {
    return "Choose an event date from today onwards.";
  }
  if (paths.has("company") || paths.has("frequency")) {
    return "Include your business name and supply frequency.";
  }
  if (paths.has("quantity")) {
    return "Enter a whole number of coconuts between 1 and 1,000,000.";
  }
  if (paths.has("notes")) {
    return "Notes must be 500 characters or fewer.";
  }
  return "Please check your details. Enter a valid phone number with 10–15 digits.";
}
