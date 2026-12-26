import { GALLERY_CARDS, GALLERY_CONTENT } from "../content";
import { escapeAttr, escapeHtml, renderRichHeading, sanitizeUrl } from "../escape";

export function renderMomentsSection(): string {
  const tabs = GALLERY_CARDS.map(
    (card) => `<button type="button">${escapeHtml(card.tabLabel)}</button>`,
  ).join("");
  const panels = GALLERY_CARDS.map(
    (card) =>
      `<article data-gallery-id="${escapeAttr(card.id)}"><img src="${escapeAttr(sanitizeUrl(card.imageSrc))}" loading="lazy" alt="${escapeAttr(card.imageAlt)}"><div><h3>${escapeHtml(card.heading)}</h3><p>${escapeHtml(card.body)}</p><div class="panel-actions"><button type="button" data-use="${escapeAttr(card.purpose)}">${escapeHtml(card.ctaLabel)}</button><a class="panel-bulk-link" href="/product/bulk?purpose=${encodeURIComponent(card.purpose)}">Bulk planner</a></div></div></article>`,
  ).join("");

  return `<section id="moments" aria-label="${escapeAttr(GALLERY_CONTENT.sectionAriaLabel)}">
<div class="gallery">
 <div class="gallery-title"><h2 id="moments-heading" tabindex="-1">${renderRichHeading(GALLERY_CONTENT.heading)}</h2><div class="tabs">${tabs}</div></div>
 <div class="panels">${panels}</div>
 <div class="slide-progress"><b></b></div>
</div>
</section>`;
}
