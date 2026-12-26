import { existsSync, readdirSync } from "node:fs";
import path from "node:path";
import { ENQUIRY_PURPOSES, SUPPLY_FREQUENCIES } from "../shared/enquiry";
import {
  ABOUT_SECTIONS,
  ABOUT_SERVING_STEPS,
  BLOG_ARTICLES,
  BRAND,
  buildMailtoHref,
  buildTelHref,
  DEMO_CONTENT,
  DEMO_STEPS,
  FAQ_ITEMS,
  FILM_SCENES,
  GALLERY_CARDS,
  getArticleWordCount,
  MEDIA_ASSETS,
  PRODUCT_CATALOG,
  PURPOSE_OPTIONS,
  QUOTE_CONTENT,
  STUDIO_VERSES,
} from "./content";
import { ALL_ROUTES, ROUTE_REGISTRY_BY_PATH } from "./routes";

function assertUniqueIds(items: readonly { id: string }[], label: string): void {
  const seen = new Set<string>();
  for (const item of items) {
    if (!item.id.trim()) {
      throw new Error(`${label} contains an empty id.`);
    }
    if (seen.has(item.id)) {
      throw new Error(`${label} contains duplicate id "${item.id}".`);
    }
    seen.add(item.id);
  }
}

export function publicAssetExistsExactCase(
  publicDir: string,
  assetPath: string,
): boolean {
  if (!assetPath.startsWith("/")) return false;
  const rel = assetPath.slice(1);
  if (!rel || rel.includes("..")) return false;

  const segments = rel.split("/");
  let current = publicDir;
  for (const segment of segments) {
    if (!existsSync(current)) return false;
    const entries = readdirSync(current);
    if (!entries.includes(segment)) return false;
    current = path.join(current, segment);
  }
  return existsSync(current);
}

