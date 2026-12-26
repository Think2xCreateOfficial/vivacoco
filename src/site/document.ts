import clientManifest from "./client-manifest.json" with { type: "json" };
import { BLOG_ARTICLES, BUSINESS_CONFIG, HEADER_COPY } from "./content";
import { escapeAttr, escapeHtml, sanitizeUrl } from "./escape";
import {
  renderAboutPage,
  renderBlogPage,
  renderBlogPostPage,
  renderContactPage,
  renderHomePage,
  renderNotFoundPage,
  renderProductPage,
} from "./pages";
import {
  getArticleForRoute,
  normalizePathname,
  resolveRouteByPath,
  type PageId,
  type SiteRouteEntry,
} from "./routes";
import {
  renderCartDrawerHtml,
  renderHeaderSection,
  renderSharedCta,
  renderSharedFooter,
} from "./sections/shared";
import {
  buildStructuredDataScripts,
  generateCanonicalUrl,
  generatePageMetadata,
} from "./seo";

export type BundleKey = "home" | "product" | "contact" | "interior";

export interface ClientAssetManifest {
  readonly homeCss: string;
  readonly interiorCss: string;
  readonly workerJs: string;
  readonly entries: {
    readonly home: string;
    readonly product: string;
    readonly contact: string;
    readonly interior: string;
  };
}

export interface DocumentRenderOptions {
  readonly routePath?: string;
  readonly purposeParam?: string | null;
  readonly targetQuestionId?: string;
  readonly siteOrigin?: string | null;
  readonly publicLaunchApproved?: boolean;
  readonly manifest?: ClientAssetManifest;
}

const DEFAULT_MANIFEST = clientManifest as unknown as ClientAssetManifest;

const ICON_SPRITE_SVG = `<svg style="position:absolute;width:0;height:0" aria-hidden="true" xmlns="http://www.w3.org/2000/svg"><defs>
<symbol id="palm" viewBox="0 0 82 68"><path fill="currentColor" d="M3 66Q33 49 43 25Q27 22 15 41Q16 22 34 20Q20 14 0 25Q15 4 39 15Q31 4 21 3Q41 -4 46 14Q54 -3 75 4Q59 7 53 17Q74 10 82 34Q66 20 54 23Q72 27 65 51Q60 32 49 26Q39 53 19 66Z"/></symbol>
<symbol id="leaf" viewBox="0 0 32 32"><path d="M6 25C0 6 18 11 27 3c1 17-5 26-21 22Zm-3 4 17-15"/></symbol>
<symbol id="drop" viewBox="0 0 32 32"><path d="M16 2C13 8 6 15 6 20a10 10 0 0 0 20 0c0-5-7-12-10-18ZM11 20q0 4 5 5"/></symbol>
<symbol id="bag" viewBox="0 0 32 32"><path d="M6 10h20l2 18H4zM11 13V8a5 5 0 0 1 10 0v5"/></symbol>
<symbol id="coco" viewBox="0 0 32 32"><path d="M4 15 11 9h10l7 6c2 10-3 14-12 14S2 25 4 15Zm0 0q12 4 24 0M16 12l4-9 7-1"/></symbol>
</defs></svg>`;

function resolveBundleForPage(pageId: PageId): BundleKey {
  switch (pageId) {
    case "home":
      return "home";
    case "product":
      return "product";
    case "contact":
      return "contact";
    default:
      return "interior";
  }
}

function renderBodyForRoute(
  route: SiteRouteEntry,
  options: DocumentRenderOptions,
  workerUrl: string,
): string {
  switch (route.pageId) {
    case "home":
      return renderHomePage({
        workerUrl,
        targetQuestionId: options.targetQuestionId,
      });
    case "product":
      return renderProductPage({
        route,
        purposeParam: options.purposeParam,
      });
    case "about":
      return renderAboutPage(route);
    case "blog":
      return renderBlogPage(route);
    case "blog-post": {
      const article = getArticleForRoute(route);
      if (!article) return renderNotFoundPage(route.pathname);
      return renderBlogPostPage({ route, article });
    }
    case "contact":
      return renderContactPage(route);
  }
}

