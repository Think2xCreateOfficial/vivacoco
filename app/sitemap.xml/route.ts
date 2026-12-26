import { BUSINESS_CONFIG } from "../../src/site/content";
import { buildSitemapXml } from "../../src/site/routes";

export function GET(): Response {
  const xml = buildSitemapXml(BUSINESS_CONFIG.siteOrigin, {
    includeSampleDrafts: BUSINESS_CONFIG.publicLaunchApproved,
  });
  return new Response(xml, {
    headers: {
      "Content-Type": "application/xml; charset=utf-8",
      "X-Content-Type-Options": "nosniff",
    },
  });
}
