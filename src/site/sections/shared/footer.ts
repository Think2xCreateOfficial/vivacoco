import {
  BRAND,
  buildMailtoHref,
  buildTelHref,
  BUSINESS_CONFIG,
} from "../../content";
import { escapeAttr, escapeHtml, renderIconUse, sanitizeUrl } from "../../escape";
import { PRIMARY_NAV_ITEMS } from "../../routes";
import { buildWhatsAppChatUrl } from "../../../shared/whatsapp";

export function renderSharedFooter(): string {
  const year = new Date().getUTCFullYear();
  const telHref = buildTelHref(BUSINESS_CONFIG.phoneE164);
  const mailtoHref = buildMailtoHref(BUSINESS_CONFIG.email);
  const waHref = buildWhatsAppChatUrl(
    BUSINESS_CONFIG.whatsappDigits,
    "Hello VivaCoco, I have a question about tender coconuts.",
  );

  const pageLinks = PRIMARY_NAV_ITEMS.map(
    (item) =>
      `<li><a href="${escapeAttr(sanitizeUrl(item.href))}">${escapeHtml(item.label)}</a></li>`,
  ).join("");

  const policyLinksHtml = BUSINESS_CONFIG.policyLinks
    .map(
      (p) =>
        `<a href="${escapeAttr(sanitizeUrl(p.href))}">${escapeHtml(p.label)}</a>`,
    )
    .join("");

  const waItem = waHref
    ? `<li><a href="${escapeAttr(sanitizeUrl(waHref))}" rel="noopener noreferrer" target="_blank">WhatsApp (${escapeHtml(BUSINESS_CONFIG.whatsappDisplay ?? BUSINESS_CONFIG.whatsappDigits ?? "")})</a></li>`
    : "";
  const hoursItem = BUSINESS_CONFIG.hoursText
    ? `<li><span>${escapeHtml(BUSINESS_CONFIG.hoursText)}</span></li>`
    : "";
  const addressItem = BUSINESS_CONFIG.addressText
    ? `<li><span>${escapeHtml(BUSINESS_CONFIG.addressText)}</span></li>`
    : "";

  return `<footer id="site-footer" class="site-footer" aria-labelledby="footer-heading">
 <div class="site-footer-grid">
  <div class="footer-brand">
   <a class="brand" href="/" aria-label="VivaCoco home">${renderIconUse("palm")}${escapeHtml(BRAND.wordmarkLead)}<span>${escapeHtml(BRAND.wordmarkTail)}</span></a>
   <p>Fresh tender coconut water, served straight from the very shell it grew in.</p>
  </div>
  <details class="footer-accordion" open>
   <summary id="footer-heading">Explore</summary>
   <ul>${pageLinks}</ul>
  </details>
  <details class="footer-accordion" open>
   <summary>Help &amp; Guides</summary>
   <ul>
    <li><a href="/how-to-open">How to Open (3D)</a></li>
    <li><a href="/faq">FAQ</a></li>
    <li><a href="/product/bulk">Bulk Orders</a></li>
    <li><a href="/contact/support">Customer Support</a></li>
   </ul>
  </details>
  <details class="footer-accordion" open>
   <summary>Contact</summary>
   <ul>
    <li><a href="${escapeAttr(sanitizeUrl(telHref))}">${escapeHtml(BUSINESS_CONFIG.phoneDisplay)}</a></li>
    <li><a href="${escapeAttr(sanitizeUrl(mailtoHref))}">${escapeHtml(BUSINESS_CONFIG.email)}</a></li>
    ${waItem}
    ${addressItem}
    ${hoursItem}
   </ul>
  </details>
 </div>
 <div class="site-footer-bottom">
  <p>© ${year} ${escapeHtml(BRAND.name)}. All rights reserved.</p>
  <div class="footer-bottom-links">
   ${policyLinksHtml}
   <a class="footer-top-link" href="#top-anchor">Back to Top ↑</a>
  </div>
 </div>
</footer>`;
}
