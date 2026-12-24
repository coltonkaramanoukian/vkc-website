import { test } from "node:test";
import assert from "node:assert/strict";
import { readFile } from "node:fs/promises";
import { join } from "node:path";

const HEX = /#(?:[0-9a-fA-F]{6})/g;

test("icon.svg and apple-icon.tsx hex values are all in brand/tokens.css before .vkc-negative", async () => {
  const [iconSvg, appleIcon, tokensSrc] = await Promise.all([
    readFile(join(process.cwd(), "src/app/icon.svg"), "utf8"),
    readFile(join(process.cwd(), "src/app/apple-icon.tsx"), "utf8"),
    readFile(join(process.cwd(), "brand/tokens.css"), "utf8"),
  ]);

  const splitIdx = tokensSrc.indexOf(".vkc-negative");
  const tokensBefore = tokensSrc.slice(0, splitIdx);

  const svgHexes = iconSvg.match(HEX) as string[];
  const iconHexes = appleIcon.match(HEX) as string[];
  const tokenHexes = tokensBefore.match(HEX) as string[];

  for (const hex of [...svgHexes, ...iconHexes]) {
    assert.ok(
      tokenHexes.includes(hex),
      `${hex} from icon files not found in brand/tokens.css before .vkc-negative`,
    );
  }
});

test("both icon files contain #f0b323", async () => {
  const [iconSvg, appleIcon] = await Promise.all([
    readFile(join(process.cwd(), "src/app/icon.svg"), "utf8"),
    readFile(join(process.cwd(), "src/app/apple-icon.tsx"), "utf8"),
  ]);

  const svgHexes = iconSvg.match(HEX) as string[];
  const iconHexes = appleIcon.match(HEX) as string[];

  assert.ok(svgHexes.includes("#f0b323"), "#f0b323 must appear in icon.svg");
  assert.ok(iconHexes.includes("#f0b323"), "#f0b323 must appear in apple-icon.tsx");
});

test("neither icon file contains #ffffff", async () => {
  const [iconSvg, appleIcon] = await Promise.all([
    readFile(join(process.cwd(), "src/app/icon.svg"), "utf8"),
    readFile(join(process.cwd(), "src/app/apple-icon.tsx"), "utf8"),
  ]);

  const svgHexes = iconSvg.match(HEX) as string[];
  const iconHexes = appleIcon.match(HEX) as string[];

  assert.ok(!svgHexes.includes("#ffffff"), "#ffffff must not appear in icon.svg");
  assert.ok(!iconHexes.includes("#ffffff"), "#ffffff must not appear in apple-icon.tsx");
});
