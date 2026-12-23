import assert from "node:assert/strict";
import { describe, it } from "node:test";
import { validateQuote } from "./validate.ts";

const CONTAINERS = ["hdpe-bottle-1l", "plastic-pail-5g"];

describe("validateQuote short phone in short-mode", () => {
  it('contact "call me maybe" gives errors { contact: "contact" }', () => {
    const result = validateQuote(
      { source: "visit", company: "A", name: "B", contact: "call me maybe", service: "unsure" },
      CONTAINERS,
    );
    assert.ok(!result.ok);
    if (!result.ok) {
      assert.deepEqual(result.errors, { contact: "contact" });
    }
  });

  it('60 digits gives { contact: "length" }', () => {
    const result = validateQuote(
      { source: "visit", company: "A", name: "B", contact: "1".repeat(60), service: "unsure" },
      CONTAINERS,
    );
    assert.ok(!result.ok);
    if (!result.ok) {
      assert.deepEqual(result.errors, { contact: "length" });
    }
  });

  it('full form with phone "abc" gives { phone: "contact" }', () => {
    const result = validateQuote(
      { source: "quote", company: "A", name: "B", email: "a@b.co", phone: "abc", service: "unsure" },
      CONTAINERS,
    );
    assert.ok(!result.ok);
    if (!result.ok) {
      assert.deepEqual(result.errors, { phone: "contact" });
    }
  });

  it('"514-555-0199" is ok', () => {
    const result = validateQuote(
      { source: "quote", company: "A", name: "B", email: "a@b.co", phone: "514-555-0199", service: "unsure" },
      CONTAINERS,
    );
    assert.ok(result.ok);
  });
});
