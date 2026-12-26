export type RouteId = "home" | "coconut" | "how-to-open" | "enquiry";

export interface SiteRoute {
  readonly id: RouteId;
  readonly index: 0 | 1 | 2 | 3;
  readonly path: "/" | "/coconut" | "/how-to-open" | "/enquiry";
  readonly navLabel: string;
  readonly title: string;
  readonly description: string;
  readonly anchorId: string;
}

export const SITE_ROUTES: readonly SiteRoute[] = [
  {
    id: "home",
    index: 0,
    path: "/",
    navLabel: "Home",
    title: "VivaCoco — Premium Tender Coconut",
    description:
      "Enjoy natural coconut water straight from a fresh tender coconut. Explore the VivaCoco easy-open cap and contact us for orders.",
    anchorId: "studio",
  },
  {
    id: "coconut",
    index: 1,
    path: "/coconut",
    navLabel: "Our Coconut",
    title: "Our Coconut — VivaCoco",
    description:
      "Fresh tender coconut water, served in the very shell it grew in with the VivaCoco easy-open green cap.",
    anchorId: "film",
  },
  {
    id: "how-to-open",
    index: 2,
    path: "/how-to-open",
    navLabel: "How to Open",
    title: "How to Open — VivaCoco",
    description:
      "See how the VivaCoco easy-open green cap works in three simple steps — no knife and no pouring.",
    anchorId: "open",
  },
  {
    id: "enquiry",
    index: 3,
    path: "/enquiry",
    navLabel: "Contact",
    title: "Get a Quote — VivaCoco",
    description:
      "Plan your tender coconut order for home, events, cafés, hotels or retail with VivaCoco.",
    anchorId: "orders",
  },
] as const;

export const ROUTE_BY_PATH = new Map<string, SiteRoute>(
  SITE_ROUTES.map((route) => [route.path, route]),
);

export const HEADER_COPY = {
  homeAriaLabel: "VivaCoco home",
  quoteCtaLabel: "Get a Quote",
  menuAriaLabel: "Menu",
  skipToContentLabel: "Skip to main content",
  backToTopLabel: "Back to top",
  backToTopAriaLabel: "Return to top",
} as const;
