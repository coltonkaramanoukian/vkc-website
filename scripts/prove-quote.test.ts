import { test } from "node:test";
import assert from "node:assert/strict";
import { spawnSync } from "node:child_process";
import { fileURLToPath } from "node:url";
import { proveQuote } from "./prove-quote.ts";

const scriptUrl = new URL("./prove-quote.ts", import.meta.url);
const scriptPath = fileURLToPath(scriptUrl);

test("proveQuote returns exactly the expected object", () => {
  assert.deepStrictEqual(proveQuote(), { script: "prove-quote", ok: true });
});

test("importing the module prints nothing and completes successfully", () => {
  const r = spawnSync(
    process.execPath,
    ["--input-type=module", "-e", `await import(${JSON.stringify(scriptUrl.href)});`],
    { encoding: "utf8" },
  );
  assert.ifError(r.error);
  assert.equal(r.signal, null);
  assert.equal(r.status, 0, r.stderr);
  assert.equal(r.stdout, "");
});

test("running as entry point prints exactly one JSON line and exits with code 0", () => {
  const r = spawnSync(process.execPath, [scriptPath], { encoding: "utf8" });
  assert.ifError(r.error);
  assert.equal(r.stdout, '{"script":"prove-quote","ok":true}\n');
  assert.equal(r.signal, null);
  assert.equal(r.status, 0, r.stderr);
});
