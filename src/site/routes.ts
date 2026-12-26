import { BLOG_ARTICLES, BLOG_BY_SLUG, type BlogArticle } from "./content/posts";

export type PageId =
  | "home"
  | "product"
  | "about"
  | "blog"
  | "blog-post"
  | "contact";

export const CART_COMPAT_PATHS = new Set<string>([
  "/cart",
  "/cart/items",
  "/cart/review",
  "/cart/cta",
  "/cart/footer",
]);

export function isCartCompatibilityPath(pathname: string): boolean {
  return CART_COMPAT_PATHS.has(normalizePathname(pathname));
}

export interface BreadcrumbItem {
  readonly label: string;
  readonly href: string;
}

export interface SiteRouteEntry {
  readonly id: string;
  readonly pageId: PageId;
  readonly pathname: string;
  readonly title: string;
  readonly description: string;
  readonly sectionId: string;
  readonly anchor: string;
  readonly order: number;
  readonly canonicalOwner: string;
  readonly inSitemap: boolean;
  readonly isCanonicalPage: boolean;
  readonly isSampleDraft?: boolean;
  readonly articleSlug?: string;
  readonly navLabel?: string;
  readonly breadcrumbs: readonly BreadcrumbItem[];
}

export interface NavLinkItem {
  readonly pageId: Exclude<PageId, "blog-post">;
  readonly label: string;
  readonly href: string;
}

export const PRIMARY_NAV_ITEMS: readonly NavLinkItem[] = [
  { pageId: "home", label: "Home", href: "/" },
  { pageId: "product", label: "Product", href: "/product" },
  { pageId: "about", label: "About", href: "/about" },
  { pageId: "blog", label: "Blog", href: "/blog" },
  { pageId: "contact", label: "Contact", href: "/contact" },
] as const;

