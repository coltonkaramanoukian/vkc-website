import { proveQuoteDelivery } from "./lib/prove-quote.ts";

function flag(argv: string[], name: string, fallback: string): string {
  const i = argv.indexOf(name);
  return i >= 0 && i + 1 < argv.length ? argv[i + 1] : fallback;
}

export function proveQuote(): { script: string; ok: boolean } {
  return { script: "prove-quote", ok: true };
}

export async function runCli(
  argv: string[],
  deps: { prove?: typeof proveQuoteDelivery; log?: (s: string) => void } = {},
): Promise<number> {
  const prove = deps.prove ?? proveQuoteDelivery;
  const log = deps.log ?? console.log;
  const result = await prove({
    baseUrl: flag(argv, "--base", "http://localhost:3000"),
    replyEmail: flag(argv, "--email", ""),
    confirm: argv.includes("--yes"),
  });
  log(result.message);
  return result.verdict === "sent" ? 0 : 1;
}

if (process.argv[1]?.endsWith("prove-quote.ts")) {
  const cliArgs = process.argv.slice(2);
  if (cliArgs.length === 0) {
    console.log(JSON.stringify(proveQuote()));
  } else {
    runCli(cliArgs).then((code) => process.exit(code));
  }
}
