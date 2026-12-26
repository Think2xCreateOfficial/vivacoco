import { formatInrPaise, PRIMARY_PRODUCT, PRODUCT_BY_SKU } from "../../site/content/catalog";
import { openGlobalCartDrawer } from "./drawer";
import { addToCart, getCartUnitCount } from "./store";

export function initProductOrder(): () => void {
  const overview = document.querySelector<HTMLElement>("#product-overview");
  const modal = document.querySelector<HTMLDialogElement>("#product-modal");
  if (!overview || !modal) return () => {};

  const sku = overview.dataset.sku || PRIMARY_PRODUCT.sku;
  const product = PRODUCT_BY_SKU.get(sku) ?? PRIMARY_PRODUCT;

  const productCard = overview.querySelector<HTMLElement>("[data-product-card]");
  const cardQtyInput = overview.querySelector<HTMLInputElement>("#card-qty");
  const cardDecBtn = overview.querySelector<HTMLButtonElement>("#card-qty-dec");
  const cardIncBtn = overview.querySelector<HTMLButtonElement>("#card-qty-inc");
  const cardAddBtn = overview.querySelector<HTMLButtonElement>("#card-add-to-cart-btn");
  const openBtn = document.querySelector<HTMLButtonElement>("#open-product-modal-btn");

  const closeBtn = document.querySelector<HTMLButtonElement>("#product-modal-close");
  const modalTitle = document.querySelector<HTMLElement>("#product-modal-title");
  const mainImg = document.querySelector<HTMLImageElement>("#product-modal-main-image");
  const thumbs = Array.from(
    modal.querySelectorAll<HTMLButtonElement>("[data-modal-thumb-src]"),
  );
  const qtyInput = modal.querySelector<HTMLInputElement>("#product-qty");
  const decBtn = modal.querySelector<HTMLButtonElement>("#product-qty-dec");
  const incBtn = modal.querySelector<HTMLButtonElement>("#product-qty-inc");
  const lineTotalEl = modal.querySelector<HTMLElement>("#product-line-total");
  const addBtn = modal.querySelector<HTMLButtonElement>("#add-to-cart-btn");
  const buyBtn = modal.querySelector<HTMLButtonElement>("#buy-now-btn");
  const statusEl = modal.querySelector<HTMLElement>("#product-order-status");
  const bulkLink = modal.querySelector<HTMLAnchorElement>("#modal-bulk-link");

  let lastTrigger: HTMLElement | null = null;
  const cleanups: Array<() => void> = [];

  function parseQtyFrom(input: HTMLInputElement | null): number | null {
    if (!input) return null;
    const raw = input.value.trim();
    if (!/^\d+$/.test(raw)) return null;
    const n = Number(raw);
    if (!Number.isSafeInteger(n) || n < product.minQty || n > product.maxQty) {
      return null;
    }
    return n;
  }

  function syncQtyUi(source: HTMLInputElement | null = qtyInput) {
    const qty = parseQtyFrom(source);
    const activeInput = source ?? qtyInput;
    if (activeInput) {
      if (qty === null) {
        activeInput.setCustomValidity(
          `Enter a whole number between ${product.minQty} and ${product.maxQty.toLocaleString("en-IN")}.`,
        );
      } else {
        activeInput.setCustomValidity("");
      }
    }

    if (qty !== null) {
      if (qtyInput && source !== qtyInput) qtyInput.value = String(qty);
      if (cardQtyInput && source !== cardQtyInput) cardQtyInput.value = String(qty);
      qtyInput?.setCustomValidity("");
      cardQtyInput?.setCustomValidity("");
    }

    if (lineTotalEl) {
      const subtotal =
        qty !== null && product.pricePaise !== null ? product.pricePaise * qty : null;
      lineTotalEl.textContent =
        qty === null ? formatInrPaise(product.pricePaise) : formatInrPaise(subtotal);
    }
  }

  function openModal(trigger?: HTMLElement | null) {
    lastTrigger = trigger ?? openBtn;
    syncQtyUi(cardQtyInput ?? qtyInput);
    document.body.classList.add("modal-open");
    if (typeof modal!.showModal === "function") {
      if (!modal!.open) modal!.showModal();
    } else {
      modal!.setAttribute("open", "");
    }
    modalTitle?.focus();
  }

  function closeModal(restoreFocus = true) {
    document.body.classList.remove("modal-open");
    if (typeof modal!.close === "function") {
      if (modal!.open) modal!.close();
    } else {
      modal!.removeAttribute("open");
    }
    if (restoreFocus && lastTrigger && document.contains(lastTrigger)) {
      lastTrigger.focus();
    }
  }

  function bindStepper(
    input: HTMLInputElement | null,
    dec: HTMLButtonElement | null,
    inc: HTMLButtonElement | null,
  ) {
    if (!input) return;
    if (dec) {
      const onDec = () => {
        const current = parseQtyFrom(input) ?? product.minQty;
        input.value = String(Math.max(product.minQty, current - product.stepQty));
        syncQtyUi(input);
      };
      dec.addEventListener("click", onDec);
      cleanups.push(() => dec.removeEventListener("click", onDec));
    }
    if (inc) {
      const onInc = () => {
        const current = parseQtyFrom(input) ?? product.minQty;
        input.value = String(Math.min(product.maxQty, current + product.stepQty));
        syncQtyUi(input);
      };
      inc.addEventListener("click", onInc);
      cleanups.push(() => inc.removeEventListener("click", onInc));
    }
    const onInput = () => syncQtyUi(input);
    input.addEventListener("input", onInput);
    cleanups.push(() => input.removeEventListener("input", onInput));
  }

  bindStepper(cardQtyInput, cardDecBtn, cardIncBtn);
  bindStepper(qtyInput, decBtn, incBtn);

  if (productCard) {
    const onCardClick = (e: MouseEvent) => {
      const target = e.target as Element | null;
      if (!target) return;
      if (target.closest(".product-card__controls")) return;
      openModal(openBtn);
    };
    productCard.addEventListener("click", onCardClick);
    cleanups.push(() => productCard.removeEventListener("click", onCardClick));
  }

  if (openBtn) {
    const onOpen = () => openModal(openBtn);
    openBtn.addEventListener("click", onOpen);
    cleanups.push(() => openBtn.removeEventListener("click", onOpen));
  }

  if (cardAddBtn) {
    const onCardAdd = () => {
      syncQtyUi(cardQtyInput);
      if (cardQtyInput && !cardQtyInput.reportValidity()) return;
      const qty = parseQtyFrom(cardQtyInput) ?? product.minQty;
      addToCart(product.sku, product.variant, qty);
      openGlobalCartDrawer({ trigger: cardAddBtn });
    };
    cardAddBtn.addEventListener("click", onCardAdd);
    cleanups.push(() => cardAddBtn.removeEventListener("click", onCardAdd));
  }

  if (closeBtn) {
    const onClose = () => closeModal(true);
    closeBtn.addEventListener("click", onClose);
    cleanups.push(() => closeBtn.removeEventListener("click", onClose));
  }

  const onCancel = (e: Event) => {
    e.preventDefault();
    closeModal(true);
  };
  const onBackdropClick = (e: MouseEvent) => {
    if (e.target === modal) {
      closeModal(true);
    }
  };
  modal.addEventListener("cancel", onCancel);
  modal.addEventListener("click", onBackdropClick);
  cleanups.push(() => {
    modal.removeEventListener("cancel", onCancel);
    modal.removeEventListener("click", onBackdropClick);
  });

  for (const thumb of thumbs) {
    const onThumb = () => {
      const src = thumb.dataset.modalThumbSrc;
      const alt = thumb.dataset.modalThumbAlt ?? "";
      if (mainImg && src) {
        mainImg.src = src;
        mainImg.alt = alt;
      }
      for (const btn of thumbs) {
        const active = btn === thumb;
        btn.classList.toggle("is-active", active);
        btn.setAttribute("aria-pressed", String(active));
      }
    };
    thumb.addEventListener("click", onThumb);
    cleanups.push(() => thumb.removeEventListener("click", onThumb));
  }

  if (addBtn) {
    const onAdd = () => {
      syncQtyUi(qtyInput);
      if (qtyInput && !qtyInput.reportValidity()) return;
      const qty = parseQtyFrom(qtyInput);
      if (qty === null) return;
      const updated = addToCart(product.sku, product.variant, qty);
      const totalUnits = getCartUnitCount(updated);
      if (statusEl) {
        statusEl.textContent = `Added ${qty} × ${product.name}. Cart now has ${totalUnits} ${totalUnits === 1 ? "coconut" : "coconuts"}.`;
      }
      closeModal(false);
      openGlobalCartDrawer({ trigger: openBtn });
    };
    addBtn.addEventListener("click", onAdd);
    cleanups.push(() => addBtn.removeEventListener("click", onAdd));
  }

  if (buyBtn) {
    const onBuyNow = () => {
      syncQtyUi(qtyInput);
      if (qtyInput && !qtyInput.reportValidity()) return;
      const qty = parseQtyFrom(qtyInput);
      if (qty === null) return;
      closeModal(false);
      openGlobalCartDrawer({
        buyNow: {
          sku: product.sku,
          variant: product.variant,
          quantity: qty,
        },
        trigger: openBtn,
      });
    };
    buyBtn.addEventListener("click", onBuyNow);
    cleanups.push(() => buyBtn.removeEventListener("click", onBuyNow));
  }

  if (bulkLink) {
    const onBulkClick = (e: Event) => {
      e.preventDefault();
      closeModal(false);
      document.getElementById("product-bulk")?.scrollIntoView({ behavior: "smooth" });
    };
    bulkLink.addEventListener("click", onBulkClick);
    cleanups.push(() => bulkLink.removeEventListener("click", onBulkClick));
  }

  syncQtyUi(qtyInput);
  if (document.querySelector(".product-page")?.getAttribute("data-open-product-modal") === "true") {
    openModal(openBtn);
  }

  return () => {
    document.body.classList.remove("modal-open");
    cleanups.forEach((fn) => fn());
  };
}
