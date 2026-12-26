# Launch Readiness, Operations & Rollback

> [!IMPORTANT]
> **Release Gate Status — PRIVATE / DO NOT LAUNCH PUBLICLY** until every gate below is verified and signed off by an owner. The site renders `<meta name="robots" content="noindex, nofollow">` and `Disallow: /` in `/robots.txt` by default (`BUSINESS_CONFIG.publicLaunchApproved = false`). Sample blog articles also remain `noindex` while `isSampleDraft: true`.

## Missing Business Inputs Checklist

Keep these values uninvented until confirmed by the business owner (`MISSING_BUSINESS_INPUTS` in `src/site/content/business-config.ts`):

1. **Verified WhatsApp Business Number**: International digits (e.g. `91...`) and business WhatsApp opt-in confirmation (voice phone alone does not establish WhatsApp availability).
2. **Pricing & Tiers**: Optional unit price in integer paise (`PRODUCT_CATALOG[0].pricePaise`, currently `null` displaying `"Ask for price"`) and any approved volume pricing tiers.
3. **Fulfilment & Delivery**: Supported cities/zones, delivery fees, and cut-off windows.
4. **Public Business Profile**: Operating hours, street address/map coordinates (if published), founder names, founding year, sourcing farm details beyond Tamil Nadu, certifications, and impact metrics.
5. **Policies & Legal**: Approved Privacy Notice, Terms, and Refund/Cancellation links.
6. **Production Domain & Hosting**: `SITE_ORIGIN` (`https://...`), `PUBLIC_LAUNCH_APPROVED`, Cloudflare WAF Rate Limiting Rule / `RATE_LIMITER` binding on `POST /api/enquiries` and `POST /api/contact`.

## D1 Migration & Recovery

- **Additive migrations only**: Never replay `drizzle/0000_bouncy_captain_marvel.sql` on a populated database. For new environments apply `0000_bouncy_captain_marvel.sql` then `0001_jittery_blue_marvel.sql`. For existing V8 databases, apply only `0001_jittery_blue_marvel.sql`.
- **Pre-migration backup**: Record a Cloudflare D1 Time Travel bookmark or export a SQL snapshot before running migrations.
- **Recovery**: Restore via `wrangler d1 time-travel restore ...` or import the pre-migration dump into a fresh D1 database and rebind `DB`.

## Build Rollback

```sh
npx wrangler deployments list
npx wrangler rollback
```

## Staff Response Workflow (Enquiries & Support)

- Both `enquiries` (`VC-`) and `support_requests` (`CS-`) are stored in D1 (`DB`) with `status = 'New'` and ISO UTC `submitted_utc`.
- No public read/list endpoint exists and no automated email/WhatsApp notifications are dispatched by the Worker. Assign an operations owner and response SLA to inspect D1 rows and follow up manually before enabling public traffic.
