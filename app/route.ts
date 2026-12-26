import { createSiteResponse } from "../src/site/document";

export function GET() {
  return createSiteResponse({ routePath: "/" });
}
