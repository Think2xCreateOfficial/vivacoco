import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import path from "node:path";
import { describe, it } from "node:test";
import { fileURLToPath } from "node:url";
import { GET as getDynamic } from "../app/[...slug]/route";
import { GET as getHome } from "../app/route";
import { GET as getRobots } from "../app/robots.txt/route";
import { GET as getSitemap } from "../app/sitemap.xml/route";
import {
  addToCart,
  getCartUnitCount,
  loadCart,
  parseBuyNowFromSearch,
  parsePersistedCart,
  removeCartItem,
  saveCart,
  undoLastRemoval,
  updateCartQuantity,
} from "../src/client/cart/store";
import { validateCartCustomerDetails } from "../src/schemas/cart-order";
import {
  buildFormattedWhatsAppOrderMessage,
  buildWhatsAppChatUrl,
  createWhatsAppOrderUrl,
} from "../src/shared/whatsapp";
import {
  calculateLineSubtotalPaise,
  formatInrPaise,
  PRIMARY_PRODUCT,
} from "../src/site/content/catalog";
import { env as vercelCfShimEnv } from "../lib/cf-workers-vercel-shim";
import { ALL_ROUTES, buildSitemapXml } from "../src/site/routes";

const rootDir = fileURLToPath(new URL("..", import.meta.url));
const manifest = JSON.parse(
  readFileSync(path.join(rootDir, "src", "site", "client-manifest.json"), "utf8"),
);

