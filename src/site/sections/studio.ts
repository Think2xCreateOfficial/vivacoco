import { MEDIA_BY_ID, STUDIO_UI, STUDIO_VERSES, type StudioVerse } from "../content";
import { escapeAttr, escapeHtml, renderIconUse, renderRichHeading, sanitizeUrl } from "../escape";

function renderVerseAction(verse: StudioVerse): string {
  const parts: string[] = [];
  if (verse.primaryAction) {
    const arrowSvg =
      verse.primaryAction.iconKind === "down"
        ? '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M12 3v17m-7-7 7 7 7-7"/></svg>'
        : '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M4 12h16M13 5l7 7-7 7"/></svg>';
    if (verse.primaryAction.href) {
      parts.push(
        `<a class="pill" href="${escapeAttr(sanitizeUrl(verse.primaryAction.href))}">${escapeHtml(verse.primaryAction.label)} ${arrowSvg}</a>`,
      );
    } else {
      parts.push(
        `<button type="button" class="pill"${
          verse.primaryAction.id ? ` id="${escapeAttr(verse.primaryAction.id)}"` : ""
        }>${escapeHtml(verse.primaryAction.label)} ${arrowSvg}</button>`,
      );
    }
  }
  if (verse.secondaryPlayLabel) {
    parts.push(
      `<button type="button" id="playIntro"><span><svg viewBox="0 0 24 24" aria-hidden="true"><path stroke="none" fill="currentColor" d="M7 4v16l13-8z"/></svg></span>${escapeHtml(verse.secondaryPlayLabel)}</button>`,
    );
  }
  if (!parts.length) return "";
  if (parts.length > 1) {
    return `<div class="actions">${parts.join("")}</div>`;
  }
  return parts[0];
}

function renderVerse(verse: StudioVerse, index: number): string {
  const classes = verse.isServing ? "verse serving" : "verse";
  const tag = verse.headingTag;
  const headingAttr = index === 0 ? ' id="studio-heading" tabindex="-1"' : "";
  return `<div class="${classes}" data-verse-id="${escapeAttr(verse.id)}"><div class="origin">${renderIconUse(verse.icon)}${escapeHtml(verse.origin)}</div><${tag}${headingAttr}>${renderRichHeading(verse.heading)}</${tag}><p>${escapeHtml(verse.body)}</p>${renderVerseAction(verse)}</div>`;
}

export function renderStudioSection(): string {
  const treeSrc = MEDIA_BY_ID.get("tree-photo")?.path ?? "/tree.webp";
  const handSrc = MEDIA_BY_ID.get("palm-hand")?.path ?? "/hand.webp";
  const rawSrc = MEDIA_BY_ID.get("raw-nut")?.path ?? "/raw.webp";
  const dewSrc = MEDIA_BY_ID.get("dew-nut")?.path ?? "/dew.webp";
  const pressSrc = MEDIA_BY_ID.get("press-cap")?.path ?? "/press.webp";
  const sipSrc = MEDIA_BY_ID.get("sip-portrait")?.path ?? "/sip.webp";
  const totalCount = String(STUDIO_VERSES.length).padStart(2, "0");

  return `<section id="studio" aria-label="${escapeAttr(STUDIO_UI.sectionAriaLabel)}">
<div class="white">
 <div id="sky" aria-hidden="true"></div>
 <div id="journey" aria-hidden="true">
  <img id="treePhoto" src="${escapeAttr(sanitizeUrl(treeSrc))}" fetchpriority="high" alt="">
  <canvas id="canopy" width="1440" height="1440"></canvas>
  <div id="palmHand"><img src="${escapeAttr(sanitizeUrl(handSrc))}" alt=""><div id="contactShadow"></div></div>
  <div id="nut">
   <img id="greenNut" src="${escapeAttr(sanitizeUrl(rawSrc))}" alt="">
   <canvas id="rolling" width="660" height="660" hidden></canvas>
   <img id="trimmed" src="${escapeAttr(sanitizeUrl(dewSrc))}" alt="">
   <div id="label"><svg viewBox="0 0 320 144">
    <g style="paint-order:stroke;stroke:white;stroke-width:10;stroke-linejoin:round" transform="skewX(-6) translate(12 0)">
    <text x="7" y="113" fill="#096229" letter-spacing="-4" font-family="Arial,sans-serif" font-size="64" font-weight="1000" textLength="297" lengthAdjust="spacingAndGlyphs">VIVA<tspan fill="#66310c">COCO</tspan></text>
    <use href="#palm" x="129" y="3" width="88" height="73" color="#2c8b19"/>
    <path d="M55 126 Q128 106 250 126 Q180 121 55 132Z" fill="#237919"/>
    </g>
   </svg></div>
   <div id="lid"><img src="${escapeAttr(sanitizeUrl(pressSrc))}" alt=""></div><div id="tube"></div>
  </div>
  <div id="portrait"><img src="${escapeAttr(sanitizeUrl(sipSrc))}" alt=""></div>
 </div>
 <div class="verses">${STUDIO_VERSES.map(renderVerse).join("")}</div>
 <div class="studioBar">
  <button type="button" id="nextDrop"><i></i><span>${escapeHtml(STUDIO_UI.scrollLabel)}</span></button>
  <div id="meter"><b>01</b><div><i></i></div>${escapeHtml(totalCount)}</div>
  <div class="pair"><button type="button" id="previous" aria-label="${escapeAttr(STUDIO_UI.previousLabel)}"><svg viewBox="0 0 24 24" aria-hidden="true"><path d="M20 12H4m7-7-7 7 7 7"/></svg></button><button type="button" id="following" aria-label="${escapeAttr(STUDIO_UI.nextLabel)}"><svg viewBox="0 0 24 24" aria-hidden="true"><path d="M4 12h16M13 5l7 7-7 7"/></svg></button></div>
 </div>
</div>
</section>`;
}
