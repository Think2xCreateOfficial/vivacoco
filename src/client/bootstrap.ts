import { initCartDrawer } from "./cart";
import { initEnquiry, type EnquiryController } from "./enquiry";
import { initFilm, type FilmController } from "./film";
import { initGallery, type GalleryController } from "./gallery";
import { initNavigation, type NavigationController } from "./navigation";
import { initOpening, type OpeningController } from "./opening";
import { initSiteChrome, type ChromeController } from "./shared/chrome";
import { initStudio, type StudioController } from "./studio";

export interface AppInstance {
  dispose(): void;
}

export function bootstrapApp(): AppInstance {
  const chrome: ChromeController = initSiteChrome();
  const disposeDrawer = initCartDrawer();
  const header = document.querySelector<HTMLElement>(".site-header, header");
  const studioEl = document.querySelector<HTMLElement>("#studio");
  const filmTrackEl = document.querySelector<HTMLElement>("#film-story");
  const demoEl = document.querySelector<HTMLElement>("#open");
  const momentsEl = document.querySelector<HTMLElement>("#moments");
  const ordersEl = document.querySelector<HTMLElement>("#orders");
  const faqEl = document.querySelector<HTMLElement>("#faq");
  const ctaEl = document.querySelector<HTMLElement>("#site-cta");
  const footerEl = document.querySelector<HTMLElement>("#site-footer");
  const palmPath =
    document.querySelector<SVGPathElement>("#palm path")?.getAttribute("d") ?? "";

  if (!header || !filmTrackEl || !demoEl || !momentsEl || !ordersEl) {
    return {
      dispose() {
        disposeDrawer();
        chrome.dispose();
      },
    };
  }

  const reducedMotion = window.matchMedia(
    "(prefers-reduced-motion: reduce)",
  ).matches;

  let studio: StudioController | null = null;
  let film: FilmController | null = null;
  let opening: OpeningController | null = null;
  let gallery: GalleryController | null = null;
  let enquiry: EnquiryController | null = null;

  const navigation: NavigationController = initNavigation({
    reducedMotion,
    header,
    filmTrackEl,
    demoEl,
    momentsEl,
    ordersEl,
    faqEl,
    ctaEl,
    footerEl,
    getFilmStart: () => film?.getStart() ?? filmTrackEl.offsetTop,
    getFilmTravel: () => film?.getTravel() ?? 0,
    getFilmSceneCount: () => film?.getSceneCount() ?? 4,
    onMeasureAll: () => {
      studio?.measure();
      film?.measure();
      opening?.measure();
      gallery?.measure();
    },
    onFrame: ({ scrollY, viewportHeight, pos, activeSection, inFilm, studioVisible }) => {
      try {
        studio?.update(scrollY, studioVisible);
      } catch {
        // Isolate studio rendering failures.
      }
      try {
        if (scrollY < (opening?.getDemoTop() ?? demoEl.offsetTop)) {
          film?.update(pos, activeSection, inFilm);
        }
      } catch {
        // Isolate film failures.
      }
      try {
        opening?.update(scrollY, viewportHeight);
      } catch {
        // Isolate 3D demo failures.
      }
      try {
        if (
          scrollY >= momentsEl.offsetTop - viewportHeight &&
          scrollY <= ordersEl.offsetTop
        ) {
          gallery?.update(scrollY);
        }
      } catch {
        // Isolate gallery failures.
      }
    },
    onSyncMedia: (pos, activeSection, inFilm) => {
      film?.syncMedia(pos, activeSection, inFilm);
    },
    onCancelScriptedMotion: () => {
      studio?.stop();
      opening?.stopDemo();
    },
    onWatchDemo: () => {
      studio?.stop();
      navigation.scrollToStop("open");
      opening?.startDemo(true);
    },
  });

  try {
    enquiry = initEnquiry({
      root: ordersEl,
      headerHeight: () => header.offsetHeight,
      scrollToTop: (top) => navigation.scrollToTop(top),
      navigateToEnquiry: () => navigation.scrollToStop("orders"),
    });
  } catch {
    enquiry = null;
  }

  try {
    gallery = initGallery({
      root: momentsEl,
      reducedMotion,
      scrollToTop: (top) => navigation.scrollToTop(top),
      onSelectPurpose: (purpose) => enquiry?.selectPurpose(purpose),
    });
  } catch {
    gallery = null;
  }

  try {
    film = initFilm({
      mainRoot: filmTrackEl,
      reducedMotion,
      scrollToTop: (top) => navigation.scrollToTop(top),
      onJumpToOpening: () => navigation.scrollToStop("open"),
      onWatchDemo: () => {
        studio?.stop();
        navigation.scrollToStop("open");
        opening?.startDemo(true);
      },
      onOpenFaq: () => navigation.scrollToStop("faq"),
    });
  } catch {
    film = null;
  }

  if (studioEl) {
    try {
      studio = initStudio({
        root: studioEl,
        reducedMotion,
        requestFrame: () => navigation.requestFrame(),
        scrollToTop: (top) => navigation.scrollToTop(top),
        getFilmStart: () => film?.getStart() ?? filmTrackEl.offsetTop,
        onNavigateQuote: () => navigation.scrollToStop("orders"),
      });
    } catch {
      studio = null;
    }
  }

  try {
    opening = initOpening({
      root: demoEl,
      reducedMotion,
      palmPath,
      scrollToTop: (top, instant) => navigation.scrollToTop(top, instant),
    });
  } catch {
    opening = null;
  }

  chrome.syncCartBadge();
  navigation.requestFrame();

  return {
    dispose() {
      studio?.dispose();
      film?.dispose();
      opening?.dispose();
      gallery?.dispose();
      enquiry?.dispose();
      navigation.dispose();
      disposeDrawer();
      chrome.dispose();
    },
  };
}
