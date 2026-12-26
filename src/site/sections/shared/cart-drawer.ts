import {
  buildMailtoHref,
  buildTelHref,
  BUSINESS_CONFIG,
  PRIMARY_PRODUCT,
} from "../../content";
import { escapeAttr, escapeHtml, sanitizeUrl } from "../../escape";

export function renderCartDrawerHtml(): string {
  const telHref = buildTelHref(BUSINESS_CONFIG.phoneE164);
  const mailtoHref = buildMailtoHref(BUSINESS_CONFIG.email);

  return `<div id="cart-drawer-backdrop" class="cart-drawer-backdrop" hidden></div>
<aside id="cart-drawer" class="cart-drawer is-empty" role="dialog" aria-modal="true" aria-labelledby="cart-drawer-title" data-cart-drawer data-whatsapp-digits="${escapeAttr(BUSINESS_CONFIG.whatsappDigits ?? "")}" data-phone-href="${escapeAttr(sanitizeUrl(telHref))}" data-phone-display="${escapeAttr(BUSINESS_CONFIG.phoneDisplay)}" data-email-href="${escapeAttr(sanitizeUrl(mailtoHref))}" data-email-display="${escapeAttr(BUSINESS_CONFIG.email)}" data-default-sku="${escapeAttr(PRIMARY_PRODUCT.sku)}" hidden>
 <div class="cart-drawer__header">
  <div class="drawer-title-group">
   <h2 id="cart-drawer-title" tabindex="-1">Your Cart</h2>
   <span class="drawer-count-badge" id="drawer-cart-count">0</span>
  </div>
  <button type="button" class="drawer-close-btn" id="drawer-close-btn" aria-label="Close cart drawer">×</button>
 </div>

 <div class="cart-drawer__body">
  <div id="drawer-buy-now-banner" class="drawer-banner" hidden role="status">
   <div class="drawer-banner-row">
    <strong>Express Buy Now</strong>
    <button type="button" class="drawer-inline-btn" id="drawer-switch-saved-btn">Use saved cart</button>
   </div>
   <span id="drawer-buy-now-note">Ordering this selection only. Your saved cart remains untouched.</span>
  </div>

  <div id="drawer-undo-banner" class="drawer-undo-pill" hidden role="status" aria-live="polite">
   <span id="drawer-undo-text">Item removed from cart.</span>
   <div class="drawer-undo-actions">
    <button type="button" class="drawer-inline-btn" id="drawer-undo-btn">Undo</button>
    <button type="button" class="drawer-dismiss-btn" id="drawer-undo-dismiss" aria-label="Dismiss notice">×</button>
   </div>
  </div>

  <div id="drawer-items-list" class="cart-drawer-items"></div>

  <div id="drawer-empty" class="drawer-empty">
   <span class="drawer-empty__icon" aria-hidden="true">
    <svg viewBox="0 0 24 24"><path d="M6 7h15l-1.5 8.5H7.5L5 3H2"/><circle cx="9" cy="20" r="1.5"/><circle cx="18" cy="20" r="1.5"/></svg>
   </span>
   <h3>Your cart is empty</h3>
   <p>Add chilled VivaCoco tender coconuts to start a quick WhatsApp order.</p>
   <a class="pill" href="/product" id="drawer-continue-link">Browse Tender Coconut</a>
  </div>

  <form id="drawer-order-form" class="drawer-order-form" novalidate aria-describedby="drawer-form-error" hidden>
   <div class="drawer-form-block">
    <h3 class="drawer-section-title">Delivery Details</h3>
    <div class="drawer-form-grid">
     <label class="wide">
      <span>Full Name *</span>
      <input type="text" id="drawer-full-name" name="fullName" autocomplete="name" placeholder="e.g. Karthik Subramanian" minlength="2" maxlength="80" required>
     </label>
     <label>
      <span>Mobile Number *</span>
      <input type="tel" id="drawer-mobile" name="mobile" autocomplete="tel" placeholder="+91 98765 43210" maxlength="22" required>
     </label>
     <label>
      <span>Alternate Mobile</span>
      <input type="tel" id="drawer-alt-mobile" name="alternateMobile" autocomplete="tel" placeholder="Optional" maxlength="22">
     </label>
     <label>
      <span>Door / Flat No *</span>
      <input type="text" id="drawer-door-no" name="doorNo" autocomplete="address-line1" placeholder="e.g. 12B" maxlength="60" required>
     </label>
     <label>
      <span>PIN Code *</span>
      <input type="text" id="drawer-pin-code" name="pinCode" inputmode="numeric" autocomplete="postal-code" pattern="\\d{6}" maxlength="6" placeholder="625001" required>
     </label>
     <label class="wide">
      <span>Street / Area *</span>
      <input type="text" id="drawer-street-area" name="streetArea" autocomplete="address-line2" placeholder="Street name and locality" maxlength="140" required>
     </label>
     <label>
      <span>City *</span>
      <input type="text" id="drawer-city" name="city" autocomplete="address-level2" placeholder="City or town" maxlength="90" required>
     </label>
     <label>
      <span>State *</span>
      <input type="text" id="drawer-state" name="state" autocomplete="address-level1" placeholder="Tamil Nadu" maxlength="60" required>
     </label>
     <label>
      <span>Landmark</span>
      <input type="text" id="drawer-landmark" name="landmark" placeholder="Optional" maxlength="100">
     </label>
     <label>
      <span>Preferred Date</span>
      <input type="date" id="drawer-pref-date" name="preferredDate">
     </label>
     <label class="wide">
      <span>Order Notes</span>
      <textarea id="drawer-order-notes" name="orderNotes" rows="2" placeholder="Chilling or delivery time preference (optional)" maxlength="500"></textarea>
     </label>
    </div>
   </div>
  </form>
 </div>

 <div class="cart-drawer__footer" id="drawer-footer" hidden>
  <div class="drawer-totals">
   <div class="drawer-total-line">
    <span>Subtotal (<span id="drawer-total-qty">0</span>)</span>
    <strong id="drawer-subtotal">Ask for price</strong>
   </div>
   <span class="drawer-delivery-note">Delivery confirmed in WhatsApp · No online payment</span>
  </div>

  <p id="drawer-form-error" class="drawer-error" role="alert" aria-live="polite"></p>
  <p id="drawer-status" class="drawer-status" role="status" aria-live="polite"></p>

  <div class="drawer-actions">
   <button type="submit" form="drawer-order-form" class="pill drawer-wa-btn" id="drawer-wa-submit">Order on WhatsApp</button>
  </div>

  <p class="drawer-disclosure">Opens WhatsApp with your details to confirm availability &amp; delivery. Direct: <a href="${escapeAttr(sanitizeUrl(telHref))}">${escapeHtml(BUSINESS_CONFIG.phoneDisplay)}</a> · <a href="${escapeAttr(sanitizeUrl(mailtoHref))}">${escapeHtml(BUSINESS_CONFIG.email)}</a></p>
 </div>
</aside>`;
}
