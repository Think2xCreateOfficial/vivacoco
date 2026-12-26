export interface RateLimiterBinding {
  limit(options: { key: string }): Promise<{ success: boolean }>;
}

function extractClientKey(req: Request): string {
  const cfIp = req.headers.get("cf-connecting-ip")?.trim();
  if (cfIp) return `enquiries:${cfIp}`;

  const forwarded = req.headers.get("x-forwarded-for")?.split(",")[0]?.trim();
  if (forwarded) return `enquiries:${forwarded}`;

  return "enquiries:anonymous";
}

/**
 * Checks an edge rate-limiter binding when configured (e.g., Cloudflare Rate Limiting).
 * Does not rely on a per-isolate in-memory counter as the sole control.
 */
export async function checkEnquiryRateLimit(
  req: Request,
  binding?: RateLimiterBinding,
): Promise<{ allowed: boolean }> {
  if (!binding) {
    return { allowed: true };
  }
  const key = extractClientKey(req);
  const outcome = await binding.limit({ key });
  return { allowed: Boolean(outcome?.success) };
}
