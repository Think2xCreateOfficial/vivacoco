import { ENQUIRY_PURPOSES, type EnquiryPurpose } from "../../shared/enquiry";
import {
  ABOUT_SERVING_STEPS,
  buildMailtoHref,
  buildTelHref,
  BULK_OCCASIONS,
  BULK_PLANNER_CONTENT,
  BUSINESS_CONFIG,
  formatInrPaise,
  PRIMARY_PRODUCT,
  PRODUCT_BENEFITS,
} from "../content";
import { escapeAttr, escapeHtml, renderIconUse, sanitizeUrl } from "../escape";
import type { SiteRouteEntry } from "../routes";
import { renderPageHero } from "../sections/shared";

export function parsePurposeParam(raw: string | null | undefined): EnquiryPurpose {
  if (raw && (ENQUIRY_PURPOSES as readonly string[]).includes(raw)) {
    return raw as EnquiryPurpose;
  }
  return "Event";
}

function occasionIcon(purpose: EnquiryPurpose): string {
  switch (purpose) {
    case "Event":
      return '<svg viewBox="0 0 24 24" aria-hidden="true"><rect x="3" y="5" width="18" height="16" rx="2"/><path d="M16 3v4M8 3v4M3 10h18"/></svg>';
    case "Café or hotel":
      return '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M4 11h13v4a5 5 0 0 1-5 5H9a5 5 0 0 1-5-5zm13 1h2a2 2 0 0 1 0 4h-2"/><path d="M8 5c0 2 1 2 1 4M12 5c0 2 1 2 1 4"/></svg>';
    case "Retail or distribution":
      return '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M4 9h16l-1.5 11h-13z"/><path d="M8 9V6a4 4 0 0 1 8 0v3"/></svg>';
    case "Home":
      return '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M3 11 12 4l9 7v9a1 1 0 0 1-1 1h-5v-6H9v6H4a1 1 0 0 1-1-1z"/></svg>';
  }
}

