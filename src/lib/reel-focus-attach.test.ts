import test from "node:test";
import assert from "node:assert/strict";
import { attachReelFocus } from "./reel-focus.ts";

function setup(opts: { wide?: boolean; inside?: boolean; withTrigger?: boolean } = {}) {
  const { wide = true, inside = true, withTrigger = true } = opts;
  const section = { id: "section" };
  const reel = { scrollWidth: 3000 };
  const card = { getBoundingClientRect: () => ({ left: 800, right: 1100 }) };
  const listeners: Record<string, (e: unknown) => void> = {};
  const removed: string[] = [];
  const calls: unknown[][] = [];
  const doc = {
    addEventListener: (n: string, f: (e: unknown) => void) => { listeners[n] = f; },
    removeEventListener: (n: string, f: (e: unknown) => void) => { if (listeners[n] === f) { removed.push(n); delete listeners[n]; } },
    querySelector: (s: string) => (s === "#fill" ? section : s === "#fill .reel" ? reel : null),
  };
  const win = { innerWidth: 1000, scrollY: 500, matchMedia: (q: string) => ({ matches: wide && q === "(min-width: 900px)" }) };
  const ScrollTrigger = { getAll: () => (withTrigger ? [{ trigger: {}, start: 0 }, { trigger: section, start: 100 }] : []) };
  const lenis = { scrollTo: (...a: unknown[]) => { calls.push(a); } };
  const target = { closest: (s: string) => (inside && s === "#fill .reel-card" ? card : null) };
  const detach = attachReelFocus({ doc, win, ScrollTrigger, lenis } as never);
  return { listeners, removed, calls, detach, target };
}

test("focusin on a card pans the reel through lenis", () => {
  const s = setup();
  s.listeners.focusin({ target: s.target });
  assert.deepEqual(s.calls, [[624, { duration: 0.6 }]]);
});
test("narrow screens, outside targets and a missing trigger do nothing", () => {
  for (const o of [{ wide: false }, { inside: false }, { withTrigger: false }]) {
    const s = setup(o);
    s.listeners.focusin({ target: s.target });
    assert.equal(s.calls.length, 0);
  }
});
test("the returned function removes the listener", () => {
  const s = setup();
  s.detach();
  assert.deepEqual(s.removed, ["focusin"]);
  assert.equal(s.listeners.focusin, undefined);
});
