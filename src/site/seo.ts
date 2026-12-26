import { BUSINESS_CONFIG, FAQ_ITEMS, PRIMARY_PRODUCT } from "./content";
import type { BlogArticle } from "./content/posts";
import { escapeAttr, escapeHtml, sanitizeUrl } from "./escape";
import type { BreadcrumbItem, SiteRouteEntry } from "./routes";

export const SEO_CONFIG = {
  siteName: BUSINESS_CONFIG.brandName,
  defaultOgImage: "/dew.webp",
  twitterCard: "summary_large_image",
  locale: "en_IN",
} as const;

export function generateCanonicalUrl(
  siteOrigin: string | null | undefined,
  canonicalPath: string,
): string | null {
  if (!siteOrigin) return null;
  try {
    const parsed = new URL(siteOrigin);
    if (parsed.protocol !== "https:") return null;
    const base = parsed.origin;
    return canonicalPath === "/" ? `${base}/` : `${base}${canonicalPath}`;
  } catch {
    return null;
  }
}

function toAbsoluteUrl(
  siteOrigin: string | null | undefined,
  pathname: string,
): string | null {
  return generateCanonicalUrl(siteOrigin, pathname.startsWith("/") ? pathname : `/${pathname}`);
}

export function generateOrganizationSchema(siteOrigin: string | null | undefined) {
  const url = generateCanonicalUrl(siteOrigin, "/") ?? "/";
  return {
    "@context": "https://schema.org",
    "@type": "Organization",
    name: BUSINESS_CONFIG.brandName,
    url,
    email: BUSINESS_CONFIG.email,
    telephone: BUSINESS_CONFIG.phoneE164,
    areaServed: "Tamil Nadu, India",
  };
}

export function generateWebSiteSchema(siteOrigin: string | null | undefined) {
  const url = generateCanonicalUrl(siteOrigin, "/") ?? "/";
  return {
    "@context": "https://schema.org",
    "@type": "WebSite",
    name: BUSINESS_CONFIG.brandName,
    url,
  };
}

export function generateBreadcrumbSchema(
  items: readonly BreadcrumbItem[],
  siteOrigin: string | null | undefined,
) {
  if (items.length <= 1) return null;
  return {
    "@context": "https://schema.org",
    "@type": "BreadcrumbList",
    itemListElement: items.map((item, idx) => ({
      "@type": "ListItem",
      position: idx + 1,
      name: item.label,
      item: toAbsoluteUrl(siteOrigin, item.href) ?? item.href,
    })),
  };
}

export function generateProductSchema(siteOrigin: string | null | undefined) {
  const product = PRIMARY_PRODUCT;
  const productUrl = generateCanonicalUrl(siteOrigin, "/product") ?? "/product";
  const imageUrls = product.images.map(
    (img) => toAbsoluteUrl(siteOrigin, img.src) ?? img.src,
  );

  const schema: Record<string, unknown> = {
    "@context": "https://schema.org",
    "@type": "Product",
    name: product.name,
    sku: product.sku,
    description: product.description,
    brand: {
      "@type": "Brand",
      name: BUSINESS_CONFIG.brandName,
    },
    image: imageUrls,
    url: productUrl,
  };

  if (typeof product.pricePaise === "number" && product.pricePaise > 0) {
    schema.offers = {
      "@type": "Offer",
      priceCurrency: "INR",
      price: (product.pricePaise / 100).toFixed(2),
      url: productUrl,
    };
  }

  return schema;
}

export function generateAboutPageSchema(siteOrigin: string | null | undefined) {
  return {
    "@context": "https://schema.org",
    "@type": "AboutPage",
    name: `About ${BUSINESS_CONFIG.brandName}`,
    url: generateCanonicalUrl(siteOrigin, "/about") ?? "/about",
  };
}

export function generateBlogSchema(
  articles: readonly BlogArticle[],
  siteOrigin: string | null | undefined,
) {
  const blogUrl = generateCanonicalUrl(siteOrigin, "/blog") ?? "/blog";
  return {
    "@context": "https://schema.org",
    "@type": "Blog",
    name: `${BUSINESS_CONFIG.brandName} Journal`,
    url: blogUrl,
    blogPost: articles.map((post) => ({
      "@type": "BlogPosting",
      headline: post.title,
      description: post.takeaway,
      url: toAbsoluteUrl(siteOrigin, `/blog/read/${post.slug}`) ?? `/blog/read/${post.slug}`,
      image: toAbsoluteUrl(siteOrigin, post.heroImageSrc) ?? post.heroImageSrc,
    })),
  };
}

