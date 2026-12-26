import { BRAND, HEADER_COPY } from "../../content";
import { escapeAttr, escapeHtml, renderIconUse, sanitizeUrl } from "../../escape";
import { PRIMARY_NAV_ITEMS, type PageId } from "../../routes";

export function renderHeaderSection(activePageId: PageId): string {
  const isHome = activePageId === "home";
  const headerClass = isHome ? "site-header day" : "site-header solid compact";
  const currentNavId = activePageId === "blog-post" ? "blog" : activePageId;

  const navLinks = PRIMARY_NAV_ITEMS.map((item) => {
    const currentAttr = item.pageId === currentNavId ? ' aria-current="page"' : "";
    return `<a href="${escapeAttr(sanitizeUrl(item.href))}"${currentAttr}>${escapeHtml(item.label)}</a>`;
  }).join("");

  return `<header class="${headerClass}">
<a class="brand" href="/" aria-label="${escapeAttr(HEADER_COPY.homeAriaLabel)}">${renderIconUse("palm")}${escapeHtml(BRAND.wordmarkLead)}<span>${escapeHtml(BRAND.wordmarkTail)}</span></a>
<nav id="nav" class="site-nav" aria-label="Primary">${navLinks}</nav>
<div class="header-actions">
 <button type="button" class="cart-link" id="header-cart-trigger" aria-label="Cart (0 items)" aria-controls="cart-drawer" aria-expanded="false"><svg viewBox="0 0 24 24" aria-hidden="true"><path d="M6 7h15l-1.5 8.5H7.5L5 3H2"/><circle cx="9" cy="20" r="1.5"/><circle cx="18" cy="20" r="1.5"/></svg><span class="cart-count" id="header-cart-count" aria-live="polite">0</span></button>
 <a class="pill order" id="header-whatsapp-cta" href="/product">${renderIconUse("bag")}<span>Order on WhatsApp</span></a>
 <button type="button" class="menu" aria-label="${escapeAttr(HEADER_COPY.menuAriaLabel)}" aria-expanded="false" aria-controls="nav">☰</button>
</div>
</header>`;
}
