import { BLOG_ARTICLES, getArticleReadingMinutes } from "../content";
import { escapeAttr, escapeHtml, sanitizeUrl } from "../escape";
import type { SiteRouteEntry } from "../routes";
import { renderPageHero } from "../sections/shared";

export function renderBlogPage(route: SiteRouteEntry): string {
  const hero = renderPageHero({
    id: "blog-hero",
    title: "The VivaCoco Journal",
    description:
      "Serving guides, celebration planning calculations and stories around fresh tender coconut hospitality.",
    backgroundImage: "/hotel.webp",
    imageAlt: "Chilled VivaCoco tender coconuts prepared for guests",
    focalPosition: "center 50%",
    breadcrumbs: route.breadcrumbs,
  });

  const featured = BLOG_ARTICLES.find((a) => a.featured) ?? BLOG_ARTICLES[0];
  const remaining = BLOG_ARTICLES.filter((a) => a.slug !== featured.slug);
  const featuredMinutes = getArticleReadingMinutes(featured);

  const cardsHtml = remaining
    .map((post) => {
      const mins = getArticleReadingMinutes(post);
      return `<article class="blog-card">
   <a class="blog-card-media" href="/blog/read/${escapeAttr(post.slug)}">
    <img src="${escapeAttr(sanitizeUrl(post.heroImageSrc))}" width="480" height="320" loading="lazy" alt="${escapeAttr(post.heroImageAlt)}">
   </a>
   <div class="blog-card-body">
    <div class="blog-meta"><span>Sample guide</span> · <span>${mins} min read</span></div>
    <h3><a href="/blog/read/${escapeAttr(post.slug)}">${escapeHtml(post.title)}</a></h3>
    <p>${escapeHtml(post.takeaway)}</p>
    <a class="plain" href="/blog/read/${escapeAttr(post.slug)}">Read Article →</a>
   </div>
  </article>`;
    })
    .join("");

  return `<div class="blog-page">
 ${hero}
 <section id="blog-featured" class="blog-featured" aria-labelledby="blog-featured-heading">
  <div class="blog-featured-grid">
   <a class="blog-featured-media" href="/blog/read/${escapeAttr(featured.slug)}">
    <img src="${escapeAttr(sanitizeUrl(featured.heroImageSrc))}" width="640" height="440" alt="${escapeAttr(featured.heroImageAlt)}">
   </a>
   <div class="blog-featured-copy">
    <span class="eyebrow">Featured Story · Sample</span>
    <h2 id="blog-featured-heading" tabindex="-1">${escapeHtml(featured.title)}</h2>
    <p class="blog-meta">${featuredMinutes} min read · Editorial draft sample</p>
    <p>${escapeHtml(featured.excerpt)}</p>
    <a class="pill" href="/blog/read/${escapeAttr(featured.slug)}">Read Article →</a>
   </div>
  </div>
 </section>

 <section id="blog-articles" class="blog-articles" aria-labelledby="blog-articles-heading">
  <div class="section-inner">
   <span class="eyebrow">Latest Guides</span>
   <h2 id="blog-articles-heading" tabindex="-1">Guides &amp; Serving Ideas</h2>
   <div class="blog-grid">${cardsHtml}</div>
  </div>
 </section>
</div>`;
}
