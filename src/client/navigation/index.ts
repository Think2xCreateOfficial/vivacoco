import { expSmooth, safeRatio, smoothstep } from "../../shared/math";
import { normalizePathname } from "../../site/routes";

export interface NavigationDeps {
  reducedMotion: boolean;
  header: HTMLElement;
  filmTrackEl: HTMLElement;
  demoEl: HTMLElement;
  momentsEl: HTMLElement;
  ordersEl: HTMLElement;
  faqEl: HTMLElement | null;
  ctaEl: HTMLElement | null;
  footerEl: HTMLElement | null;
  getFilmStart: () => number;
  getFilmTravel: () => number;
  getFilmSceneCount: () => number;
  onMeasureAll: () => void;
  onFrame: (ctx: {
    scrollY: number;
    viewportHeight: number;
    pos: number;
    activeSection: number;
    inFilm: boolean;
    studioVisible: boolean;
  }) => void;
  onSyncMedia: (pos: number, activeSection: number, inFilm: boolean) => void;
  onCancelScriptedMotion: () => void;
  onWatchDemo: () => void;
}

export interface NavigationController {
  scrollToStop(stopKey: "studio" | "coconut" | "open" | "moments" | "orders" | "faq" | "cta" | "footer", instant?: boolean): void;
  scrollToTop(top: number, instant?: boolean): void;
  requestFrame(): void;
  dispose(): void;
}

const SECTION_PATH_TO_TARGET: Record<string, { id: string; stopKey: "studio" | "coconut" | "open" | "moments" | "orders" | "faq" | "cta" | "footer" }> = {
  "/story": { id: "studio", stopKey: "studio" },
  "/coconut": { id: "film-story", stopKey: "coconut" },
  "/how-to-open": { id: "open", stopKey: "open" },
  "/moments": { id: "moments", stopKey: "moments" },
  "/enquiry": { id: "orders", stopKey: "orders" },
  "/faq": { id: "faq", stopKey: "faq" },
  "/cta": { id: "site-cta", stopKey: "cta" },
  "/footer": { id: "site-footer", stopKey: "footer" },
};

