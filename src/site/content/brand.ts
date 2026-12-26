export interface BrandInfo {
  readonly id: "vivacoco-brand";
  readonly name: string;
  readonly wordmarkLead: string;
  readonly wordmarkTail: string;
  readonly phoneDisplay: string;
  readonly phoneE164: string;
  readonly email: string;
}

export const BRAND: BrandInfo = {
  id: "vivacoco-brand",
  name: "VivaCoco",
  wordmarkLead: "VIVA",
  wordmarkTail: "COCO",
  phoneDisplay: "+91 93638 64974",
  phoneE164: "+919363864974",
  email: "vivacoco01@gmail.com",
} as const;

export function buildTelHref(phoneE164: string): string {
  const cleaned = phoneE164.trim();
  if (!/^\+\d{10,15}$/.test(cleaned)) {
    throw new Error(`Invalid E.164 contact phone: ${cleaned}`);
  }
  return `tel:${cleaned}`;
}

export function buildMailtoHref(email: string): string {
  const cleaned = email.trim();
  if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(cleaned)) {
    throw new Error(`Invalid contact email: ${cleaned}`);
  }
  return `mailto:${cleaned}`;
}
