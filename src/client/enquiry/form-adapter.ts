import {
  getTodayInIST,
  isBusinessPurpose,
  validatePhoneValue,
  type EnquiryPurpose,
} from "../../shared/enquiry";
import { postEnquiry } from "./http-client";
import {
  buildEnquiryPayload,
  createEnquiryState,
  markMaterialChange,
  rotateRequestId,
} from "./state";

export interface EnquiryControllerDeps {
  root: HTMLElement;
  headerHeight: () => number;
  scrollToTop: (top: number) => void;
  navigateToEnquiry: () => void;
  onOpenFaq?: (trigger: HTMLElement) => void;
}

export interface EnquiryController {
  selectPurpose(purpose: EnquiryPurpose): void;
  isSubmitting(): boolean;
  dispose(): void;
}

export function initEnquiry(deps: EnquiryControllerDeps): EnquiryController {
  const { root } = deps;
  const form = root.querySelector<HTMLFormElement>("#quote");
  if (!form) {
    return {
      selectPurpose() {},
      isSubmitting: () => false,
      dispose() {},
    };
  }

  const where = form.querySelector<HTMLElement>("#where")!;
  const who = form.querySelector<HTMLElement>("#who")!;
  const send = form.querySelector<HTMLButtonElement>('button[type="submit"]')!;
  const continueBtn = form.querySelector<HTMLButtonElement>("#continueQuote")!;
  const changeOrderBtn = form.querySelector<HTMLButtonElement>("#changeOrder")!;
  const errorBox = form.querySelector<HTMLElement>("#error")!;
  const quoteSteps = root.querySelector<HTMLElement>("#quoteSteps")!;
  const countStep = root.querySelector<HTMLElement>("#countStep")!;
  const quoteTitle = root.querySelector<HTMLElement>("#quoteTitle")!;
  const quoteHelp = root.querySelector<HTMLElement>("#quoteHelp")!;
  const lineStepBar = root.querySelector<HTMLElement>(".lineStep i")!;
  const summaryEl = form.querySelector<HTMLElement>("#summary")!;
  const subSummaryEl = form.querySelector<HTMLElement>("#subSummary")!;
  const amountLabelSpan = form.querySelector<HTMLElement>("#amount span")!;
  const thanksBox = root.querySelector<HTMLElement>("#thanks")!;
  const thanksMessage = thanksBox.querySelector<HTMLElement>("p")!;
  const againBtn = thanksBox.querySelector<HTMLButtonElement>("#again")!;

  const purposeInput = form.elements.namedItem("purpose") as RadioNodeList;
  const cityInput = form.elements.namedItem("city") as HTMLInputElement;
  const quantityInput = form.elements.namedItem("quantity") as HTMLInputElement;
  const eventDateInput = form.elements.namedItem("eventDate") as HTMLInputElement;
  const companyInput = form.elements.namedItem("company") as HTMLInputElement;
  const frequencyInput = form.elements.namedItem("frequency") as unknown as HTMLSelectElement;
  const phoneInput = form.elements.namedItem("phone") as HTMLInputElement;

  const isFieldControl = (
    el: unknown,
  ): el is HTMLInputElement | HTMLSelectElement =>
    el instanceof HTMLInputElement || el instanceof HTMLSelectElement;

  const isLockableControl = (
    el: unknown,
  ): el is HTMLInputElement | HTMLSelectElement | HTMLButtonElement =>
    el instanceof HTMLInputElement ||
    el instanceof HTMLSelectElement ||
    el instanceof HTMLButtonElement;

  const state = createEnquiryState();
  const cleanups: Array<() => void> = [];
  let lockedControls: Array<HTMLInputElement | HTMLSelectElement | HTMLButtonElement> = [];

  function listen<K extends keyof HTMLElementEventMap>(
    el: EventTarget,
    type: K | string,
    handler: EventListener,
    options?: boolean | AddEventListenerOptions,
  ) {
    el.addEventListener(type, handler, options);
    cleanups.push(() => el.removeEventListener(type, handler, options));
  }

  function syncConditionalFields() {
    const mode = purposeInput.value as EnquiryPurpose;
    const trade = isBusinessPurpose(mode);
    for (const label of form!.querySelectorAll<HTMLElement>(".trade, .event")) {
      const hidden = label.classList.contains("trade")
        ? !trade
        : mode !== "Event";
      label.hidden = hidden;
      for (const node of Array.from(label.querySelectorAll("input, select"))) {
        if (isFieldControl(node)) node.disabled = hidden;
      }
    }
    amountLabelSpan.textContent = trade ? "Qty per delivery" : "Quantity";
    eventDateInput.min = getTodayInIST();
  }

  function setStep(contact: boolean, scroll = true) {
    if (state.stage === "submitting") return;
    state.stage = contact ? "contact" : "order";
    who.hidden = !contact;
    where.hidden = contact;
    for (const el of who.querySelectorAll<HTMLInputElement>('input:not([name="website"])')) {
      el.disabled = !contact;
    }
    countStep.textContent = contact ? "02 / 02" : "01 / 02";
    quoteTitle.innerHTML = contact ? "Your <em>details.</em>" : "Plan your <em>order.</em>";
    quoteHelp.textContent = contact
      ? "Who should we call about this order?"
      : "Choose who you’re ordering for and how many coconuts you need.";
    lineStepBar.style.width = contact ? "100%" : "50%";
    errorBox.textContent = "";

    const qty = Number(quantityInput.value);
    const unitLabel = qty === 1 ? " coconut" : " coconuts";
    summaryEl.textContent = `${qty.toLocaleString("en-IN")}${unitLabel} · ${cityInput.value.trim()}`;
    subSummaryEl.textContent = [
      purposeInput.value,
      ...(eventDateInput.disabled ? [] : [eventDateInput.value]),
      ...(companyInput.disabled ? [] : [companyInput.value, (frequencyInput as unknown as { value: string }).value]),
    ].join(" · ");

    if (scroll) {
      quoteTitle.focus({ preventScroll: true });
      const pad = deps.headerHeight() + 25;
      const quoteTop = root.querySelector(".quoteTop");
      if (
        quoteTop &&
        (quoteTop.getBoundingClientRect().top < pad ||
          form!.getBoundingClientRect().bottom > innerHeight)
      ) {
        deps.scrollToTop(scrollY + quoteTop.getBoundingClientRect().top - pad);
      }
    }
  }

  function validateTextMinLength(el: HTMLInputElement) {
    el.setCustomValidity(
      el.value && el.value.trim().length < 2
        ? "Please enter at least two characters."
        : "",
    );
  }

  function advance() {
    if (state.stage === "submitting") return;
    syncConditionalFields();
    for (const field of Array.from(where.querySelectorAll("input, select"))) {
      if (!isFieldControl(field) || field.disabled) continue;
      if (field instanceof HTMLInputElement && field.type === "text") {
        validateTextMinLength(field);
      }
      if (!field.reportValidity()) return;
    }
    setStep(true);
  }

  function setSubmittingLock(locked: boolean) {
    if (locked) {
      lockedControls = [];
      for (const el of Array.from(form!.querySelectorAll("input, select, button"))) {
        if (!isLockableControl(el) || el.name === "website" || el.disabled) {
          continue;
        }
        lockedControls.push(el);
        el.disabled = true;
      }
      send.disabled = true;
      send.textContent = "Sending…";
      form!.setAttribute("aria-busy", "true");
    } else {
      for (const el of lockedControls) {
        el.disabled = false;
      }
      lockedControls = [];
      send.disabled = false;
      send.textContent = "Request a quote";
      form!.removeAttribute("aria-busy");
    }
  }

  function resetForm(scroll = true) {
    if (state.stage === "submitting") return;
    for (const el of Array.from(form!.querySelectorAll("input, select"))) {
      if (isFieldControl(el)) el.setCustomValidity("");
    }
    form!.reset();
    syncConditionalFields();
    markMaterialChange(state);
    form!.hidden = false;
    thanksBox.hidden = true;
    quoteSteps.hidden = false;
    setStep(false, scroll);
    const checked = form!.querySelector<HTMLInputElement>("input:checked");
    checked?.focus({ preventScroll: true });
  }

  syncConditionalFields();
  setStep(false, false);

  listen(continueBtn, "click", advance);
  listen(changeOrderBtn, "click", () => setStep(false));
  listen(where, "keydown", (event) => {
    const e = event as KeyboardEvent;
    const target = e.target as HTMLElement | null;
    if (
      e.key === "Enter" &&
      target &&
      target.matches('input:not([type="radio"])')
    ) {
      e.preventDefault();
      advance();
    }
  });

  listen(
    form,
    "submit",
    (e) => {
      if (state.stage === "submitting") {
        e.preventDefault();
        e.stopImmediatePropagation();
        return;
      }
      if (who.hidden) {
        e.preventDefault();
        e.stopImmediatePropagation();
        advance();
      }
    },
    true,
  );

  listen(
    form,
    "invalid",
    (e) => {
      if (where.hidden && e.target instanceof Node && where.contains(e.target)) {
        setStep(false);
      }
    },
    true,
  );

  listen(form, "change", () => {
    if (state.stage === "submitting") return;
    syncConditionalFields();
    markMaterialChange(state);
  });

  listen(form, "input", (e) => {
    if (state.stage === "submitting") return;
    const target = e.target;
    if (
      target instanceof HTMLInputElement &&
      target.type === "text" &&
      target.required
    ) {
      validateTextMinLength(target);
    }
    errorBox.textContent = "";
    markMaterialChange(state);
    const rawPhone = phoneInput.value.trim();
    phoneInput.setCustomValidity(
      rawPhone && !validatePhoneValue(rawPhone)
        ? "Enter a valid phone number with 10–15 digits."
        : "",
    );
  });

  listen(form, "submit", async (e) => {
    e.preventDefault();
    if (state.stage === "submitting" || send.disabled) return;

    const payload = buildEnquiryPayload(new FormData(form), state.requestId);
    const submittedRevision = state.draftRevision;
    const submittedId = state.requestId;

    state.stage = "submitting";
    setSubmittingLock(true);
    errorBox.textContent = "";

    try {
      const outcome = await postEnquiry(payload);
      if (
        submittedRevision !== state.draftRevision ||
        submittedId !== state.requestId
      ) {
        return;
      }

      if (outcome.kind === "success") {
        state.stage = "success";
        thanksMessage.textContent = `Your reference is VC-${outcome.reference}. We’ll call you about ${payload.quantity} coconuts for ${payload.city}.`;
        form.hidden = true;
        quoteSteps.hidden = true;
        thanksBox.hidden = false;
        againBtn.focus();
        return;
      }

      state.stage = "contact";
      if (outcome.kind === "conflict") {
        rotateRequestId(state);
      }
      errorBox.textContent = outcome.message;
    } finally {
      setSubmittingLock(false);
      if (state.stage === "submitting") {
        state.stage = "contact";
      }
    }
  });

  listen(againBtn, "click", () => resetForm(true));

  const faqTrigger = root.querySelector<HTMLButtonElement>('[data-modal="faq"]');
  if (faqTrigger && deps.onOpenFaq) {
    listen(faqTrigger, "click", () => deps.onOpenFaq?.(faqTrigger));
  }

  return {
    selectPurpose(purpose: EnquiryPurpose) {
      if (state.stage === "submitting") return;
      if (form.hidden) {
        resetForm(false);
      }
      purposeInput.value = purpose;
      syncConditionalFields();
      setStep(false, false);
      markMaterialChange(state);
      deps.navigateToEnquiry();
    },
    isSubmitting() {
      return state.stage === "submitting";
    },
    dispose() {
      cleanups.forEach((fn) => fn());
    },
  };
}