const HOME_ROUTES: readonly SiteRouteEntry[] = [
  {
    id: "home-root",
    pageId: "home",
    pathname: "/",
    title: "VivaCoco — Premium Tender Coconut",
    description:
      "Enjoy natural coconut water straight from a fresh tender coconut. Explore the VivaCoco easy-open cap, order online or request bulk supply.",
    sectionId: "studio",
    anchor: "#studio",
    order: 0,
    canonicalOwner: "/",
    inSitemap: true,
    isCanonicalPage: true,
    navLabel: "Home",
    breadcrumbs: [{ label: "Home", href: "/" }],
  },
  {
    id: "home-story",
    pageId: "home",
    pathname: "/story",
    title: "From Palm to First Sip — VivaCoco",
    description:
      "Follow the VivaCoco tender coconut from the palm to your first sip with no knife and no pouring.",
    sectionId: "studio",
    anchor: "#studio",
    order: 1,
    canonicalOwner: "/",
    inSitemap: false,
    isCanonicalPage: false,
    breadcrumbs: [
      { label: "Home", href: "/" },
      { label: "Story", href: "/story" },
    ],
  },
  {
    id: "home-coconut",
    pageId: "home",
    pathname: "/coconut",
    title: "Our Coconut — VivaCoco",
    description:
      "Fresh tender coconut water served in the very shell it grew in with the VivaCoco easy-open green cap.",
    sectionId: "film",
    anchor: "#film",
    order: 2,
    canonicalOwner: "/",
    inSitemap: false,
    isCanonicalPage: false,
    breadcrumbs: [
      { label: "Home", href: "/" },
      { label: "Our Coconut", href: "/coconut" },
    ],
  },
  {
    id: "home-how-to-open",
    pageId: "home",
    pathname: "/how-to-open",
    title: "How to Open — VivaCoco",
    description:
      "Interactive 3D guide to checking the cap, fitting the green cap and sliding in the straw.",
    sectionId: "open",
    anchor: "#open",
    order: 3,
    canonicalOwner: "/",
    inSitemap: false,
    isCanonicalPage: false,
    breadcrumbs: [
      { label: "Home", href: "/" },
      { label: "How to Open", href: "/how-to-open" },
    ],
  },
  {
    id: "home-moments",
    pageId: "home",
    pathname: "/moments",
    title: "Serving Occasions — VivaCoco",
    description:
      "Explore VivaCoco tender coconuts at home, hospitality venues and celebrations.",
    sectionId: "moments",
    anchor: "#moments",
    order: 4,
    canonicalOwner: "/",
    inSitemap: false,
    isCanonicalPage: false,
    breadcrumbs: [
      { label: "Home", href: "/" },
      { label: "Moments", href: "/moments" },
    ],
  },
  {
    id: "home-enquiry",
    pageId: "home",
    pathname: "/enquiry",
    title: "Order Enquiry — VivaCoco",
    description:
      "Plan a home, event, hospitality or retail tender coconut quote with VivaCoco.",
    sectionId: "orders",
    anchor: "#orders",
    order: 5,
    canonicalOwner: "/",
    inSitemap: false,
    isCanonicalPage: false,
    breadcrumbs: [
      { label: "Home", href: "/" },
      { label: "Enquiry", href: "/enquiry" },
    ],
  },
  {
    id: "home-faq",
    pageId: "home",
    pathname: "/faq",
    title: "Frequently Asked Questions — VivaCoco",
    description:
      "Answers about what is inside VivaCoco, opening without a knife, chilling and ordering.",
    sectionId: "faq",
    anchor: "#faq",
    order: 6,
    canonicalOwner: "/",
    inSitemap: false,
    isCanonicalPage: false,
    breadcrumbs: [
      { label: "Home", href: "/" },
      { label: "FAQ", href: "/faq" },
    ],
  },
  {
    id: "home-cta",
    pageId: "home",
    pathname: "/cta",
    title: "Plan an Order — VivaCoco",
    description: "Plan a bulk order or talk directly with VivaCoco.",
    sectionId: "site-cta",
    anchor: "#site-cta",
    order: 7,
    canonicalOwner: "/",
    inSitemap: false,
    isCanonicalPage: false,
    breadcrumbs: [
      { label: "Home", href: "/" },
      { label: "Get Started", href: "/cta" },
    ],
  },
  {
    id: "home-footer",
    pageId: "home",
    pathname: "/footer",
    title: "Site Links & Contact — VivaCoco",
    description: "Navigation links and direct contact details for VivaCoco.",
    sectionId: "site-footer",
    anchor: "#site-footer",
    order: 8,
    canonicalOwner: "/",
    inSitemap: false,
    isCanonicalPage: false,
    breadcrumbs: [
      { label: "Home", href: "/" },
      { label: "Footer", href: "/footer" },
    ],
  },
];

