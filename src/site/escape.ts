import type { IconId, RichHeading } from "./content/story";

const HTML_ESCAPE_MAP: Record<string, string> = {
  "&": "&amp;",
  "<": "&lt;",
  ">": "&gt;",
  '"': "&quot;",
  "'": "&#39;",
};

export function escapeHtml(value: string): string {
  return value.replace(/[&<>"']/g, (ch) => HTML_ESCAPE_MAP[ch] ?? ch);
}

export function escapeAttr(value: string): string {
  return escapeHtml(value);
}

/**
 * Allows only relative root-anchored paths (/...) or explicitly permitted protocols (https:, tel:, mailto:).
 */
export function sanitizeUrl(url: string, allowedSchemes: readonly string[] = ["https:", "tel:", "mailto:"]): string {
  const trimmed = url.trim();
  if (!trimmed) {
    throw new Error("Empty URL is not allowed.");
  }
  if (/^#[A-Za-z0-9_-]+$/.test(trimmed)) {
    return trimmed;
  }
  if (trimmed.startsWith("/") && !trimmed.startsWith("//")) {
    return trimmed;
  }
  let parsed: URL;
  try {
    parsed = new URL(trimmed);
  } catch {
    throw new Error(`Invalid URL: ${trimmed}`);
  }
  if (!allowedSchemes.includes(parsed.protocol)) {
    throw new Error(`Disallowed URL protocol: ${parsed.protocol}`);
  }
  return parsed.href;
}

export function renderRichHeading(heading: RichHeading): string {
  const before = escapeHtml(heading.before);
  const lineBreak = heading.lineBreak ? "<br>" : "";
  const emphasis = `<em>${escapeHtml(heading.emphasis)}</em>`;
  const after = heading.after ? escapeHtml(heading.after) : "";
  return `${before}${lineBreak}${emphasis}${after}`;
}

export function renderIconUse(icon: IconId): string {
  return `<svg aria-hidden="true"><use href="#${escapeAttr(icon)}"/></svg>`;
}
