import { escapeAttr, escapeHtml, sanitizeUrl } from "../../escape";
import type { BreadcrumbItem } from "../../routes";

export function renderBreadcrumbs(items: readonly BreadcrumbItem[]): string {
  if (items.length <= 1) return "";
  const list = items
    .map((item, idx) => {
      const isLast = idx === items.length - 1;
      if (isLast) {
        return `<li aria-current="page">${escapeHtml(item.label)}</li>`;
      }
      return `<li><a href="${escapeAttr(sanitizeUrl(item.href))}">${escapeHtml(item.label)}</a></li>`;
    })
    .join("");
  return `<nav class="breadcrumbs" aria-label="Breadcrumb"><ol>${list}</ol></nav>`;
}