export function validateSiteContent(publicDir?: string): void {
  buildTelHref(BRAND.phoneE164);
  buildMailtoHref(BRAND.email);

  assertUniqueIds(ALL_ROUTES, "ALL_ROUTES");
  assertUniqueIds(MEDIA_ASSETS, "MEDIA_ASSETS");
  assertUniqueIds(STUDIO_VERSES, "STUDIO_VERSES");
  assertUniqueIds(FILM_SCENES, "FILM_SCENES");
  assertUniqueIds(DEMO_STEPS, "DEMO_STEPS");
  assertUniqueIds(GALLERY_CARDS, "GALLERY_CARDS");
  assertUniqueIds(FAQ_ITEMS, "FAQ_ITEMS");
  assertUniqueIds(PURPOSE_OPTIONS, "PURPOSE_OPTIONS");
  assertUniqueIds(PRODUCT_CATALOG, "PRODUCT_CATALOG");
  assertUniqueIds(ABOUT_SECTIONS, "ABOUT_SECTIONS");
  assertUniqueIds(ABOUT_SERVING_STEPS, "ABOUT_SERVING_STEPS");
  assertUniqueIds(BLOG_ARTICLES, "BLOG_ARTICLES");

  // Validate route path uniqueness and canonical owners
  const routePaths = new Set<string>();
  for (const route of ALL_ROUTES) {
    if (routePaths.has(route.pathname)) {
      throw new Error(`Duplicate route pathname "${route.pathname}".`);
    }
    routePaths.add(route.pathname);
    if (!ROUTE_REGISTRY_BY_PATH.has(route.canonicalOwner)) {
      throw new Error(
        `Route "${route.pathname}" points to unknown canonicalOwner "${route.canonicalOwner}".`,
      );
    }
  }

  // Validate studio verses
  for (let i = 0; i < STUDIO_VERSES.length; i++) {
    const v = STUDIO_VERSES[i];
    if (v.boundaryStart >= v.boundaryEnd) {
      throw new Error(`Studio verse "${v.id}" has invalid boundary range.`);
    }
    if (i > 0) {
      const prev = STUDIO_VERSES[i - 1];
      if (v.jumpPosition <= prev.jumpPosition) {
        throw new Error(`Studio verse "${v.id}" jumpPosition is not strictly ascending.`);
      }
      if (v.boundaryStart < prev.boundaryEnd) {
        throw new Error(`Studio verse "${v.id}" boundary overlaps previous verse.`);
      }
    }
  }

  // Validate demo steps
  for (let i = 0; i < DEMO_STEPS.length; i++) {
    const step = DEMO_STEPS[i];
    if (step.seekTarget < 0 || step.seekTarget > 1) {
      throw new Error(`Demo step "${step.id}" seekTarget out of [0, 1].`);
    }
    if (i > 0) {
      const prev = DEMO_STEPS[i - 1];
      if (step.seekTarget <= prev.seekTarget) {
        throw new Error(`Demo step "${step.id}" seekTarget is not ascending.`);
      }
      if (step.thresholdMax <= prev.thresholdMax) {
        throw new Error(`Demo step "${step.id}" thresholdMax is not ascending.`);
      }
    }
  }

  // Validate catalog products
  const seenSkus = new Set<string>();
  for (const product of PRODUCT_CATALOG) {
    if (seenSkus.has(product.sku)) {
      throw new Error(`Duplicate catalog SKU "${product.sku}".`);
    }
    seenSkus.add(product.sku);
    if (product.images.length === 0) {
      throw new Error(`Product "${product.sku}" must have at least one image.`);
    }
    for (const img of product.images) {
      if (!img.alt.trim()) {
        throw new Error(`Product "${product.sku}" image "${img.src}" needs non-empty alt text.`);
      }
    }
  }

  // Validate blog articles
  const seenSlugs = new Set<string>();
  for (const post of BLOG_ARTICLES) {
    if (seenSlugs.has(post.slug)) {
      throw new Error(`Duplicate blog slug "${post.slug}".`);
    }
    seenSlugs.add(post.slug);
    if (!post.heroImageAlt.trim()) {
      throw new Error(`Blog post "${post.slug}" needs non-empty heroImageAlt.`);
    }
    if (post.subsections.length < 3) {
      throw new Error(`Blog post "${post.slug}" must have at least 3 subsections.`);
    }
    const words = getArticleWordCount(post);
    if (words < 280 || words > 550) {
      throw new Error(`Blog post "${post.slug}" word count (${words}) is out of expected 280-550 range.`);
    }
  }

  // Validate referenced enquiry purposes & frequencies
  const validPurposes = new Set<string>(ENQUIRY_PURPOSES);
  for (const card of GALLERY_CARDS) {
    if (!card.imageAlt.trim()) {
      throw new Error(`Gallery card "${card.id}" must have non-empty alt text.`);
    }
    if (!validPurposes.has(card.purpose)) {
      throw new Error(`Gallery card "${card.id}" references unknown purpose "${card.purpose}".`);
    }
  }

  for (const opt of PURPOSE_OPTIONS) {
    if (!validPurposes.has(opt.value)) {
      throw new Error(`Purpose option "${opt.id}" references unknown purpose "${opt.value}".`);
    }
  }

  for (const freq of QUOTE_CONTENT.frequencies) {
    if (!SUPPLY_FREQUENCIES.includes(freq)) {
      throw new Error(`Unknown frequency "${freq}" in QUOTE_CONTENT.`);
    }
  }

  // Validate asset existence & exact case if publicDir is supplied
  if (publicDir) {
    const assetPaths = new Set<string>();
    for (const m of MEDIA_ASSETS) assetPaths.add(m.path);
    for (const scene of FILM_SCENES) {
      assetPaths.add(scene.mediaSrc);
      if (scene.posterSrc) assetPaths.add(scene.posterSrc);
    }
    for (const card of GALLERY_CARDS) assetPaths.add(card.imageSrc);
    for (const product of PRODUCT_CATALOG) {
      for (const img of product.images) assetPaths.add(img.src);
    }
    for (const sec of ABOUT_SECTIONS) assetPaths.add(sec.imageSrc);
    for (const step of ABOUT_SERVING_STEPS) assetPaths.add(step.imageSrc);
    for (const post of BLOG_ARTICLES) assetPaths.add(post.heroImageSrc);
    assetPaths.add(DEMO_CONTENT.huskTextureSrc);
    assetPaths.add(DEMO_CONTENT.fallbackImageSrc);

    for (const assetPath of assetPaths) {
      if (!publicAssetExistsExactCase(publicDir, assetPath)) {
        throw new Error(`Missing or case-mismatched public asset: ${assetPath}`);
      }
    }
  }
}
