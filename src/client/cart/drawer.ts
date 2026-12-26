import { validateCartCustomerDetails, type CartCustomerDetailsInput } from "../../schemas/cart-order";
import { getTodayInIST } from "../../shared/enquiry";
import {
  buildFormattedWhatsAppOrderMessage,
  buildWhatsAppChatUrl,
  type FormattedWhatsAppOrderItem,
} from "../../shared/whatsapp";
import {
  calculateLineSubtotalPaise,
  formatInrPaise,
  PRIMARY_PRODUCT,
  PRODUCT_BY_SKU,
} from "../../site/content/catalog";
import {
  CART_EVENT_NAME,
  CART_STORAGE_KEY,
  getCartUnitCount,
  loadCart,
  parseBuyNowFromSearch,
  removeCartItem,
  undoLastRemoval,
  updateCartQuantity,
  type BuyNowSelection,
  type CartItem,
} from "./store";

export const OPEN_CART_DRAWER_EVENT = "vivacoco:open-cart-drawer";

export interface OpenCartDrawerDetail {
  readonly buyNow?: BuyNowSelection | null;
  readonly trigger?: HTMLElement | null;
}

export function openGlobalCartDrawer(detail: OpenCartDrawerDetail = {}) {
  if (typeof window === "undefined") return;
  window.dispatchEvent(
    new CustomEvent<OpenCartDrawerDetail>(OPEN_CART_DRAWER_EVENT, { detail }),
  );
}

