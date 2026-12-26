import assert from "node:assert/strict";
import { afterEach, beforeEach, describe, it } from "node:test";
import { POST } from "../app/api/enquiries/route";
import { handleEnquiryPost } from "../src/server/enquiries/service";
import { getTodayInIST } from "../src/shared/enquiry";
import { createTestD1 } from "./helpers/d1-shim.mjs";
import { drizzle } from "drizzle-orm/d1";
import * as schema from "../db/schema";

const VALID_UUID = "11111111-2222-4333-8444-555555555555";
const VALID_UUID_2 = "22222222-3333-4444-8555-666666666666";
const VALID_UUID_3 = "33333333-4444-4555-8666-777777777777";
const VALID_UUID_4 = "44444444-5555-4666-8777-888888888888";

const testGlobal = globalThis as typeof globalThis & {
  __TEST_CF_ENV__?: Record<string, unknown>;
};

function istTodayOffset(days = 0): string {
  const shifted = new Date(Date.now() + 19_800_000 + days * 86_400_000);
  return shifted.toISOString().slice(0, 10);
}

interface MakeRequestOptions {
  headers?: Record<string, string>;
  rawText?: string;
  streamChunks?: Uint8Array[];
}

function makeRequest(body: unknown, options: MakeRequestOptions = {}): Request {
  const { headers = {}, rawText, streamChunks } = options;
  const defaultHeaders: Record<string, string> = {
    "content-type": "application/json",
    ...headers,
  };
  if (streamChunks) {
    const stream = new ReadableStream({
      start(controller) {
        for (const chunk of streamChunks) {
          controller.enqueue(chunk);
        }
        controller.close();
      },
    });
    return new Request("http://localhost:3000/api/enquiries", {
      method: "POST",
      headers: defaultHeaders,
      body: stream,
      duplex: "half",
    } as RequestInit);
  }
  return new Request("http://localhost:3000/api/enquiries", {
    method: "POST",
    headers: defaultHeaders,
    body: rawText ?? JSON.stringify(body),
  });
}

function baseHomePayload(overrides: Record<string, unknown> = {}): Record<string, unknown> {
  return {
    id: VALID_UUID,
    name: "Ananya Rao",
    phone: "+91 98765 43210",
    city: "Coimbatore",
    purpose: "Home",
    quantity: 12,
    website: "",
    ...overrides,
  };
}

