import type { DrizzleD1Database } from "drizzle-orm/d1";
import * as schema from "../../../db/schema";
import { createContactSchema } from "../../shared/contact";
import { formatReferenceHint } from "../../shared/enquiry";
import {
  checkEnquiryRateLimit,
  type RateLimiterBinding,
} from "../enquiries/rate-limit";
import { isJsonMediaType, readBoundedJsonObject } from "../enquiries/validation";
import { persistSupportRequest } from "./repository";
import { mapSafeContactValidationError } from "./validation";

export interface ContactServiceDeps {
  getDb: () => DrizzleD1Database<typeof schema>;
  rateLimiter?: RateLimiterBinding;
  now?: () => Date;
}

function errorResponse(
  error: string,
  status: number,
  headers?: HeadersInit,
): Response {
  return Response.json(
    { error },
    {
      status,
      headers: {
        "Cache-Control": "private, no-store",
        ...headers,
      },
    },
  );
}

export async function handleContactPost(
  req: Request,
  deps: ContactServiceDeps,
): Promise<Response> {
  if (req.headers.get("sec-fetch-site") === "cross-site") {
    return errorResponse("Please submit from the VivaCoco contact form.", 403);
  }

  if (!isJsonMediaType(req.headers.get("content-type"))) {
    return errorResponse("Please submit from the VivaCoco contact form.", 415);
  }

  try {
    const rate = await checkEnquiryRateLimit(req, deps.rateLimiter);
    if (!rate.allowed) {
      return errorResponse(
        "Too many requests right now. Please wait a moment and try again, or call us directly.",
        429,
        { "Retry-After": "60" },
      );
    }
  } catch {
    return errorResponse(
      "We couldn't confirm your support request. Retry or call us directly.",
      503,
    );
  }

  const bodyResult = await readBoundedJsonObject(req);
  if (!bodyResult.ok) {
    return errorResponse(bodyResult.error, bodyResult.status);
  }

  const schemaResult = createContactSchema().safeParse(bodyResult.data);
  if (!schemaResult.success) {
    return errorResponse(
      mapSafeContactValidationError(schemaResult.error.issues),
      400,
    );
  }

  const nowIso = (deps.now ?? (() => new Date()))().toISOString();

  try {
    const db = deps.getDb();
    const outcome = await persistSupportRequest(db, schemaResult.data, nowIso);

    if (outcome.status === "conflict") {
      return errorResponse(
        "This support reference has already been used with different details. Please review and submit again.",
        409,
      );
    }

    const status = outcome.status === "created" ? 201 : 200;
    return Response.json(
      { reference: formatReferenceHint(outcome.id) },
      {
        status,
        headers: { "Cache-Control": "private, no-store" },
      },
    );
  } catch {
    return errorResponse(
      "We couldn't confirm your support request. Retry or call us directly.",
      503,
    );
  }
}
