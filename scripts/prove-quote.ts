import { fileURLToPath } from "node:url";

export function proveQuote(): { script: string; ok: boolean } {
  return { script: "prove-quote", ok: true };
}

if (process.argv[1] === fileURLToPath(import.meta.url)) {
  console.log(JSON.stringify(proveQuote()));
}
