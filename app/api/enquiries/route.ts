import { env } from "cloudflare:workers";
import { getDb } from "../../../db";
import { handleEnquiryPost } from "../../../src/server/enquiries/service";

export async function POST(req: Request): Promise<Response> {
  return handleEnquiryPost(req, {
    getDb,
    rateLimiter: env.RATE_LIMITER,
  });
}
