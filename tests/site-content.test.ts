import assert from "node:assert/strict";
import path from "node:path";
import { describe, it } from "node:test";
import { fileURLToPath } from "node:url";
import { GET as getHome } from "../app/route";
import { GET as getDynamic } from "../app/[...slug]/route";
import { normalizeSitePath, renderSiteHtml } from "../src/site/document";
import { escapeAttr, escapeHtml, renderRichHeading, sanitizeUrl } from "../src/site/escape";
import { publicAssetExistsExactCase, validateSiteContent } from "../src/site/validate-content";

const rootDir = fileURLToPath(new URL("..", import.meta.url));
const publicDir = path.join(rootDir, "public");

describe("Static content and document rendering", () => {
  it("validates all content records, thresholds, purposes, blog word counts, and case-sensitive assets in public/", () => {
    validateSiteContent(publicDir);
    assert.equal(publicAssetExistsExactCase(publicDir, "/River.webp"), false);
    assert.equal(publicAssetExistsExactCase(publicDir, "/river.webp"), true);
  });

  it("escapes HTML text, attributes, and blocks unsafe URL protocols", () => {
    assert.equal(
      escapeHtml('<script>"x"&\'y\'</script>'),
      "&lt;script&gt;&quot;x&quot;&amp;&#39;y&#39;&lt;/script&gt;",
    );
    assert.equal(escapeAttr('a"b<c>'), "a&quot;b&lt;c&gt;");
    assert.equal(
      renderRichHeading({ before: "<a>", lineBreak: true, emphasis: "<b>" }),
      "&lt;a&gt;<br><em>&lt;b&gt;</em>",
    );
    assert.throws(() => sanitizeUrl("javascript:alert(1)"));
    assert.throws(() => sanitizeUrl("//evil.example/x"));
    assert.equal(sanitizeUrl("/enquiry"), "/enquiry");
    assert.equal(sanitizeUrl("tel:+919363864974"), "tel:+919363864974");
  });

  it("normalizes trailing slashes and renders home and section routes cleanly", async () => {
    assert.equal(normalizeSitePath("/coconut/"), "/coconut");
    assert.equal(normalizeSitePath("/"), "/");

    const homeRes = getHome();
    assert.equal(homeRes.status, 200);
    assert.equal(homeRes.headers.get("content-type"), "text/html; charset=utf-8");
    const homeHtml = await homeRes.text();
    assert.ok(homeHtml.includes("<title>VivaCoco — Premium Tender Coconut</title>"));
    assert.ok(homeHtml.includes('<meta name="robots" content="noindex, nofollow">'));
    assert.ok(homeHtml.includes('class="skip-link"'));
    assert.ok(homeHtml.includes('preload="none"'));
    assert.ok(!homeHtml.includes("autoplay"));
    assert.ok(!homeHtml.includes('preload="auto"'));
    assert.ok(!homeHtml.includes("<dialog id=\"faq\""));
    assert.ok(homeHtml.includes('id="faq"'));
    assert.ok(!homeHtml.includes("data-page="));

    for (const [pathname, expectedTitle] of [
      ["/coconut", "Our Coconut — VivaCoco"],
      ["/how-to-open", "How to Open — VivaCoco"],
      ["/enquiry", "Order Enquiry — VivaCoco"],
      ["/faq", "Frequently Asked Questions — VivaCoco"],
    ] as const) {
      const res = getDynamic(new Request(`http://localhost:3000${pathname}`));
      assert.equal(res.status, 200);
      const html = await res.text();
      assert.ok(html.includes(`<title>${expectedTitle}</title>`));
    }
  });

  it("omits canonical unless valid https siteOrigin is supplied and keeps sample drafts noindex", () => {
    const privateHtml = renderSiteHtml({
      routePath: "/coconut",
      siteOrigin: "http://localhost:3000",
    });
    assert.ok(!privateHtml.includes('rel="canonical"'));
    assert.ok(privateHtml.includes('content="noindex, nofollow"'));

    const approvedHtml = renderSiteHtml({
      routePath: "/coconut",
      siteOrigin: "https://vivacoco.example",
      publicLaunchApproved: true,
    });
    assert.ok(approvedHtml.includes('<link rel="canonical" href="https://vivacoco.example/">'));
    assert.ok(!approvedHtml.includes("noindex"));

    const draftPostHtml = renderSiteHtml({
      routePath: "/blog/read/palm-to-shell",
      siteOrigin: "https://vivacoco.example",
      publicLaunchApproved: true,
    });
    assert.ok(
      draftPostHtml.includes(
        '<link rel="canonical" href="https://vivacoco.example/blog/read/palm-to-shell">',
      ),
    );
    assert.ok(draftPostHtml.includes('content="noindex, nofollow"'));
  });
});
