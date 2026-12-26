import {
  CART_EVENT_NAME,
  CART_STORAGE_KEY,
  getCartUnitCount,
  loadCart,
} from "../cart/store";
import { openGlobalCartDrawer } from "../cart/drawer";

export interface ChromeController {
  syncCartBadge(): void;
  focusTargetSection(): void;
  dispose(): void;
}

export function initSiteChrome(): ChromeController {
  const nav = document.querySelector<HTMLElement>("#nav");
  const menuBtn = document.querySelector<HTMLButtonElement>(".menu");
  const cartTrigger = document.querySelector<HTMLButtonElement>("#header-cart-trigger");
  const cartCountEl = document.querySelector<HTMLElement>("#header-cart-count");
  const whatsappCta = document.querySelector<HTMLAnchorElement>("#header-whatsapp-cta");
  const footerAccordions = Array.from(
    document.querySelectorAll<HTMLDetailsElement>(".footer-accordion"),
  );
  const cleanups: Array<() => void> = [];

  function setMenuOpen(open: boolean) {
    if (!nav || !menuBtn) return;
    const wasOpen = nav.classList.contains("show");
    nav.classList.toggle("show", open);
    menuBtn.setAttribute("aria-expanded", String(open));
    menuBtn.textContent = open ? "×" : "☰";
    if (!open && wasOpen && nav.contains(document.activeElement)) {
      menuBtn.focus();
    }
  }

  function syncCartBadge() {
    const units = getCartUnitCount(loadCart());
    if (cartCountEl) {
      cartCountEl.textContent = String(units);
    }
    if (cartTrigger) {
      cartTrigger.setAttribute(
        "aria-label",
        `Cart (${units} ${units === 1 ? "item" : "items"})`,
      );
    }
    if (whatsappCta) {
      whatsappCta.setAttribute("href", "/product");
    }
  }

  function syncFooterAccordions() {
    if (footerAccordions.length === 0) return;
    const mobile = window.matchMedia("(max-width: 767px)").matches;
    for (const acc of footerAccordions) {
      if (mobile) {
        acc.removeAttribute("open");
      } else {
        acc.setAttribute("open", "");
      }
    }
  }

  function focusTargetSection() {
    const main = document.querySelector<HTMLElement>("main");
    const targetSectionId =
      main?.dataset.targetSection ||
      (location.hash ? location.hash.slice(1) : "");
    if (!targetSectionId) return;

    const targetEl = document.getElementById(targetSectionId);
    if (!targetEl) return;

    if (targetEl instanceof HTMLDetailsElement) {
      targetEl.open = true;
    }

    const headerHeight =
      document.querySelector<HTMLElement>(".site-header, header")?.offsetHeight ?? 76;
    const top = Math.max(
      0,
      window.scrollY + targetEl.getBoundingClientRect().top - headerHeight - 12,
    );
    const reduced = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    window.scrollTo({ top, behavior: reduced ? "instant" : "auto" });

    const heading =
      targetEl.querySelector<HTMLElement>("h1, h2, h3, summary") ?? targetEl;
    if (!heading.hasAttribute("tabindex")) {
      heading.setAttribute("tabindex", "-1");
    }
    heading.focus({ preventScroll: true });
  }

  if (menuBtn && nav) {
    const onMenuClick = () => setMenuOpen(!nav.classList.contains("show"));
    menuBtn.addEventListener("click", onMenuClick);
    cleanups.push(() => menuBtn.removeEventListener("click", onMenuClick));

    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === "Escape" && nav.classList.contains("show")) {
        setMenuOpen(false);
      }
    };
    window.addEventListener("keydown", onKeyDown);
    cleanups.push(() => window.removeEventListener("keydown", onKeyDown));
  }

  if (cartTrigger) {
    const onCartClick = () => {
      setMenuOpen(false);
      openGlobalCartDrawer({ trigger: cartTrigger });
    };
    cartTrigger.addEventListener("click", onCartClick);
    cleanups.push(() => cartTrigger.removeEventListener("click", onCartClick));
  }

  if (whatsappCta) {
    const onWaCtaClick = (e: MouseEvent) => {
      if (e.metaKey || e.ctrlKey || e.shiftKey || e.altKey || e.button !== 0) {
        return;
      }
      const units = getCartUnitCount(loadCart());
      if (units > 0) {
        e.preventDefault();
        setMenuOpen(false);
        openGlobalCartDrawer({ trigger: whatsappCta });
      }
    };
    whatsappCta.addEventListener("click", onWaCtaClick);
    cleanups.push(() => whatsappCta.removeEventListener("click", onWaCtaClick));
  }

  const onResize = () => syncFooterAccordions();
  window.addEventListener("resize", onResize, { passive: true });
  cleanups.push(() => window.removeEventListener("resize", onResize));

  const onCartEvent = () => syncCartBadge();
  const onStorage = (e: StorageEvent) => {
    if (!e.key || e.key === CART_STORAGE_KEY) {
      syncCartBadge();
    }
  };
  window.addEventListener(CART_EVENT_NAME, onCartEvent);
  window.addEventListener("storage", onStorage);
  cleanups.push(() => {
    window.removeEventListener(CART_EVENT_NAME, onCartEvent);
    window.removeEventListener("storage", onStorage);
  });

  syncCartBadge();
  syncFooterAccordions();

  return {
    syncCartBadge,
    focusTargetSection,
    dispose() {
      cleanups.forEach((fn) => fn());
    },
  };
}
