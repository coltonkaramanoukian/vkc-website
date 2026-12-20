import test, { mock } from "node:test";
import assert from "node:assert/strict";
import { spawnSync } from "node:child_process";
import { fileURLToPath } from "node:url";
import { runCli } from "../prove-quote.ts";

const cliPath = fileURLToPath(new URL("../prove-quote.ts", import.meta.url));

function harness(verdict: string) {
  const seen: any[] = [];
  const logs: string[] = [];
  const prove = async (input: any) => {
    seen.push(input);
    return { verdict, status: 0, message: `msg-${verdict}` };
  };
  return { seen, logs, deps: { prove: prove as any, log: (s: string) => logs.push(s) } };
}

test("passes parsed flags and exits 0 on sent", async () => {
  const h = harness("sent");
  const code = await runCli(["--base", "https://x.test", "--email", "a@b.c", "--yes"], h.deps);
  assert.equal(code, 0);
  assert.deepEqual(h.seen[0], { baseUrl: "https://x.test", replyEmail: "a@b.c", confirm: true });
  assert.deepEqual(h.logs, ["msg-sent"]);
});

test("without --yes confirm is false and exit is 1 on refused", async () => {
  const h = harness("refused");
  const code = await runCli(["--base", "https://x.test", "--email", "a@b.c"], h.deps);
  assert.equal(code, 1);
  assert.equal(h.seen[0].confirm, false);
  assert.deepEqual(h.logs, ["msg-refused"]);
});

test("defaults: base is http://localhost:3000 and email is empty string", async () => {
  const h = harness("sent");
  await runCli([], h.deps);
  assert.deepEqual(h.seen[0], { baseUrl: "http://localhost:3000", replyEmail: "", confirm: false });
});

test("log defaults to console.log", async () => {
  const h = harness("sent");
  const spy = mock.method(console, "log", () => {});
  try {
    await runCli([], { prove: h.deps.prove });
    assert.equal(spy.mock.calls.length, 1);
    assert.deepEqual(spy.mock.calls[0].arguments, ["msg-sent"]);
  } finally {
    spy.mock.restore();
  }
});

test("importing the file does not run it", () => {
  const r = spawnSync(
    process.execPath,
    ["--input-type=module", "-e", `await import(${JSON.stringify(cliPath)});`],
    { encoding: "utf8" },
  );
  assert.equal(r.status, 0);
  assert.equal(r.stdout, "");
});

test("when run directly it runs runCli, logs, and exits with its code", () => {
  const r = spawnSync(process.execPath, [cliPath, "--base", "http://127.0.0.1:1"], {
    encoding: "utf8",
  });
  assert.equal(r.status, 1);
  assert.notEqual(r.stdout.trim(), "");
});
