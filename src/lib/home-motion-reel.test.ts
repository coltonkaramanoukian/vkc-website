import test from "node:test";
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { attachReelFocus } from "./reel-focus.ts";

const homeMotion = readFileSync(new URL("../components/home-motion.tsx", import.meta.url), "utf8");

test("HomeMotion imports attachReelFocus from @/lib/reel-focus", () => {
  assert.match(homeMotion, /import \{ attachReelFocus \} from "@\/lib\/reel-focus"/);
});

test("HomeMotion attaches reel focus after the click listener and detaches it in cleanup", () => {
  const clickAt = homeMotion.indexOf('document.addEventListener("click", onAnchor)');
  const attachAt = homeMotion.indexOf(
    "const detachReel = attachReelFocus({ doc: document, win: window, ScrollTrigger, lenis })",
  );
  assert.ok(clickAt >= 0);
  assert.ok(attachAt > clickAt);
  const cleanupAt = homeMotion.indexOf("cleanup = () => {", attachAt);
  assert.ok(cleanupAt > attachAt);
  const cleanup = homeMotion.slice(cleanupAt, homeMotion.indexOf("};", cleanupAt));
  assert.match(cleanup, /detachReel\(\)/);
});

function setup() {
  const section = { id: "section" };
  const reel = { scrollWidth: 3000 };
  const card = { getBoundingClientRect: () => ({ left: 800, right: 1100 }) };
  const listeners: Record<string, (e: unknown) => void> = {};
  const removed: string[] = [];
  const calls: unknown[][] = [];
  const doc = {
    addEventListener: (n: string, f: (e: unknown) => void) => {
      listeners[n] = f;
    },
    removeEventListener: (n: string, f: (e: unknown) => void) => {
      if (listeners[n] === f) {
        removed.push(n);
        delete listeners[n];
      }
    },
    querySelector: (s: string) => (s === "#fill" ? section : s === "#fill .reel" ? reel : null),
  };
  const win = {
    innerWidth: 1000,
    scrollY: 500,
    matchMedia: (q: string) => ({ matches: q === "(min-width: 900px)" }),
  };
  const ScrollTrigger = { getAll: () => [{ trigger: {}, start: 0 }, { trigger: section, start: 100 }] };
  const lenis = {
    scrollTo: (...a: unknown[]) => {
      calls.push(a);
    },
  };
  const target = { closest: (s: string) => (s === "#fill .reel-card" ? card : null) };
  const detachReel = attachReelFocus({ doc, win, ScrollTrigger, lenis } as never);
  return { listeners, removed, calls, detachReel, target };
}

test("focusin on a card pans the reel through lenis.scrollTo", () => {
  const s = setup();
  s.listeners.focusin({ target: s.target });
  assert.deepEqual(s.calls, [[624, { duration: 0.6 }]]);
});

test("the returned function removes the focusin listener", () => {
  const s = setup();
  s.detachReel();
  assert.deepEqual(s.removed, ["focusin"]);
  assert.equal(s.listeners.focusin, undefined);
});