const PRODUCT_ROUTES: readonly SiteRouteEntry[] = [
  {
    id: "product-root",
    pageId: "product",
    pathname: "/product",
    title: "VivaCoco Tender Coconut — Product & Bulk Planner",
    description:
      "Order fresh VivaCoco tender coconuts with easy-open green cap, review unit quantities or plan bulk supply for events and cafés.",
    sectionId: "product-overview",
    anchor: "#product-overview",
    order: 0,
    canonicalOwner: "/product",
    inSitemap: true,
    isCanonicalPage: true,
    navLabel: "Product",
    breadcrumbs: [
      { label: "Home", href: "/" },
      { label: "Product", href: "/product" },
    ],
  },
  {
    id: "product-overview",
    pageId: "product",
    pathname: "/product/overview",
    title: "Tender Coconut Overview — VivaCoco",
    description:
      "Explore the VivaCoco tender coconut gallery, preparation details and unit specifications.",
    sectionId: "product-overview",
    anchor: "#product-overview",
    order: 1,
    canonicalOwner: "/product",
    inSitemap: false,
    isCanonicalPage: false,
    breadcrumbs: [
      { label: "Home", href: "/" },
      { label: "Product", href: "/product" },
      { label: "Overview", href: "/product/overview" },
    ],
  },
  {
    id: "product-order",
    pageId: "product",
    pathname: "/product/order",
    title: "Order Tender Coconut — VivaCoco",
    description:
      "Choose quantity, add to cart or review an express WhatsApp order for VivaCoco tender coconuts.",
    sectionId: "product-order",
    anchor: "#product-order",
    order: 2,
    canonicalOwner: "/product",
    inSitemap: false,
    isCanonicalPage: false,
    breadcrumbs: [
      { label: "Home", href: "/" },
      { label: "Product", href: "/product" },
      { label: "Order", href: "/product/order" },
    ],
  },
  {
    id: "product-bulk",
    pageId: "product",
    pathname: "/product/bulk",
    title: "Bulk Coconut Planner — VivaCoco",
    description:
      "Plan bulk tender coconut supply for weddings, events, cafés, hotels, retail and home gatherings.",
    sectionId: "product-bulk",
    anchor: "#product-bulk",
    order: 3,
    canonicalOwner: "/product",
    inSitemap: false,
    isCanonicalPage: false,
    breadcrumbs: [
      { label: "Home", href: "/" },
      { label: "Product", href: "/product" },
      { label: "Bulk Planner", href: "/product/bulk" },
    ],
  },
  {
    id: "product-serving",
    pageId: "product",
    pathname: "/product/serving",
    title: "Serving Guide — VivaCoco Product",
    description:
      "Check the cap, press it flat and insert the straw in three quick steps.",
    sectionId: "product-serving",
    anchor: "#product-serving",
    order: 4,
    canonicalOwner: "/product",
    inSitemap: false,
    isCanonicalPage: false,
    breadcrumbs: [
      { label: "Home", href: "/" },
      { label: "Product", href: "/product" },
      { label: "Serving", href: "/product/serving" },
    ],
  },
  {
    id: "product-cta",
    pageId: "product",
    pathname: "/product/cta",
    title: "Bulk Supply CTA — VivaCoco Product",
    description: "Plan a bulk coconut order or contact VivaCoco.",
    sectionId: "site-cta",
    anchor: "#site-cta",
    order: 5,
    canonicalOwner: "/product",
    inSitemap: false,
    isCanonicalPage: false,
    breadcrumbs: [
      { label: "Home", href: "/" },
      { label: "Product", href: "/product" },
      { label: "Plan Bulk", href: "/product/cta" },
    ],
  },
  {
    id: "product-footer",
    pageId: "product",
    pathname: "/product/footer",
    title: "Product Footer — VivaCoco",
    description: "VivaCoco site links and direct contact details.",
    sectionId: "site-footer",
    anchor: "#site-footer",
    order: 6,
    canonicalOwner: "/product",
    inSitemap: false,
    isCanonicalPage: false,
    breadcrumbs: [
      { label: "Home", href: "/" },
      { label: "Product", href: "/product" },
      { label: "Footer", href: "/product/footer" },
    ],
  },
];

