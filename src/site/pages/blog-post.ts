import {
  BLOG_BY_SLUG,
  getArticleReadingMinutes,
  type BlogArticle,
} from "../content";
import { escapeAttr, escapeHtml, sanitizeUrl } from "../escape";
import type { SiteRouteEntry } from "../routes";
import { renderBreadcrumbs } from "../sections/shared";

export function renderBlogPostPage(options: {
  route: SiteRouteEntry;
  article: BlogArticle;
}): string {
  const { route, article } = options;
  const breadcrumbs = `<div class="breadcrumbs--light">${renderBreadcrumbs(route.breadcrumbs)}</div>`;
  const mins = getArticleReadingMinutes(article);

  const subsectionsHtml = article.subsections
    .map(
      (sub) => `<section class="article-subsection" id="${escapeAttr(sub.id)}">
   <h2>${escapeHtml(sub.heading)}</h2>
   ${sub.paragraphs.map((p) => `<p>${escapeHtml(p)}</p>`).join("")}
  </section>`,
    )
    .join("");

  const relatedCards = article.relatedSlugs
    .map((slug) => BLOG_BY_SLUG.get(slug))
    .filter((item): item is BlogArticle => Boolean(item))
    .map(
      (rel) => `<article class="related-card">
   <a href="/blog/read/${escapeAttr(rel.slug)}">
    <img src="${escapeAttr(sanitizeUrl(rel.heroImageSrc))}" width="360" height="240" loading="lazy" alt="${escapeAttr(rel.heroImageAlt)}">
    <h3>${escapeHtml(rel.title)}</h3>
    <p>${escapeHtml(rel.takeaway)}</p>
   </a>
  </article>`,
    )
    .join("");

  return `<div class="page-shell article-page">
 ${breadcrumbs}
 <article id="article-top" class="article-shell" aria-labelledby="article-heading">
  <div class="article-hero">
   <div class="blog-meta"><span>Editorial sample</span> · <span>${mins} min read</span></div>
   <h1 id="article-heading" tabindex="-1">${escapeHtml(article.title)}</h1>
   <p class="article-takeaway">${escapeHtml(article.takeaway)}</p>
   <div class="article-hero-frame">
    <img src="${escapeAttr(sanitizeUrl(article.heroImageSrc))}" width="840" height="520" fetchpriority="high" alt="${escapeAttr(article.heroImageAlt)}">
   </div>
  </div>
  <div class="article-body">
   <p class="article-intro">${escapeHtml(article.introduction)}</p>
   ${subsectionsHtml}
   <div class="article-context-cta">
    <a class="pill" href="${escapeAttr(sanitizeUrl(article.ctaHref))}">${escapeHtml(article.ctaLabel)}</a>
    <a class="plain" href="/blog">Back to all articles</a>
   </div>
  </div>
  ${
    relatedCards
      ? `<aside class="related-reading" aria-labelledby="related-heading"><h2 id="related-heading">Related reading</h2><div class="related-grid">${relatedCards}</div></aside>`
      : ""
  }
 </article>
</div>`;
}
