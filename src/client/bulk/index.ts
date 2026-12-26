import {
  getTodayInIST,
  isBusinessPurpose,
  validatePhoneValue,
  type EnquiryPurpose,
  type SupplyFrequency,
} from "../../shared/enquiry";
import { buildBulkWhatsAppMessage, buildWhatsAppChatUrl } from "../../shared/whatsapp";
import { BULK_PLANNER_CONTENT } from "../../site/content/bulk";

export function initBulkPlanner(): () => void {
  const root = document.querySelector<HTMLElement>("[data-bulk-root]");
  if (!root) return () => {};

  const form = root.querySelector<HTMLFormElement>("#bulk-form");
  if (!form) return () => {};

  const whatsappDigits = root.dataset.whatsappDigits || null;
  const purposeInput = form.querySelector<HTMLInputElement>("#bulk-purpose")!;
  const qtyInput = form.querySelector<HTMLInputElement>("#bulk-quantity")!;
  const qtyDecBtn = form.querySelector<HTMLButtonElement>("#bulk-qty-dec");
  const qtyIncBtn = form.querySelector<HTMLButtonElement>("#bulk-qty-inc");
  const qtyLabel = form.querySelector<HTMLElement>("#bulk-qty-label")!;
  const cityInput = form.querySelector<HTMLInputElement>("#bulk-city")!;
  const dateLabel = form.querySelector<HTMLElement>("#bulk-date-label")!;
  const dateInput = form.querySelector<HTMLInputElement>("#bulk-event-date")!;
  const companyLabel = form.querySelector<HTMLElement>("#bulk-company-label")!;
  const companyInput = form.querySelector<HTMLInputElement>("#bulk-company")!;
  const freqLabel = form.querySelector<HTMLElement>("#bulk-freq-label")!;
  const freqSelect = form.querySelector("#bulk-frequency") as unknown as HTMLSelectElement;

  const estimatorPanel = form.querySelector<HTMLElement>("#bulk-estimator-panel");
  const guestsInput = form.querySelector<HTMLInputElement>("#bulk-guests");
  const servingsInput = form.querySelector<HTMLInputElement>("#bulk-servings");
  const estimatePreview = form.querySelector<HTMLElement>("#bulk-estimate-preview");
  const applyEstimateBtn = form.querySelector<HTMLButtonElement>("#bulk-apply-estimate");

  const nameLabel = form.querySelector<HTMLElement>("#bulk-name-label");
  const nameInput = form.querySelector<HTMLInputElement>("#bulk-name")!;
  const phoneInput = form.querySelector<HTMLInputElement>("#bulk-phone")!;
  const notesInput = form.querySelector<HTMLInputElement>("#bulk-notes")!;

  const liveSummary = form.querySelector<HTMLElement>("#bulk-live-summary")!;
  const errorBox = form.querySelector<HTMLElement>("#bulk-error")!;
  const statusEl = form.querySelector<HTMLElement>("#bulk-status");

  const occasionBtns = Array.from(
    root.querySelectorAll<HTMLButtonElement>("[data-bulk-occasion]"),
  );
  const quickQtyBtns = Array.from(
    root.querySelectorAll<HTMLButtonElement>("[data-bulk-qty]"),
  );

  const cleanups: Array<() => void> = [];

  function syncBranchFields() {
    const purpose = purposeInput.value as EnquiryPurpose;
    const isEvent = purpose === "Event";
    const isTrade = isBusinessPurpose(purpose);

    dateLabel.hidden = !isEvent;
    dateInput.disabled = !isEvent;
    dateInput.required = isEvent;
    dateInput.min = getTodayInIST();

    if (estimatorPanel) {
      estimatorPanel.hidden = !isEvent;
    }

    companyLabel.hidden = !isTrade;
    companyInput.disabled = !isTrade;
    companyInput.required = isTrade;

    freqLabel.hidden = !isTrade;
    freqSelect.disabled = !isTrade;
    freqSelect.required = isTrade;

    qtyLabel.textContent = isTrade ? "Quantity per delivery" : "Quantity (coconuts)";
    if (nameLabel) {
      nameLabel.textContent = isTrade ? "Contact person *" : "Full name *";
    }

    for (const btn of occasionBtns) {
      const selected = btn.dataset.bulkOccasion === purpose;
      btn.classList.toggle("is-selected", selected);
      btn.setAttribute("aria-checked", String(selected));
    }
  }

  function buildCurrentDraft() {
    const purpose = purposeInput.value as EnquiryPurpose;
    const rawQty = Number(qtyInput.value);
    const qty = Number.isInteger(rawQty) && rawQty > 0 ? rawQty : 1;
    return buildBulkWhatsAppMessage({
      purpose,
      quantity: qty,
      city: cityInput.value,
      eventDate: dateInput.value,
      company: companyInput.value,
      frequency: freqSelect.value as SupplyFrequency,
      name: nameInput.value,
      phone: phoneInput.value,
      notes: notesInput.value,
    });
  }

  function syncLiveSummary() {
    const purpose = purposeInput.value as EnquiryPurpose;
    const rawQty = Number(qtyInput.value);
    const qty = Number.isInteger(rawQty) && rawQty > 0 ? rawQty : 1;
    const isTrade = isBusinessPurpose(purpose);
    const city = cityInput.value.trim();

    const parts = [
      `${qty.toLocaleString("en-IN")} ${qty === 1 ? "coconut" : "coconuts"}${isTrade ? " per delivery" : ""}`,
      purpose,
    ];
    if (city) parts.push(city);
    if (purpose === "Event" && dateInput.value) parts.push(dateInput.value);
    if (isTrade) {
      if (companyInput.value.trim()) parts.push(companyInput.value.trim());
      parts.push(freqSelect.value);
    }
    parts.push("Contact for bulk pricing");
    liveSummary.textContent = parts.join(" · ");

    let matchedQuick = false;
    for (const btn of quickQtyBtns) {
      const val = btn.dataset.bulkQty;
      const isMatch = val === String(qty);
      if (val !== "custom") {
        btn.classList.toggle("is-active", isMatch);
        if (isMatch) matchedQuick = true;
      }
    }
    const customBtn = quickQtyBtns.find((b) => b.dataset.bulkQty === "custom");
    if (customBtn) {
      customBtn.classList.toggle("is-active", !matchedQuick);
    }
  }

  function syncEstimatePreview() {
    if (!guestsInput || !servingsInput || !estimatePreview) return 0;
    const guests = Math.max(1, Number(guestsInput.value) || 0);
    const perGuest = Math.max(0.5, Number(servingsInput.value) || 1);
    const computed = Math.max(1, Math.ceil(guests * perGuest));
    estimatePreview.textContent = `Suggested quantity: ${computed.toLocaleString("en-IN")} coconuts`;
    return computed;
  }

  for (const btn of occasionBtns) {
    const onOccasion = () => {
      const next = btn.dataset.bulkOccasion as EnquiryPurpose | undefined;
      if (!next) return;
      purposeInput.value = next;
      syncBranchFields();
      syncLiveSummary();
      errorBox.textContent = "";
    };
    btn.addEventListener("click", onOccasion);
    cleanups.push(() => btn.removeEventListener("click", onOccasion));
  }

  for (const btn of quickQtyBtns) {
    const onQuick = () => {
      const val = btn.dataset.bulkQty;
      if (val === "custom") {
        qtyInput.focus();
        qtyInput.select();
        return;
      }
      if (val && /^\d+$/.test(val)) {
        qtyInput.value = val;
        syncLiveSummary();
      }
    };
    btn.addEventListener("click", onQuick);
    cleanups.push(() => btn.removeEventListener("click", onQuick));
  }

  if (qtyDecBtn) {
    const onDec = () => {
      const current = Number(qtyInput.value) || BULK_PLANNER_CONTENT.limits.quantityMin;
      qtyInput.value = String(
        Math.max(BULK_PLANNER_CONTENT.limits.quantityMin, current - 1),
      );
      syncLiveSummary();
    };
    qtyDecBtn.addEventListener("click", onDec);
    cleanups.push(() => qtyDecBtn.removeEventListener("click", onDec));
  }

  if (qtyIncBtn) {
    const onInc = () => {
      const current = Number(qtyInput.value) || BULK_PLANNER_CONTENT.limits.quantityMin;
      qtyInput.value = String(
        Math.min(BULK_PLANNER_CONTENT.limits.quantityMax, current + 1),
      );
      syncLiveSummary();
    };
    qtyIncBtn.addEventListener("click", onInc);
    cleanups.push(() => qtyIncBtn.removeEventListener("click", onInc));
  }

  if (guestsInput && servingsInput) {
    const onEstInput = () => syncEstimatePreview();
    guestsInput.addEventListener("input", onEstInput);
    servingsInput.addEventListener("input", onEstInput);
    cleanups.push(() => {
      guestsInput.removeEventListener("input", onEstInput);
      servingsInput.removeEventListener("input", onEstInput);
    });
  }

  if (applyEstimateBtn) {
    const onApply = () => {
      const est = syncEstimatePreview();
      if (est > 0) {
        qtyInput.value = String(est);
        syncLiveSummary();
      }
    };
    applyEstimateBtn.addEventListener("click", onApply);
    cleanups.push(() => applyEstimateBtn.removeEventListener("click", onApply));
  }

  const onFormInput = () => {
    errorBox.textContent = "";
    if (statusEl) statusEl.textContent = "";
    const rawPhone = phoneInput.value.trim();
    phoneInput.setCustomValidity(
      rawPhone && !validatePhoneValue(rawPhone)
        ? "Enter a valid phone number with 10–15 digits."
        : "",
    );
    syncLiveSummary();
  };
  form.addEventListener("input", onFormInput);
  form.addEventListener("change", onFormInput);
  cleanups.push(() => {
    form.removeEventListener("input", onFormInput);
    form.removeEventListener("change", onFormInput);
  });

  const onSubmit = (e: Event) => {
    e.preventDefault();
    syncBranchFields();

    for (const field of [qtyInput, cityInput, dateInput, companyInput, nameInput, phoneInput, notesInput]) {
      if (field.disabled) continue;
      if (!field.reportValidity()) return;
    }
    if (!freqSelect.disabled && !freqSelect.reportValidity()) return;

    const msg = buildCurrentDraft();
    const waUrl = buildWhatsAppChatUrl(whatsappDigits, msg);
    if (waUrl) {
      if (statusEl) {
        statusEl.textContent =
          "Opening WhatsApp with your bulk enquiry. Send it there to confirm pricing and delivery.";
      }
      window.open(waUrl, "_blank", "noopener,noreferrer");
    } else if (statusEl) {
      statusEl.textContent =
        "Direct WhatsApp number is not yet configured. Please call or email us using the contact links below.";
    }
  };
  form.addEventListener("submit", onSubmit);
  cleanups.push(() => form.removeEventListener("submit", onSubmit));

  syncBranchFields();
  syncEstimatePreview();
  syncLiveSummary();

  return () => {
    cleanups.forEach((fn) => fn());
  };
}
