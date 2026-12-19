export type Verdict =
  | "sent"
  | "refused"
  | "rate_limited"
  | "email_not_configured"
  | "send_failed"
  | "invalid"
  | "unreachable";

export interface ProveResult {
  verdict: Verdict;
  status: number;
  message: string;
}

const MESSAGES: Record<Verdict, string> = {
  sent: "The server accepted the request; check the inbox of QUOTE_TO_EMAIL for the delivery proof.",
  refused: "Refused: pass confirm and a reply email containing an @ to send a real request.",
  rate_limited: "The server rate-limited the request; wait and try again.",
  email_not_configured: "The server has no email sending configured.",
  send_failed: "The server could not send the email.",
  invalid: "The server rejected the request as invalid.",
  unreachable: "The server could not be reached.",
};

const BY_STATUS: Record<number, Verdict> = {
  200: "sent",
  429: "rate_limited",
  503: "email_not_configured",
  502: "send_failed",
  400: "invalid",
};

function result(verdict: Verdict, status: number): ProveResult {
  return { verdict, status, message: MESSAGES[verdict] };
}

export async function proveQuoteDelivery(
  input: { baseUrl: string; replyEmail: string; confirm: boolean },
  deps: { fetch?: typeof fetch; now?: () => Date } = {},
): Promise<ProveResult> {
  if (input.confirm !== true || !input.replyEmail.includes("@")) return result("refused", 0);
  const doFetch = deps.fetch ?? fetch;
  const now = deps.now ?? (() => new Date());
  const url = `${input.baseUrl.replace(/\/+$/, "")}/api/quote`;
  const body = {
    source: "quote",
    locale: "en",
    company: "Delivery proof",
    name: "Delivery proof",
    email: input.replyEmail,
    service: "unsure",
    notes: `Delivery proof sent at ${now().toISOString()}`,
  };
  try {
    const res = await doFetch(url, {
      method: "POST",
      headers: { "content-type": "application/json" },
      body: JSON.stringify(body),
    });
    return result(BY_STATUS[res.status] ?? "invalid", res.status);
  } catch {
    return result("unreachable", 0);
  }
}
