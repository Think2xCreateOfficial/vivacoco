import { easeRange, safeRatio, unit } from "../../shared/math";
import { STUDIO_UI, STUDIO_VERSES } from "../../site/content/story";
import { makePalm, type PalmDrawer } from "./palm";
import { createTurntable, keyStudioBackground, type TurntableRotator } from "./turntable";

export interface StudioControllerDeps {
  root: HTMLElement;
  reducedMotion: boolean;
  requestFrame: () => void;
  scrollToTop: (top: number) => void;
  getFilmStart: () => number;
  onNavigateQuote?: () => void;
}

export interface StudioController {
  measure(): void;
  update(scrollY: number, visible: boolean): void;
  stop(): void;
  isPlaying(): boolean;
  dispose(): void;
}

export function initStudio(deps: StudioControllerDeps): StudioController {
  const { root, reducedMotion } = deps;
  const white = root.querySelector<HTMLElement>(".white");
  const canvas = root.querySelector<HTMLCanvasElement>("#canopy");
  const tree = root.querySelector<HTMLImageElement>("#treePhoto");
  const raw = root.querySelector<HTMLImageElement>("#greenNut");
  const cut = root.querySelector<HTMLElement>("#trimmed");
  const roller = root.querySelector<HTMLCanvasElement>("#rolling");
  const nut = root.querySelector<HTMLElement>("#nut");
  const hand = root.querySelector<HTMLElement>("#palmHand");
  const mark = root.querySelector<HTMLElement>("#label");
  const lid = root.querySelector<HTMLElement>("#lid");
  const tube = root.querySelector<HTMLElement>("#tube");
  const portrait = root.querySelector<HTMLElement>("#portrait");
  const sky = root.querySelector<HTMLElement>("#sky");
  const contactShadow = root.querySelector<HTMLElement>("#contactShadow");
  const verses = Array.from(root.querySelectorAll<HTMLElement>(".verse"));
  const bar = root.querySelector<HTMLElement>("#meter i");
  const meterBold = root.querySelector<HTMLElement>("#meter b");
  const playBtn = root.querySelector<HTMLButtonElement>("#playIntro");
  const nextBtn = root.querySelector<HTMLButtonElement>("#nextDrop");
  const caption = root.querySelector<HTMLElement>("#nextDrop span");
  const beginBtn = root.querySelector<HTMLButtonElement>("#begin");
  const prevBtn = root.querySelector<HTMLButtonElement>("#previous");
  const followBtn = root.querySelector<HTMLButtonElement>("#following");

  if (!white || !canvas || !tree || !raw || !cut || !roller || !nut || !hand || !mark || !lid || !tube || !portrait || verses.length === 0) {
    return {
      measure() {},
      update() {},
      stop() {},
      isPlaying: () => false,
      dispose() {},
    };
  }

  const activeVerseCount = Math.min(verses.length, STUDIO_VERSES.length);
  const stages = STUDIO_VERSES.slice(0, activeVerseCount).map((v) => v.jumpPosition);
  const breaks = [
    ...STUDIO_VERSES.slice(0, activeVerseCount).map((v) => v.boundaryStart),
    STUDIO_VERSES[activeVerseCount - 1]?.boundaryEnd ?? 1.1,
  ];

  let travelPx = 0;
  let index = 0;
  let palm: PalmDrawer | null = null;
  let rotate: TurntableRotator | null = null;
  let spinAt = -1;
  let started = 0;
  let runId = 0;
  let sproutId = 0;
  let autoplay = false;
  let age = reducedMotion ? 1 : 0;
  let lastJump = -Infinity;
  const cleanups: Array<() => void> = [];

  function measure() {
    travelPx = Math.max(0, root.offsetHeight - white!.offsetHeight);
  }

  function stop() {
    if (age < 1) {
      age = 1;
      deps.requestFrame();
    }
    autoplay = false;
    if (runId) {
      cancelAnimationFrame(runId);
      runId = 0;
    }
    if (caption) caption.textContent = STUDIO_UI.scrollLabel;
    if (playBtn?.lastChild) {
      playBtn.lastChild.textContent = STUDIO_UI.playStoryLabel;
    }
  }

  function jump(targetIndex: number) {
    const now = performance.now();
    if (now - lastJump < 330) return;
    lastJump = now;
    stop();
    if (targetIndex >= stages.length) {
      deps.scrollToTop(deps.getFilmStart());
      return;
    }
    const clamped = Math.max(0, targetIndex);
    deps.scrollToTop(travelPx * (stages[clamped] ?? 0));
  }

  function playAll() {
    if (autoplay) {
      stop();
      return;
    }
    measure();
    if (travelPx <= 0) return;

    const from = safeRatio(scrollY, travelPx);
    const start = performance.now();
    const lead = from < 0.01 && !reducedMotion ? 1700 : 0;
    autoplay = true;
    if (caption) caption.textContent = STUDIO_UI.pauseStoryLabel;
    if (playBtn?.lastChild) {
      playBtn.lastChild.textContent = STUDIO_UI.pauseButtonShort;
    }

    const tick = (now: number) => {
      if (!autoplay || !Number.isFinite(start)) return;
      const ms = now - start;
      age = lead ? easeRange(ms, 0, lead) : 1;
      const f = unit(from + Math.max(0, ms - lead) / 24800);
      scrollTo({ top: f * travelPx, behavior: "instant" });
      deps.requestFrame();
      if (f >= 1) {
        stop();
        return;
      }
      runId = requestAnimationFrame(tick);
    };
    runId = requestAnimationFrame(tick);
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

  listen(playBtn, "click", playAll);
  listen(nextBtn, "click", () => (autoplay ? stop() : jump(index + 1)));
  listen(beginBtn, "click", () => jump(1));
  listen(prevBtn, "click", () => jump(index - 1));
  listen(followBtn, "click", () => jump(index + 1));

  for (const event of ["wheel", "pointerdown", "keydown", "touchstart"] as const) {
    listen(
      window,
      event,
      (e) => {
        const node = e.target as Node | null;
        if (autoplay && !playBtn?.contains(node) && !nextBtn?.contains(node)) {
          stop();
        }
        if (!autoplay && age < 1) {
          age = 1;
          deps.requestFrame();
        }
      },
      { passive: true },
    );
  }

  listen(document, "visibilitychange", () => {
    if (document.hidden && autoplay) stop();
  });

  function sprout(t: number) {
    if (autoplay || age >= 1) return;
    if (!started) started = t;
    age = easeRange(t - started, 0, 1550);
    deps.requestFrame();
    if (age < 1) {
      sproutId = requestAnimationFrame(sprout);
    }
  }

  function onTreeLoaded() {
    if (!tree!.naturalWidth) return;
    palm = makePalm(tree!, canvas!);
    deps.requestFrame();
    if (!reducedMotion) {
      sproutId = requestAnimationFrame(sprout);
    }
  }
  if (tree.complete) onTreeLoaded();
  else listen(tree, "load", onTreeLoaded);

  function onRawLoaded() {
    if (!raw!.naturalWidth) return;
    const skin = keyStudioBackground(raw!);
    raw!.style.visibility = "hidden";
    roller!.hidden = false;
    rotate = createTurntable(skin, roller!);
    deps.requestFrame();
  }
  if (raw.complete) onRawLoaded();
  else listen(raw, "load", onRawLoaded);

  const tool = root.querySelector<HTMLImageElement>("#lid img");
  function onToolLoaded() {
    if (!tool?.naturalWidth) return;
    const transparent = keyStudioBackground(tool);
    tool.replaceWith(transparent);
  }
  if (tool) {
    if (tool.complete) onToolLoaded();
    else listen(tool, "load", onToolLoaded);
  }

  function draw(y: number) {
    let v = safeRatio(y, travelPx);
    index = 0;
    while (index < stages.length - 1 && v >= (breaks[index + 1] ?? 1.1)) {
      index++;
    }
    if (reducedMotion) {
      v = stages[index] ?? 0;
    }

    const storyTime = v * 1.29;
    const rise = easeRange(storyTime, 0, 0.212);
    const zoom = easeRange(storyTime, 0.202, 0.376);
    const exit = easeRange(storyTime, 0.383, 0.52);

    if (palm && storyTime < 0.54) {
      palm(age, rise, zoom, exit);
    }
    canvas!.style.opacity = String(
      (1 - easeRange(storyTime, 0.25, 0.399) * 0.56) * (1 - exit),
    );
    const fringe = easeRange(storyTime, 0.17, 0.285);
    canvas!.style.maskImage = `radial-gradient(ellipse ${81 - 29 * fringe}% ${79 - 31 * fringe}% at 50% 49%,black 62%,transparent 100%)`;
    if (sky) {
      sky.style.opacity = String(
        easeRange(storyTime, 0.032, 0.203) *
          (1 - easeRange(storyTime, 0.382, 0.553)),
      );
    }

    const grow = easeRange(storyTime, 0.265, 0.396);
    const fall = unit((storyTime - 0.398) / 0.153);
    const catching = easeRange(storyTime, 0.408, 0.516);
    const impact = unit((storyTime - 0.551) / 0.056);
    const dip = 0.051 * Math.sin(impact * Math.PI) * Math.exp(-impact);
    const trim = easeRange(v, 0.476, 0.514);
    const print = easeRange(v, 0.517, 0.568);
    const press = easeRange(v, 0.663, 0.729);
    const straw = easeRange(v, 0.777, 0.834);
    const close = easeRange(v, 0.575, 0.644);
    const sip = easeRange(v, 0.842, 0.929);
    const finished = easeRange(v, 0.899, 0.943);

    const size = 0.044 + 0.296 * grow + 0.244 * fall + 0.078 * close - 0.169 * sip;
    const x = 0.5 - 0.054 * Math.sin(Math.PI * fall) - 0.19 * sip;
    const ypos =
      0.326 -
      0.062 * grow -
      0.006 * fall +
      0.217 * fall * fall +
      dip +
      0.115 * close +
      0.093 * sip;
    const tilt =
      8 - 8 * grow + 16 * Math.sin(2 * Math.PI * fall) * Math.sin(Math.PI * fall);
    const spinning = easeRange(storyTime, 0.383, 0.549);

    if (rotate && spinning !== spinAt && v < 0.55) {
      rotate(spinning);
      spinAt = spinning;
    }

    const turn = 11 * Math.sin(Math.PI * fall);
    nut!.style.transform = `translate3d(${(x - 0.5) * 100}%,${(ypos - 0.5) * 100}%,0) rotate(${tilt}deg) rotateY(${turn}deg) scale(${size})`;
    nut!.style.opacity = String(easeRange(storyTime, 0.255, 0.29) * (1 - finished));

    const handIn = 1 - catching;
    hand!.style.transform = `translate3d(${handIn * 87 - sip * 14.2}%,${dip * 112 + handIn * 19 + 16.95 * close + 1 * sip}%,0) rotate(${handIn * 13}deg)`;
    hand!.style.opacity = String(catching * (1 - easeRange(v, 0.867, 0.928)));

    if (contactShadow) {
      contactShadow.style.opacity = String(easeRange(storyTime, 0.519, 0.551));
    }
    roller!.style.opacity = String(1 - trim);
    raw!.style.opacity = String(1 - trim);
    cut!.style.opacity = String(trim);
    mark!.style.opacity = print > 0 ? "1" : "0";
    mark!.style.clipPath = `inset(0 ${100 - 100 * print}% 0 0)`;
    lid!.style.opacity = String(easeRange(v, 0.59, 0.634));
    lid!.style.transform = `translateY(${-123 * (1 - press)}%)`;
    lid!.style.clipPath = `inset(0 0 ${Math.max(0, 41 - 123 * (1 - press))}% 0)`;
    tube!.style.transform = `rotate(19deg) translateY(${-58 * (1 - straw)}%)`;
    tube!.style.opacity = String(easeRange(v, 0.74, 0.77));
    portrait!.style.opacity = String(finished);
    portrait!.style.transform = `translateY(${4 * (1 - finished)}%) scale(${1 + 0.023 * easeRange(v, 0.94, 1)})`;

    verses.forEach((el, i) => {
      const active = i === index;
      const start = breaks[i] ?? 0;
      const end = breaks[i + 1] ?? 1.1;
      const intro = i === 0 ? 1 : easeRange(v, start, start + 0.013);
      const outro = easeRange(v, end - 0.013, end);
      el.inert = !active;
      el.style.opacity = active ? String(reducedMotion ? 1 : intro - outro) : "0";
      el.style.translate = reducedMotion
        ? "none"
        : `0 ${25 * (1 - intro - outro)}px`;
    });

    if (prevBtn) prevBtn.disabled = index === 0;
    if (meterBold) meterBold.textContent = String(index + 1).padStart(2, "0");
    if (bar) bar.style.transform = `scaleX(${0.09 + 0.91 * v})`;
  }

  measure();
  draw(0);

  return {
    measure,
    update(y: number, visible: boolean) {
      if (!visible) return;
      draw(y);
    },
    stop,
    isPlaying: () => autoplay,
    dispose() {
      stop();
      if (sproutId) {
        cancelAnimationFrame(sproutId);
        sproutId = 0;
      }
      cleanups.forEach((fn) => fn());
    },
  };
}