const ABOUT_ROUTES: readonly SiteRouteEntry[] = [
  {
    id: "about-root",
    pageId: "about",
    pathname: "/about",
    title: "About VivaCoco — From Palm to First Sip",
    description:
      "How VivaCoco harvests, trims and fits an easy-open green cap on fresh tender coconuts.",
    sectionId: "about-our-story",
    anchor: "#about-our-story",
    order: 0,
    canonicalOwner: "/about",
    inSitemap: true,
    isCanonicalPage: true,
    navLabel: "About",
    breadcrumbs: [
      { label: "Home", href: "/" },
      { label: "About", href: "/about" },
    ],
  },
  {
    id: "about-our-story",
    pageId: "about",
    pathname: "/about/our-story",
    title: "Our Story — About VivaCoco",
    description: "Why serving fresh tender coconut water straight from its shell matters.",
    sectionId: "about-our-story",
    anchor: "#about-our-story",
    order: 1,
    canonicalOwner: "/about",
    inSitemap: false,
    isCanonicalPage: false,
    breadcrumbs: [
      { label: "Home", href: "/" },
      { label: "About", href: "/about" },
      { label: "Our Story", href: "/about/our-story" },
    ],
  },
  {
    id: "about-the-palm",
    pageId: "about",
    pathname: "/about/the-palm",
    title: "The Palm and Fruit — About VivaCoco",
    description: "Growing young green coconuts harvested tender.",
    sectionId: "about-the-palm",
    anchor: "#about-the-palm",
    order: 2,
    canonicalOwner: "/about",
    inSitemap: false,
    isCanonicalPage: false,
    breadcrumbs: [
      { label: "Home", href: "/" },
      { label: "About", href: "/about" },
      { label: "The Palm", href: "/about/the-palm" },
    ],
  },
  {
    id: "about-preparation",
    pageId: "about",
    pathname: "/about/preparation",
    title: "The Signature Cut — About VivaCoco",
    description: "Trimming the crown and preparing the clean opening on the shell.",
    sectionId: "about-preparation",
    anchor: "#about-preparation",
    order: 3,
    canonicalOwner: "/about",
    inSitemap: false,
    isCanonicalPage: false,
    breadcrumbs: [
      { label: "Home", href: "/" },
      { label: "About", href: "/about" },
      { label: "Preparation", href: "/about/preparation" },
    ],
  },
  {
    id: "about-serving",
    pageId: "about",
    pathname: "/about/serving",
    title: "A Simpler Way to Serve — About VivaCoco",
    description: "Three illustrated steps for cap and straw serving.",
    sectionId: "about-serving",
    anchor: "#about-serving",
    order: 4,
    canonicalOwner: "/about",
    inSitemap: false,
    isCanonicalPage: false,
    breadcrumbs: [
      { label: "Home", href: "/" },
      { label: "About", href: "/about" },
      { label: "Serving", href: "/about/serving" },
    ],
  },
  {
    id: "about-our-customers",
    pageId: "about",
    pathname: "/about/our-customers",
    title: "At Home and Around the Table — About VivaCoco",
    description: "Serving VivaCoco at breakfast tables, hotels, cafés and celebrations.",
    sectionId: "about-our-customers",
    anchor: "#about-our-customers",
    order: 5,
    canonicalOwner: "/about",
    inSitemap: false,
    isCanonicalPage: false,
    breadcrumbs: [
      { label: "Home", href: "/" },
      { label: "About", href: "/about" },
      { label: "Customers", href: "/about/our-customers" },
    ],
  },
  {
    id: "about-cta",
    pageId: "about",
    pathname: "/about/cta",
    title: "Order VivaCoco — About",
    description: "Plan a bulk order or get in touch with VivaCoco.",
    sectionId: "site-cta",
    anchor: "#site-cta",
    order: 6,
    canonicalOwner: "/about",
    inSitemap: false,
    isCanonicalPage: false,
    breadcrumbs: [
      { label: "Home", href: "/" },
      { label: "About", href: "/about" },
      { label: "Order", href: "/about/cta" },
    ],
  },
  {
    id: "about-footer",
    pageId: "about",
    pathname: "/about/footer",
    title: "About Footer — VivaCoco",
    description: "VivaCoco links and contact information.",
    sectionId: "site-footer",
    anchor: "#site-footer",
    order: 7,
    canonicalOwner: "/about",
    inSitemap: false,
    isCanonicalPage: false,
    breadcrumbs: [
      { label: "Home", href: "/" },
      { label: "About", href: "/about" },
      { label: "Footer", href: "/about/footer" },
    ],
  },
];

