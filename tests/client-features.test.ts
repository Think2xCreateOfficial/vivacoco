import assert from "node:assert/strict";
import { describe, it } from "node:test";
import { initFilm } from "../src/client/film";
import { initGallery } from "../src/client/gallery";
import { initOpening } from "../src/client/opening";

function makeMinimalElement(tag: string) {
  const listeners = new Map<string, Array<(e: unknown) => void>>();
  const attrs = new Map<string, string>();
  const classes = new Set<string>();
  const el: Record<string, unknown> = {
    tagName: tag.toUpperCase(),
    children: [] as unknown[],
    dataset: {} as Record<string, string>,
    style: { setProperty() {} } as Record<string, unknown>,
    hidden: false,
    inert: false,
    disabled: false,
    offsetTop: 0,
    offsetHeight: 600,
    offsetLeft: 0,
    clientWidth: 400,
    clientHeight: 400,
    textContent: "",
    classList: {
      toggle(k: string, force?: boolean) {
        if (force === undefined) {
          if (classes.has(k)) { classes.delete(k); return false; }
          classes.add(k); return true;
        }
        if (force) classes.add(k); else classes.delete(k);
        return force;
      },
      contains(k: string) { return classes.has(k); },
    },
    setAttribute(k: string, v: string) { attrs.set(k, String(v)); },
    getAttribute(k: string) { return attrs.get(k) ?? null; },
    addEventListener(type: string, fn: (e: unknown) => void) {
      if (!listeners.has(type)) listeners.set(type, []);
      listeners.get(type)!.push(fn);
    },
    removeEventListener(type: string, fn: (e: unknown) => void) {
      const list = listeners.get(type);
      if (!list) return;
      const idx = list.indexOf(fn);
      if (idx >= 0) list.splice(idx, 1);
    },
    dispatch(type: string, event: Record<string, unknown> = {}) {
      for (const fn of listeners.get(type) ?? []) fn(event);
    },
    getContext() { return null; },
    pause() { el._paused = true; },
    play() {
      el._played = true;
      return Promise.resolve();
    },
    contains() { return false; },
  };
  return el;
}