export function initCartDrawer(): () => void {
  const drawer = document.querySelector<HTMLElement>("[data-cart-drawer]");
  const backdrop = document.querySelector<HTMLElement>("#cart-drawer-backdrop");
  if (!drawer || !backdrop) return () => {};

  const whatsappDigits = drawer.dataset.whatsappDigits || null;
  const closeBtn = drawer.querySelector<HTMLButtonElement>("#drawer-close-btn");
  const titleCount = drawer.querySelector<HTMLElement>("#drawer-cart-count");
  const listEl = drawer.querySelector<HTMLElement>("#drawer-items-list");
  const emptyEl = document.querySelector<HTMLElement>("#drawer-empty");
  const continueLink = drawer.querySelector<HTMLAnchorElement>("#drawer-continue-link");
  const buyNowBanner = drawer.querySelector<HTMLElement>("#drawer-buy-now-banner");
  const buyNowNote = drawer.querySelector<HTMLElement>("#drawer-buy-now-note");
  const switchSavedBtn = drawer.querySelector<HTMLButtonElement>("#drawer-switch-saved-btn");
  const undoBanner = drawer.querySelector<HTMLElement>("#drawer-undo-banner");
  const undoBtn = drawer.querySelector<HTMLButtonElement>("#drawer-undo-btn");
  const undoDismissBtn = drawer.querySelector<HTMLButtonElement>("#drawer-undo-dismiss");
  const footerEl = drawer.querySelector<HTMLElement>("#drawer-footer");

  const form = drawer.querySelector<HTMLFormElement>("#drawer-order-form")!;
  const fullNameInput = drawer.querySelector<HTMLInputElement>("#drawer-full-name")!;
  const mobileInput = drawer.querySelector<HTMLInputElement>("#drawer-mobile")!;
  const altMobileInput = drawer.querySelector<HTMLInputElement>("#drawer-alt-mobile")!;
  const doorNoInput = drawer.querySelector<HTMLInputElement>("#drawer-door-no")!;
  const streetInput = drawer.querySelector<HTMLInputElement>("#drawer-street-area")!;
  const landmarkInput = drawer.querySelector<HTMLInputElement>("#drawer-landmark")!;
  const cityInput = drawer.querySelector<HTMLInputElement>("#drawer-city")!;
  const stateInput = drawer.querySelector<HTMLInputElement>("#drawer-state")!;
  const pinInput = drawer.querySelector<HTMLInputElement>("#drawer-pin-code")!;
  const dateInput = drawer.querySelector<HTMLInputElement>("#drawer-pref-date")!;
  const notesInput = drawer.querySelector<HTMLTextAreaElement>("#drawer-order-notes")!;

  const totalQtyEl = drawer.querySelector<HTMLElement>("#drawer-total-qty");
  const subtotalEl = drawer.querySelector<HTMLElement>("#drawer-subtotal");
  const errorEl = drawer.querySelector<HTMLElement>("#drawer-form-error");
  const statusEl = drawer.querySelector<HTMLElement>("#drawer-status");
  const waSubmitBtn = drawer.querySelector<HTMLButtonElement>("#drawer-wa-submit");

  let buyNowState: BuyNowSelection | null = parseBuyNowFromSearch(window.location.search);
  let lastTrigger: HTMLElement | null = null;
  let isOpen = false;
  let launching = false;
  const cleanups: Array<() => void> = [];

  if (dateInput) {
    dateInput.min = getTodayInIST();
  }

  function getActiveItems(): readonly CartItem[] {
    if (buyNowState) {
      return [
        {
          sku: buyNowState.sku,
          variant: buyNowState.variant,
          quantity: buyNowState.quantity,
        },
      ];
    }
    return loadCart().items;
  }

  function readCustomerInput(): CartCustomerDetailsInput {
    return {
      fullName: fullNameInput.value,
      mobile: mobileInput.value,
      alternateMobile: altMobileInput.value,
      doorNo: doorNoInput.value,
      streetArea: streetInput.value,
      landmark: landmarkInput.value,
      city: cityInput.value,
      state: stateInput.value,
      pinCode: pinInput.value,
      preferredDate: dateInput.value,
      orderNotes: notesInput.value,
    };
  }

  function buildOrderSummaryPayload() {
    const activeItems = getActiveItems();
    const formattedItems: FormattedWhatsAppOrderItem[] = [];
    let totalQuantity = 0;
    let totalPaise = 0;
    let hasPendingPrice = activeItems.length === 0;

    for (const item of activeItems) {
      const product = PRODUCT_BY_SKU.get(item.sku) ?? PRIMARY_PRODUCT;
      totalQuantity += item.quantity;
      const linePaise = calculateLineSubtotalPaise(product, item.quantity);
      if (linePaise === null) {
        hasPendingPrice = true;
      } else {
        totalPaise += linePaise;
      }
      formattedItems.push({
        name: product.name,
        quantity: item.quantity,
        unitPriceText: formatInrPaise(product.pricePaise),
        amountText: formatInrPaise(linePaise),
      });
    }

    const subtotalText = hasPendingPrice ? "Ask for price" : formatInrPaise(totalPaise);
    return {
      activeItems,
      formattedItems,
      totalQuantity,
      subtotalText,
    };
  }

  function render() {
    const savedCart = loadCart();
    const savedUnits = getCartUnitCount(savedCart);
    const { activeItems, totalQuantity, subtotalText } = buildOrderSummaryPayload();
    const isEmpty = activeItems.length === 0;

    drawer!.classList.toggle("is-empty", isEmpty);

    if (titleCount) titleCount.textContent = String(totalQuantity);
    if (totalQtyEl) totalQtyEl.textContent = `${totalQuantity} ${totalQuantity === 1 ? "unit" : "units"}`;
    if (subtotalEl) subtotalEl.textContent = subtotalText;

    if (buyNowBanner) {
      buyNowBanner.hidden = !buyNowState;
      if (buyNowState && buyNowNote) {
        buyNowNote.textContent =
          savedUnits > 0
            ? `Ordering ${buyNowState.quantity} ${buyNowState.quantity === 1 ? "coconut" : "coconuts"} only. Saved cart (${savedUnits}) stays untouched.`
            : `Express ordering ${buyNowState.quantity} ${buyNowState.quantity === 1 ? "coconut" : "coconuts"}.`;
      }
      if (switchSavedBtn) {
        switchSavedBtn.hidden = savedUnits === 0;
      }
    }

    if (emptyEl) emptyEl.hidden = !isEmpty;
    if (form) form.hidden = isEmpty;
    if (footerEl) footerEl.hidden = isEmpty;
    if (listEl) listEl.hidden = isEmpty;
    if (waSubmitBtn) waSubmitBtn.disabled = isEmpty || launching;

    if (listEl) {
      listEl.innerHTML = "";
      for (const item of activeItems) {
        const product = PRODUCT_BY_SKU.get(item.sku) ?? PRIMARY_PRODUCT;
        const unitPrice = formatInrPaise(product.pricePaise);
        const lineSub = formatInrPaise(calculateLineSubtotalPaise(product, item.quantity));

        const card = document.createElement("article");
        card.className = "cart-drawer-item";

        const img = document.createElement("img");
        img.src = product.images[0]?.src ?? "/dew.webp";
        img.alt = product.images[0]?.alt ?? product.name;
        img.width = 60;
        img.height = 60;

        const meta = document.createElement("div");
        meta.className = "cart-drawer-item__meta";

        const topRow = document.createElement("div");
        topRow.className = "cart-drawer-item__top";
        const titleEl = document.createElement("strong");
        titleEl.textContent = product.name;

        const priceLine = document.createElement("span");
        priceLine.className = "cart-drawer-item__price";
        priceLine.textContent = unitPrice === lineSub ? unitPrice : `${unitPrice} · ${lineSub}`;

        topRow.appendChild(titleEl);
        if (!buyNowState) {
          const rmBtn = document.createElement("button");
          rmBtn.type = "button";
          rmBtn.className = "drawer-remove-btn";
          rmBtn.setAttribute("aria-label", `Remove ${product.name}`);
          rmBtn.innerHTML =
            '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M4 7h16M10 11v6M14 11v6M6 7l1 13h10l1-13M9 7V4h6v3"/></svg>';
          rmBtn.addEventListener("click", () => {
            const res = removeCartItem(item.sku, item.variant);
            if (res.removed && undoBanner) {
              undoBanner.hidden = false;
            }
          });
          topRow.appendChild(rmBtn);
        }

        const bottomRow = document.createElement("div");
        bottomRow.className = "cart-drawer-item__controls";

        const stepper = document.createElement("div");
        stepper.className = "drawer-stepper";

        const decBtn = document.createElement("button");
        decBtn.type = "button";
        decBtn.textContent = "−";
        decBtn.setAttribute("aria-label", `Decrease quantity of ${product.name}`);

        const qtyInput = document.createElement("input");
        qtyInput.type = "number";
        qtyInput.min = String(product.minQty);
        qtyInput.max = String(product.maxQty);
        qtyInput.step = String(product.stepQty);
        qtyInput.value = String(item.quantity);
        qtyInput.setAttribute("aria-label", `Quantity of ${product.name}`);

        const incBtn = document.createElement("button");
        incBtn.type = "button";
        incBtn.textContent = "+";
        incBtn.setAttribute("aria-label", `Increase quantity of ${product.name}`);

        const applyQty = (nextQty: number) => {
          const clamped = Math.max(product.minQty, Math.min(product.maxQty, nextQty));
          if (buyNowState) {
            buyNowState = { ...buyNowState, quantity: clamped };
            render();
          } else {
            updateCartQuantity(item.sku, item.variant, clamped);
          }
        };

        decBtn.addEventListener("click", () => applyQty(item.quantity - 1));
        incBtn.addEventListener("click", () => applyQty(item.quantity + 1));
        qtyInput.addEventListener("change", () => {
          const raw = qtyInput.value.trim();
          if (/^\d+$/.test(raw)) {
            applyQty(Number(raw));
          } else {
            qtyInput.value = String(item.quantity);
          }
        });

        stepper.appendChild(decBtn);
        stepper.appendChild(qtyInput);
        stepper.appendChild(incBtn);
        bottomRow.appendChild(priceLine);
        bottomRow.appendChild(stepper);

        meta.appendChild(topRow);
        meta.appendChild(bottomRow);
        card.appendChild(img);
        card.appendChild(meta);
        listEl.appendChild(card);
      }
    }
  }

  function setDrawerOpen(open: boolean, trigger?: HTMLElement | null) {
    if (open) {
      if (trigger) {
        lastTrigger = trigger;
      } else if (document.activeElement instanceof HTMLElement) {
        lastTrigger = document.activeElement;
      }
      isOpen = true;
      backdrop!.hidden = false;
      drawer!.hidden = false;
      document.body.classList.add("drawer-open");
      const cartBtn = document.querySelector<HTMLButtonElement>("#header-cart-trigger");
      cartBtn?.setAttribute("aria-expanded", "true");
      render();
      const focusTarget =
        drawer!.querySelector<HTMLElement>("#cart-drawer-title") ?? closeBtn;
      focusTarget?.focus();
    } else if (isOpen) {
      isOpen = false;
      drawer!.hidden = true;
      backdrop!.hidden = true;
      document.body.classList.remove("drawer-open");
      if (undoBanner) undoBanner.hidden = true;
      const cartBtn = document.querySelector<HTMLButtonElement>("#header-cart-trigger");
      cartBtn?.setAttribute("aria-expanded", "false");
      if (lastTrigger && document.contains(lastTrigger)) {
        lastTrigger.focus();
      }
      lastTrigger = null;
    }
  }

  function getFocusableNodes(): HTMLElement[] {
    return Array.from(
      drawer!.querySelectorAll<HTMLElement>(
        'a[href], button:not([disabled]), input:not([disabled]), textarea:not([disabled]), summary',
      ),
    ).filter((el) => !el.closest("[hidden]"));
  }

  function clearFieldValidity() {
    for (const el of [
      fullNameInput,
      mobileInput,
      altMobileInput,
      doorNoInput,
      streetInput,
      landmarkInput,
      cityInput,
      stateInput,
      pinInput,
      dateInput,
      notesInput,
    ]) {
      el.setCustomValidity("");
    }
  }

  const fieldInputMap: Record<keyof CartCustomerDetailsInput, HTMLInputElement | HTMLTextAreaElement> = {
    fullName: fullNameInput,
    mobile: mobileInput,
    alternateMobile: altMobileInput,
    doorNo: doorNoInput,
    streetArea: streetInput,
    landmark: landmarkInput,
    city: cityInput,
    state: stateInput,
    pinCode: pinInput,
    preferredDate: dateInput,
    orderNotes: notesInput,
  };

  async function handleOrderSubmit(e: Event) {
    e.preventDefault();
    if (launching) return;

    const summary = buildOrderSummaryPayload();
    if (summary.activeItems.length === 0) {
      if (errorEl) errorEl.textContent = "Add at least one tender coconut before ordering.";
      return;
    }

    clearFieldValidity();
    const validation = validateCartCustomerDetails(readCustomerInput());
    if (!validation.success) {
      for (const [field, msg] of Object.entries(validation.fieldErrors)) {
        const input = fieldInputMap[field as keyof CartCustomerDetailsInput];
        if (input && msg) {
          input.setCustomValidity(msg);
          input.focus();
          break;
        }
      }
      if (errorEl) errorEl.textContent = validation.message;
      return;
    }

    if (errorEl) errorEl.textContent = "";
    const message = buildFormattedWhatsAppOrderMessage({
      items: summary.formattedItems,
      totalQuantity: summary.totalQuantity,
      subtotalText: summary.subtotalText,
      customer: validation.data,
    });

    const waUrl = buildWhatsAppChatUrl(whatsappDigits, message);
    launching = true;
    if (waSubmitBtn) {
      waSubmitBtn.disabled = true;
      waSubmitBtn.textContent = "Opening WhatsApp…";
    }

    try {
      if (waUrl) {
        if (statusEl) {
          statusEl.textContent =
            "Opening WhatsApp with your order draft. Send the message there to confirm availability.";
        }
        window.open(waUrl, "_blank", "noopener,noreferrer");
      } else if (statusEl) {
        statusEl.textContent =
          "WhatsApp number is not configured yet. Please call or email us using the contact details below.";
      }
    } finally {
      window.setTimeout(() => {
        launching = false;
        if (waSubmitBtn) {
          waSubmitBtn.disabled = getActiveItems().length === 0;
          waSubmitBtn.textContent = "Order on WhatsApp";
        }
      }, 650);
    }
  }

  const onFormInput = () => {
    clearFieldValidity();
    if (errorEl) errorEl.textContent = "";
    if (statusEl) statusEl.textContent = "";
  };
  form.addEventListener("input", onFormInput);
  form.addEventListener("change", onFormInput);
  form.addEventListener("submit", handleOrderSubmit);
  cleanups.push(() => {
    form.removeEventListener("input", onFormInput);
    form.removeEventListener("change", onFormInput);
    form.removeEventListener("submit", handleOrderSubmit);
  });

  if (switchSavedBtn) {
    const onSwitch = () => {
      buyNowState = null;
      render();
    };
    switchSavedBtn.addEventListener("click", onSwitch);
    cleanups.push(() => switchSavedBtn.removeEventListener("click", onSwitch));
  }

  if (undoBtn) {
    const onUndo = () => {
      undoLastRemoval();
      if (undoBanner) undoBanner.hidden = true;
    };
    undoBtn.addEventListener("click", onUndo);
    cleanups.push(() => undoBtn.removeEventListener("click", onUndo));
  }

  if (undoDismissBtn && undoBanner) {
    const onDismiss = () => {
      undoBanner.hidden = true;
    };
    undoDismissBtn.addEventListener("click", onDismiss);
    cleanups.push(() => undoDismissBtn.removeEventListener("click", onDismiss));
  }

  if (continueLink && document.body.dataset.pageId === "product") {
    const onContinue = (e: Event) => {
      e.preventDefault();
      setDrawerOpen(false);
    };
    continueLink.addEventListener("click", onContinue);
    cleanups.push(() => continueLink.removeEventListener("click", onContinue));
  }

  if (closeBtn) {
    const onClose = () => setDrawerOpen(false);
    closeBtn.addEventListener("click", onClose);
    cleanups.push(() => closeBtn.removeEventListener("click", onClose));
  }

  const onBackdrop = () => setDrawerOpen(false);
  backdrop.addEventListener("click", onBackdrop);
  cleanups.push(() => backdrop.removeEventListener("click", onBackdrop));

  const onKeyDown = (e: KeyboardEvent) => {
    if (!isOpen) return;
    if (e.key === "Escape") {
      e.preventDefault();
      setDrawerOpen(false);
      return;
    }
    if (e.key === "Tab") {
      const nodes = getFocusableNodes();
      if (nodes.length === 0) return;
      const first = nodes[0];
      const last = nodes[nodes.length - 1];
      if (e.shiftKey && document.activeElement === first) {
        e.preventDefault();
        last.focus();
      } else if (!e.shiftKey && document.activeElement === last) {
        e.preventDefault();
        first.focus();
      }
    }
  };
  window.addEventListener("keydown", onKeyDown);
  cleanups.push(() => window.removeEventListener("keydown", onKeyDown));

  const onOpenDrawerEvent = (evt: Event) => {
    const custom = evt as CustomEvent<OpenCartDrawerDetail>;
    buyNowState = custom.detail?.buyNow ?? null;
    if (undoBanner && getActiveItems().length > 0) {
      undoBanner.hidden = true;
    }
    setDrawerOpen(true, custom.detail?.trigger ?? null);
  };
  const onCartChanged = () => render();
  const onStorage = (e: StorageEvent) => {
    if (!e.key || e.key === CART_STORAGE_KEY) {
      render();
    }
  };

  window.addEventListener(OPEN_CART_DRAWER_EVENT, onOpenDrawerEvent);
  window.addEventListener(CART_EVENT_NAME, onCartChanged);
  window.addEventListener("storage", onStorage);
  cleanups.push(() => {
    window.removeEventListener(OPEN_CART_DRAWER_EVENT, onOpenDrawerEvent);
    window.removeEventListener(CART_EVENT_NAME, onCartChanged);
    window.removeEventListener("storage", onStorage);
  });

  render();

  const urlParams = new URLSearchParams(window.location.search);
  if (urlParams.get("drawer") === "cart" || buyNowState) {
    setDrawerOpen(true);
  }

  return () => {
    cleanups.forEach((fn) => fn());
  };
}