const BLOG_INDEX_ROUTES: readonly SiteRouteEntry[] = [
  {
    id: "blog-root",
    pageId: "blog",
    pathname: "/blog",
    title: "Journal & Guides — VivaCoco",
    description:
      "Editorial guides on tender coconut harvesting, opening with the green cap, wedding quantities, café deliveries and serving ideas.",
    sectionId: "blog-featured",
    anchor: "#blog-featured",
    order: 0,
    canonicalOwner: "/blog",
    inSitemap: true,
    isCanonicalPage: true,
    navLabel: "Blog",
    breadcrumbs: [
      { label: "Home", href: "/" },
      { label: "Blog", href: "/blog" },
    ],
  },
  {
    id: "blog-featured",
    pageId: "blog",
    pathname: "/blog/featured",
    title: "Featured Story — VivaCoco Journal",
    description: "Featured editorial story on VivaCoco tender coconuts.",
    sectionId: "blog-featured",
    anchor: "#blog-featured",
    order: 1,
    canonicalOwner: "/blog",
    inSitemap: false,
    isCanonicalPage: false,
    breadcrumbs: [
      { label: "Home", href: "/" },
      { label: "Blog", href: "/blog" },
      { label: "Featured", href: "/blog/featured" },
    ],
  },
  {
    id: "blog-articles",
    pageId: "blog",
    pathname: "/blog/articles",
    title: "All Articles — VivaCoco Journal",
    description: "Browse all VivaCoco editorial stories and supply planning guides.",
    sectionId: "blog-articles",
    anchor: "#blog-articles",
    order: 2,
    canonicalOwner: "/blog",
    inSitemap: false,
    isCanonicalPage: false,
    breadcrumbs: [
      { label: "Home", href: "/" },
      { label: "Blog", href: "/blog" },
      { label: "Articles", href: "/blog/articles" },
    ],
  },
  {
    id: "blog-cta",
    pageId: "blog",
    pathname: "/blog/cta",
    title: "Plan Your Order — VivaCoco Journal",
    description: "Plan bulk supply or contact VivaCoco.",
    sectionId: "site-cta",
    anchor: "#site-cta",
    order: 3,
    canonicalOwner: "/blog",
    inSitemap: false,
    isCanonicalPage: false,
    breadcrumbs: [
      { label: "Home", href: "/" },
      { label: "Blog", href: "/blog" },
      { label: "Plan Order", href: "/blog/cta" },
    ],
  },
  {
    id: "blog-footer",
    pageId: "blog",
    pathname: "/blog/footer",
    title: "Blog Footer — VivaCoco",
    description: "VivaCoco site links and direct contact details.",
    sectionId: "site-footer",
    anchor: "#site-footer",
    order: 4,
    canonicalOwner: "/blog",
    inSitemap: false,
    isCanonicalPage: false,
    breadcrumbs: [
      { label: "Home", href: "/" },
      { label: "Blog", href: "/blog" },
      { label: "Footer", href: "/blog/footer" },
    ],
  },
];