export function renderProductPage(options: {
  route: SiteRouteEntry;
  purposeParam?: string | null;
}): string {
  const product = PRIMARY_PRODUCT;
  const priceText = formatInrPaise(product.pricePaise);
  const selectedPurpose = parsePurposeParam(options.purposeParam);
  const isEvent = selectedPurpose === "Event";
  const isTrade =
    selectedPurpose === "Café or hotel" ||
    selectedPurpose === "Retail or distribution";
  const openModalOnLoad = options.route.pathname === "/product/order";

  const telHref = buildTelHref(BUSINESS_CONFIG.phoneE164);
  const mailtoHref = buildMailtoHref(BUSINESS_CONFIG.email);

  const mainImage = product.images[0];
  const modalThumbs = product.images
    .map(
      (img, i) =>
        `<button type="button" class="thumb-btn${i === 0 ? " is-active" : ""}" data-modal-thumb-src="${escapeAttr(sanitizeUrl(img.src))}" data-modal-thumb-alt="${escapeAttr(img.alt)}" aria-pressed="${i === 0 ? "true" : "false"}"><img src="${escapeAttr(sanitizeUrl(img.src))}" width="88" height="88" loading="lazy" alt="${escapeAttr(img.alt)}"></button>`,
    )
    .join("");

  const highlightsHtml = product.highlights
    .map((item) => `<li>${escapeHtml(item)}</li>`)
    .join("");

  const benefitsHtml = PRODUCT_BENEFITS.map(
    (b) => `<div class="benefit-item">
   <span class="benefit-icon">${renderIconUse(b.icon)}</span>
   <h3>${escapeHtml(b.title)}</h3>
   <p>${escapeHtml(b.description)}</p>
  </div>`,
  ).join("");

  const occasionCards = BULK_OCCASIONS.map((card) => {
    const active = card.purpose === selectedPurpose;
    return `<button type="button" role="radio" class="occasion-card${active ? " is-selected" : ""}" data-bulk-occasion="${escapeAttr(card.purpose)}" aria-checked="${active ? "true" : "false"}"><span class="occasion-icon">${occasionIcon(card.purpose)}</span><span class="occasion-text"><strong>${escapeHtml(card.label)}</strong><span>${escapeHtml(card.subtitle)}</span></span></button>`;
  }).join("");

  const quickPickButtons = BULK_PLANNER_CONTENT.quickQuantities
    .map(
      (qty) =>
        `<button type="button" class="quick-qty-btn${qty === 50 ? " is-active" : ""}" data-bulk-qty="${qty}">${qty}</button>`,
    )
    .join("");

  const freqOptions = BULK_PLANNER_CONTENT.frequencies
    .map((f) => `<option value="${escapeAttr(f)}">${escapeHtml(f)}</option>`)
    .join("");

  const servingStills = ABOUT_SERVING_STEPS.map(
    (step) =>
      `<article class="serving-card"><img src="${escapeAttr(sanitizeUrl(step.imageSrc))}" width="320" height="320" loading="lazy" alt="${escapeAttr(step.imageAlt)}"><h3>${escapeHtml(step.title)}</h3><p>${escapeHtml(step.body)}</p></article>`,
  ).join("");

  const hero = renderPageHero({
    id: "product-hero",
    title: "Fresh from the Palm",
    description:
      "Discover the refreshing taste of tender coconut water, served straight from its natural shell.",
    backgroundImage: "/grove.webp",
    imageAlt: "Coconut palm grove bathed in morning light",
    focalPosition: "center 40%",
    breadcrumbs: options.route.breadcrumbs,
  });

  return `<div class="product-page"${openModalOnLoad ? ' data-open-product-modal="true"' : ""}>
 ${hero}

 <section id="product-overview" class="product-collection" aria-labelledby="product-overview-heading" data-sku="${escapeAttr(product.sku)}" data-variant="${escapeAttr(product.variant)}" data-name="${escapeAttr(product.name)}" data-unit="${escapeAttr(product.unitLabel)}" data-price-paise="${product.pricePaise !== null ? String(product.pricePaise) : ""}" data-min-qty="${product.minQty}" data-step-qty="${product.stepQty}" data-max-qty="${product.maxQty}">
  <div class="section-inner">
   <div class="collection-header">
    <span class="eyebrow">Our Products</span>
    <h2 id="product-overview-heading" tabindex="-1">Freshness in <em>every sip.</em></h2>
    <p class="section-intro">${escapeHtml(product.shortDescription)}</p>
   </div>

   <article class="product-card" data-product-card>
    <div class="product-card__media">
     <img src="${escapeAttr(sanitizeUrl(mainImage.src))}" width="400" height="400" alt="${escapeAttr(mainImage.alt)}">
    </div>
    <div class="product-card__body">
     <span class="product-card__category">${escapeHtml(product.category)}</span>
     <h3>${escapeHtml(product.name)}</h3>
     <p class="product-card__desc">${escapeHtml(product.shortDescription)}</p>
     <p class="product-card__unit">${escapeHtml(product.unitLabel)}</p>
     <div class="product-card__pricing">
      <span class="product-price">${escapeHtml(priceText)}</span>
      <span class="product-availability">${escapeHtml(product.availabilityNote)}</span>
     </div>
     <div class="product-card__controls">
      <div class="stepper card-stepper">
       <button type="button" id="card-qty-dec" aria-label="Decrease quantity">−</button>
       <input id="card-qty" type="number" min="${product.minQty}" max="${product.maxQty}" step="${product.stepQty}" value="1" inputmode="numeric" aria-label="Quantity">
       <button type="button" id="card-qty-inc" aria-label="Increase quantity">+</button>
      </div>
      <div class="product-card__actions">
       <button type="button" class="pill" id="card-add-to-cart-btn">Add to Cart</button>
       <button type="button" class="pill secondary-pill" id="open-product-modal-btn" aria-haspopup="dialog" aria-controls="product-modal">View Details</button>
      </div>
     </div>
     <noscript>
      <p class="muted-note">To order with JavaScript disabled, call <a href="${escapeAttr(sanitizeUrl(telHref))}">${escapeHtml(BUSINESS_CONFIG.phoneDisplay)}</a> or email <a href="${escapeAttr(sanitizeUrl(mailtoHref))}">${escapeHtml(BUSINESS_CONFIG.email)}</a>.</p>
     </noscript>
    </div>
   </article>

   <div class="product-seo-facts" aria-label="Product specifications">
    <div class="seo-fact-block">
     <h3>Highlights</h3>
     <ul>${highlightsHtml}</ul>
    </div>
    <div class="seo-fact-block">
     <h3>Serving &amp; storage</h3>
     <p>${escapeHtml(product.servingSummary)}</p>
     <p>${escapeHtml(product.storageNote)}</p>
    </div>
   </div>
  </div>
 </section>

 <dialog id="product-modal" class="product-modal" aria-labelledby="product-modal-title">
  <div class="product-modal__shell" id="product-order">
   <button type="button" class="drawer-close-btn product-modal__close" id="product-modal-close" aria-label="Close product details">×</button>
   <div class="product-modal__grid">
    <div class="product-modal__gallery">
     <div class="product-main-frame">
      <img id="product-modal-main-image" src="${escapeAttr(sanitizeUrl(mainImage.src))}" width="600" height="600" alt="${escapeAttr(mainImage.alt)}">
     </div>
     <div class="product-thumbs" role="group" aria-label="Product views">${modalThumbs}</div>
    </div>

    <div class="product-modal__info">
     <span class="product-card__category">${escapeHtml(product.category)}</span>
     <h2 id="product-modal-title" tabindex="-1">${escapeHtml(product.name)}</h2>
     <p class="product-price" id="product-modal-price">${escapeHtml(priceText)}</p>
     <p class="product-unit">${escapeHtml(product.unitLabel)}</p>
     <p class="product-desc">${escapeHtml(product.description)}</p>

     <ul class="modal-highlights">${highlightsHtml}</ul>
     <p class="modal-storage"><strong>Serving &amp; storage:</strong> ${escapeHtml(product.servingSummary)} ${escapeHtml(product.storageNote)}</p>
     <p class="product-availability">${escapeHtml(product.availabilityNote)}</p>

     <div class="product-modal__order-controls">
      <div class="qty-row">
       <label for="product-qty">Quantity</label>
       <div class="stepper">
        <button type="button" id="product-qty-dec" aria-label="Decrease quantity">−</button>
        <input id="product-qty" type="number" min="${product.minQty}" max="${product.maxQty}" step="${product.stepQty}" value="1" inputmode="numeric" aria-describedby="product-qty-constraints">
        <button type="button" id="product-qty-inc" aria-label="Increase quantity">+</button>
       </div>
       <span class="qty-constraints" id="product-qty-constraints">Min ${product.minQty} · Whole coconuts · Max ${product.maxQty.toLocaleString("en-IN")}</span>
      </div>
      <div class="order-total-row">
       <span>Subtotal</span>
       <strong id="product-line-total">${escapeHtml(priceText)}</strong>
      </div>
      <p class="order-status" id="product-order-status" role="status" aria-live="polite"></p>
      <div class="order-cta-bar">
       <button type="button" class="pill" id="add-to-cart-btn">Add to Cart</button>
      </div>
      <p class="group-shortcut">Need a bulk order? <a href="/product/bulk" id="modal-bulk-link">Plan bulk supply →</a></p>
     </div>
    </div>
   </div>
  </div>
 </dialog>

 <section id="product-benefits" class="benefits-section" aria-labelledby="product-benefits-heading">
  <div class="section-inner">
   <span class="eyebrow">Why VivaCoco</span>
   <h2 id="product-benefits-heading" tabindex="-1">Naturally simple. <em>Thoughtfully served.</em></h2>
   <div class="benefits-grid">${benefitsHtml}</div>
  </div>
 </section>

 <section id="product-bulk" class="bulk-section" data-bulk-root data-whatsapp-digits="${escapeAttr(BUSINESS_CONFIG.whatsappDigits ?? "")}" data-phone-href="${escapeAttr(sanitizeUrl(telHref))}" data-phone-display="${escapeAttr(BUSINESS_CONFIG.phoneDisplay)}" data-email-href="${escapeAttr(sanitizeUrl(mailtoHref))}" data-email-display="${escapeAttr(BUSINESS_CONFIG.email)}">
  <div class="bulk-shell">
   <div class="bulk-intro-col">
    <span class="eyebrow">${escapeHtml(BULK_PLANNER_CONTENT.eyebrow)}</span>
    <h2 id="product-bulk-heading" tabindex="-1">${escapeHtml(BULK_PLANNER_CONTENT.heading)}</h2>
    <p>${escapeHtml(BULK_PLANNER_CONTENT.intro)}</p>
    <div class="bulk-photo-frame">
     <img src="${escapeAttr(sanitizeUrl(BULK_PLANNER_CONTENT.imageSrc))}" width="640" height="440" loading="lazy" alt="${escapeAttr(BULK_PLANNER_CONTENT.imageAlt)}">
    </div>
    <p class="bulk-note">Prefer direct coordination? Call <a href="${escapeAttr(sanitizeUrl(telHref))}">${escapeHtml(BUSINESS_CONFIG.phoneDisplay)}</a> or email <a href="${escapeAttr(sanitizeUrl(mailtoHref))}">${escapeHtml(BUSINESS_CONFIG.email)}</a>.</p>
   </div>

   <div class="bulk-controls-col">
    <h3 class="bulk-planner-title">Plan your bulk order</h3>
    <span class="field-label">What is it for?</span>
    <div class="bulk-occasions" role="radiogroup" aria-label="Order purpose">${occasionCards}</div>

    <form id="bulk-form" novalidate>
     <input type="hidden" name="purpose" id="bulk-purpose" value="${escapeAttr(selectedPurpose)}">
     <input type="text" name="website" hidden tabindex="-1" autocomplete="off">

     <div class="bulk-quick-row">
      <span class="field-label">Select quantity</span>
      <div class="quick-picks">
       ${quickPickButtons}
       <button type="button" class="quick-qty-btn" data-bulk-qty="custom">Custom</button>
      </div>
     </div>

     <div class="bulk-fields-grid">
      <label>
       <span id="bulk-qty-label">${isTrade ? "Quantity per delivery" : "Quantity (coconuts)"}</span>
       <div class="stepper bulk-stepper">
        <button type="button" id="bulk-qty-dec" aria-label="Decrease bulk quantity">−</button>
        <input type="number" id="bulk-quantity" name="quantity" min="${BULK_PLANNER_CONTENT.limits.quantityMin}" max="${BULK_PLANNER_CONTENT.limits.quantityMax}" step="1" value="50" inputmode="numeric" required>
        <button type="button" id="bulk-qty-inc" aria-label="Increase bulk quantity">+</button>
       </div>
      </label>
      <label>
       <span>Delivery city *</span>
       <input type="text" id="bulk-city" name="city" placeholder="City or town" minlength="${BULK_PLANNER_CONTENT.limits.cityMin}" maxlength="${BULK_PLANNER_CONTENT.limits.cityMax}" required>
      </label>
      <label class="bulk-event-field" id="bulk-date-label"${isEvent ? "" : " hidden"}>
       <span>Event date *</span>
       <input type="date" id="bulk-event-date" name="eventDate"${isEvent ? " required" : " disabled"}>
      </label>
      <label class="bulk-trade-field" id="bulk-company-label"${isTrade ? "" : " hidden"}>
       <span>Business name *</span>
       <input type="text" id="bulk-company" name="company" placeholder="Café, hotel or store" minlength="${BULK_PLANNER_CONTENT.limits.companyMin}" maxlength="${BULK_PLANNER_CONTENT.limits.companyMax}"${isTrade ? " required" : " disabled"}>
      </label>
      <label class="bulk-trade-field" id="bulk-freq-label"${isTrade ? "" : " hidden"}>
       <span>Supply frequency *</span>
       <select id="bulk-frequency" name="frequency"${isTrade ? " required" : " disabled"}>${freqOptions}</select>
      </label>
     </div>

     <details class="guest-estimator" id="bulk-estimator-panel"${isEvent ? "" : " hidden"}>
      <summary>Event guest quantity calculator</summary>
      <div class="estimator-grid">
       <label>Number of guests<input type="number" id="bulk-guests" min="1" max="50000" value="150" inputmode="numeric"></label>
       <label>Coconuts per guest<input type="number" id="bulk-servings" min="0.5" max="5" step="0.1" value="1" inputmode="decimal"></label>
       <div class="estimator-action">
        <span id="bulk-estimate-preview">Suggested quantity: 150 coconuts</span>
        <button type="button" class="plain" id="bulk-apply-estimate">Apply quantity</button>
       </div>
      </div>
     </details>

     <div class="bulk-contact-grid">
      <div class="bulk-fields-grid">
       <label><span id="bulk-name-label">Your name *</span><input type="text" id="bulk-name" name="name" placeholder="Full name" minlength="${BULK_PLANNER_CONTENT.limits.nameMin}" maxlength="${BULK_PLANNER_CONTENT.limits.nameMax}" required></label>
       <label><span>Mobile number *</span><input type="tel" id="bulk-phone" name="phone" placeholder="+91 98765 43210" minlength="${BULK_PLANNER_CONTENT.limits.phoneMinLength}" maxlength="${BULK_PLANNER_CONTENT.limits.phoneMaxLength}" required></label>
       <label class="wide"><span>Additional notes (optional)</span><input type="text" id="bulk-notes" name="notes" placeholder="Timing, chilling or venue notes" maxlength="${BULK_PLANNER_CONTENT.limits.notesMax}"></label>
      </div>
     </div>

     <div class="bulk-live-card" aria-live="polite">
      <strong>Your Bulk Enquiry</strong>
      <p id="bulk-live-summary">50 coconuts · ${escapeHtml(selectedPurpose)} · Contact for bulk pricing</p>
     </div>

     <div id="bulk-error" class="form-error" role="alert" aria-live="polite"></div>

     <div class="bulk-actions">
      <button type="submit" class="pill" id="bulk-wa-btn">Request Quote on WhatsApp</button>
     </div>

     <p class="order-status" id="bulk-status" role="status" aria-live="polite"></p>
     <div class="wa-fallback-row">
      <span class="muted-note">Prefer direct coordination? Reach our team anytime:</span>
      <a href="${escapeAttr(sanitizeUrl(telHref))}">${escapeHtml(BUSINESS_CONFIG.phoneDisplay)}</a>
      <a href="${escapeAttr(sanitizeUrl(mailtoHref))}">${escapeHtml(BUSINESS_CONFIG.email)}</a>
     </div>
    </form>
   </div>
  </div>
 </section>

 <section id="product-serving" class="serving-section" aria-labelledby="product-serving-heading">
  <div class="section-inner">
   <span class="eyebrow">How to Enjoy</span>
   <h2 id="product-serving-heading" tabindex="-1">Three quick steps to serve</h2>
   <div class="serving-grid">${servingStills}</div>
   <p class="serving-link-wrap"><a class="pill" href="/how-to-open">Open interactive 3D guide</a></p>
  </div>
 </section>
</div>`;
}
