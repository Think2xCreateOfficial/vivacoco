import { BRAND } from "./brand";

export interface PolicyLink {
  readonly id: string;
  readonly label: string;
  readonly href: string;
}

export interface BusinessRuntimeConfig {
  readonly brandName: string;
  readonly phoneDisplay: string;
  readonly phoneE164: string;
  readonly email: string;
  /**
   * Verified WhatsApp Business number in international digits (e.g. "919363864974").
   * Null by default because existing telephone details alone do not establish WhatsApp availability.
   */
  readonly whatsappDigits: string | null;
  readonly whatsappDisplay: string | null;
  readonly hoursText: string | null;
  readonly addressText: string | null;
  readonly policyLinks: readonly PolicyLink[];
  readonly siteOrigin: string | null;
  readonly publicLaunchApproved: boolean;
}

export const BUSINESS_CONFIG: BusinessRuntimeConfig = {
  brandName: BRAND.name,
  phoneDisplay: BRAND.phoneDisplay,
  phoneE164: BRAND.phoneE164,
  email: BRAND.email,
  whatsappDigits: null,
  whatsappDisplay: null,
  hoursText: null,
  addressText: null,
  policyLinks: [],
  siteOrigin: null,
  publicLaunchApproved: false,
} as const;

export const MISSING_BUSINESS_INPUTS: readonly string[] = [
  "Verified WhatsApp Business number (international digits) and opt-in confirmation",
  "Approved unit price (integer paise in INR) and any confirmed volume price tiers",
  "Delivery coverage areas, delivery fee policy, and dispatch cut-off hours",
  "Business hours, registered street address, and map coordinates (if public)",
  "Founder names, founding year, sourcing farm/region specifics beyond Tamil Nadu, certifications, and impact metrics",
  "Approved privacy notice and terms/refund policy URLs",
  "Production domain (SITE_ORIGIN), Cloudflare WAF/RATE_LIMITER verification, and lead-response SLA owner",
] as const;
