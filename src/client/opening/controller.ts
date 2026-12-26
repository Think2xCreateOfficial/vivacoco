import { easeSpin, safeRatio } from "../../shared/math";
import { DEMO_CONTENT, DEMO_STEPS } from "../../site/content/demo";
import { buildRenderer, type CoconutRenderFn } from "./renderer";

export interface OpeningControllerDeps {
  root: HTMLElement;
  reducedMotion: boolean;
  palmPath: string;
  scrollToTop: (top: number, instant?: boolean) => void;
}

export interface OpeningController {
  measure(): void;
  getDemoTop(): number;
  getDemoTravel(): number;
  update(scrollY: number, viewportHeight: number): void;
  startDemo(restart?: boolean): void;
  stopDemo(): void;
  isPlaying(): boolean;
  dispose(): void;
}

export function initOpening(deps: OpeningControllerDeps): OpeningController {
  const { root, reducedMotion, palmPath } = deps;
  const stage = root.querySelector<HTMLElement>(".stage");
  const initialCanvas = root.querySelector<HTMLCanvasElement>("canvas");
  const fallbackImg = root.querySelector<HTMLImageElement>(".demo-fallback");
  const stepButtons = Array.from(root.querySelectorAll<HTMLButtonElement>(".steps button"));
  const autoBtn = root.querySelector<HTMLButtonElement>("#auto");
  const resetBtn = root.querySelector<HTMLButtonElement>("#reset");
  const hintEl = root.querySelector<HTMLElement>("#hint");
  const meterBar = root.querySelector<HTMLElement>(".step-meter b");
  const workerUrl = root.dataset.workerUrl || "/render.js";

  if (!stage) {
    return {
      measure() {},
      getDemoTop: () => 0,
      getDemoTravel: () => 0,
      update() {},
      startDemo() {},
      stopDemo() {},
      isPlaying: () => false,
      dispose() {},
    };
  }

  let cv: HTMLCanvasElement | null = initialCanvas;
  let demoTop = 0;
  let demoTravel = 0;
  let canvasWidth = 0;
  let canvasHeight = 0;
  let target = 0;
  let angle = 0;
  let lastStepIndex = -1;
  let dragX: number | null = null;
  let queued = false;
  let busy = false;
  let waiting = false;
  let playingDemo = false;
  let animId = 0;
  let rafDrawId = 0;
  let hasDrawnFrame = false;

  let textureRequested = false;
  let assetLoaded = false;
  let texture: HTMLImageElement | null = null;
  let draw: CoconutRenderFn | null = null;
  let worker: Worker | null = null;
  let startMessage: {
    cv: OffscreenCanvas;
    palm: string;
    bitmap: ImageBitmap;
  } | null = null;
  let bitmap: ImageBitmap | null = null;
  let staticFallbackActive = !cv;

  const cleanups: Array<() => void> = [];

  function showStaticFallback() {
    staticFallbackActive = true;
    if (worker) {
      worker.terminate();
      worker = null;
    }
    if (cv) cv.hidden = true;
    if (fallbackImg) fallbackImg.hidden = false;
  }

  function measure() {
    demoTop = root.offsetTop;
    demoTravel = Math.max(0, root.offsetHeight - stage!.offsetHeight);
    if (cv) {
      canvasWidth = cv.clientWidth;
      canvasHeight = cv.clientHeight;
    }
  }

  function ensureTextureRequested() {
    if (textureRequested) return;
    textureRequested = true;
    texture = new Image();
    texture.onload = texture.onerror = () => {
      assetLoaded = true;
      requestDraw();
    };
    texture.src = DEMO_CONTENT.huskTextureSrc;
  }

  function setupDrag(canvasEl: HTMLCanvasElement) {
    canvasEl.tabIndex = 0;
    canvasEl.onpointerdown = (e: PointerEvent) => {
      stopDemo();
      dragX = e.clientX;
      canvasEl.setPointerCapture?.(e.pointerId);
    };
    canvasEl.onpointermove = (e: PointerEvent) => {
      if (dragX !== null) {
        angle += (e.clientX - dragX) * 0.011;
        dragX = e.clientX;
        requestDraw();
      }
    };
    canvasEl.onlostpointercapture = () => {
      dragX = null;
    };
    canvasEl.onkeydown = (e: KeyboardEvent) => {
      if (e.key === "ArrowLeft" || e.key === "ArrowRight") {
        stopDemo();
        angle += e.key === "ArrowLeft" ? -0.25 : 0.25;
        e.preventDefault();
        requestDraw();
      }
    };
  }

  if (cv) {
    setupDrag(cv);
  } else {
    showStaticFallback();
  }

  function fallbackToMainThread() {
    if (worker) {
      worker.terminate();
      worker = null;
    }
    if (!cv) {
      showStaticFallback();
      return;
    }
    const fresh = cv.cloneNode(false) as HTMLCanvasElement;
    cv.replaceWith(fresh);
    cv = fresh;
    setupDrag(cv);
    measure();

    try {
      draw = buildRenderer(
        cv,
        palmPath,
        texture?.naturalWidth ? texture : null,
      );
    } catch {
      draw = null;
    }
    if (!draw) {
      showStaticFallback();
      return;
    }
    busy = false;
    requestDraw();
  }

  async function prepare() {
    if (!cv || staticFallbackActive) return;
    busy = true;
    const canWorker =
      typeof cv.transferControlToOffscreen === "function" &&
      typeof Worker !== "undefined" &&
      typeof createImageBitmap === "function" &&
      Boolean(texture?.naturalWidth);

    if (!canWorker) {
      fallbackToMainThread();
      return;
    }

    try {
      bitmap = await createImageBitmap(texture!);
      worker = new Worker(workerUrl);
      worker.onerror = (e) => {
        e.preventDefault();
        fallbackToMainThread();
      };
      worker.onmessage = (event: MessageEvent<{ status?: string } | string>) => {
        if (
          typeof event.data === "object" &&
          event.data?.status === "failed"
        ) {
          fallbackToMainThread();
          return;
        }
        busy = false;
        if (waiting) {
          waiting = false;
          requestDraw();
        }
      };
      const off = cv.transferControlToOffscreen();
      startMessage = { cv: off, palm: palmPath, bitmap };
      busy = false;
      requestDraw();
    } catch {
      fallbackToMainThread();
    }
  }

  function requestDraw() {
    if (!queued) {
      queued = true;
      rafDrawId = requestAnimationFrame(renderStep);
    }
  }

  function resolveStepIndex(progress: number): number {
    for (let i = 0; i < DEMO_STEPS.length; i++) {
      if (progress < DEMO_STEPS[i].thresholdMax) return i;
    }
    return Math.max(0, DEMO_STEPS.length - 1);
  }

  function updateStepUi(progress: number) {
    if (meterBar) {
      meterBar.style.transform = `scaleX(${0.04 + 0.96 * progress})`;
    }
    const stepIdx = resolveStepIndex(progress);
    if (stepIdx !== lastStepIndex && DEMO_STEPS.length > 0) {
      lastStepIndex = stepIdx;
      stepButtons.forEach((b, i) => {
        b.classList.toggle("active", i === stepIdx);
        b.setAttribute("aria-pressed", String(i === stepIdx));
      });
      if (hintEl) {
        hintEl.textContent = DEMO_STEPS[stepIdx]?.hint ?? "";
      }
    }
  }

  function renderStep() {
    queued = false;
    updateStepUi(target);

    if (staticFallbackActive || !cv || !textureRequested || !assetLoaded) return;
    if (busy) {
      waiting = true;
      return;
    }
    if (!worker && !draw) {
      void prepare();
      return;
    }
    if (!canvasWidth || !canvasHeight) {
      measure();
      if (!canvasWidth || !canvasHeight) return;
    }

    const args: [number, number, number, number] = [
      target,
      angle - (reducedMotion ? Math.PI * 2 * easeSpin(target) : 0),
      canvasWidth,
      canvasHeight,
    ];

    if (draw) {
      draw(...args);
      hasDrawnFrame = true;
    } else if (worker) {
      busy = true;
      try {
        if (startMessage && bitmap) {
          worker.postMessage({ ...startMessage, args }, [
            startMessage.cv,
            bitmap,
          ]);
          startMessage = null;
          bitmap = null;
        } else {
          worker.postMessage({ args });
        }
        hasDrawnFrame = true;
      } catch {
        fallbackToMainThread();
      }
    }
  }

  function seek(v: number, instant = true) {
    measure();
    deps.scrollToTop(demoTop + v * demoTravel, instant);
  }

  function stopDemo() {
    if (!playingDemo) return;
    if (animId) {
      cancelAnimationFrame(animId);
      animId = 0;
    }
    playingDemo = false;
    if (autoBtn) {
      autoBtn.textContent =
        target > 0.005 && target < 0.99
          ? DEMO_CONTENT.resumeLabel
          : DEMO_CONTENT.playLabel;
    }
  }

  function startDemo(restart = false) {
    stopDemo();
    ensureTextureRequested();
    angle = 0;
    playingDemo = true;
    if (autoBtn) autoBtn.textContent = DEMO_CONTENT.pauseLabel;

    const from = restart || target > 0.985 ? 0 : target;
    const begin = performance.now();

    const tick = (now: number) => {
      if (!playingDemo) return;
      const s = Math.min(1, from + (now - begin) / DEMO_CONTENT.durationMs);
      seek(s, true);
      if (s < 1) {
        animId = requestAnimationFrame(tick);
      } else {
        stopDemo();
        if (autoBtn) autoBtn.textContent = DEMO_CONTENT.replayLabel;
      }
    };
    animId = requestAnimationFrame(tick);
  }

  function listen(
    el: EventTarget | null,
    type: string,
    handler: EventListener,
    options?: boolean | AddEventListenerOptions,
  ) {
    if (!el) return;
    el.addEventListener(type, handler, options);
    cleanups.push(() => el.removeEventListener(type, handler, options));
  }

  stepButtons.forEach((btn, i) => {
    listen(btn, "click", () => {
      stopDemo();
      ensureTextureRequested();
      const targetSeek = DEMO_STEPS[i]?.seekTarget ?? 0;
      seek(targetSeek, reducedMotion);
    });
  });

  listen(autoBtn, "click", () => {
    if (playingDemo) stopDemo();
    else startDemo(false);
  });

  listen(resetBtn, "click", () => {
    stopDemo();
    angle = 0;
    if (autoBtn) autoBtn.textContent = DEMO_CONTENT.playLabel;
    requestDraw();
    seek(0, reducedMotion);
  });

  for (const ev of ["wheel", "touchstart", "keydown", "pointerdown"] as const) {
    listen(
      window,
      ev,
      (e) => {
        if (!autoBtn?.contains(e.target as Node | null)) stopDemo();
      },
      { passive: true },
    );
  }

  listen(document, "visibilitychange", () => {
    if (document.hidden) stopDemo();
  });

  measure();
  updateStepUi(0);

  return {
    measure() {
      measure();
      if (textureRequested) requestDraw();
    },
    getDemoTop: () => demoTop,
    getDemoTravel: () => demoTravel,
    update(scrollY: number, viewportHeight: number) {
      const approaching =
        scrollY + viewportHeight * 1.5 >= demoTop &&
        scrollY <= demoTop + root.offsetHeight + viewportHeight;
      if (!approaching) return;

      ensureTextureRequested();
      const nextProgress = safeRatio(scrollY - demoTop, demoTravel);
      if (nextProgress !== target || !hasDrawnFrame) {
        target = nextProgress;
        requestDraw();
      }
    },
    startDemo,
    stopDemo,
    isPlaying: () => playingDemo,
    dispose() {
      stopDemo();
      if (rafDrawId) cancelAnimationFrame(rafDrawId);
      if (worker) {
        worker.terminate();
        worker = null;
      }
      if (cv) {
        cv.onpointerdown = null;
        cv.onpointermove = null;
        cv.onlostpointercapture = null;
        cv.onkeydown = null;
      }
      cleanups.forEach((fn) => fn());
    },
  };
}
