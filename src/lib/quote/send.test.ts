import assert from "node:assert/strict";
import { describe, it } from "node:test";
import { sendQuoteEmail } from "./send.ts";

const cfg = { from: "VKC <q@example.com>", to: "owner@example.com" };
const base = { subject: "S", text: "T", replyTo: "sam@example.com" };

function fake(result: unknown, calls: Record<string, unknown>[] = []) {
  return {
    calls,
    emails: {
      async send(p: Record<string, unknown>) {
        calls.push(p);
        if (result instanceof Error) throw result;
        return result as { data: { id: string } | null; error: { name: string } | null };
      },
    },
  };
}

describe("sendQuoteEmail", () => {
  it("sends from/to/subject/text/replyTo and returns the id", async () => {
    const c = fake({ data: { id: "abc" }, error: null });
    const r = await sendQuoteEmail(base, cfg, c);
    assert.deepEqual(r, { ok: true, id: "abc" });
    assert.deepEqual(c.calls[0], { from: cfg.from, to: cfg.to, subject: "S", text: "T", replyTo: "sam@example.com" });
  });

  it("omits replyTo when null", async () => {
    const c = fake({ data: { id: "x" }, error: null });
    await sendQuoteEmail({ ...base, replyTo: null }, cfg, c);
    assert.equal("replyTo" in c.calls[0], false);
  });

  it("reports the Resend error name", async () => {
    const r = await sendQuoteEmail(base, cfg, fake({ data: null, error: { name: "validation_error" } }));
    assert.deepEqual(r, { ok: false, reason: "validation_error" });
  });

  it("reports no_data when neither data nor error", async () => {
    const r = await sendQuoteEmail(base, cfg, fake({ data: null, error: null }));
    assert.deepEqual(r, { ok: false, reason: "no_data" });
  });

  it("never throws", async () => {
    const err = new TypeError("boom");
    const r = await sendQuoteEmail(base, cfg, fake(err));
    assert.deepEqual(r, { ok: false, reason: "TypeError" });
  });
});
