import { test } from "node:test";
import assert from "node:assert/strict";
import { reelFocusScrollY } from "./reel-focus.ts";

const base = { start: 1000, distance: 2000, viewportWidth: 1280, margin: 24 };

test("visible card needs no scroll", () => {
  assert.equal(reelFocusScrollY({ ...base, scrollY: 1000, cardLeft: 100, cardRight: 500 }), null);
});

test("card exactly on the right margin boundary is visible", () => {
  assert.equal(reelFocusScrollY({ ...base, scrollY: 1000, cardLeft: 100, cardRight: 1256 }), null);
});

test("card exactly on the left margin boundary is visible", () => {
  assert.equal(reelFocusScrollY({ ...base, scrollY: 1000, cardLeft: 24, cardRight: 500 }), null);
});

test("card clipped on the right pans forward", () => {
  // natural right = 1500 + 0; need right edge at 1256 -> pan 244
  assert.equal(reelFocusScrollY({ ...base, scrollY: 1000, cardLeft: 1100, cardRight: 1500 }), 1244);
});

test("card clipped on the left pans back", () => {
  // pan now 500; natural left = -100+500 = 400; want left at 24 -> pan 376
  assert.equal(reelFocusScrollY({ ...base, scrollY: 1500, cardLeft: -100, cardRight: 300 }), 1376);
});

test("card clipped on both sides uses the right-clipped formula", () => {
  // pan 500; right branch: 1400+500-1256 = 644 (left branch would give 376)
  assert.equal(reelFocusScrollY({ ...base, scrollY: 1500, cardLeft: -100, cardRight: 1400 }), 1644);
});

test("result is clamped to the pin range", () => {
  assert.equal(reelFocusScrollY({ ...base, scrollY: 1000, cardLeft: 5000, cardRight: 5400 }), 3000);
  assert.equal(reelFocusScrollY({ ...base, scrollY: 1000, cardLeft: -50, cardRight: 300 }), 1000);
});

test("current pan is clamped before use when scrollY is past the end", () => {
  // pan clamps to 2000 (not 3000): -100+2000-24 = 1876 -> 2876
  assert.equal(reelFocusScrollY({ ...base, scrollY: 4000, cardLeft: -100, cardRight: 300 }), 2876);
});

test("current pan is clamped before use when scrollY is before start", () => {
  // pan clamps to 0 (not -500): 1500+0-1256 = 244 -> 1244
  assert.equal(reelFocusScrollY({ ...base, scrollY: 500, cardLeft: 1100, cardRight: 1500 }), 1244);
});
