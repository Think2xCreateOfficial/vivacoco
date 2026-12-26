import {
  ABOUT_SECTIONS,
  ABOUT_SERVING_STEPS,
  buildMailtoHref,
  buildTelHref,
  BUSINESS_CONFIG,
  type StorySectionProps,
} from "../content";
import { escapeAttr, escapeHtml, renderRichHeading, sanitizeUrl } from "../escape";
import type { SiteRouteEntry } from "../routes";
import { renderPageHero } from "../sections/shared";

function renderStorySection(sec: StorySectionProps, isAlt: boolean): string {
  const paragraphs = sec.paragraphs
    .map((p) => `<p>${escapeHtml(p)}</p>`)
    .join("");
  const telHref = buildTelHref(BUSINESS_CONFIG.phoneE164);
  const mailtoHref = buildMailtoHref(BUSINESS_CONFIG.email);

  let extraHtml = "";
  if (sec.id === "about-serving") {
    const steps = ABOUT_SERVING_STEPS.map(
      (step) =>
        `<div class="about-step"><img src="${escapeAttr(sanitizeUrl(step.imageSrc))}" width="240" height="240" loading="lazy" alt="${escapeAttr(step.imageAlt)}"><h3>${escapeHtml(step.title)}</h3><p>${escapeHtml(step.body)}</p></div>`,
    ).join("");
    extraHtml = `<div class="about-steps-grid">${steps}</div><p><a class="plain" href="/how-to-open">Explore the interactive 3D opening guide →</a></p>`;
  }

  if (sec.id === "about-our-customers") {
    extraHtml = `<div class="about-links-row">
     <a class="pill" href="/product">View tender coconut</a>
     <a class="pill secondary-pill" href="/product/bulk">Plan bulk supply</a>
    </div>
    <p class="about-contact-line">Questions? Call <a href="${escapeAttr(sanitizeUrl(telHref))}">${escapeHtml(BUSINESS_CONFIG.phoneDisplay)}</a> or email <a href="${escapeAttr(sanitizeUrl(mailtoHref))}">${escapeHtml(BUSINESS_CONFIG.email)}</a>.</p>`;
  }

  return `<section id="${escapeAttr(sec.id)}" class="about-section${isAlt ? " is-alt" : ""} about-pos-${sec.imagePosition}" aria-labelledby="${escapeAttr(sec.id)}-heading">
  <div class="about-grid">
   <div class="about-media">
    <img src="${escapeAttr(sanitizeUrl(sec.imageSrc))}" width="640" height="480" loading="lazy" alt="${escapeAttr(sec.imageAlt)}">
   </div>
   <div class="about-copy">
    <span class="eyebrow">${escapeHtml(sec.eyebrow)}</span>
    <h2 id="${escapeAttr(sec.id)}-heading" tabindex="-1">${renderRichHeading(sec.heading)}</h2>
    ${paragraphs}
    ${extraHtml}
   </div>
  </div>
 </section>`;
}

export function renderAboutPage(route: SiteRouteEntry): string {
  const hero = renderPageHero({
    id: "about-hero",
    title: "Our Story",
    description:
      "Fresh tender coconut water kept inside its natural shell — prepared for home tables, hospitality counters and celebrations.",
    backgroundImage: "/grove.webp",
    imageAlt: "Coconut palm trees thriving under bright coastal skies",
    focalPosition: "center 45%",
    breadcrumbs: route.breadcrumbs,
  });

  const sectionsHtml = ABOUT_SECTIONS.map((sec, idx) =>
    renderStorySection(sec, idx % 2 === 1),
  ).join("\n");

  return `<div class="about-page">
 ${hero}
 ${sectionsHtml}
</div>`;
}
