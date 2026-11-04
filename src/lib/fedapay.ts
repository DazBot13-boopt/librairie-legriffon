import "server-only";

// Minimal FedaPay REST client built directly against the documented API
// (https://docs.fedapay.com) rather than the official `fedapay` npm
// package: that package pins a vulnerable axios range with no fix
// available (CVE chain including SSRF via absolute URL, prototype
// pollution), which the cahier des charges (7.2) explicitly forbids
// shipping. This client uses only `fetch` and `node:crypto`.
//
// IMPORTANT: this integration has been written against FedaPay's public
// API reference and the official SDK's source (to get the exact request/
// response shapes and webhook signing scheme right), but has NOT been
// exercised against FedaPay's real sandbox — this sandbox environment has
// no network access to fedapay.com and no FedaPay account. Treat it as
// ready for a first end-to-end test with real sandbox keys, not as
// already validated (cahier des charges 9: "test de paiement réel Mobile
// Money" is still outstanding).

const BASE_URLS: Record<string, string> = {
  sandbox: "https://sandbox-api.fedapay.com",
  live: "https://api.fedapay.com",
};

function getEnvironment(): string {
  return process.env.FEDAPAY_ENVIRONMENT === "live" ? "live" : "sandbox";
}

function getSecretKey(): string {
  const key = process.env.FEDAPAY_SECRET_KEY;
  if (!key) {
    throw new Error("FEDAPAY_SECRET_KEY n'est pas configuré.");
  }
  return key;
}

export function isFedaPayConfigured(): boolean {
  return Boolean(process.env.FEDAPAY_SECRET_KEY);
}

export class FedaPayError extends Error {
  constructor(
    public readonly status: number,
    public readonly body: unknown,
  ) {
    super(`FedaPay API error (HTTP ${status})`);
  }
}

async function fedapayFetch(path: string, init: RequestInit = {}) {
  const baseUrl = BASE_URLS[getEnvironment()];
  const response = await fetch(`${baseUrl}/v1${path}`, {
    ...init,
    headers: {
      Authorization: `Bearer ${getSecretKey()}`,
      "Content-Type": "application/json",
      Accept: "application/json",
      ...init.headers,
    },
  });

  const body = await response.json().catch(() => null);
  if (!response.ok) {
    throw new FedaPayError(response.status, body);
  }
  return body;
}

export interface FedaPayTransaction {
  id: number;
  status: string;
  amount: number;
  reference: string | null;
}

// The real API wraps a single resource under a `"v1/<resource>"` root key
// (confirmed from the official SDK's test fixtures) — e.g.
// `{ "v1/transaction": { id, status, amount, klass: "v1/transaction", ... } }`.
function unwrapTransaction(body: unknown): FedaPayTransaction {
  const data = (body as Record<string, unknown> | null)?.["v1/transaction"] as
    | Record<string, unknown>
    | undefined;
  if (!data || typeof data.id !== "number" || typeof data.status !== "string") {
    throw new Error("Réponse FedaPay inattendue : transaction absente ou mal formée.");
  }
  return {
    id: data.id,
    status: data.status,
    amount: Number(data.amount),
    reference: typeof data.reference === "string" ? data.reference : null,
  };
}

export interface FedaPayCustomer {
  firstname: string;
  lastname: string;
  email: string;
}

export async function createTransactionWithCheckoutUrl(params: {
  amountCfa: number;
  description: string;
  callbackUrl: string;
  customer: FedaPayCustomer;
}): Promise<{ transactionId: number; checkoutUrl: string }> {
  const createBody = await fedapayFetch("/transactions", {
    method: "POST",
    body: JSON.stringify({
      amount: params.amountCfa,
      currency: { iso: "XOF" },
      description: params.description,
      callback_url: params.callbackUrl,
      customer: params.customer,
    }),
  });
  const transaction = unwrapTransaction(createBody);

  // The token response is NOT wrapped in a "v1/..." envelope (confirmed
  // from the SDK's own tests): `{ token: "...", url: "https://..." }`.
  const tokenBody = (await fedapayFetch(`/transactions/${transaction.id}/token`, {
    method: "POST",
  })) as { url?: unknown } | null;

  if (!tokenBody || typeof tokenBody.url !== "string") {
    throw new Error("Réponse FedaPay inattendue : URL de paiement absente.");
  }

  return { transactionId: transaction.id, checkoutUrl: tokenBody.url };
}

export async function retrieveTransaction(id: number | string): Promise<FedaPayTransaction> {
  const body = await fedapayFetch(`/transactions/${id}`);
  return unwrapTransaction(body);
}

// Statuses taken from the official SDK (Transaction.PAID_STATUS) and
// FedaPay's documented transaction lifecycle.
const PAID_STATUSES = [
  "approved",
  "transferred",
  "refunded",
  "approved_partially_refunded",
  "transferred_partially_refunded",
];
const FAILED_STATUSES = ["declined", "canceled"];

export function mapFedapayStatusToOrderStatus(
  status: string,
): "PAID" | "FAILED" | "PENDING" {
  if (PAID_STATUSES.includes(status)) return "PAID";
  if (FAILED_STATUSES.includes(status)) return "FAILED";
  return "PENDING";
}
