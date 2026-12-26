import { BUSINESS_CONFIG } from "../../src/site/content";

export function GET(): Response {
  const body = BUSINESS_CONFIG.publicLaunchApproved
    ? "User-agent: *\nAllow: /\nDisallow: /cart\nDisallow: /api/\n"
    : "User-agent: *\nDisallow: /\n";
  return new Response(body, {
    headers: {
      "Content-Type": "text/plain; charset=utf-8",
      "X-Content-Type-Options": "nosniff",
    },
  });
}
