import type { EnquiryPurpose } from "../../shared/enquiry";
import { clamp, safeRatio } from "../../shared/math";

export interface GalleryControllerDeps {
  root: HTMLElement;
  reducedMotion: boolean;
  scrollToTop: (top: number) => void;
  onSelectPurpose: (purpose: EnquiryPurpose) => void;
}

export interface GalleryController {
  measure(): void;
  update(scrollY: number): void;
  dispose(): void;
}

export function initGallery(deps: GalleryControllerDeps): GalleryController {
  const { root, reducedMotion } = deps;
  const gallery = root.querySelector<HTMLElement>(".gallery");
  const panels = root.querySelector<HTMLElement>(".panels");
  const cards = Array.from(root.querySelectorAll<HTMLElement>(".panels article"));
  const tabs = Array.from(root.querySelectorAll<HTMLButtonElement>(".tabs button"));
  const progressBar = root.querySelector<HTMLElement>(".slide-progress b");

  if (!gallery || !panels || cards.length === 0) {
    return {
      measure() {},
      update() {},
      dispose() {},
    };
  }

  const maxIndex = Math.max(1, cards.length - 1);
  let momentsTop = 0;
  let momentsTravel = 0;
  let cardStepPx = 0;
  let activeSlide = -1;
  const cleanups: Array<() => void> = [];

  function measure() {
    momentsTop = root.offsetTop;
    momentsTravel = Math.max(0, root.offsetHeight - gallery!.offsetHeight);
    cardStepPx =
      cards.length >= 2
        ? Math.max(0, cards[1].offsetLeft - cards[0].offsetLeft)
        : 0;
  }

  function setSlideState(index: number) {
    if (index === activeSlide) return;
    activeSlide = index;
    tabs.forEach((tab, j) => tab.setAttribute("aria-pressed", String(j === index)));
    cards.forEach((card, j) => {
      card.inert = j !== index;
    });
  }

  tabs.forEach((tab, i) => {
    const onClick = () => {
      measure();
      const targetTop =
        cards.length > 1
          ? momentsTop + (momentsTravel * i) / maxIndex
          : momentsTop;
      deps.scrollToTop(targetTop);
    };
    tab.addEventListener("click", onClick);
    cleanups.push(() => tab.removeEventListener("click", onClick));
  });

  for (const btn of root.querySelectorAll<HTMLElement>("[data-use]")) {
    const onClick = () => {
      const purpose = btn.dataset.use as EnquiryPurpose | undefined;
      if (purpose) deps.onSelectPurpose(purpose);
    };
    btn.addEventListener("click", onClick);
    cleanups.push(() => btn.removeEventListener("click", onClick));
  }

  function update(scrollY: number) {
    const progress =
      cards.length > 1
        ? maxIndex * safeRatio(scrollY - momentsTop, momentsTravel)
        : 0;
    const index = clamp(Math.round(progress), 0, cards.length - 1);
    const offsetPx = -(reducedMotion ? index : progress) * cardStepPx;

    panels!.style.transform = `translate3d(${offsetPx}px,0,0)`;
    if (progressBar) {
      progressBar.style.transform = `translateX(${progress * 100}%)`;
    }

    cards.forEach((card, j) => {
      const delta = reducedMotion ? 0 : progress - j;
      card.style.setProperty("--x", String(delta));
      card.style.setProperty("--far", String(Math.min(1, Math.abs(delta))));
    });

    setSlideState(index);
  }

  measure();
  setSlideState(0);

  return {
    measure,
    update,
    dispose() {
      cleanups.forEach((fn) => fn());
    },
  };
}