function wrapDocumentHtml(params: {
  metaHtml: string;
  schemaHtml: string;
  cssHref: string;
  jsHref: string;
  headerHtml: string;
  mainHtml: string;
  ctaHtml: string;
  footerHtml: string;
  drawerHtml: string;
  pageId: string;
  targetSection: string;
  canonicalPath: string;
}): string {
  const bodyClass = params.pageId === "home" ? "home-page" : "interior-page";
  const heroPreload =
    params.pageId === "home"
      ? '<link rel="preload" href="/tree.webp" as="image" fetchpriority="high">'
      : "";
  const fontPreloads = [
    '<link rel="preload" href="/Fraunces_400Regular.ttf" as="font" type="font/ttf" crossorigin>',
    '<link rel="preload" href="/DMSans_400Regular.ttf" as="font" type="font/ttf" crossorigin>',
  ].join("");

  return `<!doctype html><html lang="en" id="top-anchor"><head><base href="/"><meta charset="utf-8"><meta name="viewport" content="width=device-width, initial-scale=1">${params.metaHtml}${fontPreloads}${heroPreload}<script>document.documentElement.classList.add("js")</script><link rel="stylesheet" href="${escapeAttr(sanitizeUrl(params.cssHref))}">${params.schemaHtml}</head>
<body class="${bodyClass}" data-page-id="${escapeAttr(params.pageId)}" data-canonical-owner="${escapeAttr(params.canonicalPath)}">
<a class="skip-link" href="#main-content">${escapeHtml(HEADER_COPY.skipToContentLabel)}</a>
${ICON_SPRITE_SVG}
<div class="site-layout">
${params.headerHtml}
<main id="main-content" class="site-main" tabindex="-1" data-target-section="${escapeAttr(params.targetSection)}">
${params.mainHtml}
${params.ctaHtml}
</main>
${params.footerHtml}
</div>
${params.drawerHtml}
<script defer src="${escapeAttr(sanitizeUrl(params.jsHref))}"></script>
</body></html>`;
}

export function renderRouteHtml(
  route: SiteRouteEntry,
  options: DocumentRenderOptions = {},
): string {
  const manifest = options.manifest ?? DEFAULT_MANIFEST;
  const siteOrigin = options.siteOrigin ?? BUSINESS_CONFIG.siteOrigin;
  const publicApproved =
    options.publicLaunchApproved ?? BUSINESS_CONFIG.publicLaunchApproved;
  const bundleKey = resolveBundleForPage(route.pageId);
  const cssHref = bundleKey === "home" ? manifest.homeCss : manifest.interiorCss;
  const jsHref = manifest.entries[bundleKey];

  const robotsNoindex = !publicApproved || Boolean(route.isSampleDraft);
  const canonicalHref = generateCanonicalUrl(siteOrigin, route.canonicalOwner);
  const article = getArticleForRoute(route);

  const metaHtml = generatePageMetadata({
    title: route.title,
    description: route.description,
    canonicalHref,
    robotsNoindex,
    ogImage: article?.heroImageSrc,
    ogType: route.pageId === "blog-post" ? "article" : "website",
    siteOrigin,
  });

  const schemaHtml = buildStructuredDataScripts(
    route,
    article,
    BLOG_ARTICLES,
    siteOrigin,
  );

  return wrapDocumentHtml({
    metaHtml,
    schemaHtml,
    cssHref,
    jsHref,
    headerHtml: renderHeaderSection(route.pageId),
    mainHtml: renderBodyForRoute(route, options, manifest.workerJs),
    ctaHtml: renderSharedCta(route.pageId),
    footerHtml: renderSharedFooter(),
    drawerHtml: renderCartDrawerHtml(),
    pageId: route.pageId,
    targetSection: route.pathname === route.canonicalOwner ? "" : route.sectionId,
    canonicalPath: route.canonicalOwner,
  });
}

export function renderSiteHtml(options: DocumentRenderOptions = {}): string {
  const normalized = normalizePathname(options.routePath ?? "/");
  const route = resolveRouteByPath(normalized);
  if (!route) {
    const manifest = options.manifest ?? DEFAULT_MANIFEST;
    const metaHtml = generatePageMetadata({
      title: "Page Not Found — VivaCoco",
      description: "The requested VivaCoco page could not be found.",
      canonicalHref: null,
      robotsNoindex: true,
    });
    return wrapDocumentHtml({
      metaHtml,
      schemaHtml: "",
      cssHref: manifest.interiorCss,
      jsHref: manifest.entries.interior,
      headerHtml: renderHeaderSection("home"),
      mainHtml: renderNotFoundPage(normalized),
      ctaHtml: renderSharedCta("home"),
      footerHtml: renderSharedFooter(),
      drawerHtml: renderCartDrawerHtml(),
      pageId: "not-found",
      targetSection: "",
      canonicalPath: "/",
    });
  }
  return renderRouteHtml(route, options);
}

export function createSiteResponse(
  options: DocumentRenderOptions = {},
): Response {
  const normalized = normalizePathname(options.routePath ?? "/");
  const route = resolveRouteByPath(normalized);
  const html = renderSiteHtml(options);
  return new Response(html, {
    status: route ? 200 : 404,
    headers: {
      "Content-Type": "text/html; charset=utf-8",
      "X-Content-Type-Options": "nosniff",
      "Referrer-Policy": "strict-origin-when-cross-origin",
    },
  });
}

export function normalizeSitePath(pathname: string): string {
  return normalizePathname(pathname);
}