describe("V10 route registry crawl, footer overlap regression, SEO & /cart redirect", () => {
  it("crawls every registered route with global cart drawer, CTA, footer, and zero home-bundle leaks", async () => {
    for (const route of ALL_ROUTES) {
      const req = new Request(`http://localhost:3000${route.pathname}`);
      const res = route.pathname === "/" ? getHome() : getDynamic(req);
      assert.equal(res.status, 200, `Expected 200 for ${route.pathname}`);
      const html = await res.text();
      assert.ok(html.includes(route.sectionId), `Missing sectionId=${route.sectionId} on ${route.pathname}`);
      assert.ok(html.includes('id="site-cta"'), `Missing shared CTA on ${route.pathname}`);
      assert.ok(html.includes('id="site-footer"'), `Missing shared footer on ${route.pathname}`);
      assert.ok(html.includes('id="cart-drawer"'), `Missing global cart drawer on ${route.pathname}`);
      assert.ok(html.includes('id="header-cart-trigger"'), `Missing cart drawer trigger button on ${route.pathname}`);
      assert.ok(html.includes('<script type="application/ld+json">'), `Missing JSON-LD on ${route.pathname}`);

      if (route.pageId === "home") {
        assert.ok(html.includes(manifest.entries.home), `Home missing home bundle`);
        assert.ok(html.includes('class="film-controls"'), "Film section must use scoped .film-controls, never bare <footer>");
        assert.ok(!html.includes("<footer>"), "Bare <footer> must not appear inside film controls");
        const mainCloseIdx = html.indexOf("</main>");
        const footerOpenIdx = html.indexOf('<footer id="site-footer"');
        assert.ok(mainCloseIdx > 0 && footerOpenIdx > mainCloseIdx, "Site footer must sit after </main> in normal document flow");
      } else {
        assert.equal(html.includes(manifest.entries.home), false, `Interior route ${route.pathname} must not load home bundle`);
        assert.equal(html.includes(manifest.workerJs), false, `Interior route ${route.pathname} must not reference 3D worker`);
      }
    }
  });

  it("removes bare conflicting element selectors and guards FOUC and sticky bulk layout", () => {
    const filmCss = readFileSync(path.join(rootDir, "src", "styles", "film.css"), "utf8");
    const layoutCss = readFileSync(path.join(rootDir, "src", "styles", "layout.css"), "utf8");
    const studioCss = readFileSync(path.join(rootDir, "src", "styles", "studio.css"), "utf8");
    const interiorCss = readFileSync(path.join(rootDir, "src", "styles", "interior.css"), "utf8");
    assert.equal(/^\s*footer\s*\{/m.test(filmCss), false, "film.css must not style bare footer selector");
    assert.equal(/^\s*video\s*\{/m.test(filmCss), false, "film.css must scope video rules under #film");
    assert.equal(/^\s*nav\s*\{/m.test(layoutCss), false, "layout.css must scope header nav to .site-nav");
    assert.ok(studioCss.includes("html.js #studio .verse:not(:first-child)"), "studio.css must prevent initial verse FOUC");
    assert.ok(interiorCss.includes("@media (min-width: 768px)") && interiorCss.includes("position: sticky"), "bulk left column must stick on tablet+ viewports");
  });

  it("renders PageHero, alternating About sections, compact Product card + modal & non-repeated CTA", async () => {
    const homeHtml = await getHome().text();
    assert.ok(homeHtml.includes('class="site-cta-overlay"'));

    const productHtml = await getDynamic(new Request("http://localhost:3000/product")).text();
    assert.ok(productHtml.includes('class="page-hero"'));
    assert.ok(productHtml.includes("Fresh from the Palm"));
    assert.ok(productHtml.includes('class="product-card"'));
    assert.ok(productHtml.includes('id="card-add-to-cart-btn"'));
    assert.ok(productHtml.includes('id="open-product-modal-btn"'));
    assert.ok(productHtml.includes('id="product-modal"'));
    assert.ok(productHtml.includes('id="product-benefits"'));
    assert.ok(productHtml.includes('class="site-cta-overlay"'));
    assert.ok(!productHtml.includes("drawer-wa-preview"));
    assert.ok(!productHtml.includes("drawer-copy-btn"));
    assert.ok(!productHtml.includes("bulk-wa-text"));
    assert.ok(!productHtml.includes("bulk-copy-btn"));
    assert.ok(!productHtml.includes("bulk-submit-btn"));

    const aboutHtml = await getDynamic(new Request("http://localhost:3000/about")).text();
    assert.ok(aboutHtml.includes("about-pos-left") && aboutHtml.includes("about-pos-right"));
  });

  it("redirects legacy /cart routes to /product?drawer=cart while preserving buy-now parameters", () => {
    const res = getDynamic(new Request("http://localhost:3000/cart"));
    assert.equal(res.status, 302);
    assert.equal(res.headers.get("location"), "/product?drawer=cart");

    const buyNowRes = getDynamic(
      new Request(`http://localhost:3000/cart/review?mode=buy-now&sku=${PRIMARY_PRODUCT.sku}&qty=3`),
    );
    assert.equal(buyNowRes.status, 302);
    assert.equal(
      buyNowRes.headers.get("location"),
      `/product?drawer=cart&mode=buy-now&sku=${PRIMARY_PRODUCT.sku}&qty=3`,
    );
  });

  it("returns true HTTP 404 for unknown paths and invalid blog slugs", async () => {
    for (const badPath of ["/does-not-exist", "/blog/read/not-a-post", "/product/unknown"]) {
      const res = getDynamic(new Request(`http://localhost:3000${badPath}`));
      assert.equal(res.status, 404, `Expected 404 for ${badPath}`);
      const html = await res.text();
      assert.ok(html.includes("Page not found"));
      assert.ok(html.includes('content="noindex, nofollow"'));
    }
  });

  it("excludes section aliases and /cart from sitemap.xml and keeps unapproved site private", async () => {
    const sitemapRes = getSitemap();
    assert.equal(sitemapRes.status, 200);
    const sitemapXml = await sitemapRes.text();
    assert.ok(!sitemapXml.includes("/product/order"));
    assert.ok(!sitemapXml.includes("/about/the-palm"));
    assert.ok(!sitemapXml.includes("/cart"));

    const approvedXml = buildSitemapXml("https://vivacoco.example", {
      includeSampleDrafts: true,
    });
    assert.ok(approvedXml.includes("<loc>https://vivacoco.example/product</loc>"));
    assert.ok(approvedXml.includes("<loc>https://vivacoco.example/blog/read/palm-to-shell</loc>"));
    assert.ok(!approvedXml.includes("/product/bulk"));
    assert.ok(!approvedXml.includes("/cta"));

    const robotsRes = getRobots();
    const robotsTxt = await robotsRes.text();
    assert.ok(robotsTxt.includes("Disallow: /"));
  });
});

describe("V10 catalog pricing, cart persistence, WhatsApp single-step checkout & delivery validation", () => {
  it("never displays ₹0 for missing prices and formats integer paise cleanly when supplied", () => {
    assert.equal(formatInrPaise(null), "Ask for price");
    assert.equal(formatInrPaise(undefined), "Ask for price");
    assert.equal(formatInrPaise(0), "Ask for price");
    assert.equal(formatInrPaise(6500), "₹65");
    assert.equal(formatInrPaise(6550), "₹65.50");
    assert.equal(calculateLineSubtotalPaise(PRIMARY_PRODUCT, 12), null);
    assert.equal(
      calculateLineSubtotalPaise({ ...PRIMARY_PRODUCT, pricePaise: 6000 }, 12),
      72000,
    );
  });

  it("validates single-step delivery details (Indian PIN, past date, mobile) without clearing valid data", () => {
    const valid = validateCartCustomerDetails(
      {
        fullName: "Karthik Subramanian",
        mobile: "+91 98765 43210",
        alternateMobile: "",
        doorNo: "14A",
        streetArea: "West Masi Street",
        landmark: "Near Meenakshi Temple",
        city: "Madurai",
        state: "Tamil Nadu",
        pinCode: "625001",
        preferredDate: "2026-12-30",
        orderNotes: "வணக்கம் — Please deliver chilled in the morning.",
      },
      new Date("2026-12-25T10:00:00+05:30"),
    );
    assert.equal(valid.success, true);

    const badPin = validateCartCustomerDetails({
      fullName: "Karthik Subramanian",
      mobile: "9876543210",
      doorNo: "14A",
      streetArea: "West Masi Street",
      city: "Madurai",
      state: "Tamil Nadu",
      pinCode: "6250",
    });
    assert.equal(badPin.success, false);
    if (!badPin.success) {
      assert.ok(badPin.fieldErrors.pinCode);
    }

    const pastDate = validateCartCustomerDetails(
      {
        fullName: "Karthik Subramanian",
        mobile: "9876543210",
        doorNo: "14A",
        streetArea: "West Masi Street",
        city: "Madurai",
        state: "Tamil Nadu",
        pinCode: "625001",
        preferredDate: "2026-12-24",
      },
      new Date("2026-12-25T10:00:00+05:30"),
    );
    assert.equal(pastDate.success, false);
  });

  it("formats WhatsApp single-step order message, omits empty fields, and encodes ₹ & Tamil safely once", () => {
    const msg = buildFormattedWhatsAppOrderMessage({
      items: [
        {
          name: "VivaCoco Tender Coconut",
          quantity: 5,
          unitPriceText: "₹65",
          amountText: "₹325",
        },
      ],
      totalQuantity: 5,
      subtotalText: "₹325",
      customer: {
        fullName: "அருண் Kumar & Co",
        mobile: "9876543210",
        doorNo: "12",
        streetArea: "RS Puram",
        city: "Coimbatore",
        state: "Tamil Nadu",
        pinCode: "641002",
        orderNotes: "Morning delivery",
      },
    });
    assert.ok(msg.includes("*ORDER DETAILS*"));
    assert.ok(msg.includes("Amount: ₹325"));
    assert.ok(!msg.includes("Alternate Mobile:"));
    assert.ok(!msg.includes("Landmark:"));
    assert.ok(msg.includes("Morning delivery"));

    const waUrl = createWhatsAppOrderUrl("919363864974", msg);
    assert.equal(new URL(waUrl).searchParams.get("text"), msg);
    assert.equal(buildWhatsAppChatUrl(null, msg), null);
  });

  it("reconciles corrupted localStorage payloads and unknown SKUs safely", () => {
    assert.deepEqual(parsePersistedCart("not-json"), { version: 1, items: [] });
    assert.deepEqual(parsePersistedCart('{"version":2,"items":[]}'), {
      version: 1,
      items: [],
    });

    const recovered = parsePersistedCart(
      JSON.stringify({
        version: 1,
        items: [
          { sku: "UNKNOWN-SKU", variant: "x", quantity: 5 },
          { sku: PRIMARY_PRODUCT.sku, variant: "standard", quantity: 3 },
          { sku: PRIMARY_PRODUCT.sku, variant: "standard", quantity: 4 },
          { sku: PRIMARY_PRODUCT.sku, variant: "standard", quantity: 1.5 },
        ],
      }),
    );
    assert.deepEqual(recovered.items, [
      { sku: PRIMARY_PRODUCT.sku, variant: "standard", quantity: 7 },
    ]);
  });

  it("supports memory cart mutations, undo, and Buy Now isolation when localStorage is unavailable", () => {
    saveCart({ version: 1, items: [] });
    addToCart(PRIMARY_PRODUCT.sku, PRIMARY_PRODUCT.variant, 5);
    addToCart(PRIMARY_PRODUCT.sku, PRIMARY_PRODUCT.variant, 3);
    assert.equal(getCartUnitCount(loadCart()), 8);

    updateCartQuantity(PRIMARY_PRODUCT.sku, PRIMARY_PRODUCT.variant, 12);
    assert.equal(getCartUnitCount(loadCart()), 12);

    const buyNow = parseBuyNowFromSearch(`?mode=buy-now&sku=${PRIMARY_PRODUCT.sku}&qty=2`);
    assert.deepEqual(buyNow, {
      sku: PRIMARY_PRODUCT.sku,
      variant: PRIMARY_PRODUCT.variant,
      quantity: 2,
    });
    assert.equal(getCartUnitCount(loadCart()), 12);

    removeCartItem(PRIMARY_PRODUCT.sku, PRIMARY_PRODUCT.variant);
    assert.equal(getCartUnitCount(loadCart()), 0);
    undoLastRemoval();
    assert.equal(getCartUnitCount(loadCart()), 12);
    saveCart({ version: 1, items: [] });
  });

  it("provides a safe undefined D1 binding from the Vercel Cloudflare shim when unconfigured", () => {
    assert.equal(vercelCfShimEnv.DB, undefined);
    assert.equal(vercelCfShimEnv.RATE_LIMITER, undefined);
  });
});
