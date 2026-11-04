import { NextRequest, NextResponse } from "next/server";
import { verifyFedapayWebhookSignature } from "@/lib/fedapay-webhook";
import { retrieveTransaction, mapFedapayStatusToOrderStatus } from "@/lib/fedapay";
import { prisma } from "@/lib/prisma";

// Server-to-server notification from FedaPay (cahier des charges 5, 7.5).
// Never trust the webhook body for the payment status: the signature only
// proves FedaPay sent *something*, so the status used to update the order
// is always re-read from FedaPay's API with our own secret key.
export async function POST(request: NextRequest) {
  const rawBody = await request.text();
  const signature = request.headers.get("x-fedapay-signature");
  const secret = process.env.FEDAPAY_WEBHOOK_SECRET;

  if (!secret) {
    console.error("[fedapay-webhook] FEDAPAY_WEBHOOK_SECRET absent côté serveur");
    return NextResponse.json({ error: "server not configured" }, { status: 500 });
  }

  if (!verifyFedapayWebhookSignature(rawBody, signature, secret)) {
    console.warn("[fedapay-webhook] signature invalide ou absente");
    return NextResponse.json({ error: "invalid signature" }, { status: 400 });
  }

  let payload: unknown;
  try {
    payload = JSON.parse(rawBody);
  } catch {
    return NextResponse.json({ error: "invalid json" }, { status: 400 });
  }

  // La structure exacte de l'évènement webhook n'a pas pu être confirmée
  // en conditions réelles (pas d'accès réseau à FedaPay depuis cet
  // environnement) ; on essaie plusieurs chemins plausibles pour
  // retrouver l'identifiant de transaction plutôt que de se fier à un
  // seul nom de champ.
  const body = payload as Record<string, unknown>;
  const dataField = body.data as Record<string, unknown> | undefined;
  const transactionId =
    (dataField?.object as Record<string, unknown> | undefined)?.id ??
    dataField?.id ??
    (body.entity as Record<string, unknown> | undefined)?.id ??
    (body.object as Record<string, unknown> | undefined)?.id;
  const eventId = typeof body.id === "string" ? body.id : null;

  if (!transactionId) {
    console.warn("[fedapay-webhook] id de transaction introuvable dans le payload", body);
    return NextResponse.json({ received: true });
  }

  const order = await prisma.order.findUnique({
    where: { fedapayTransactionId: String(transactionId) },
  });
  if (!order) {
    // Pas forcément une erreur : webhook de test FedaPay, ou transaction
    // qui ne correspond à aucune commande de cette application.
    return NextResponse.json({ received: true });
  }

  try {
    await prisma.paymentEvent.create({
      data: {
        providerEventId: eventId,
        transactionId: String(transactionId),
        orderId: order.id,
        rawPayload: payload as object,
      },
    });
  } catch (error) {
    if (
      error &&
      typeof error === "object" &&
      "code" in error &&
      (error as { code?: string }).code === "P2002"
    ) {
      // Évènement déjà traité (webhook rejoué par FedaPay) : idempotence.
      return NextResponse.json({ received: true });
    }
    throw error;
  }

  let transaction;
  try {
    transaction = await retrieveTransaction(transactionId as string | number);
  } catch (error) {
    console.error("[fedapay-webhook] échec de la vérification auprès de l'API FedaPay", error);
    // 500 : FedaPay retentera la livraison plus tard. On ne marque jamais
    // une commande payée sans avoir pu la vérifier nous-mêmes.
    return NextResponse.json({ error: "verification failed" }, { status: 500 });
  }

  const newStatus = mapFedapayStatusToOrderStatus(transaction.status);
  if (newStatus !== "PENDING" && order.status !== newStatus) {
    await prisma.order.update({ where: { id: order.id }, data: { status: newStatus } });
  }

  return NextResponse.json({ received: true });
}
