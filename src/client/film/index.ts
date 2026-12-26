import { clamp, smoothstep } from "../../shared/math";
import { FILM_SCENES } from "../../site/content/story";

export interface FilmControllerDeps {
  mainRoot: HTMLElement;
  reducedMotion: boolean;
  scrollToTop: (top: number) => void;
  onJumpToOpening: () => void;
  onWatchDemo: () => void;
  onOpenFaq: (trigger: HTMLElement) => void;
}

export interface FilmController {
  measure(): void;
  getStart(): number;
  getTravel(): number;
  getSceneCount(): number;
  update(pos: number, activeSection: number, inFilm: boolean): void;
  syncMedia(pos: number, activeSection: number, inFilm: boolean): void;
  jumpToScene(index: number): void;
  dispose(): void;
}

function isDataSaverActive(): boolean {
  const nav = navigator as Navigator & { connection?: { saveData?: boolean } };
  return Boolean(nav.connection?.saveData);
}

export function initFilm(deps: FilmControllerDeps): FilmController {
  const { mainRoot, reducedMotion } = deps;
  const film = mainRoot.querySelector<HTMLElement>("#film");
  if (!film) {
    return {
      measure() {},
      getStart: () => 0,
      getTravel: () => 0,
      getSceneCount: () => 0,
      update() {},
      syncMedia() {},
      jumpToScene() {},
      dispose() {},
    };
  }

  const layers = Array.from(film.querySelectorAll<HTMLElement>(".layer"));
  const words = Array.from(
    film.querySelectorAll<HTMLElement>(".lead, .chapter, .ready"),
  );
  const dots = Array.from(film.querySelectorAll<HTMLButtonElement>("#reel button"));
  const videos = Array.from(film.querySelectorAll<HTMLVideoElement>("video"));
  const jumpBtn = film.querySelector<HTMLButtonElement>("#jump");
  const jumpSpan = film.querySelector<HTMLElement>("#jump span");
  const controls = film.querySelector<HTMLElement>(".controls");
  const toggleBtn = film.querySelector<HTMLButtonElement>("#toggle");
  const togglePath = film.querySelector<SVGPathElement>("#toggle path");
  const fullBtn = film.querySelector<HTMLButtonElement>("#full");
  const fullPath = film.querySelector<SVGPathElement>("#full path");
  const watchTrigger = film.querySelector<HTMLElement>("#watch");
  const faqTrigger = film.querySelector<HTMLElement>('[data-modal="faq"]');

  const sceneCount = layers.length;
  const maxSceneIndex = Math.max(1, sceneCount - 1);
  let filmStart = 0;
  let filmTravel = 0;
  let sceneIndex = -1;
  let playing = !reducedMotion && !isDataSaverActive();
  let lastPos = 0;
  let lastActive = 0;
  let lastInFilm = false;
  const failedVideos = new WeakSet<HTMLVideoElement>();
  const cleanups: Array<() => void> = [];

  function listen(
    target: EventTarget | null,
    type: string,
    handler: EventListener,
  ) {
    if (!target) return;
    target.addEventListener(type, handler);
    cleanups.push(() => target.removeEventListener(type, handler));
  }

  function measure() {
    filmStart = mainRoot.offsetTop;
    filmTravel = Math.max(0, mainRoot.offsetHeight - film!.offsetHeight);
  }

  function jumpToScene(i: number) {
    measure();
    const clamped = clamp(i, 0, Math.max(0, sceneCount - 1));
    const offset =
      sceneCount > 1 ? (filmTravel * clamped) / maxSceneIndex : 0;
    deps.scrollToTop(filmStart + offset);
  }

  function syncToggleUi() {
    if (togglePath) {
      togglePath.setAttribute(
        "d",
        playing ? "M9 6v12M15 6v12" : "M7 5l11 7-11 7Z",
      );
    }
    if (toggleBtn) {
      toggleBtn.setAttribute(
        "aria-label",
        playing ? "Pause video" : "Play video",
      );
    }
  }

  function syncMedia(pos: number, activeSection: number, inFilm: boolean) {
    lastPos = pos;
    lastActive = activeSection;
    lastInFilm = inFilm;

    const saveData = isDataSaverActive();
    layers.forEach((layer, layerIdx) => {
      const video = layer.querySelector<HTMLVideoElement>("video");
      if (!video) return;

      if (failedVideos.has(video) || reducedMotion || saveData) {
        video.pause();
        return;
      }

      const dist = Math.abs(pos - layerIdx);
      const near = inFilm && activeSection < 2 && dist <= 1.05;
      if (near && !video.getAttribute("src") && video.dataset.src) {
        video.preload = "metadata";
        video.src = video.dataset.src;
      }

      const visibleAndPlayable =
        playing && inFilm && activeSection < 2 && !document.hidden && dist < 0.85;
      if (visibleAndPlayable) {
        video.play().catch(() => {});
      } else {
        video.pause();
      }
    });

    syncToggleUi();
  }

  for (const video of videos) {
    listen(video, "error", () => {
      failedVideos.add(video);
      video.pause();
      video.style.display = "none";
    });
  }

  dots.forEach((btn, i) => {
    listen(btn, "click", () => jumpToScene(i));
  });

  listen(jumpBtn, "click", () => {
    if (sceneIndex >= sceneCount - 1) {
      deps.onJumpToOpening();
    } else {
      jumpToScene(sceneIndex + 1);
    }
  });

  listen(toggleBtn, "click", () => {
    playing = !playing;
    syncMedia(lastPos, lastActive, lastInFilm);
  });

  listen(document, "visibilitychange", () => {
    syncMedia(lastPos, lastActive, lastInFilm);
  });

  if (fullBtn) {
    if (!document.fullscreenEnabled) {
      fullBtn.hidden = true;
    } else {
      listen(fullBtn, "click", () => {
        const action = document.fullscreenElement
          ? document.exitFullscreen()
          : document.documentElement.requestFullscreen();
        void Promise.resolve(action).catch(() => {});
      });
      listen(document, "fullscreenchange", () => {
        const active = Boolean(document.fullscreenElement);
        fullBtn.setAttribute(
          "aria-label",
          active ? "Exit fullscreen" : "Enter fullscreen",
        );
        fullPath?.setAttribute(
          "d",
          active
            ? "M9 3v6H3m18 0h-6V3M3 15h6v6m6 0v-6h6"
            : "M3 9V3h6m6 0h6v6M3 15v6h6m6 0h6v-6",
        );
      });
    }
  }

  if (watchTrigger) {
    listen(watchTrigger, "click", (event) => {
      const e = event as MouseEvent;
      if (e.metaKey || e.ctrlKey || e.shiftKey || e.altKey || e.button !== 0) {
        return;
      }
      e.preventDefault();
      deps.onWatchDemo();
    });
  }

  if (faqTrigger) {
    listen(faqTrigger, "click", () => deps.onOpenFaq(faqTrigger));
  }

  function update(pos: number, activeSection: number, inFilm: boolean) {
    const index = clamp(Math.round(pos), 0, Math.max(0, sceneCount - 1));
    if (index !== sceneIndex) {
      sceneIndex = index;
      dots.forEach((btn, i) => btn.setAttribute("aria-pressed", String(i === index)));
      words.forEach((el, i) => {
        el.inert = i !== index;
      });
      if (jumpSpan) {
        jumpSpan.textContent = FILM_SCENES[index]?.jumpLabel ?? "Scroll to explore";
      }
      if (controls) {
        controls.hidden = sceneCount > 2 && (index === 1 || index === 2);
      }
      film!.classList.toggle("dark", index !== 0);
    }

    layers.forEach((layer, i) => {
      const d = pos - i;
      const abs = Math.abs(d);
      layer.style.visibility = abs < 1.01 ? "visible" : "hidden";
      if (abs > 1.01) {
        if (words[i]) words[i].style.opacity = "0";
        return;
      }
      const a = reducedMotion ? Number(index === i) : smoothstep((d + 0.73) / 0.46);
      const reveal = reducedMotion
        ? Number(index === i)
        : smoothstep((0.5 - abs) / 0.27);
      layer.style.opacity = i === 0 ? "1" : String(a);
      layer.style.transform = reducedMotion
        ? "none"
        : `scale(${i === 0 ? 1 + d * 0.14 : 1.075 + d * 0.074})`;
      if (words[i]) {
        words[i].style.opacity = String(reveal);
        words[i].style.translate = reducedMotion ? "none" : `0 ${-d * 14}vh`;
      }
      if (i === 1 || i === 2) {
        layer.style.clipPath = reducedMotion
          ? "none"
          : `inset(0 0 ${(1 - smoothstep((d + 0.81) / 0.58)) * 100}% 0)`;
      }
    });

    film!.style.setProperty("--p", "0");
    film!.style.setProperty("--mix", "1");
    syncMedia(pos, activeSection, inFilm);
  }

  measure();
  syncToggleUi();

  return {
    measure,
    getStart: () => filmStart,
    getTravel: () => filmTravel,
    getSceneCount: () => sceneCount,
    update,
    syncMedia,
    jumpToScene,
    dispose() {
      for (const video of videos) video.pause();
      cleanups.forEach((fn) => fn());
    },
  };
}
