import { initCartDrawer } from "../cart";
import { initSiteChrome } from "../shared/chrome";

if (typeof document !== "undefined") {
  const chrome = initSiteChrome();
  initCartDrawer();
  if (document.readyState === "loading") {
    document.addEventListener("DOMContentLoaded", () => chrome.focusTargetSection());
  } else {
    chrome.focusTargetSection();
  }
}
