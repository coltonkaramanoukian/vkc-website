import assert from "node:assert/strict";
import { describe, it } from "node:test";
import { readSectionCurrent } from "./store.ts";

// Next types NODE_ENV as read-only; these tests set it.
const env = process.env as Record<string, string | undefined>;

function base64Encode(obj: unknown): string {
  return Buffer.from(JSON.stringify(obj), "utf8").toString("base64");
}

describe("readSectionCurrent", () => {
  it("returns the bundled copy when persistenceMode() is 'none'", async () => {
    const originalToken = process.env.ADMIN_GITHUB_TOKEN;
    const originalRepo = process.env.ADMIN_GITHUB_REPO;
    const originalEnv = process.env.NODE_ENV;
    delete process.env.ADMIN_GITHUB_TOKEN;
    delete process.env.ADMIN_GITHUB_REPO;
    env.NODE_ENV = "production";

    const bundled = { phone: null };
    const result = await readSectionCurrent("contact", bundled);

    assert.deepEqual(result, bundled);

    process.env.ADMIN_GITHUB_TOKEN = originalToken;
    process.env.ADMIN_GITHUB_REPO = originalRepo;
    env.NODE_ENV = originalEnv;
  });

  it("returns persisted data when a 200 response is received", async () => {
    const originalToken = process.env.ADMIN_GITHUB_TOKEN;
    const originalRepo = process.env.ADMIN_GITHUB_REPO;
    const originalEnv = process.env.NODE_ENV;
    process.env.ADMIN_GITHUB_TOKEN = "made-up-token";
    process.env.ADMIN_GITHUB_REPO = "made-up/repo";
    env.NODE_ENV = "production";

    const persisted = { phone: "514-555-0199" };
    const contentBase64 = base64Encode(persisted);

    const originalFetch = globalThis.fetch;
    globalThis.fetch = async () => {
      return {
        ok: true,
        status: 200,
        json: async () => ({ content: contentBase64 }),
      } as Response;
    };

    const result = await readSectionCurrent("contact", { phone: null }) as { phone: string | null };
    assert.equal(result.phone, "514-555-0199");

    globalThis.fetch = originalFetch;
    process.env.ADMIN_GITHUB_TOKEN = originalToken;
    process.env.ADMIN_GITHUB_REPO = originalRepo;
    env.NODE_ENV = originalEnv;
  });

  it("returns the bundled copy on a 500 error", async () => {
    const originalToken = process.env.ADMIN_GITHUB_TOKEN;
    const originalRepo = process.env.ADMIN_GITHUB_REPO;
    const originalEnv = process.env.NODE_ENV;
    process.env.ADMIN_GITHUB_TOKEN = "made-up-token";
    process.env.ADMIN_GITHUB_REPO = "made-up/repo";
    env.NODE_ENV = "production";

    const bundled = { phone: null };

    const originalFetch = globalThis.fetch;
    globalThis.fetch = async () => {
      return {
        ok: false,
        status: 500,
        text: async () => "server error",
      } as Response;
    };

    const result = await readSectionCurrent("contact", bundled) as { phone: null };
    assert.deepEqual(result, bundled);

    globalThis.fetch = originalFetch;
    process.env.ADMIN_GITHUB_TOKEN = originalToken;
    process.env.ADMIN_GITHUB_REPO = originalRepo;
    env.NODE_ENV = originalEnv;
  });
});
