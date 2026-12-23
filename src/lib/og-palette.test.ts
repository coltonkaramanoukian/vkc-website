import { test } from "node:test";
import assert from "node:assert/strict";
import { readFile } from "node:fs/promises";
import { join } from "node:path";

const HEX = /#(?:[0-9a-fA-F]{6})/g;

test("og.tsx hex values are all in brand/tokens.css before .vkc-negative", async () => {
  const [ogSrc, tokensSrc] = await Promise.all([
    readFile(join(process.cwd(), "src/lib/og.tsx"), "utf8"),
    readFile(join(process.cwd(), "brand/tokens.css"), "utf8"),
  ]);

  const splitIdx = tokensSrc.indexOf(".vkc-negative");
  const tokensBefore = tokensSrc.slice(0, splitIdx);

  const ogHexes = ogSrc.match(HEX) as string[];
  const tokenHexes = tokensBefore.match(HEX) as string[];

  for (const hex of ogHexes) {
    assert.ok(
      tokenHexes.includes(hex),
      `${hex} from og.tsx not found in brand/tokens.css before .vkc-negative`,
    );
  }
});

test("#f0b323 is used in brand/tokens.css before .vkc-negative", async () => {
  const tokensSrc = await readFile(join(process.cwd(), "brand/tokens.css"), "utf8");
  const splitIdx = tokensSrc.indexOf(".vkc-negative");
  const tokensBefore = tokensSrc.slice(0, splitIdx);

  const tokenHexes = tokensBefore.match(HEX) as string[];
  assert.ok(tokenHexes.includes("#f0b323"), "#f0b323 must appear in tokens.css before .vkc-negative");
});

test("#edeff2 does not appear in brand/tokens.css before .vkc-negative", async () => {
  const tokensSrc = await readFile(join(process.cwd(), "brand/tokens.css"), "utf8");
  const splitIdx = tokensSrc.indexOf(".vkc-negative");
  const tokensBefore = tokensSrc.slice(0, splitIdx);

  const tokenHexes = tokensBefore.match(HEX) as string[];
  assert.ok(
    !tokenHexes.includes("#edeff2"),
    "#edeff2 must not appear in brand/tokens.css before .vkc-negative",
  );
});
