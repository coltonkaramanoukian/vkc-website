import assert from "node:assert/strict";
import { describe, it } from "node:test";
import { spawnSync } from "node:child_process";

describe("route-compiles", () => {
  it("tsc --noEmit -p . produces no output line starting with src/", () => {
    const { stdout } = spawnSync(
      process.execPath,
      ["node_modules/typescript/bin/tsc", "--noEmit", "-p", "."],
      { encoding: "utf8" },
    );
    const srcErrors = (stdout ?? "").split("\n").filter((line) => line.startsWith("src/"));
    assert.deepEqual(srcErrors, [], "Expected no TypeScript errors referencing src/ files");
  });
});
