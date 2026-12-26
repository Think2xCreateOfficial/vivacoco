import { escapeHtml } from "../escape";

export function renderNotFoundPage(pathname: string): string {
  return `<div class="page-shell not-found-page">
 <section class="not-found-card" aria-labelledby="not-found-heading">
  <span class="eyebrow">404</span>
  <h1 id="not-found-heading" tabindex="-1">Page not found</h1>
  <p>We could not find <code>${escapeHtml(pathname)}</code>. Return home or browse our tender coconut storefront.</p>
  <div class="not-found-actions">
   <a class="pill" href="/">Go to Home</a>
   <a class="pill secondary-pill" href="/product">View Product</a>
  </div>
 </section>
</div>`;
}
