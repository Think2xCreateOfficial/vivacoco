import { DEMO_CONTENT, DEMO_STEPS } from "../content";
import { escapeAttr, escapeHtml, renderRichHeading, sanitizeUrl } from "../escape";

export function renderOpeningSection(workerUrl: string): string {
  const stepButtons = DEMO_STEPS.map(
    (step) =>
      `<button type="button" data-step-id="${escapeAttr(step.id)}">${escapeHtml(step.label)}</button>`,
  ).join("");
  const firstHint = DEMO_STEPS[0]?.hint ?? "";

  return `<section id="open" data-worker-url="${escapeAttr(sanitizeUrl(workerUrl))}">
<div class="stage">
 <div class="demo-copy">
  <div class="eyebrow">${escapeHtml(DEMO_CONTENT.eyebrow)}</div>
  <h2 id="open-heading" tabindex="-1">${renderRichHeading(DEMO_CONTENT.heading)}</h2>
  <div class="step-meter"><b></b></div>
  <div class="steps">${stepButtons}</div>
  <p id="hint" aria-live="polite">${escapeHtml(firstHint)}</p>
  <a class="plain" href="${escapeAttr(sanitizeUrl(DEMO_CONTENT.ctaHref))}">${escapeHtml(DEMO_CONTENT.ctaLabel)}</a>
 </div>
 <div class="object">
  <div class="turntable">
   <canvas aria-label="${escapeAttr(DEMO_CONTENT.canvasAriaLabel)}"></canvas>
   <img class="demo-fallback" src="${escapeAttr(sanitizeUrl(DEMO_CONTENT.fallbackImageSrc))}" loading="lazy" alt="${escapeAttr(DEMO_CONTENT.fallbackAlt)}" hidden>
  </div>
  <div class="rotate">
   <button type="button" id="auto">${escapeHtml(DEMO_CONTENT.playLabel)}</button>
   <small>${escapeHtml(DEMO_CONTENT.dragHint)}</small>
   <button type="button" id="reset">${escapeHtml(DEMO_CONTENT.resetLabel)}</button>
  </div>
 </div>
</div>
</section>`;
}
