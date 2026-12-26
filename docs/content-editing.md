# Content Editing Guide

All editable prose, route metadata, media references, and form options are typed readonly records in `src/site/content/`. Animation geometry is separated from prose, and `src/site/validate-content.ts` validates uniqueness, sorted thresholds, enquiry purpose alignment, non-empty meaningful image `alt` text, and exact case-sensitive asset existence in `public/`.

## Edit an FAQ

1. Open [src/site/content/faq.ts](file:///d:/TM_project/viva-coconut-web/src/site/content/faq.ts).
2. Edit an existing item in `FAQ_ITEMS` or add a new entry with a unique `id`, `question`, and `answer` (plain text; HTML is escaped automatically by `src/site/sections/faq.ts`).
3. Run `npm run verify:ci` to verify types, content validation, and build.

## Replace a Film Poster

1. Place the optimized `.webp` file in `public/` using lowercase, exact case-sensitive naming.
2. Register or update the path in [src/site/content/media.ts](file:///d:/TM_project/viva-coconut-web/src/site/content/media.ts) and the matching scene's `posterSrc` in [src/site/content/story.ts](file:///d:/TM_project/viva-coconut-web/src/site/content/story.ts).
3. Run `npm test` — `validateSiteContent(publicDir)` verifies exact case-sensitive file existence in `public/`.

## Update Brand Contact Details Once

1. Open [src/site/content/brand.ts](file:///d:/TM_project/viva-coconut-web/src/site/content/brand.ts).
2. Update `BRAND.phoneDisplay`, `BRAND.phoneE164`, or `BRAND.email`.
3. `src/site/sections/contact.ts` derives `tel:` and `mailto:` links from `buildTelHref(BRAND.phoneE164)` and `buildMailtoHref(BRAND.email)`, validating format automatically.
4. Run `npm run verify:ci` to confirm validation and rebuild.

## Enquiry Options & Limits

Order purposes (`ENQUIRY_PURPOSES`), supply frequencies (`SUPPLY_FREQUENCIES`), and field limits (`ENQUIRY_LIMITS`) live once in [src/shared/enquiry.ts](file:///d:/TM_project/viva-coconut-web/src/shared/enquiry.ts) and are shared by both [src/site/content/quote.ts](file:///d:/TM_project/viva-coconut-web/src/site/content/quote.ts) and server validation.
