# VivaCoco

VivaCoco web storefront and brand storytelling experience built with Vite/vinext, Cloudflare Workers, Drizzle ORM, Cloudflare D1 (`DB`), and Zod.

## Quick Start (Local)

Requires Node.js `>=22.13.0` (`.nvmrc` pins `24.2.0`) and `npm`.

```sh
npm run install:ci
npm run build
npm run db:local:setup
npm run dev
```

For existing local or remote V8 databases, apply **only** the additive support migration `drizzle/0001_jittery_blue_marvel.sql` — never replay `0000_bouncy_captain_marvel.sql` on a populated database.

To smoke-test the built Cloudflare Worker locally against `.wrangler/state`:

```sh
npm start
```

## Verification

```sh
npm run verify:ci
```

Runs ESLint, TypeScript (`tsc --noEmit`), Vite client bundle generation (`npm run build:client`), all automated tests (`npm test`), and the full `vinext build`.

## Updating Business Content & Storefront Config

- **Contacts, WhatsApp number, policies & launch gate:** Update `BUSINESS_CONFIG` in [src/site/content/business-config.ts](src/site/content/business-config.ts). Leaving `whatsappDigits: null` keeps Copy/Phone/Email fallbacks active without broken chat links.
- **Product & pricing:** Update `PRODUCT_CATALOG` (`pricePaise` in integer paise INR, `minQty`, `maxQty`, images, benefits) in [src/site/content/catalog.ts](src/site/content/catalog.ts). Setting `pricePaise: null` displays `"Ask for price"` cleanly without showing `₹0`.
- **Blog articles:** Manage the five sample editorial articles in [src/site/content/posts/index.ts](src/site/content/posts/index.ts) (kept `noindex` while `isSampleDraft: true`).
- **About & Bulk planner copy:** Edit [src/site/content/about.ts](src/site/content/about.ts) and [src/site/content/bulk.ts](src/site/content/bulk.ts).
- **SEO & JSON-LD metadata:** Page titles, canonical rules, Open Graph tags, and Schema.org structured data helpers live in [src/site/seo.ts](src/site/seo.ts).

## Documentation

- [Setup & Environment Keys](docs/setup.md)
- [Content Editing Guide](docs/content-editing.md)
- [Architecture & Module Map](docs/architecture.md)
- [Launch Gates, D1 Recovery & Rollback](docs/launch-and-rollback.md)

Keep the site private (`noindex, nofollow` and `Disallow: /`) until all launch gates in [docs/launch-and-rollback.md](docs/launch-and-rollback.md) are approved and verified.