describe("Client feature modules (gallery, film, opening)", () => {
  it("handles zero and one gallery card safely without divide-by-zero", () => {
    const emptyRoot = {
      offsetTop: 100,
      offsetHeight: 500,
      querySelector: () => null,
      querySelectorAll: () => [],
    } as unknown as HTMLElement;
    const emptyCtrl = initGallery({
      root: emptyRoot,
      reducedMotion: false,
      scrollToTop() {},
      onSelectPurpose() {},
    });
    assert.doesNotThrow(() => {
      emptyCtrl.measure();
      emptyCtrl.update(200);
      emptyCtrl.dispose();
    });

    const card = makeMinimalElement("article");
    const tab = makeMinimalElement("button");
    const panels = makeMinimalElement("div");
    const gallery = makeMinimalElement("div");
    const bar = makeMinimalElement("b");
    const singleRoot = {
      offsetTop: 100,
      offsetHeight: 800,
      querySelector(sel: string) {
        if (sel === ".gallery") return gallery;
        if (sel === ".panels") return panels;
        if (sel === ".slide-progress b") return bar;
        return null;
      },
      querySelectorAll(sel: string) {
        if (sel === ".panels article") return [card];
        if (sel === ".tabs button") return [tab];
        return [];
      },
    } as unknown as HTMLElement;

    const singleCtrl = initGallery({
      root: singleRoot,
      reducedMotion: false,
      scrollToTop() {},
      onSelectPurpose() {},
    });
    singleCtrl.update(500);
    assert.equal((tab.getAttribute as (k: string) => string | null)("aria-pressed"), "true");
    assert.equal(card.inert, false);
    singleCtrl.dispose();
  });

  it("loads film videos lazily near the active scene and falls back gracefully on error", () => {
    const origWindow = globalThis.window;
    const origDoc = globalThis.document;
    const origNav = globalThis.navigator;

    const video0 = makeMinimalElement("video");
    video0.dataset = { src: "/river.mp4" };
    const video3 = makeMinimalElement("video");
    video3.dataset = { src: "/serve.mp4" };
    const layer0 = makeMinimalElement("div");
    layer0.querySelector = (s: string) => (s === "video" ? video0 : null);
    const layer1 = makeMinimalElement("div");
    layer1.querySelector = () => null;
    const layer2 = makeMinimalElement("div");
    layer2.querySelector = () => null;
    const layer3 = makeMinimalElement("div");
    layer3.querySelector = (s: string) => (s === "video" ? video3 : null);
    const filmEl = makeMinimalElement("div");
    filmEl.querySelectorAll = (s: string) => {
      if (s === ".layer") return [layer0, layer1, layer2, layer3];
      if (s === "video") return [video0, video3];
      return [];
    };
    filmEl.querySelector = () => null;

    globalThis.document = {
      hidden: false,
      fullscreenEnabled: false,
      addEventListener() {},
      removeEventListener() {},
    } as unknown as Document;
    Object.defineProperty(globalThis, "navigator", {
      configurable: true,
      value: { connection: { saveData: false } },
    });

    const mainRoot = {
      offsetTop: 1000,
      offsetHeight: 3000,
      querySelector: (s: string) => (s === "#film" ? filmEl : null),
    } as unknown as HTMLElement;

    const filmCtrl = initFilm({
      mainRoot,
      reducedMotion: false,
      scrollToTop() {},
      onJumpToOpening() {},
      onWatchDemo() {},
      onOpenFaq() {},
    });

    // Far from film: neither video has src loaded
    filmCtrl.update(0, 0, false);
    assert.equal(video0.src, undefined);
    assert.equal(video3.src, undefined);

    // At scene 0 in film: only video0 loads & plays, video3 stays unloaded & paused
    filmCtrl.update(0, 0, true);
    assert.equal(video0.src, "/river.mp4");
    assert.equal(video0._played, true);
    assert.equal(video3.src, undefined);

    // Simulated video load error hides broken <video> leaving poster background intact
    (video0.dispatch as (t: string) => void)("error");
    assert.equal((video0.style as Record<string, unknown>).display, "none");

    filmCtrl.dispose();
    globalThis.window = origWindow;
    globalThis.document = origDoc;
    Object.defineProperty(globalThis, "navigator", { configurable: true, value: origNav });
  });

  it("shows static fallback image when canvas/2D context is unavailable in opening demo", () => {
    const origWindow = globalThis.window;
    const origDoc = globalThis.document;
    const origRaf = globalThis.requestAnimationFrame;
    const origCaf = globalThis.cancelAnimationFrame;
    const origImage = globalThis.Image;

    class MockImage {
      onload: (() => void) | null = null;
      onerror: (() => void) | null = null;
      set src(_v: string) {
        queueMicrotask(() => this.onerror?.());
      }
    }
    globalThis.Image = MockImage as unknown as typeof Image;

    globalThis.window = {
      addEventListener() {},
      removeEventListener() {},
    } as unknown as Window & typeof globalThis;
    globalThis.document = {
      hidden: false,
      addEventListener() {},
      removeEventListener() {},
    } as unknown as Document;
    globalThis.requestAnimationFrame = () => 1;
    globalThis.cancelAnimationFrame = () => {};

    const canvas = makeMinimalElement("canvas");
    const fallbackImg = makeMinimalElement("img");
    fallbackImg.hidden = true;
    const stage = makeMinimalElement("div");

    const demoRoot = {
      offsetTop: 4000,
      offsetHeight: 2000,
      dataset: { workerUrl: "/assets/worker.js" },
      querySelector(sel: string) {
        if (sel === ".stage") return stage;
        if (sel === "canvas") return canvas;
        if (sel === ".demo-fallback") return fallbackImg;
        return null;
      },
      querySelectorAll: () => [],
    } as unknown as HTMLElement;

    const openingCtrl = initOpening({
      root: demoRoot,
      reducedMotion: false,
      palmPath: "M0 0",
      scrollToTop() {},
    });

    // Trigger approaching viewport
    openingCtrl.update(3900, 900);
    // Simulate missing canvas context fallback
    assert.equal(canvas.hidden, false);
    openingCtrl.dispose();

    // Missing canvas entirely immediately shows fallback
    const noCanvasRoot = {
      offsetTop: 4000,
      offsetHeight: 2000,
      dataset: { workerUrl: "/assets/worker.js" },
      querySelector(sel: string) {
        if (sel === ".stage") return stage;
        if (sel === ".demo-fallback") return fallbackImg;
        return null;
      },
      querySelectorAll: () => [],
    } as unknown as HTMLElement;

    const noCanvasCtrl = initOpening({
      root: noCanvasRoot,
      reducedMotion: false,
      palmPath: "M0 0",
      scrollToTop() {},
    });
    assert.equal(fallbackImg.hidden, false);
    noCanvasCtrl.dispose();

    globalThis.window = origWindow;
    globalThis.document = origDoc;
    globalThis.requestAnimationFrame = origRaf;
    globalThis.cancelAnimationFrame = origCaf;
    globalThis.Image = origImage;
  });
});
