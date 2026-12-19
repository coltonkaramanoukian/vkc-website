import type { QuoteEmail } from "./email.ts";

export interface SendClient {
  emails: {
    send(payload: Record<string, unknown> & { from: string; to: string; subject: string; text: string }): Promise<{
      data: { id: string } | null;
      error: { name: string } | null;
    }>;
  };
}

export type SendResult = { ok: true; id: string } | { ok: false; reason: string };

/** Send the quote email through a Resend-shaped client. Never throws. */
export async function sendQuoteEmail(
  email: QuoteEmail,
  cfg: { from: string; to: string },
  client: SendClient,
): Promise<SendResult> {
  try {
    const { data, error } = await client.emails.send({
      from: cfg.from,
      to: cfg.to,
      subject: email.subject,
      text: email.text,
      ...(email.replyTo ? { replyTo: email.replyTo } : {}),
    });
    if (error || !data) return { ok: false, reason: error?.name ?? "no_data" };
    return { ok: true, id: data.id };
  } catch (error) {
    return { ok: false, reason: error instanceof Error ? error.name : "unknown" };
  }
}
