import { FILM_SCENES, type FilmScene } from "../content";
import { escapeAttr, escapeHtml, renderIconUse, renderRichHeading, sanitizeUrl } from "../escape";

function renderLayer(scene: FilmScene): string {
  if (scene.layerKind === "video") {
    const posterAttr = scene.posterSrc
      ? ` poster="${escapeAttr(sanitizeUrl(scene.posterSrc))}"`
      : "";
    return `<div class="${escapeAttr(scene.className)}"><video loop muted playsinline preload="none"${posterAttr} data-src="${escapeAttr(sanitizeUrl(scene.mediaSrc))}" aria-hidden="true"></video></div>`;
  }
  return `<div class="${escapeAttr(scene.className)}"><img src="${escapeAttr(sanitizeUrl(scene.mediaSrc))}" loading="lazy" alt="${escapeAttr(scene.mediaAlt ?? "")}"></div>`;
}

function renderSceneCopy(scene: FilmScene, index: number): string {
  const eyebrow = `<div class="eyebrow">${scene.eyebrowIcon ? renderIconUse(scene.eyebrowIcon) : ""}${escapeHtml(scene.eyebrow)}</div>`;
  const headingAttr = index === 0 ? ' id="film-heading" tabindex="-1"' : "";
  const heading = `<h2${headingAttr}>${renderRichHeading(scene.heading)}</h2>`;
  const body = `<p>${escapeHtml(scene.body)}</p>`;
  const benefits = scene.benefits?.length
    ? `<ul class="benefits">${scene.benefits
        .map((b) => `<li>${renderIconUse(b.icon)}${escapeHtml(b.label)}</li>`)
        .join("")}</ul>`
    : "";

  const ctas: string[] = [];
  if (scene.primaryCta) {
    const href =
      scene.primaryCta.href === "/coconut" ? "/product" : scene.primaryCta.href;
    ctas.push(
      `<a class="pill" href="${escapeAttr(sanitizeUrl(href))}">${escapeHtml(scene.primaryCta.label)}</a>`,
    );
  }
  if (scene.secondaryCta) {
    if (scene.secondaryCta.kind === "watch") {
      ctas.push(
        `<a id="watch" href="${escapeAttr(sanitizeUrl(scene.secondaryCta.href))}"><span><svg viewBox="0 0 24 24" aria-hidden="true"><path fill="currentColor" stroke="none" d="M7 4v16l13-8z"/></svg></span>${escapeHtml(scene.secondaryCta.label)}</a>`,
      );
    } else {
      ctas.push(
        `<a class="plain" href="${escapeAttr(sanitizeUrl(scene.secondaryCta.href))}">${escapeHtml(scene.secondaryCta.label)}</a>`,
      );
    }
  }
  const actions = ctas.length ? `<div class="actions">${ctas.join("")}</div>` : "";
  const faq = scene.faqButtonLabel
    ? `<a class="questions" href="/faq">${escapeHtml(scene.faqButtonLabel)}</a>`
    : "";

  return `<section class="${escapeAttr(scene.sectionClassName)}" data-scene-id="${escapeAttr(scene.id)}">${eyebrow}${heading}${body}${benefits}${actions}${faq}</section>`;
}

export function renderFilmSection(): string {
  const layers = FILM_SCENES.map(renderLayer).join("");
  const copies = FILM_SCENES.map(renderSceneCopy).join("");
  const reelButtons = FILM_SCENES.map(
    (scene) =>
      `<button type="button" aria-label="${escapeAttr(scene.reelLabel)}"></button>`,
  ).join("");
  const firstJump = FILM_SCENES[0]?.jumpLabel ?? "Scroll to explore";

  return `<section id="film-story" aria-label="The VivaCoco coconut story">
<div id="film">
${layers}
<div class="shade"></div>
${copies}
<div class="film-controls" role="region" aria-label="Story film controls">
 <button type="button" id="jump"><i></i><span>${escapeHtml(firstJump)}</span></button>
 <div id="reel" aria-label="Choose a scene">${reelButtons}</div>
 <div class="controls">
  <button type="button" id="toggle" aria-label="Pause video"><svg viewBox="0 0 24 24" aria-hidden="true"><path d="M9 6v12M15 6v12" stroke-width="3"/></svg></button>
  <button type="button" id="full" aria-label="Enter fullscreen"><svg viewBox="0 0 24 24" aria-hidden="true"><path d="M3 9V3h6m6 0h6v6M3 15v6h6m6 0h6v-6"/></svg></button>
 </div>
</div>
</div>
</section>`;
}
