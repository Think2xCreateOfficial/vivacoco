import type { DrizzleD1Database } from "drizzle-orm/d1";
import * as schema from "../../../db/schema";
import { createEnquirySchema, formatReferenceHint } from "../../shared/enquiry";
import { checkEnquiryRateLimit, type RateLimiterBinding } from "./rate-limit";
import { persistEnquiry } from "./repository";
import {
  isJsonMediaType,
  mapSafeValidationError,
  readBoundedJsonObject,
} from "./validation";

export interface EnquiryServiceDeps {
  getDb: () => DrizzleD1Database<typeof schema>;
  rateLimiter?: RateLimiterBinding;
  now?: () => Date;
}

function errorResponse(error: string, status: number, headers?: HeadersInit): Response {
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

export async function handleEnquiryPost(
  req: Request,
  deps: EnquiryServiceDeps,
): Promise<Response> {
  if (req.headers.get("sec-fetch-site") === "cross-site") {
    return errorResponse("Please submit from the VivaCoco form.", 403);
  }

  if (!isJsonMediaType(req.headers.get("content-type"))) {
    return errorResponse("Please submit from the VivaCoco form.", 415);
  }

  try {
    const rate = await checkEnquiryRateLimit(req, deps.rateLimiter);
    if (!rate.allowed) {
      return errorResponse(
        "Too many requests right now. Please wait a moment and try again, or call us below.",
        429,
        { "Retry-After": "60" },
      );
    }
  } catch {
    return errorResponse(
      "We couldn't confirm your request. Retry or call us directly.",
      503,
    );
  }

  const bodyResult = await readBoundedJsonObject(req);
  if (!bodyResult.ok) {
    return errorResponse(bodyResult.error, bodyResult.status);
  }

  const currentInstant = (deps.now ?? (() => new Date()))();
  const schemaResult = createEnquirySchema(currentInstant).safeParse(bodyResult.data);
  if (!schemaResult.success) {
    return errorResponse(mapSafeValidationError(schemaResult.error.issues), 400);
  }

  try {
    const db = deps.getDb();
    const outcome = await persistEnquiry(
      db,
      schemaResult.data,
      currentInstant.toISOString(),
    );

    if (outcome.status === "conflict") {
      return errorResponse(
        "This enquiry reference has already been used with different details. Please review and submit again.",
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
      "We couldn't confirm your request. Retry or call us directly.",
      503,
    );
  }
}
