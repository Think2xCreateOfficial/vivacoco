import { validatePhoneValue } from "../../shared/enquiry";
import type { ContactTopic, ReplyChannel } from "../../shared/contact";

export function initContactPage(): () => void {
  const form = document.querySelector<HTMLFormElement>("#contact-form");
  if (!form) return () => {};

  const topicSelect = form.querySelector("#contact-topic") as unknown as HTMLSelectElement;
  const nameInput = form.querySelector<HTMLInputElement>("#contact-name")!;
  const replyRadios = Array.from(
    form.querySelectorAll<HTMLInputElement>('input[name="replyChannel"]'),
  );
  const replyLabel = form.querySelector<HTMLElement>("#contact-reply-label")!;
  const replyInput = form.querySelector<HTMLInputElement>("#contact-reply-value")!;
  const orderRefInput = form.querySelector<HTMLInputElement>("#contact-order-ref")!;
  const messageInput = form.querySelector<HTMLTextAreaElement>("#contact-message")!;
  const errorBox = form.querySelector<HTMLElement>("#contact-error")!;
  const submitBtn = form.querySelector<HTMLButtonElement>("#contact-submit-btn")!;
  const thanksBox = document.querySelector<HTMLElement>("#contact-thanks")!;
  const thanksText = document.querySelector<HTMLElement>("#contact-thanks-text")!;
  const againBtn = document.querySelector<HTMLButtonElement>("#contact-again-btn")!;
  const supportBtns = Array.from(
    document.querySelectorAll<HTMLButtonElement>("[data-support-topic]"),
  );

  let stage: "idle" | "submitting" | "success" = "idle";
  let draftRevision = 0;
  let requestId = crypto.randomUUID();
  const cleanups: Array<() => void> = [];

  function activeReplyChannel(): ReplyChannel {
    return (
      (replyRadios.find((r) => r.checked)?.value as ReplyChannel) ?? "phone"
    );
  }

  function syncReplyField() {
    const channel = activeReplyChannel();
    if (channel === "email") {
      replyLabel.textContent = "Email address";
      replyInput.type = "email";
      replyInput.placeholder = "you@example.com";
    } else {
      replyLabel.textContent = "Phone number";
      replyInput.type = "tel";
      replyInput.placeholder = "+91 98765 43210";
    }
  }

  function validateInputs() {
    const trimmedName = nameInput.value.trim();
    nameInput.setCustomValidity(
      trimmedName && trimmedName.length < 2
        ? "Please enter at least 2 characters."
        : "",
    );

    const channel = activeReplyChannel();
    const replyVal = replyInput.value.trim();
    if (!replyVal) {
      replyInput.setCustomValidity("");
    } else if (channel === "phone") {
      replyInput.setCustomValidity(
        validatePhoneValue(replyVal)
          ? ""
          : "Enter a valid phone number with 10–15 digits.",
      );
    } else {
      replyInput.setCustomValidity("");
    }

    const msgVal = messageInput.value.trim();
    messageInput.setCustomValidity(
      msgVal && msgVal.length < 10
        ? "Please enter at least 10 characters."
        : "",
    );
  }

  for (const btn of supportBtns) {
    const onSupportClick = () => {
      if (stage === "submitting") return;
      const topic = btn.dataset.supportTopic as ContactTopic | undefined;
      if (topic) {
        topicSelect.value = topic;
        draftRevision += 1;
        requestId = crypto.randomUUID();
      }
      if (form.hidden) {
        againBtn.click();
      }
      form.scrollIntoView?.({ behavior: "smooth" });
      nameInput.focus();
    };
    btn.addEventListener("click", onSupportClick);
    cleanups.push(() => btn.removeEventListener("click", onSupportClick));
  }

  const onInput = () => {
    if (stage === "submitting") return;
    errorBox.textContent = "";
    syncReplyField();
    validateInputs();
    draftRevision += 1;
    requestId = crypto.randomUUID();
  };
  form.addEventListener("input", onInput);
  form.addEventListener("change", onInput);
  cleanups.push(() => {
    form.removeEventListener("input", onInput);
    form.removeEventListener("change", onInput);
  });

  form.addEventListener("submit", async (e) => {
    e.preventDefault();
    if (stage === "submitting") return;
    validateInputs();

    if (!topicSelect.reportValidity()) return;
    for (const field of [nameInput, replyInput, orderRefInput, messageInput]) {
      if (!field.reportValidity()) return;
    }

    const payload: Record<string, string> = {
      id: requestId,
      topic: topicSelect.value,
      name: nameInput.value.trim(),
      replyChannel: activeReplyChannel(),
      replyValue: replyInput.value.trim(),
      message: messageInput.value.trim(),
      website: "",
    };
    if (orderRefInput.value.trim()) {
      payload.orderReference = orderRefInput.value.trim();
    }

    const submittedRevision = draftRevision;
    const submittedId = requestId;
    stage = "submitting";
    submitBtn.disabled = true;
    submitBtn.textContent = "Sending…";
    errorBox.textContent = "";

    try {
      if (typeof navigator !== "undefined" && navigator.onLine === false) {
        errorBox.textContent =
          "You appear to be offline. Please check your connection and retry.";
        return;
      }

      const res = await fetch("/api/contact", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(payload),
        signal:
          typeof AbortSignal !== "undefined" && "timeout" in AbortSignal
            ? AbortSignal.timeout(15000)
            : undefined,
      });

      let json: { reference?: unknown; error?: unknown } | null = null;
      const ct = res.headers.get("content-type") ?? "";
      if (ct.toLowerCase().includes("application/json")) {
        try {
          json = (await res.json()) as { reference?: unknown; error?: unknown };
        } catch {
          json = null;
        }
      }

      if (submittedRevision !== draftRevision || submittedId !== requestId) {
        return;
      }

      if (
        res.ok &&
        json &&
        typeof json.reference === "string" &&
        /^[A-Z0-9]{8}$/i.test(json.reference)
      ) {
        stage = "success";
        thanksText.textContent = `Your support reference is CS-${json.reference}. Our team will follow up via ${payload.replyChannel}.`;
        form.hidden = true;
        thanksBox.hidden = false;
        againBtn.focus();
        return;
      }

      stage = "idle";
      if (res.status === 409) {
        requestId = crypto.randomUUID();
      }
      errorBox.textContent =
        (json && typeof json.error === "string" && json.error) ||
        "We could not confirm your support request. Please retry or call us above.";
    } catch {
      if (submittedRevision !== draftRevision || submittedId !== requestId) {
        return;
      }
      stage = "idle";
      errorBox.textContent =
        "We could not confirm your support request. Please retry or call us above.";
    } finally {
      submitBtn.disabled = false;
      submitBtn.textContent = "Send support request";
      if (stage === "submitting") stage = "idle";
    }
  });

  againBtn.addEventListener("click", () => {
    if (stage === "submitting") return;
    for (const el of [nameInput, replyInput, orderRefInput, messageInput]) {
      el.setCustomValidity("");
    }
    form.reset();
    syncReplyField();
    draftRevision += 1;
    requestId = crypto.randomUUID();
    stage = "idle";
    errorBox.textContent = "";
    form.hidden = false;
    thanksBox.hidden = true;
    nameInput.focus();
  });

  syncReplyField();

  return () => {
    cleanups.forEach((fn) => fn());
  };
}
