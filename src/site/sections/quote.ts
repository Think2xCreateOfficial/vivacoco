import { PURPOSE_OPTIONS, QUOTE_CONTENT, type PurposeOption } from "../content";
import { escapeAttr, escapeHtml, renderIconUse, renderRichHeading } from "../escape";
import { renderContactBar } from "./contact";

function renderPurposeIcon(iconKey: PurposeOption["iconKey"]): string {
  switch (iconKey) {
    case "home":
      return '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M3 10 12 3 21 10V21H3ZM9 21v-7h6v7"/></svg>';
    case "event":
      return '<svg viewBox="0 0 24 24" aria-hidden="true"><rect x="3" y="5" width="18" height="16" rx="3"/><path d="M7 3v5m10-5v5M3 10h18m-12 5 2 2 4-4"/></svg>';
    case "cafe":
      return '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M3 8h14v6a5 5 0 0 1-5 5H8a5 5 0 0 1-5-5ZM17 9h2a3 3 0 0 1 0 6h-2M7 3v2m4-2v2M3 22h15"/></svg>';
    case "retail":
      return '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M4 11v10h16V11M2 9l2-6h16l2 6Q20 14 17 10Q14 14 12 10Q9 14 7 10Q4 14 2 9ZM9 21v-6h6v6"/></svg>';
  }
}

export function renderQuoteSection(): string {
  const { limits } = QUOTE_CONTENT;
  const purposeRadios = PURPOSE_OPTIONS.map(
    (option, index) =>
      `<label data-purpose-id="${escapeAttr(option.id)}"><input type="radio" name="purpose" value="${escapeAttr(option.value)}"${
        index === 0 ? " checked" : ""
      }>${renderPurposeIcon(option.iconKey)}${escapeHtml(option.label)}</label>`,
  ).join("");

  const frequencyOptions = QUOTE_CONTENT.frequencies
    .map((freq) => `<option value="${escapeAttr(freq)}">${escapeHtml(freq)}</option>`)
    .join("");

  return `<section id="orders" aria-label="${escapeAttr(QUOTE_CONTENT.sectionAriaLabel)}">
<div class="photo"><div><div class="eyebrow">${escapeHtml(QUOTE_CONTENT.bannerEyebrow)}</div><h2>${renderRichHeading(QUOTE_CONTENT.bannerHeading)}</h2></div></div>
<div class="enquire">
 <div id="quoteSteps">
  <div class="quoteTop"><span class="origin">${renderIconUse("leaf")} ${escapeHtml(QUOTE_CONTENT.stepOrigin)}</span><span id="countStep">01 / 02</span></div>
  <div class="lineStep"><i></i></div>
  <h2 id="quoteTitle" tabindex="-1">${renderRichHeading(QUOTE_CONTENT.orderTitle)}</h2>
  <p id="quoteHelp" aria-live="polite">${escapeHtml(QUOTE_CONTENT.orderHelp)}</p>
 </div>
 <form id="quote" aria-describedby="error">
  <div id="where" class="wide pane">
   <fieldset class="wide"><legend>${escapeHtml(QUOTE_CONTENT.legend)}</legend><div class="uses">${purposeRadios}</div></fieldset>
   <label>${escapeHtml(QUOTE_CONTENT.cityLabel)}<input name="city" autocomplete="address-level2" placeholder="${escapeAttr(QUOTE_CONTENT.cityPlaceholder)}" minlength="${limits.cityMin}" maxlength="${limits.cityMax}" aria-describedby="error" required></label>
   <label id="amount"><span>${escapeHtml(QUOTE_CONTENT.quantityLabel)}</span><input type="number" name="quantity" min="${limits.quantityMin}" max="${limits.quantityMax}" step="1" inputmode="numeric" placeholder="${escapeAttr(QUOTE_CONTENT.quantityPlaceholder)}" aria-describedby="error" required></label>
   <label hidden class="wide event">${escapeHtml(QUOTE_CONTENT.eventDateLabel)}<input name="eventDate" type="date" aria-describedby="error" disabled required></label>
   <label hidden class="trade">${escapeHtml(QUOTE_CONTENT.companyLabel)}<input name="company" autocomplete="organization" minlength="${limits.companyMin}" maxlength="${limits.companyMax}" aria-describedby="error" disabled required></label>
   <label hidden class="trade">${escapeHtml(QUOTE_CONTENT.frequencyLabel)}<select name="frequency" aria-describedby="error" disabled required>${frequencyOptions}</select></label>
   <button class="pill wide" type="button" id="continueQuote">${escapeHtml(QUOTE_CONTENT.continueLabel)} <svg viewBox="0 0 24 24" aria-hidden="true"><path d="M3 12h18m-7-7 7 7-7 7"/></svg></button>
   <small class="wide soft">${escapeHtml(QUOTE_CONTENT.orderDisclaimer)}</small>
  </div>
  <div id="who" class="wide pane" hidden>
   <div class="wide review"><div><b id="summary"></b><span id="subSummary"></span></div><button type="button" class="plain" id="changeOrder">${escapeHtml(QUOTE_CONTENT.editLabel)}</button></div>
   <label>${escapeHtml(QUOTE_CONTENT.nameLabel)}<input name="name" autocomplete="name" placeholder="${escapeAttr(QUOTE_CONTENT.namePlaceholder)}" minlength="${limits.nameMin}" maxlength="${limits.nameMax}" aria-describedby="error" disabled required></label>
   <label>${escapeHtml(QUOTE_CONTENT.phoneLabel)}<input name="phone" autocomplete="tel" type="tel" placeholder="${escapeAttr(QUOTE_CONTENT.phonePlaceholder)}" minlength="${limits.phoneMinLength}" maxlength="${limits.phoneMaxLength}" aria-describedby="error" disabled required></label>
   <label class="wide">${escapeHtml(QUOTE_CONTENT.notesLabel)}<input maxlength="${limits.notesMax}" name="notes" placeholder="${escapeAttr(QUOTE_CONTENT.notesPlaceholder)}" aria-describedby="error" disabled></label>
   <input type="text" name="website" hidden tabindex="-1" autocomplete="off">
   <button class="pill wide" type="submit">${escapeHtml(QUOTE_CONTENT.submitLabel)}</button>
   <small class="wide soft">${escapeHtml(QUOTE_CONTENT.consentDisclaimer)}</small>
  </div>
  <div class="wide" id="error" role="alert" aria-live="polite"></div>
 </form>
 <div id="thanks" hidden role="status" aria-live="polite">
  <svg viewBox="0 0 24 24" aria-hidden="true"><circle cx="12" cy="12" r="10"/><path d="m7 12 3 3 7-7"/></svg>
  <h3>${escapeHtml(QUOTE_CONTENT.successHeading)}</h3>
  <p></p>
  <button type="button" class="plain" id="again">${escapeHtml(QUOTE_CONTENT.againLabel)}</button>
 </div>
 ${renderContactBar()}
</div>
</section>`;
}
