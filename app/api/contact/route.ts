import { env } from "cloudflare:workers";
import { getDb } from "../../../db";
import { handleContactPost } from "../../../src/server/contact/service";

export async function POST(req: Request): Promise<Response> {
  return handleContactPost(req, {
    getDb,
    rateLimiter: env.RATE_LIMITER,
  });
}
