import { escapeAttr, escapeHtml, sanitizeUrl } from "../../escape";
import type { BreadcrumbItem } from "../../routes";
import { renderBreadcrumbs } from "./breadcrumbs";

export interface PageHeroProps {
  readonly id?: string;
  readonly title: string;
  readonly description: string;
  readonly backgroundImage: string;
  readonly imageAlt: string;
  readonly focalPosition?: string;
  readonly breadcrumbs: readonly BreadcrumbItem[];
  readonly actionLabel?: string;
  readonly actionHref?: string;
}

export function renderPageHero(props: PageHeroProps): string {
  const breadcrumbs = renderBreadcrumbs(props.breadcrumbs);
  const posStyle = props.focalPosition
    ? ` style="object-position:${escapeAttr(props.focalPosition)}"`
    : "";
  const actionHtml =
    props.actionLabel && props.actionHref
      ? `<div class="page-hero__actions"><a class="pill secondary-pill" href="${escapeAttr(sanitizeUrl(props.actionHref))}">${escapeHtml(props.actionLabel)}</a></div>`
      : "";

  return `<section${props.id ? ` id="${escapeAttr(props.id)}"` : ""} class="page-hero" aria-labelledby="page-hero-title">
 <img class="page-hero__bg" src="${escapeAttr(sanitizeUrl(props.backgroundImage))}" width="1600" height="900" fetchpriority="high" decoding="async" alt="${escapeAttr(props.imageAlt)}"${posStyle}>
 <div class="page-hero__overlay" aria-hidden="true"></div>
 <div class="page-hero__inner">
  ${breadcrumbs}
  <h1 class="page-hero__title" id="page-hero-title" tabindex="-1">${escapeHtml(props.title)}</h1>
  <p class="page-hero__desc">${escapeHtml(props.description)}</p>
  ${actionHtml}
 </div>
</section>`;
}