function buildArticleRoutes(article: BlogArticle, idx: number): SiteRouteEntry[] {
  const base = `/blog/read/${article.slug}`;
  return [
    {
      id: `blog-post-${article.slug}`,
      pageId: "blog-post",
      pathname: base,
      title: `${article.title} — VivaCoco Journal`,
      description: article.takeaway,
      sectionId: "article-top",
      anchor: "#article-top",
      order: idx,
      canonicalOwner: base,
      inSitemap: true,
      isCanonicalPage: true,
      isSampleDraft: article.isSampleDraft,
      articleSlug: article.slug,
      breadcrumbs: [
        { label: "Home", href: "/" },
        { label: "Blog", href: "/blog" },
        { label: article.title, href: base },
      ],
    },
    {
      id: `blog-post-${article.slug}-cta`,
      pageId: "blog-post",
      pathname: `${base}/cta`,
      title: `${article.title} — Next Step — VivaCoco`,
      description: article.takeaway,
      sectionId: "site-cta",
      anchor: "#site-cta",
      order: idx,
      canonicalOwner: base,
      inSitemap: false,
      isCanonicalPage: false,
      isSampleDraft: article.isSampleDraft,
      articleSlug: article.slug,
      breadcrumbs: [
        { label: "Home", href: "/" },
        { label: "Blog", href: "/blog" },
        { label: article.title, href: base },
      ],
    },
    {
      id: `blog-post-${article.slug}-footer`,
      pageId: "blog-post",
      pathname: `${base}/footer`,
      title: `${article.title} — Footer — VivaCoco`,
      description: article.takeaway,
      sectionId: "site-footer",
      anchor: "#site-footer",
      order: idx,
      canonicalOwner: base,
      inSitemap: false,
      isCanonicalPage: false,
      isSampleDraft: article.isSampleDraft,
      articleSlug: article.slug,
      breadcrumbs: [
        { label: "Home", href: "/" },
        { label: "Blog", href: "/blog" },
        { label: article.title, href: base },
      ],
    },
  ];
}

const CONTACT_ROUTES: readonly SiteRouteEntry[] = [
  {
    id: "contact-root",
    pageId: "contact",
    pathname: "/contact",
    title: "Contact & Support — VivaCoco",
    description:
      "Call, email or submit a customer support message for order follow-up, product questions and bulk supply enquiries.",
    sectionId: "contact-channels",
    anchor: "#contact-channels",
    order: 0,
    canonicalOwner: "/contact",
    inSitemap: true,
    isCanonicalPage: true,
    navLabel: "Contact",
    breadcrumbs: [
      { label: "Home", href: "/" },
      { label: "Contact", href: "/contact" },
    ],
  },
  {
    id: "contact-channels",
    pageId: "contact",
    pathname: "/contact/channels",
    title: "Talk to Us — VivaCoco Contact",
    description: "Direct phone and email channels for VivaCoco.",
    sectionId: "contact-channels",
    anchor: "#contact-channels",
    order: 1,
    canonicalOwner: "/contact",
    inSitemap: false,
    isCanonicalPage: false,
    breadcrumbs: [
      { label: "Home", href: "/" },
      { label: "Contact", href: "/contact" },
      { label: "Channels", href: "/contact/channels" },
    ],
  },
  {
    id: "contact-enquiry",
    pageId: "contact",
    pathname: "/contact/enquiry",
    title: "Customer Enquiry — VivaCoco Contact",
    description: "Send a support, product or order question directly to VivaCoco.",
    sectionId: "contact-enquiry",
    anchor: "#contact-enquiry",
    order: 2,
    canonicalOwner: "/contact",
    inSitemap: false,
    isCanonicalPage: false,
    breadcrumbs: [
      { label: "Home", href: "/" },
      { label: "Contact", href: "/contact" },
      { label: "Enquiry", href: "/contact/enquiry" },
    ],
  },
  {
    id: "contact-support",
    pageId: "contact",
    pathname: "/contact/support",
    title: "Customer Support — VivaCoco Contact",
    description: "Support shortcuts for order follow-up, delivery, product issues and opening help.",
    sectionId: "contact-support",
    anchor: "#contact-support",
    order: 3,
    canonicalOwner: "/contact",
    inSitemap: false,
    isCanonicalPage: false,
    breadcrumbs: [
      { label: "Home", href: "/" },
      { label: "Contact", href: "/contact" },
      { label: "Support", href: "/contact/support" },
    ],
  },
  {
    id: "contact-bulk",
    pageId: "contact",
    pathname: "/contact/bulk",
    title: "Business Orders — VivaCoco Contact",
    description: "Jump to the bulk planner for events, cafés, hotels or retail supply.",
    sectionId: "contact-bulk",
    anchor: "#contact-bulk",
    order: 4,
    canonicalOwner: "/contact",
    inSitemap: false,
    isCanonicalPage: false,
    breadcrumbs: [
      { label: "Home", href: "/" },
      { label: "Contact", href: "/contact" },
      { label: "Business Orders", href: "/contact/bulk" },
    ],
  },
  {
    id: "contact-cta",
    pageId: "contact",
    pathname: "/contact/cta",
    title: "Plan Bulk Supply — VivaCoco Contact",
    description: "Explore the VivaCoco product or bulk supply planner.",
    sectionId: "site-cta",
    anchor: "#site-cta",
    order: 5,
    canonicalOwner: "/contact",
    inSitemap: false,
    isCanonicalPage: false,
    breadcrumbs: [
      { label: "Home", href: "/" },
      { label: "Contact", href: "/contact" },
      { label: "Plan Supply", href: "/contact/cta" },
    ],
  },
  {
    id: "contact-footer",
    pageId: "contact",
    pathname: "/contact/footer",
    title: "Contact Footer — VivaCoco",
    description: "VivaCoco links and contact details.",
    sectionId: "site-footer",
    anchor: "#site-footer",
    order: 6,
    canonicalOwner: "/contact",
    inSitemap: false,
    isCanonicalPage: false,
    breadcrumbs: [
      { label: "Home", href: "/" },
      { label: "Contact", href: "/contact" },
      { label: "Footer", href: "/contact/footer" },
    ],
  },
];

