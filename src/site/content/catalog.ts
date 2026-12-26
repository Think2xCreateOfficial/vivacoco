import { ENQUIRY_LIMITS } from "../../shared/enquiry";

export interface CatalogProduct {
  readonly id: string;
  readonly sku: string;
  readonly variant: string;
  readonly name: string;
  readonly shortName: string;
  readonly category: string;
  readonly unitLabel: string;
  readonly shortDescription: string;
  readonly description: string;
  readonly highlights: readonly string[];
  readonly servingSummary: string;
  readonly storageNote: string;
  readonly images: readonly { readonly src: string; readonly alt: string }[];
  readonly active: boolean;
  /**
   * Optional verified unit price in integer paise (100 paise = ₹1).
   * Null displays "Ask for price" — never ₹0.
   */
  readonly pricePaise: number | null;
  readonly minQty: number;
  readonly stepQty: number;
  readonly maxQty: number;
  readonly availabilityNote: string;
}

export const PRODUCT_CATALOG: readonly CatalogProduct[] = [
  {
    id: "product-tender-coconut",
    sku: "VIVACOCO-TENDER-1",
    variant: "standard",
    name: "VivaCoco Tender Coconut",
    shortName: "Tender Coconut",
    category: "VivaCoco · Natural Coconut",
    unitLabel: "1 tender coconut (easy-open green cap & straw)",
    shortDescription: "Fresh tender coconut water, served straight from its natural shell.",
    description:
      "Fresh tender coconut water served inside the original shell, trimmed at the crown and fitted with the VivaCoco green cap and straw. No knife, no pouring.",
    highlights: [
      "100% tender coconut water sealed inside its own shell",
      "Precision trimmed crown with the VivaCoco palm mark",
      "Includes easy-open green cap and fitted drinking straw",
      "Ready to serve chilled for home, events or hospitality tables",
    ],
    servingSummary:
      "Check that the green cap sits flat on the trimmed opening, press gently if lifted, and slide the straw through the centre hole.",
    storageNote:
      "Keep refrigerated or chilled over ice and enjoy fresh once opened.",
    images: [
      {
        src: "/dew.webp",
        alt: "Freshly trimmed VivaCoco tender coconut with natural dew on the shell",
      },
      {
        src: "/raw.webp",
        alt: "Whole green tender coconut harvested young before trimming",
      },
      {
        src: "/trim.webp",
        alt: "VivaCoco signature crown trim with fitted green cap opening",
      },
      {
        src: "/sip.webp",
        alt: "Chilled VivaCoco tender coconut ready to sip with green straw",
      },
    ],
    active: true,
    pricePaise: null,
    minQty: ENQUIRY_LIMITS.quantityMin,
    stepQty: 1,
    maxQty: ENQUIRY_LIMITS.quantityMax,
    availabilityNote: "Availability and delivery confirmed per order.",
  },
] as const;

export const PRIMARY_PRODUCT = PRODUCT_CATALOG[0];

export const PRODUCT_BY_SKU = new Map<string, CatalogProduct>(
  PRODUCT_CATALOG.map((p) => [p.sku, p]),
);

export const PRODUCT_BENEFITS = [
  {
    id: "benefit-natural",
    title: "Natural Coconut Water",
    description: "Harvested young for crisp, naturally sweet water without additives.",
    icon: "drop",
  },
  {
    id: "benefit-shell",
    title: "Served in the Shell",
    description: "Stays inside its original natural coconut cup from palm to sip.",
    icon: "coco",
  },
  {
    id: "benefit-open",
    title: "Easy to Open",
    description: "Pre-trimmed crown with fitted green cap — no knife needed.",
    icon: "leaf",
  },
  {
    id: "benefit-enjoy",
    title: "Ready to Enjoy",
    description: "Chill, slide the straw through the cap and serve straight away.",
    icon: "palm",
  },
] as const;

export function formatInrPaise(paise: number | null | undefined): string {
  if (typeof paise !== "number" || !Number.isFinite(paise) || paise <= 0) {
    return "Ask for price";
  }
  const rupees = paise / 100;
  const hasFraction = paise % 100 !== 0;
  return `₹${rupees.toLocaleString("en-IN", {
    minimumFractionDigits: hasFraction ? 2 : 0,
    maximumFractionDigits: 2,
  })}`;
}

export function calculateLineSubtotalPaise(
  product: CatalogProduct,
  quantity: number,
): number | null {
  if (
    typeof product.pricePaise !== "number" ||
    !Number.isFinite(product.pricePaise) ||
    product.pricePaise <= 0
  ) {
    return null;
  }
  return product.pricePaise * Math.max(1, Math.floor(quantity));
}
