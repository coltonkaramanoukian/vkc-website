import { test } from "node:test";
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { resolve, dirname } from "node:path";
import { fileURLToPath } from "node:url";

const __dirname = dirname(fileURLToPath(import.meta.url));
const tokensPath = resolve(__dirname, "../../brand/tokens.css");
const css = readFileSync(tokensPath, "utf8");

// Extract the :root block and pull every --vkc-<name>: <hex> pair from it.
const rootBlock = css.match(/:root\s*\{([^]*?)\n\}/);
assert.ok(rootBlock, ":root block exists in brand/tokens.css");

const hexValues = [
  { name: "floor", hex: "#0b0c0e" },
  { name: "label", hex: "#15171b" },
  { name: "ink", hex: "#eeede8" },
  { name: "graphite", hex: "#a1a7b0" },
  { name: "hairline", hex: "#2c3037" },
  { name: "qc", hex: "#f0b323" },
  { name: "on-qc", hex: "#15171a" },
];

test("every --vkc- hex in the :root block of brand/tokens.css is present", () => {
  const rootContent = rootBlock[1];

  for (const { name, hex } of hexValues) {
    const variable = `--vkc-${name}`;
    assert.ok(
      rootContent.includes(variable),
      `${variable} is in the :root block`
    );
    const regex = new RegExp(`${variable}:\\s*(${hex})`);
    assert.ok(
      regex.test(rootContent),
      `${variable} value is ${hex}`
    );
  }
});

test("the seven tokens are exactly the seven --vkc- hex entries in :root", () => {
  const rootContent = rootBlock[1];
  const found = rootContent.match(/--vkc-(floor|label|ink|graphite|hairline|qc|on-qc):/g);
  assert.equal(found?.length, 7, "exactly seven --vkc- hex tokens in :root");
});
