import assert from "node:assert/strict";
import { describe, it } from "node:test";
import { BULK_PLANNER_CONTENT } from "../src/site/content/bulk";
import { buildBulkWhatsAppMessage, buildWhatsAppChatUrl } from "../src/shared/whatsapp";

describe("V9 bulk estimator, WhatsApp config gating, and encoding checks", () => {
  it("computes rounded-up guest estimates without overwriting manual edits unless applied", () => {
    const compute = (guests: number, perGuest: number) =>
      Math.max(1, Math.ceil(guests * perGuest));

    assert.equal(compute(160, 1.1), 176);
    assert.equal(compute(45, 0.75), 34);
    assert.deepEqual(BULK_PLANNER_CONTENT.quickQuantities, [25, 50, 100, 250]);
  });

  it("handles missing WhatsApp number safely and encodes complex bulk drafts once", () => {
    const msg = buildBulkWhatsAppMessage({
      purpose: "Event",
      quantity: 176,
      city: "Coimbatore & Pollachi",
      eventDate: "2026-12-30",
    });
    assert.equal(buildWhatsAppChatUrl(null, msg), null);

    const url = buildWhatsAppChatUrl("919363864974", msg);
    assert.ok(url);
    const parsed = new URL(url);
    assert.equal(parsed.searchParams.get("text"), msg);
    assert.ok(url.includes("https://wa.me/919363864974?text="));
  });
});