describe("POST /api/enquiries regression tests", () => {
  let db: ReturnType<typeof createTestD1>;

  beforeEach(() => {
    db = createTestD1();
    testGlobal.__TEST_CF_ENV__ = { DB: db };
  });

  afterEach(() => {
    delete testGlobal.__TEST_CF_ENV__;
    db?.close();
  });

  it("creates all four valid purposes and stores Status=New and UTC timestamp", async () => {
    const r1 = await POST(makeRequest(baseHomePayload({ id: VALID_UUID, quantity: "1" })));
    assert.equal(r1.status, 201);

    const r2 = await POST(
      makeRequest(
        baseHomePayload({
          id: VALID_UUID_2,
          purpose: "Event",
          eventDate: istTodayOffset(0),
          quantity: 1000000,
        }),
      ),
    );
    assert.equal(r2.status, 201);

    const r3 = await POST(
      makeRequest(
        baseHomePayload({
          id: VALID_UUID_3,
          purpose: "Café or hotel",
          company: "Palm Grove",
          frequency: "Weekly",
          phone: "+44 20 7946 0958",
        }),
      ),
    );
    assert.equal(r3.status, 201);

    const r4 = await POST(
      makeRequest(
        baseHomePayload({
          id: VALID_UUID_4,
          purpose: "Retail or distribution",
          company: "Fresh Mart",
          frequency: "Daily",
          notes: "Call before noon",
        }),
      ),
    );
    assert.equal(r4.status, 201);

    assert.equal(db.countRows(), 4);
    for (const row of db.allRows() as Array<Record<string, unknown>>) {
      assert.equal(row.status, "New");
      assert.match(String(row.submitted_utc), /^\d{4}-\d{2}-\d{2}T\d{2}:\d{2}:\d{2}\.\d{3}Z$/);
    }
  });

  it("recomputes IST today at validation time across midnight rollover", async () => {
    const beforeMidnightUtc = new Date("2026-12-25T18:29:59.000Z"); // 2026-12-25 23:59:59 IST
    const afterMidnightUtc = new Date("2026-12-25T18:30:01.000Z"); // 2026-12-26 00:00:01 IST
    assert.equal(getTodayInIST(beforeMidnightUtc), "2026-12-25");
    assert.equal(getTodayInIST(afterMidnightUtc), "2026-12-26");

    let currentNow = beforeMidnightUtc;
    const deps = {
      getDb: () => drizzle(db as unknown as D1Database, { schema }),
      now: () => currentNow,
    };

    const resBefore = await handleEnquiryPost(
      makeRequest(baseHomePayload({ id: VALID_UUID, purpose: "Event", eventDate: "2026-12-25" })),
      deps,
    );
    assert.equal(resBefore.status, 201);

    currentNow = afterMidnightUtc;
    const resAfter = await handleEnquiryPost(
      makeRequest(baseHomePayload({ id: VALID_UUID_2, purpose: "Event", eventDate: "2026-12-25" })),
      deps,
    );
    assert.equal(resAfter.status, 400);
  });

  it("rejects non-JSON parsed MIME types masquerading as application/json", async () => {
    for (const ct of ["text/plain; application/json", "application/json-patch+json", "multipart/form-data", ""]) {
      const res = await POST(
        makeRequest(baseHomePayload(), {
          headers: { "content-type": ct },
        }),
      );
      assert.ok(res.status === 403 || res.status === 415, `Expected 403/415 for content-type=${ct}, got ${res.status}`);
    }
    assert.equal(db.countRows(), 0);
  });

  it("accepts application/json with charset=utf-8", async () => {
    const res = await POST(
      makeRequest(baseHomePayload(), {
        headers: { "content-type": "Application/JSON; charset=utf-8" },
      }),
    );
    assert.equal(res.status, 201);
  });

  it("rejects cross-site submissions with 403", async () => {
    const res = await POST(
      makeRequest(baseHomePayload(), {
        headers: { "sec-fetch-site": "cross-site" },
      }),
    );
    assert.equal(res.status, 403);
    assert.equal(db.countRows(), 0);
  });

  it("enforces exact 8192/8193 byte ceiling including multibyte input and cancels stream", async () => {
    const encoder = new TextEncoder();
    const base = baseHomePayload({ notes: "" });
    const rawBase = JSON.stringify(base);
    const baseBytes = encoder.encode(rawBase).byteLength;

    const exactPad = " ".repeat(8192 - baseBytes);
    const exactBytes = encoder.encode(rawBase + exactPad);
    assert.equal(exactBytes.byteLength, 8192);
    const resOk = await POST(
      makeRequest(null, { streamChunks: [exactBytes.slice(0, 4096), exactBytes.slice(4096)] }),
    );
    assert.equal(resOk.status, 201);

    const prefix = JSON.stringify(baseHomePayload({ id: VALID_UUID_2, notes: "" })).slice(0, -2);
    const suffix = '"}';
    const prefixBytes = encoder.encode(prefix + suffix).byteLength;
    const neededChars = Math.ceil((8193 - prefixBytes) / 3);
    const oversized = encoder.encode(prefix + "₹".repeat(neededChars) + suffix);
    assert.ok(oversized.byteLength >= 8193);
    assert.ok((prefix + "₹".repeat(neededChars) + suffix).length < 8192);

    let cancelled = false;
    const stream = new ReadableStream({
      start(controller) {
        controller.enqueue(oversized.slice(0, 4096));
        controller.enqueue(oversized.slice(4096, 8193));
        controller.enqueue(oversized.slice(8193));
        controller.close();
      },
      cancel() {
        cancelled = true;
      },
    });
    const req = new Request("http://localhost:3000/api/enquiries", {
      method: "POST",
      headers: { "content-type": "application/json" },
      body: stream,
      duplex: "half",
    } as RequestInit);

    const resTooBig = await POST(req);
    assert.equal(resTooBig.status, 413);
    assert.equal(cancelled, true);
    assert.equal(db.countRows(), 1);
  });

  it("rejects malformed JSON and non-object JSON values", async () => {
    for (const rawText of ["{bad", "[]", "null", "123", '"hello"']) {
      const res = await POST(makeRequest(null, { rawText }));
      assert.equal(res.status, 400, `Expected 400 for body=${rawText}`);
    }
    assert.equal(db.countRows(), 0);
  });

  it("rejects boolean quantity=true and fractional/coerced quantities", async () => {
    for (const badQty of [true, false, [5], 1.5, "1.5", "1e2", "0", "-3", "", "1000001", 1000001]) {
      const res = await POST(makeRequest(baseHomePayload({ quantity: badQty })));
      assert.equal(res.status, 400, `Expected 400 for quantity=${JSON.stringify(badQty)}`);
    }
    assert.equal(db.countRows(), 0);
  });

  it("rejects non-empty honeypot, repeated-digit phones, and extra fields", async () => {
    const honeypot = await POST(makeRequest(baseHomePayload({ website: "https://bot.test" })));
    assert.equal(honeypot.status, 400);

    const repeatedPhone = await POST(makeRequest(baseHomePayload({ phone: "9999999999" })));
    assert.equal(repeatedPhone.status, 400);

    const extraField = await POST(makeRequest(baseHomePayload({ admin: true })));
    assert.equal(extraField.status, 400);
    assert.equal(db.countRows(), 0);
  });

  it("rejects irrelevant fields on Home, Event, and trade modes", async () => {
    const homeWithEvent = await POST(
      makeRequest(baseHomePayload({ eventDate: istTodayOffset(1) })),
    );
    assert.equal(homeWithEvent.status, 400);

    const homeWithCompany = await POST(
      makeRequest(baseHomePayload({ company: "Unexpected Co" })),
    );
    assert.equal(homeWithCompany.status, 400);

    const eventWithTrade = await POST(
      makeRequest(
        baseHomePayload({
          id: VALID_UUID_2,
          purpose: "Event",
          eventDate: istTodayOffset(1),
          company: "Palm Resort",
        }),
      ),
    );
    assert.equal(eventWithTrade.status, 400);

    const tradeWithEvent = await POST(
      makeRequest(
        baseHomePayload({
          id: VALID_UUID_2,
          purpose: "Café or hotel",
          company: "Palm Resort",
          frequency: "Weekly",
          eventDate: istTodayOffset(1),
        }),
      ),
    );
    assert.equal(tradeWithEvent.status, 400);
    assert.equal(db.countRows(), 0);
  });

  it("rejects invalid calendar dates and past dates in IST", async () => {
    const fakeDate = await POST(
      makeRequest(baseHomePayload({ purpose: "Event", eventDate: "2027-02-30" })),
    );
    assert.equal(fakeDate.status, 400);

    const pastDate = await POST(
      makeRequest(baseHomePayload({ purpose: "Event", eventDate: istTodayOffset(-1) })),
    );
    assert.equal(pastDate.status, 400);
    assert.equal(db.countRows(), 0);
  });

  it("returns 409 on same UUID with changed business payload without overwriting", async () => {
    const first = await POST(makeRequest(baseHomePayload({ name: "First Customer" })));
    assert.equal(first.status, 201);

    const conflict = await POST(makeRequest(baseHomePayload({ name: "Changed Customer" })));
    assert.equal(conflict.status, 409);
    const body = (await conflict.json()) as { error?: string; reference?: string };
    assert.equal(body.reference, undefined);
    assert.ok(!JSON.stringify(body).includes("First Customer"));

    const [row] = db.allRows() as Array<{ customer_name?: string }>;
    assert.equal(row.customer_name, "First Customer");
    assert.equal(db.countRows(), 1);
  });

  it("handles concurrent identical submissions and normalizes optional notes", async () => {
    const p1 = POST(makeRequest(baseHomePayload({ notes: "" })));
    const p2 = POST(makeRequest(baseHomePayload()));
    const [r1, r2] = await Promise.all([p1, p2]);
    assert.ok([200, 201].includes(r1.status));
    assert.ok([200, 201].includes(r2.status));
    const j1 = (await r1.json()) as { reference?: string };
    const j2 = (await r2.json()) as { reference?: string };
    assert.equal(j1.reference, j2.reference);
    assert.equal(db.countRows(), 1);
  });

  it("returns 429 when rate limiter rejects", async () => {
    testGlobal.__TEST_CF_ENV__!.RATE_LIMITER = {
      async limit() {
        return { success: false };
      },
    };
    const res = await POST(makeRequest(baseHomePayload()));
    assert.equal(res.status, 429);
    assert.equal(db.countRows(), 0);
  });

  it("returns 503 when D1 is unavailable", async () => {
    db.setUnavailable(true);
    const res = await POST(makeRequest(baseHomePayload()));
    assert.equal(res.status, 503);
  });
});
