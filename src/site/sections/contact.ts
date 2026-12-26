import { BRAND, buildMailtoHref, buildTelHref, QUOTE_CONTENT } from "../content";
import { escapeAttr, escapeHtml, sanitizeUrl } from "../escape";

export function renderContactBar(): string {
  const telHref = buildTelHref(BRAND.phoneE164);
  const mailtoHref = buildMailtoHref(BRAND.email);

  return `<div class="contact">
 <a href="${escapeAttr(sanitizeUrl(telHref))}"><svg viewBox="0 0 24 24" aria-hidden="true"><path d="M7 3H4q-2 1-1 5c1 6 7 12 14 13q4 0 4-2v-3l-5-2-2 2c-3-1-5-3-6-6l2-2Z"/></svg>${escapeHtml(BRAND.phoneDisplay)}</a>
 <a href="${escapeAttr(sanitizeUrl(mailtoHref))}"><svg viewBox="0 0 24 24" aria-hidden="true"><rect x="2" y="5" width="20" height="14" rx="3"/><path d="m3 6 9 7 9-7"/></svg>${escapeHtml(BRAND.email)}</a>
 <a href="/faq">${escapeHtml(QUOTE_CONTENT.faqTriggerLabel)}</a>
</div>`;
}
