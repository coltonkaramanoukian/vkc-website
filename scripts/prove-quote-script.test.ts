import { test } from "node:test";
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { proveQuote } from "./prove-quote.ts";

const pkg = JSON.parse(readFileSync(new URL("../package.json", import.meta.url), "utf8"));

test("proof:quote runs scripts/prove-quote.ts", () => {
  assert.equal(pkg.scripts["proof:quote"], "node scripts/prove-quote.ts");
});

test("proof:quote sits right after proof:diff and the other scripts are kept", () => {
  const keys = Object.keys(pkg.scripts);
  assert.equal(keys.indexOf("proof:quote"), keys.indexOf("proof:diff") + 1);
  assert.equal(pkg.scripts["proof:diff"], "node scripts/proof-diff.ts");
  assert.equal(pkg.scripts["proof:parity"], "node scripts/proof-parity.ts");
});

test("the wired script's function runs and reports ok", () => {
  assert.equal(proveQuote().ok, true);
});
