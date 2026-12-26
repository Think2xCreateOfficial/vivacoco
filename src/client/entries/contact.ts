import { initCartDrawer } from "../cart";
import { initContactPage } from "../contact";
import { initSiteChrome } from "../shared/chrome";

if (typeof document !== "undefined") {
  const chrome = initSiteChrome();
  initCartDrawer();
  initContactPage();
  if (document.readyState === "loading") {
    document.addEventListener("DOMContentLoaded", () => chrome.focusTargetSection());
  } else {
    chrome.focusTargetSection();
  }
}
