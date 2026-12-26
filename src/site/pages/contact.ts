import { buildWhatsAppChatUrl } from "../../shared/whatsapp";
import {
  buildMailtoHref,
  buildTelHref,
  BUSINESS_CONFIG,
  CONTACT_CONTENT,
  SUPPORT_PATHS,
} from "../content";
import { escapeAttr, escapeHtml, sanitizeUrl } from "../escape";
import type { SiteRouteEntry } from "../routes";
import { renderPageHero } from "../sections/shared";

export function renderContactPage(route: SiteRouteEntry): string {
  const hero = renderPageHero({
    id: "contact-hero",
    title: "Let’s Connect",
    description:
      "Reach VivaCoco for tender coconut orders, event supply planning, delivery questions and customer support.",
    backgroundImage: "/tray.webp",
    imageAlt: "Fresh VivaCoco tender coconuts prepared for service on a wooden tray",
    focalPosition: "center 55%",
    breadcrumbs: route.breadcrumbs,
  });

  const telHref = buildTelHref(BUSINESS_CONFIG.phoneE164);
  const mailtoHref = buildMailtoHref(BUSINESS_CONFIG.email);
  const waHref = buildWhatsAppChatUrl(
    BUSINESS_CONFIG.whatsappDigits,
    "Hello VivaCoco, I would like to ask a question.",
  );

  const topicOptions = CONTACT_CONTENT.topics
    .map((t) => `<option value="${escapeAttr(t)}">${escapeHtml(t)}</option>`)
    .join("");

  const supportCards = SUPPORT_PATHS.map(
    (item) => `<article class="support-card">
   <h3>${escapeHtml(item.label)}</h3>
   <p>${escapeHtml(item.description)}</p>
   <div class="support-card-actions">
    <button type="button" class="plain" data-support-topic="${escapeAttr(item.topic)}">Start ${escapeHtml(item.label.toLowerCase())}</button>
    ${
      item.linkHref && item.linkLabel
        ? `<a class="plain" href="${escapeAttr(sanitizeUrl(item.linkHref))}">${escapeHtml(item.linkLabel)}</a>`
        : ""
    }
   </div>
  </article>`,
  ).join("");

  return `<div class="contact-page">
 ${hero}
 <section id="contact-channels" class="contact-channels" aria-labelledby="contact-channels-heading">
  <span class="eyebrow">Direct Channels</span>
  <h2 id="contact-channels-heading" tabindex="-1">${escapeHtml(CONTACT_CONTENT.channelsHeading)}</h2>
  <p class="section-intro">${escapeHtml(CONTACT_CONTENT.channelsIntro)}</p>
  <div class="channels-grid">
   <a class="channel-card" href="${escapeAttr(sanitizeUrl(telHref))}">
    <span class="channel-icon" aria-hidden="true"><svg viewBox="0 0 24 24"><path d="M22 16.9v3a2 2 0 0 1-2.2 2 19.8 19.8 0 0 1-8.6-3.1 19.4 19.4 0 0 1-6-6A19.8 19.8 0 0 1 2.1 4.2 2 2 0 0 1 4.1 2h3a2 2 0 0 1 2 1.7c.1 1 .4 2 .7 2.8a2 2 0 0 1-.4 2.1L8.1 9.9a16 16 0 0 0 6 6l1.3-1.3a2 2 0 0 1 2.1-.4c.9.3 1.8.6 2.8.7A2 2 0 0 1 22 16.9z"/></svg></span>
    <span class="channel-label">Phone</span>
    <strong>${escapeHtml(BUSINESS_CONFIG.phoneDisplay)}</strong>
    <span>Tap to call</span>
   </a>
   <a class="channel-card" href="${escapeAttr(sanitizeUrl(mailtoHref))}">
    <span class="channel-icon" aria-hidden="true"><svg viewBox="0 0 24 24"><rect x="2" y="4" width="20" height="16" rx="2"/><path d="m22 7-8.97 5.7a1.94 1.94 0 0 1-2.06 0L2 7"/></svg></span>
    <span class="channel-label">Email</span>
    <strong>${escapeHtml(BUSINESS_CONFIG.email)}</strong>
    <span>Send an email</span>
   </a>
   ${
     waHref
       ? `<a class="channel-card" href="${escapeAttr(sanitizeUrl(waHref))}" target="_blank" rel="noopener noreferrer">
    <span class="channel-icon" aria-hidden="true"><svg viewBox="0 0 24 24"><path d="M21 11.5a8.4 8.4 0 0 1-.9 3.8 8.5 8.5 0 0 1-7.6 4.7 8.4 8.4 0 0 1-3.8-.9L3 21l1.9-5.7a8.4 8.4 0 0 1-.9-3.8 8.5 8.5 0 0 1 4.7-7.6 8.4 8.4 0 0 1 3.8-.9h.5a8.5 8.5 0 0 1 8 8v.5z"/></svg></span>
    <span class="channel-label">WhatsApp</span>
    <strong>${escapeHtml(BUSINESS_CONFIG.whatsappDisplay ?? BUSINESS_CONFIG.whatsappDigits ?? "")}</strong>
    <span>Open WhatsApp chat</span>
   </a>`
       : ""
   }
  </div>
  ${
    BUSINESS_CONFIG.hoursText || BUSINESS_CONFIG.addressText
      ? `<div class="business-meta-notes">${
          BUSINESS_CONFIG.hoursText ? `<p>${escapeHtml(BUSINESS_CONFIG.hoursText)}</p>` : ""
        }${
          BUSINESS_CONFIG.addressText ? `<p>${escapeHtml(BUSINESS_CONFIG.addressText)}</p>` : ""
        }</div>`
      : ""
  }
 </section>

 <section id="contact-enquiry" class="contact-form-section" aria-labelledby="contact-enquiry-heading">
  <div class="contact-form-shell">
   <h2 id="contact-enquiry-heading" tabindex="-1">${escapeHtml(CONTACT_CONTENT.enquiryHeading)}</h2>
   <p>${escapeHtml(CONTACT_CONTENT.enquiryIntro)}</p>
   <form id="contact-form" novalidate aria-describedby="contact-error">
    <input type="text" name="website" hidden tabindex="-1" autocomplete="off">
    <div class="contact-grid">
     <label>
      <span>Enquiry type *</span>
      <select id="contact-topic" name="topic" required>${topicOptions}</select>
     </label>
     <label>
      <span>Full name *</span>
      <input type="text" id="contact-name" name="name" placeholder="Full name" minlength="${CONTACT_CONTENT.limits.nameMin}" maxlength="${CONTACT_CONTENT.limits.nameMax}" required>
     </label>
     <fieldset class="reply-channel-group">
      <legend>Preferred reply channel *</legend>
      <div class="reply-radios">
       <label><input type="radio" name="replyChannel" value="phone" checked> Phone</label>
       <label><input type="radio" name="replyChannel" value="email"> Email</label>
      </div>
     </fieldset>
     <label>
      <span id="contact-reply-label">Mobile number *</span>
      <input type="tel" id="contact-reply-value" name="replyValue" placeholder="+91 98765 43210" maxlength="${CONTACT_CONTENT.limits.emailMax}" required>
     </label>
     <label class="wide">
      <span>Order reference (optional)</span>
      <input type="text" id="contact-order-ref" name="orderReference" placeholder="e.g. VC-1234ABCD" maxlength="${CONTACT_CONTENT.limits.orderReferenceMax}">
     </label>
     <label class="wide">
      <span>Message *</span>
      <textarea id="contact-message" name="message" rows="4" placeholder="How can we help?" minlength="${CONTACT_CONTENT.limits.messageMin}" maxlength="${CONTACT_CONTENT.limits.messageMax}" required></textarea>
     </label>
    </div>
    <div id="contact-error" class="form-error" role="alert" aria-live="polite"></div>
    <button type="submit" class="pill" id="contact-submit-btn">Send support request</button>
   </form>
   <div id="contact-thanks" class="thanks-box" hidden role="status" aria-live="polite">
    <h3>Support request received.</h3>
    <p id="contact-thanks-text"></p>
    <button type="button" class="plain" id="contact-again-btn">Send another message</button>
   </div>
  </div>
 </section>

 <section id="contact-support" class="contact-support-section" aria-labelledby="contact-support-heading">
  <h2 id="contact-support-heading" tabindex="-1">${escapeHtml(CONTACT_CONTENT.supportHeading)}</h2>
  <p class="section-intro">${escapeHtml(CONTACT_CONTENT.supportIntro)}</p>
  <div class="support-grid">${supportCards}</div>
 </section>

 <section id="contact-bulk" class="contact-bulk-section" aria-labelledby="contact-bulk-heading">
  <h2 id="contact-bulk-heading" tabindex="-1">${escapeHtml(CONTACT_CONTENT.bulkHeading)}</h2>
  <p class="section-intro">${escapeHtml(CONTACT_CONTENT.bulkIntro)}</p>
  <div class="contact-bulk-links">
   <a class="pill" href="/product/bulk?purpose=Event">Weddings &amp; events</a>
   <a class="pill secondary-pill" href="/product/bulk?purpose=Caf%C3%A9+or+hotel">Café / hotel supply</a>
   <a class="pill secondary-pill" href="/product/bulk?purpose=Retail+or+distribution">Retail &amp; distribution</a>
  </div>
 </section>
</div>`;
}
