import { escapeAttr, escapeHtml, sanitizeUrl } from "../../escape";
import type { PageId } from "../../routes";

export function renderSharedCta(pageId: PageId): string {
  let heading = "Ready for a refreshing sip?";
  let body =
    "Explore fresh tender coconut water in its natural shell, or plan supply for weddings, cafés and gatherings.";
  let primaryLabel = "Explore Products";
  let primaryHref = "/product";
  let secondaryLabel = "Bulk Enquiry";
  let secondaryHref = "/product/bulk";

  if (pageId === "product") {
    heading = "Planning for an event or hospitality venue?";
    body =
      "Estimate quantities, share event details or connect with our team for bulk supply.";
    primaryLabel = "Bulk Planner";
    primaryHref = "/product/#product-bulk";
    secondaryLabel = "Contact Us";
    secondaryHref = "/contact";
  } else if (pageId === "about") {
    heading = "Bring fresh coconuts to your table.";
    body =
      "Order single tender coconuts or schedule recurring deliveries for your café, hotel or event.";
    primaryLabel = "Discover Products";
    primaryHref = "/product";
    secondaryLabel = "Contact Us";
    secondaryHref = "/contact";
  } else if (pageId === "blog" || pageId === "blog-post") {
    heading = "Ready to taste VivaCoco?";
    body =
      "Order chilled tender coconuts prepared with our easy-open green cap and straw.";
    primaryLabel = "Explore Products";
    primaryHref = "/product";
    secondaryLabel = "Get in Touch";
    secondaryHref = "/contact";
  } else if (pageId === "contact") {
    heading = "Looking to place an order?";
    body =
      "View tender coconut details or plan bulk supply with immediate quantity estimates.";
    primaryLabel = "View Products";
    primaryHref = "/product";
    secondaryLabel = "Bulk Orders";
    secondaryHref = "/product/bulk";
  }

  return `<section id="site-cta" class="site-cta" aria-labelledby="site-cta-heading">
 <div class="site-cta-card">
  <img class="site-cta-bg" src="/grove.webp" width="1440" height="720" loading="lazy" alt="" aria-hidden="true">
  <div class="site-cta-overlay" aria-hidden="true"></div>
  <div class="site-cta-copy">
   <span class="eyebrow">VivaCoco</span>
   <h2 id="site-cta-heading" tabindex="-1">${escapeHtml(heading)}</h2>
   <p>${escapeHtml(body)}</p>
   <div class="site-cta-actions">
    <a class="pill site-cta-primary" href="${escapeAttr(sanitizeUrl(primaryHref))}">${escapeHtml(primaryLabel)}</a>
    <a class="plain site-cta-secondary" href="${escapeAttr(sanitizeUrl(secondaryHref))}">${escapeHtml(secondaryLabel)}</a>
   </div>
  </div>
 </div>
</section>`;
}
