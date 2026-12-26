import { createSiteResponse } from "../../src/site/document";
import { isCartCompatibilityPath } from "../../src/site/routes";

export function GET(req: Request): Response {
  const url = new URL(req.url);
  if (isCartCompatibilityPath(url.pathname)) {
    const dest = new URL("/product", url.origin);
    dest.searchParams.set("drawer", "cart");
    const mode = url.searchParams.get("mode");
    const sku = url.searchParams.get("sku");
    const qty = url.searchParams.get("qty");
    if (mode === "buy-now") dest.searchParams.set("mode", mode);
    if (sku) dest.searchParams.set("sku", sku);
    if (qty) dest.searchParams.set("qty", qty);
    return new Response(null, {
      status: 302,
      headers: {
        Location: `${dest.pathname}${dest.search}`,
        "Cache-Control": "no-store",
      },
    });
  }

  return createSiteResponse({
    routePath: url.pathname,
    purposeParam: url.searchParams.get("purpose"),
  });
}
