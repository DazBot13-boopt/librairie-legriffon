import "server-only";
import { createTransactionWithCheckoutUrl, isFedaPayConfigured } from "@/lib/fedapay";

function splitFullName(fullName: string): { firstname: string; lastname: string } {
  const parts = fullName.trim().split(/\s+/);
  const firstname = parts[0] ?? fullName;
  const lastname = parts.slice(1).join(" ") || firstname;
  return { firstname, lastname };
}

/**
 * Shared "pay this thing" flow for orders, training registrations and box
 * subscriptions: creates a FedaPay transaction and hands back where to
 * redirect, or falls back to `callbackPath` directly when FedaPay isn't
 * configured (local dev without real credentials — see .env.example).
 */
export async function startPayment(params: {
  amountCfa: number;
  description: string;
  callbackPath: string;
  customerEmail: string;
  customerFullName: string;
  linkTransaction: (transactionId: string) => Promise<unknown>;
}): Promise<{ redirectUrl: string } | { errorMessage: string }> {
  if (!isFedaPayConfigured()) {
    console.warn(
      "[paiement] FEDAPAY_SECRET_KEY absent : redirection directe sans paiement en ligne (voir .env.example).",
    );
    return { redirectUrl: params.callbackPath };
  }

  try {
    const { firstname, lastname } = splitFullName(params.customerFullName);
    const appUrl = process.env.APP_URL ?? "http://localhost:3000";

    const result = await createTransactionWithCheckoutUrl({
      amountCfa: params.amountCfa,
      description: params.description,
      callbackUrl: `${appUrl}${params.callbackPath}`,
      customer: { firstname, lastname, email: params.customerEmail },
    });

    await params.linkTransaction(String(result.transactionId));

    return { redirectUrl: result.checkoutUrl };
  } catch (error) {
    console.error("[paiement] échec de création de la transaction FedaPay", error);
    return {
      errorMessage:
        "Le paiement en ligne est momentanément indisponible. Réessayez depuis votre compte.",
    };
  }
}