export const ALL_ROUTES: readonly SiteRouteEntry[] = [
  ...HOME_ROUTES,
  ...PRODUCT_ROUTES,
  ...ABOUT_ROUTES,
  ...BLOG_INDEX_ROUTES,
  ...BLOG_ARTICLES.flatMap((article, idx) => buildArticleRoutes(article, idx)),
  ...CONTACT_ROUTES,
] as const;

export const ROUTE_REGISTRY_BY_PATH = new Map<string, SiteRouteEntry>(
  ALL_ROUTES.map((entry) => [entry.pathname, entry]),
);

export function normalizePathname(pathname: string): string {
  if (!pathname || pathname === "/") return "/";
  const cleaned = pathname.replace(/\/+$/, "");
  return cleaned || "/";
}

export function resolveRouteByPath(pathname: string): SiteRouteEntry | null {
  const normalized = normalizePathname(pathname);
  return ROUTE_REGISTRY_BY_PATH.get(normalized) ?? null;
}

export function getArticleForRoute(route: SiteRouteEntry): BlogArticle | null {
  if (!route.articleSlug) return null;
  return BLOG_BY_SLUG.get(route.articleSlug) ?? null;
}

export function getSectionRoutesForPage(pageId: PageId): readonly SiteRouteEntry[] {
  return ALL_ROUTES.filter((r) => r.pageId === pageId).sort(
    (a, b) => a.order - b.order,
  );
}

export function getSitemapRoutes(options: { includeSampleDrafts?: boolean } = {}): readonly SiteRouteEntry[] {
  const includeDrafts = Boolean(options.includeSampleDrafts);
  return ALL_ROUTES.filter(
    (r) => r.inSitemap && (includeDrafts || !r.isSampleDraft),
  );
}

export function buildSitemapXml(
  siteOrigin: string | null | undefined,
  options: { includeSampleDrafts?: boolean } = {},
): string {
  let origin = "";
  if (siteOrigin) {
    try {
      const url = new URL(siteOrigin);
      if (url.protocol === "https:") origin = url.origin;
    } catch {
      origin = "";
    }
  }
  const routes = getSitemapRoutes(options);
  const urls = routes
    .map((route) => {
      const loc = origin
        ? route.pathname === "/"
          ? `${origin}/`
          : `${origin}${route.pathname}`
        : route.pathname;
      return `  <url><loc>${loc.replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;")}</loc></url>`;
    })
    .join("\n");

  return `<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n${urls}\n</urlset>\n`;
}
