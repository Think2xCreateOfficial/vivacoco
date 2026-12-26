import { initBulkPlanner } from "../bulk";
import { initCartDrawer, initProductOrder } from "../cart";
import { initSiteChrome } from "../shared/chrome";

if (typeof document !== "undefined") {
  const chrome = initSiteChrome();
  initCartDrawer();
  initProductOrder();
  initBulkPlanner();
  if (document.readyState === "loading") {
    document.addEventListener("DOMContentLoaded", () => chrome.focusTargetSection());
  } else {
    chrome.focusTargetSection();
  }
}
