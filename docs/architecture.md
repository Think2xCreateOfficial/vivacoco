# Architecture

## Directory Layout

- `app/`:
  - `app/route.ts` (`/`) and `app/[...slug]/route.ts` (all section routes, `/product/*`, `/about/*`, `/blog/*`, `/blog/read/[slug]`, `/contact/*`, backward-compatible `302` redirect from `/cart*` to `/product?drawer=cart`, and HTTP `404` for unknown paths).
  - `app/api/enquiries/route.ts` (`POST /api/enquiries`) and `app/api/contact/route.ts` (`POST /api/contact`).
  - `app/sitemap.xml/route.ts` and `app/robots.txt/route.ts`.
  - `app/site.html` retained as the original migration shell.
- `src/site/`:
  - `routes.ts`: Single typed route registry (`PageId`, `pathname`, `title`, `sectionId`, `anchor`, `order`, `canonicalOwner`, `inSitemap`, breadcrumbs).
  - `document.ts`, `seo.ts`, `escape.ts`, `validate-content.ts`: Shared `.site-layout` HTML document renderer, Schema.org JSON-LD & Open Graph generator, strict escaping, URL sanitization, and exact-case asset checks.
  - `pages/`: `home.ts`, `product.ts` (Hero + Product Card + Details Modal + Benefits + Bulk Planner + Serving), `about.ts` (Hero + 5 alternating story sections), `blog.ts`, `blog-post.ts`, `contact.ts`, `not-found.ts`.
  - `sections/` & `sections/shared/`: Home sections (`.film-controls` cleanly separated from `.site-footer`, visible `#faq`) plus reusable `PageHero`, `SiteHeader`, `CartDrawer`, `CTASection`, `SiteFooter`, and `Breadcrumbs`.
  - `content/`: `business-config.ts`, `catalog.ts`, `bulk.ts`, `about.ts`, `contact.ts`, `posts/index.ts`, `brand.ts`, `demo.ts`, `faq.ts`, `gallery.ts`, `media.ts`, `navigation.ts`, `quote.ts`, `story.ts`.
- `src/schemas/`: `cart-order.ts` (Zod validation for single-step Cart Drawer delivery fields & Indian PIN code).
- `src/shared/`: `enquiry.ts`, `contact.ts`, `whatsapp.ts` (`createWhatsAppOrderUrl`, `buildFormattedWhatsAppOrderMessage`, `buildBulkWhatsAppMessage`), `math.ts`.
- `src/server/`: `enquiries/*` and `contact/*` (streaming 8192-byte JSON parsing, discriminated Zod schemas, atomic D1 `INSERT ... ON CONFLICT DO NOTHING` + normalized conflict detection, optional `RATE_LIMITER` binding).
- `src/client/`: Page-specific bundles built by `scripts/build-client.mjs` (`entries/home.ts`, `entries/product.ts`, `entries/contact.ts`, `entries/interior.ts`) + `opening/worker-entry.ts`. Global Cart Drawer (`cart/drawer.ts`) runs across all pages; Home studio, mesh, film, and Web Worker stay isolated to `entries/home.ts`.
- `src/styles/`: Scoped CSS (`tokens.css`, `base.css`, `layout.css`, `interior.css`, `studio.css`, `film.css`, `opening.css`, `moments.css`, `quote.css`, `accessibility.css`) bundled into `home.css` and `interior.css`.
- `db/` & `drizzle/`: `0000_bouncy_captain_marvel.sql` (`enquiries`) and additive `0001_jittery_blue_marvel.sql` (`support_requests`).

## Reference Handling (`VC-` and `CS-`)

Both `enquiries` and `support_requests` store full UUIDv4 primary keys (`reference`) and return `{ reference: id.slice(0, 8).toUpperCase() }` (`VC-XXXXXXXX` for enquiries, `CS-XXXXXXXX` for support requests) as human display hints. Operators resolve prefix collisions internally using full UUID queries:

```sql
SELECT reference, submitted_utc, customer_name, status
FROM enquiries
WHERE UPPER(SUBSTR(reference, 1, 8)) = 'XXXXXXXX'
ORDER BY submitted_utc DESC;

SELECT reference, submitted_utc, topic, customer_name, reply_channel, reply_value, status
FROM support_requests
WHERE UPPER(SUBSTR(reference, 1, 8)) = 'XXXXXXXX'
ORDER BY submitted_utc DESC;
```