export function generateArticleSchema(
  article: BlogArticle,
  siteOrigin: string | null | undefined,
) {
  const url =
    generateCanonicalUrl(siteOrigin, `/blog/read/${article.slug}`) ??
    `/blog/read/${article.slug}`;
  return {
    "@context": "https://schema.org",
    "@type": "BlogPosting",
    headline: article.title,
    description: article.takeaway,
    image: toAbsoluteUrl(siteOrigin, article.heroImageSrc) ?? article.heroImageSrc,
    url,
    publisher: {
      "@type": "Organization",
      name: BUSINESS_CONFIG.brandName,
    },
  };
}

export function generateContactPageSchema(siteOrigin: string | null | undefined) {
  return {
    "@context": "https://schema.org",
    "@type": "ContactPage",
    name: `Contact ${BUSINESS_CONFIG.brandName}`,
    url: generateCanonicalUrl(siteOrigin, "/contact") ?? "/contact",
  };
}

export function generateFaqSchema() {
  return {
    "@context": "https://schema.org",
    "@type": "FAQPage",
    mainEntity: FAQ_ITEMS.map((item) => ({
      "@type": "Question",
      name: item.question,
      acceptedAnswer: {
        "@type": "Answer",
        text: item.answer,
      },
    })),
  };
}

export function buildStructuredDataScripts(
  route: SiteRouteEntry,
  article: BlogArticle | null,
  articles: readonly BlogArticle[],
  siteOrigin: string | null | undefined,
): string {
  const schemas: unknown[] = [];

  switch (route.pageId) {
    case "home":
      schemas.push(
        generateOrganizationSchema(siteOrigin),
        generateWebSiteSchema(siteOrigin),
        generateFaqSchema(),
      );
      break;
    case "product":
      schemas.push(generateProductSchema(siteOrigin));
      break;
    case "about":
      schemas.push(generateAboutPageSchema(siteOrigin));
      break;
    case "blog":
      schemas.push(generateBlogSchema(articles, siteOrigin));
      break;
    case "blog-post":
      if (article) schemas.push(generateArticleSchema(article, siteOrigin));
      break;
    case "contact":
      schemas.push(generateContactPageSchema(siteOrigin));
      break;
  }

  const crumb = generateBreadcrumbSchema(route.breadcrumbs, siteOrigin);
  if (crumb) schemas.push(crumb);

  return schemas
    .map((obj) => {
      const json = JSON.stringify(obj).replace(/</g, "\\u003c");
      return `<script type="application/ld+json">${json}</script>`;
    })
    .join("");
}

export function generatePageMetadata(options: {
  title: string;
  description: string;
  canonicalHref: string | null;
  robotsNoindex: boolean;
  ogImage?: string;
  ogType?: "website" | "article";
  siteOrigin?: string | null;
}): string {
  const ogImg =
    toAbsoluteUrl(options.siteOrigin, options.ogImage ?? SEO_CONFIG.defaultOgImage) ??
    (options.ogImage ?? SEO_CONFIG.defaultOgImage);
  const robotsMeta = options.robotsNoindex
    ? '<meta name="robots" content="noindex, nofollow">'
    : '<meta name="robots" content="index, follow">';
  const canonicalLink = options.canonicalHref
    ? `<link rel="canonical" href="${escapeAttr(sanitizeUrl(options.canonicalHref))}">`
    : "";
  const ogUrl = options.canonicalHref
    ? `<meta property="og:url" content="${escapeAttr(sanitizeUrl(options.canonicalHref))}">`
    : "";

  return [
    `<title>${escapeHtml(options.title)}</title>`,
    `<meta name="description" content="${escapeAttr(options.description)}">`,
    robotsMeta,
    canonicalLink,
    `<link rel="icon" href="/favicon.svg" type="image/svg+xml">`,
    `<link rel="apple-touch-icon" href="/dew.webp">`,
    `<link rel="manifest" href="/manifest.webmanifest">`,
    `<meta property="og:site_name" content="${escapeAttr(SEO_CONFIG.siteName)}">`,
    `<meta property="og:type" content="${options.ogType ?? "website"}">`,
    `<meta property="og:title" content="${escapeAttr(options.title)}">`,
    `<meta property="og:description" content="${escapeAttr(options.description)}">`,
    `<meta property="og:image" content="${escapeAttr(sanitizeUrl(ogImg))}">`,
    `<meta property="og:locale" content="${SEO_CONFIG.locale}">`,
    ogUrl,
    `<meta name="twitter:card" content="${SEO_CONFIG.twitterCard}">`,
    `<meta name="twitter:title" content="${escapeAttr(options.title)}">`,
    `<meta name="twitter:description" content="${escapeAttr(options.description)}">`,
    `<meta name="twitter:image" content="${escapeAttr(sanitizeUrl(ogImg))}">`,
  ]
    .filter(Boolean)
    .join("");
}
