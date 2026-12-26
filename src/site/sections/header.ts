import { BRAND, HEADER_COPY, SITE_ROUTES } from "../content";
import { escapeAttr, escapeHtml, renderIconUse, sanitizeUrl } from "../escape";

export function renderHeaderSection(): string {
  const navLinks = SITE_ROUTES.map(
    (route) =>
      `<a href="${escapeAttr(sanitizeUrl(route.path))}" data-page="${route.index}">${escapeHtml(route.navLabel)}</a>`,
  ).join("");

  return `<header class="day">
<a class="brand" href="/" data-page="0" aria-label="${escapeAttr(HEADER_COPY.homeAriaLabel)}">${renderIconUse("palm")}${escapeHtml(BRAND.wordmarkLead)}<span>${escapeHtml(BRAND.wordmarkTail)}</span></a>
<nav id="nav" aria-label="Primary">${navLinks}</nav>
<a class="pill order" href="/enquiry" data-page="3">${renderIconUse("bag")}${escapeHtml(HEADER_COPY.quoteCtaLabel)}</a>
<button type="button" class="menu" aria-label="${escapeAttr(HEADER_COPY.menuAriaLabel)}" aria-expanded="false" aria-controls="nav">☰</button>
</header>`;
}
