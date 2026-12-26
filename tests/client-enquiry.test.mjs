import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import path from "node:path";
import { describe, it } from "node:test";
import { fileURLToPath } from "node:url";
import { createAppHarness } from "./helpers/dom-harness.mjs";

const rootDir = fileURLToPath(new URL("..", import.meta.url));
const manifest = JSON.parse(
  readFileSync(path.join(rootDir, "src", "site", "client-manifest.json"), "utf8"),
);
const bundledClientSource = readFileSync(
  path.join(rootDir, "public", manifest.entries.home.replace(/^\//, "")),
  "utf8",
);

function fillOrderAndAdvance(h, { purpose = "Home", city = "Madurai", quantity = "24" } = {}) {
  h.fields.purpose.value = purpose;
  h.form.dispatch("change", { target: h.fields.purpose });
  h.fields.city.value = city;
  h.fields.quantity.value = quantity;
  h.continueQuote.click();
}

function fillContact(h, { name = "Karthik S", phone = "+91 98765 43210", notes = "" } = {}) {
  h.fields.name.value = name;
  h.fields.phone.value = phone;
  h.fields.notes.value = notes;
}

describe("Bundled client lead capture and deferred demo loading", () => {
  it("does not eagerly load /husk.webp on fresh home load far from the demo", () => {
    const h = createAppHarness({
      appSource: bundledClientSource,
      fetchImpl: async () => {
        throw new Error("unexpected fetch");
      },
    });
    assert.equal(h.imageRequests.includes("/husk.webp"), false);
  });

  it("omits inactive fields and locks controls/edits/presets/double-submit while pending", async () => {
    let resolveFetch;
    const calls = [];
    const h = createAppHarness({
      appSource: bundledClientSource,
      fetchImpl(url, init) {
        calls.push({ url, body: JSON.parse(init.body) });
        return new Promise((resolve) => {
          resolveFetch = resolve;
        });
      },
    });

    fillOrderAndAdvance(h);
    fillContact(h);

    const submitPromise = h.form.submit();
    assert.equal(calls.length, 1);
    assert.equal("eventDate" in calls[0].body, false);
    assert.equal("company" in calls[0].body, false);
    assert.equal("frequency" in calls[0].body, false);

    // Double submit while pending should be ignored
    await h.form.submit();
    assert.equal(calls.length, 1);

    // Change order and gallery preset during pending must be blocked/locked
    assert.equal(h.changeOrder.disabled, true);
    h.changeOrder.click();
    assert.equal(h.who.hidden, false);

    h.presetBtns[1].click();
    assert.equal(h.fields.purpose.value, "Home");

    resolveFetch({
      ok: true,
      status: 201,
      headers: new Headers({ "content-type": "application/json" }),
      async json() {
        return { reference: "AABBCCDD" };
      },
    });
    await submitPromise;
    assert.equal(h.thanks.hidden, false);
    assert.equal(h.changeOrder.disabled, false);
  });

  it("handles 409 conflict without losing values and rotates UUID for retry", async () => {
    const calls = [];
    const h = createAppHarness({
      appSource: bundledClientSource,
      fetchImpl(_url, init) {
        calls.push(JSON.parse(init.body));
        return Promise.resolve({
          ok: false,
          status: 409,
          headers: new Headers({ "content-type": "application/json" }),
          async json() {
            return { error: "Conflict" };
          },
        });
      },
    });

    fillOrderAndAdvance(h);
    fillContact(h, { name: "Deepa M" });
    await h.form.submit();

    assert.equal(h.thanks.hidden, true);
    assert.notEqual(h.errorBox.textContent, "");
    assert.equal(h.fields.name.value, "Deepa M");
    assert.equal(h.submitBtn.disabled, false);
    assert.equal(h.changeOrder.disabled, false);

    await h.form.submit();
    assert.equal(calls.length, 2);
    assert.notEqual(calls[0].id, calls[1].id);
  });

  it("handles non-JSON 503 response cleanly, preserves UUID, and clears custom validity on reset", async () => {
    const calls = [];
    let attempt = 0;
    const h = createAppHarness({
      appSource: bundledClientSource,
      fetchImpl(_url, init) {
        attempt += 1;
        calls.push(JSON.parse(init.body));
        if (attempt === 1) {
          return Promise.resolve({
            ok: false,
            status: 503,
            headers: new Headers({ "content-type": "text/html" }),
            async json() {
              throw new SyntaxError("Unexpected token <");
            },
          });
        }
        return Promise.resolve({
          ok: true,
          status: 201,
          headers: new Headers({ "content-type": "application/json" }),
          async json() {
            return { reference: "1234ABCD" };
          },
        });
      },
    });

    fillOrderAndAdvance(h);
    fillContact(h);
    await h.form.submit();
    assert.equal(h.thanks.hidden, true);
    assert.notEqual(h.errorBox.textContent, "");

    await h.form.submit();
    assert.equal(calls[0].id, calls[1].id);
    assert.equal(h.thanks.hidden, false);

    h.fields.phone.setCustomValidity("Enter a valid phone number");
    h.again.click();
    assert.equal(h.fields.phone.validationMessage, "");
    assert.equal(h.doc.activeElement, h.form.querySelector("input:checked"));
  });

  it("handles 429 rate limit, offline, timeout, and never shows success without reference", async () => {
    let mode = "429";
    const calls = [];
    const h = createAppHarness({
      appSource: bundledClientSource,
      fetchImpl(_url, init) {
        calls.push(JSON.parse(init.body));
        if (mode === "429") {
          return Promise.resolve({
            ok: false,
            status: 429,
            headers: new Headers({ "content-type": "application/json" }),
            async json() {
              return { error: "Too many requests" };
            },
          });
        }
        if (mode === "timeout") {
          const err = new Error("Timed out");
          err.name = "TimeoutError";
          return Promise.reject(err);
        }
        return Promise.resolve({
          ok: true,
          status: 200,
          headers: new Headers({ "content-type": "application/json" }),
          async json() {
            return {};
          },
        });
      },
    });

    fillOrderAndAdvance(h);
    fillContact(h);

    await h.form.submit();
    assert.equal(h.thanks.hidden, true);
    assert.notEqual(h.errorBox.textContent, "");

    mode = "timeout";
    await h.form.submit();
    assert.equal(h.thanks.hidden, true);
    assert.equal(calls[0].id, calls[1].id);

    mode = "missing-ref";
    await h.form.submit();
    assert.equal(h.thanks.hidden, true);
    assert.notEqual(h.errorBox.textContent, "");
  });
});
