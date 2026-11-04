import "server-only";
import { createHmac, timingSafeEqual } from "node:crypto";

// Re-implements FedaPay's webhook signature scheme (confirmed from the
// official SDK's source, src/Webhook.ts — WebhookSignature): a
// Stripe-style header `t=<unix_ts>,s=<hex_hmac_sha256>`, HMAC-SHA256 over
// `${timestamp}.${rawBody}` using the webhook secret. Done without the
// `fedapay` package itself — see lib/fedapay.ts for why.

const DEFAULT_TOLERANCE_SECONDS = 300;

function parseSignatureHeader(header: string): { timestamp: number; signatures: string[] } | null {
  const result = { timestamp: -1, signatures: [] as string[] };

  for (const part of header.split(",")) {
    const [key, value] = part.split("=");
    if (key === "t" && value) result.timestamp = Number(value);
    if (key === "s" && value) result.signatures.push(value);
  }

  return result.timestamp === -1 ? null : result;
}

function secureCompare(a: string, b: string): boolean {
  const bufA = Buffer.from(a);
  const bufB = Buffer.from(b);
  if (bufA.length !== bufB.length) return false;
  return timingSafeEqual(bufA, bufB);
}

export function verifyFedapayWebhookSignature(
  rawBody: string,
  signatureHeader: string | null,
  secret: string,
  toleranceSeconds = DEFAULT_TOLERANCE_SECONDS,
): boolean {
  if (!signatureHeader) return false;

  const parsed = parseSignatureHeader(signatureHeader);
  if (!parsed || parsed.signatures.length === 0) return false;

  const expected = createHmac("sha256", secret)
    .update(`${parsed.timestamp}.${rawBody}`, "utf8")
    .digest("hex");

  const matches = parsed.signatures.some((signature) => secureCompare(signature, expected));
  if (!matches) return false;

  const ageSeconds = Math.floor(Date.now() / 1000) - parsed.timestamp;
  return ageSeconds <= toleranceSeconds;
}
