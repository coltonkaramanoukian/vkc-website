import test from "node:test";
import assert from "node:assert/strict";
import { proveQuoteDelivery } from "./prove-quote.ts";

const NOW = () => new Date("2026-01-02T03:04:05.000Z");
function fake(status: number) {
  const calls: { url: string; init: any }[] = [];
  const fetch = async (url: any, init: any) => {
    calls.push({ url: String(url), init });
    return { status } as Response;
  };
  return { calls, fetch: fetch as any };
}

test("refuses without confirm and never fetches", async () => {
  const f = fake(200);
  const r = await proveQuoteDelivery({ baseUrl: "http://x", replyEmail: "a@b.c", confirm: false }, { fetch: f.fetch, now: NOW });
  assert.equal(r.verdict, "refused");
  assert.equal(r.status, 0);
  assert.equal(f.calls.length, 0);
});

test("refuses an email without @", async () => {
  const f = fake(200);
  const r = await proveQuoteDelivery({ baseUrl: "http://x", replyEmail: "nope", confirm: true }, { fetch: f.fetch, now: NOW });
  assert.equal(r.verdict, "refused");
  assert.equal(f.calls.length, 0);
});

test("posts the right body to the stripped url", async () => {
  const f = fake(200);
  const r = await proveQuoteDelivery({ baseUrl: "http://x///", replyEmail: "a@b.c", confirm: true }, { fetch: f.fetch, now: NOW });
  assert.equal(r.verdict, "sent");
  assert.equal(r.status, 200);
  assert.match(r.message, /QUOTE_TO_EMAIL/);
  assert.equal(f.calls[0].url, "http://x/api/quote");
  assert.equal(f.calls[0].init.method, "POST");
  const body = JSON.parse(f.calls[0].init.body);
  assert.equal(body.source, "quote");
  assert.equal(body.locale, "en");
  assert.equal(body.company, "Delivery proof");
  assert.equal(body.name, "Delivery proof");
  assert.equal(body.email, "a@b.c");
  assert.equal(body.service, "unsure");
  assert.ok(body.notes.includes("2026-01-02T03:04:05.000Z"));
  assert.equal("website" in body, false);
});

test("maps statuses", async () => {
  const map: Record<number, string> = { 429: "rate_limited", 503: "email_not_configured", 502: "send_failed", 400: "invalid" };
  for (const [code, verdict] of Object.entries(map)) {
    const f = fake(Number(code));
    const r = await proveQuoteDelivery({ baseUrl: "http://x", replyEmail: "a@b.c", confirm: true }, { fetch: f.fetch, now: NOW });
    assert.equal(r.verdict, verdict);
    assert.equal(r.status, Number(code));
    assert.ok(r.message.length > 0);
  }
});

test("a throwing fetch is unreachable", async () => {
  const r = await proveQuoteDelivery(
    { baseUrl: "http://x", replyEmail: "a@b.c", confirm: true },
    { fetch: (async () => { throw new Error("down"); }) as any, now: NOW },
  );
  assert.equal(r.verdict, "unreachable");
  assert.equal(r.status, 0);
});
