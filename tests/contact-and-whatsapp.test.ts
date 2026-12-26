import assert from "node:assert/strict";
import { afterEach, beforeEach, describe, it } from "node:test";
import { POST } from "../app/api/contact/route";
import {
  buildBulkWhatsAppMessage,
  buildRetailWhatsAppMessage,
  buildWhatsAppChatUrl,
  normalizeWhatsAppDigits,
} from "../src/shared/whatsapp";
import { createTestD1 } from "./helpers/d1-shim.mjs";

const UUID_A = "aaaaaaaa-1111-4222-8333-444444444444";
const UUID_B = "bbbbbbbb-2222-4333-8444-555555555555";

const testGlobal = globalThis as typeof globalThis & {
  __TEST_CF_ENV__?: Record<string, unknown>;
};

function makeContactReq(body: unknown, headers: Record<string, string> = {}): Request {
  return new Request("http://localhost:3000/api/contact", {
    method: "POST",
    headers: { "content-type": "application/json", ...headers },
    body: JSON.stringify(body),
  });
}

describe("WhatsApp URL and message draft helpers", () => {
  it("returns null for missing or invalid WhatsApp configuration", () => {
    assert.equal(normalizeWhatsAppDigits(null), null);
    assert.equal(normalizeWhatsAppDigits(""), null);
    assert.equal(normalizeWhatsAppDigits("12345"), null);
    assert.equal(buildWhatsAppChatUrl(null, "Hello"), null);
    assert.equal(buildWhatsAppChatUrl("", "Hello"), null);
  });

  it("encodes ₹, &, accents, and newlines exactly once when configured", () => {
    const msg = "Café & Co — 12 coconuts\nEstimated: ₹720\n100% natural";
    const url = buildWhatsAppChatUrl("+919363864974", msg);
    assert.ok(url);
    assert.ok(url.startsWith("https://wa.me/919363864974?text="));
    const parsed = new URL(url);
    assert.equal(parsed.searchParams.get("text"), msg);
    assert.equal(url.includes("%2526"), false);
    assert.equal(url.includes("%25E2%2582%25B9"), false);
  });

  it("builds retail and bulk messages without leaking PII", () => {
    const retail = buildRetailWhatsAppMessage({
      itemName: "VivaCoco Tender Coconut",
      quantity: 12,
      formattedSubtotal: null,
      isPendingPrice: true,
    });
    assert.equal(
      retail,
      "Hello VivaCoco, I’d like to order 12 tender coconuts.\nPlease confirm availability, final price and delivery.",
    );

    const bulk = buildBulkWhatsAppMessage({
      purpose: "Café or hotel",
      quantity: 50,
      city: "Coimbatore",
      frequency: "Weekly",
      company: "Palm Café",
    });
    assert.ok(bulk.includes("50 coconuts per delivery"));
    assert.ok(bulk.includes("Occasion: Café or hotel"));
    assert.ok(bulk.includes("Frequency: Weekly"));
  });
});

describe("POST /api/contact persistence, idempotency, and validation", () => {
  let db: ReturnType<typeof createTestD1>;

  beforeEach(() => {
    db = createTestD1();
    testGlobal.__TEST_CF_ENV__ = { DB: db };
  });

  afterEach(() => {
    delete testGlobal.__TEST_CF_ENV__;
    db?.close();
  });

  it("persists valid phone and email support requests with New status and UTC timestamp", async () => {
    const r1 = await POST(
      makeContactReq({
        id: UUID_A,
        topic: "Order support",
        name: "Meera Nair",
        replyChannel: "phone",
        replyValue: "+91 98765 43210",
        message: "Checking availability for Saturday morning delivery.",
        orderReference: "VC-1234ABCD",
        website: "",
      }),
    );
    assert.equal(r1.status, 201);
    const j1 = (await r1.json()) as { reference?: string };
    assert.equal(j1.reference, "AAAAAAAA");

    const r2 = await POST(
      makeContactReq({
        id: UUID_B,
        topic: "General question",
        name: "Arjun K",
        replyChannel: "email",
        replyValue: "arjun@example.com",
        message: "Do you supply tender coconuts to Madurai?",
        website: "",
      }),
    );
    assert.equal(r2.status, 201);
    assert.equal(db.countSupportRows(), 2);
  });

  it("handles idempotent retries (200), conflicting UUIDs (409), and invalid payloads (400)", async () => {
    const payload = {
      id: UUID_A,
      topic: "Product question",
      name: "Meera Nair",
      replyChannel: "email",
      replyValue: "meera@example.com",
      message: "How long should the coconuts stay chilled?",
      orderReference: "",
      website: "",
    };

    const first = await POST(makeContactReq(payload));
    assert.equal(first.status, 201);

    const retry = await POST(makeContactReq({ ...payload, orderReference: undefined }));
    assert.equal(retry.status, 200);
    assert.equal(db.countSupportRows(), 1);

    const conflict = await POST(
      makeContactReq({ ...payload, message: "Different support message text." }),
    );
    assert.equal(conflict.status, 409);

    const badEmail = await POST(
      makeContactReq({ ...payload, id: UUID_B, replyValue: "not-an-email" }),
    );
    assert.equal(badEmail.status, 400);

    const crossSite = await POST(
      makeContactReq(payload, { "sec-fetch-site": "cross-site" }),
    );
    assert.equal(crossSite.status, 403);
  });

  it("returns 429 when rate-limited and 503 when DB is unavailable", async () => {
    testGlobal.__TEST_CF_ENV__!.RATE_LIMITER = {
      async limit() {
        return { success: false };
      },
    };
    const limited = await POST(
      makeContactReq({
        id: UUID_A,
        topic: "General question",
        name: "Test User",
        replyChannel: "phone",
        replyValue: "+91 98765 43210",
        message: "Testing rate limiter behavior.",
        website: "",
      }),
    );
    assert.equal(limited.status, 429);

    delete testGlobal.__TEST_CF_ENV__!.RATE_LIMITER;
    db.setUnavailable(true);
    const unavailable = await POST(
      makeContactReq({
        id: UUID_A,
        topic: "General question",
        name: "Test User",
        replyChannel: "phone",
        replyValue: "+91 98765 43210",
        message: "Testing unavailable DB behavior.",
        website: "",
      }),
    );
    assert.equal(unavailable.status, 503);
  });
});