export function initNavigation(deps: NavigationDeps): NavigationController {
  const {
    reducedMotion,
    header,
    demoEl,
    ordersEl,
    faqEl,
    ctaEl,
    footerEl,
  } = deps;

  let scrollHeight = document.documentElement.scrollHeight;
  let innerH = window.innerHeight;
  let demoTop = demoEl.offsetTop;
  let orderTop = ordersEl.offsetTop;

  let prevTime = performance.now();
  let pos = 0;
  let active = -1;
  let inFilmState = false;
  let scheduled = false;
  let rafId = 0;
  const cleanups: Array<() => void> = [];

  if ("scrollRestoration" in history) {
    history.scrollRestoration = "manual";
  }

  function measureBounds() {
    deps.onMeasureAll();
    scrollHeight = document.documentElement.scrollHeight;
    innerH = window.innerHeight;
    demoTop = demoEl.offsetTop;
    orderTop = ordersEl.offsetTop;
  }

  function getStopTop(
    stopKey: "studio" | "coconut" | "open" | "moments" | "orders" | "faq" | "cta" | "footer",
  ): number {
    measureBounds();
    const filmStart = deps.getFilmStart();
    const filmTravel = deps.getFilmTravel();
    const scenes = deps.getFilmSceneCount();
    switch (stopKey) {
      case "studio":
        return 0;
      case "coconut":
        return scenes > 1
          ? filmStart + filmTravel / Math.max(1, scenes - 1)
          : filmStart;
      case "open":
        return demoTop;
      case "moments":
        return deps.momentsEl.offsetTop;
      case "orders":
        return orderTop;
      case "faq":
        return faqEl ? faqEl.offsetTop - (header.offsetHeight || 72) : orderTop;
      case "cta":
        return ctaEl ? ctaEl.offsetTop - (header.offsetHeight || 72) : orderTop;
      case "footer":
        return footerEl ? footerEl.offsetTop - (header.offsetHeight || 72) : scrollHeight;
    }
  }

  function scrollToTop(top: number, instant = false) {
    window.scrollTo({
      top: Math.max(0, top),
      behavior: reducedMotion || instant ? "instant" : "smooth",
    });
  }

  function focusHeadingForElement(targetEl: HTMLElement | null) {
    if (!targetEl) return;
    const heading =
      targetEl.querySelector<HTMLElement>("h1, h2, h3, summary") ?? targetEl;
    if (!heading.hasAttribute("tabindex")) {
      heading.setAttribute("tabindex", "-1");
    }
    heading.focus({ preventScroll: true });
  }

  function scrollToStop(
    stopKey: "studio" | "coconut" | "open" | "moments" | "orders" | "faq" | "cta" | "footer",
    instant = false,
  ) {
    deps.onCancelScriptedMotion();
    const top = getStopTop(stopKey);
    scrollToTop(top, instant);
    requestFrame();
  }

  function tick() {
    scheduled = false;
    const y = window.scrollY;
    const h = innerH || window.innerHeight;
    const filmStart = deps.getFilmStart();
    const filmTravel = deps.getFilmTravel();
    const scenes = deps.getFilmSceneCount();
    const maxScene = Math.max(1, scenes - 1);
    const goal =
      scenes > 1 ? safeRatio(y - filmStart, filmTravel) * maxScene : 0;

    const now = performance.now();
    const dt = now - prevTime;
    prevTime = now;

    pos = expSmooth(pos, goal, dt, 65, reducedMotion);

    const inFilm = y > filmStart - h && y < demoTop;
    const mediaChanged = inFilm !== inFilmState;
    if (mediaChanged) {
      inFilmState = inFilm;
    }

    const nextActive =
      y >= orderTop - h * 0.32
        ? 3
        : y >= demoTop - h * 0.32
          ? 2
          : pos >= 0.5
            ? 1
            : 0;

    const activeChanged = nextActive !== active;
    if (activeChanged) {
      active = nextActive;
    }

    // Batch DOM writes after measurements
    header.classList.toggle("day", y < filmStart - h * 0.04);
    if (activeChanged) {
      header.classList.toggle("solid", active > 1);
      header.classList.toggle("dark", active === 1);
    }

    if (mediaChanged || activeChanged) {
      deps.onSyncMedia(pos, active, inFilmState);
    }

    deps.onFrame({
      scrollY: y,
      viewportHeight: h,
      pos,
      activeSection: active,
      inFilm: inFilmState,
      studioVisible: y < filmStart + h,
    });

    ordersEl.style.setProperty(
      "--entry",
      String(reducedMotion ? 1 : smoothstep((y - orderTop + h) / (0.85 * h))),
    );
    header.style.setProperty(
      "--read",
      String(safeRatio(y, Math.max(0, scrollHeight - h))),
    );

    if (pos !== goal) {
      requestFrame();
    }
  }

  function requestFrame() {
    if (!scheduled) {
      scheduled = true;
      rafId = requestAnimationFrame(tick);
    }
  }

  function openHashFaqIfPresent() {
    if (!location.hash) return;
    const id = location.hash.slice(1);
    const el = document.getElementById(id);
    if (el instanceof HTMLDetailsElement) {
      el.open = true;
      const top =
        window.scrollY +
        el.getBoundingClientRect().top -
        (header.offsetHeight || 72) -
        16;
      scrollToTop(top, true);
      focusHeadingForElement(el);
    }
  }

  function restoreFromLocation() {
    const normalized = normalizePathname(location.pathname);
    const sectionTarget = SECTION_PATH_TO_TARGET[normalized];
    if (sectionTarget) {
      scrollToStop(sectionTarget.stopKey, true);
      const targetEl = document.getElementById(sectionTarget.id);
      if (normalized === "/faq" && location.hash) {
        openHashFaqIfPresent();
      } else {
        focusHeadingForElement(targetEl);
      }
      return;
    }
    if (location.hash) {
      openHashFaqIfPresent();
    }
    requestFrame();
  }

  function listen(
    target: EventTarget | null,
    type: string,
    handler: EventListener,
    options?: boolean | AddEventListenerOptions,
  ) {
    if (!target) return;
    target.addEventListener(type, handler, options);
    cleanups.push(() => target.removeEventListener(type, handler, options));
  }

  listen(window, "popstate", restoreFromLocation);
  listen(window, "DOMContentLoaded", restoreFromLocation);
  listen(window, "hashchange", openHashFaqIfPresent);
  listen(window, "load", () => {
    measureBounds();
    requestFrame();
  });
  listen(
    window,
    "resize",
    () => {
      measureBounds();
      requestFrame();
    },
    { passive: true },
  );
  listen(
    window,
    "scroll",
    () => {
      requestFrame();
    },
    { passive: true },
  );

  if (document.fonts?.ready) {
    void document.fonts.ready.then(() => {
      measureBounds();
      requestFrame();
    });
  }

  measureBounds();
  if (document.readyState !== "loading") {
    restoreFromLocation();
  }

  return {
    scrollToStop,
    scrollToTop,
    requestFrame,
    dispose() {
      if (rafId) cancelAnimationFrame(rafId);
      cleanups.forEach((fn) => fn());
    },
  };
}
