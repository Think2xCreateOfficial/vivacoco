import assert from "node:assert/strict";
import { describe, it } from "node:test";
import { easeRange, easeSpin, expSmooth, safeRatio, smoothstep, unit } from "../src/shared/math";
import { parseEnquiryQuantity, validatePhoneValue } from "../src/shared/enquiry";

describe("Shared math and contract helpers", () => {
  it("guards zero and negative travel in safeRatio and easeRange", () => {
    assert.equal(safeRatio(100, 0), 0);
    assert.equal(safeRatio(100, -50), 0);
    assert.equal(safeRatio(Number.NaN, 100), 0);
    assert.equal(safeRatio(50, 100), 0.5);
    assert.equal(safeRatio(150, 100), 1);

    assert.equal(easeRange(0.5, 0.5, 0.5), 1);
    assert.equal(easeRange(0.2, 0.5, 0.5), 0);
    assert.equal(smoothstep(0.5), 0.5);
    assert.equal(unit(-1), 0);
    assert.equal(unit(2), 1);
    assert.equal(easeSpin(0.25), 0);
    assert.equal(easeSpin(0.63), 1);
  });

  it("preserves 65 ms exponential smoothing, large-jump snapping, and reduced motion", () => {
    assert.equal(expSmooth(0.2, 0.8, 16, 65, true), 0.8);
    assert.equal(expSmooth(0.1, 1.5, 16, 65, false), 1.5);
    const step = expSmooth(0, 1, 65, 65, false);
    assert.ok(Math.abs(step - (1 - Math.exp(-1))) < 1e-6);
    assert.equal(expSmooth(0.9995, 1, 16, 65, false), 1);
  });

  it("validates enquiry quantities and phones strictly", () => {
    assert.equal(parseEnquiryQuantity(1), 1);
    assert.equal(parseEnquiryQuantity("1000000"), 1000000);
    assert.equal(parseEnquiryQuantity(true), null);
    assert.equal(parseEnquiryQuantity("1.5"), null);
    assert.equal(parseEnquiryQuantity([5]), null);

    assert.equal(validatePhoneValue("+91 98765 43210"), true);
    assert.equal(validatePhoneValue("+44 20 7946 0958"), true);
    assert.equal(validatePhoneValue("9999999999"), false);
  });
});
