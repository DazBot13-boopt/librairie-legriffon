import { NextRequest, NextResponse } from "next/server";
import { verifyFedapayWebhookSignature } from "@/lib/fedapay-webhook";
import { retrieveTransaction, mapFedapayStatusToOrderStatus } from "@/lib/fedapay";
import { activateSubscriptionPeriod } from "@/lib/subscription";
import { prisma } from "@/lib/prisma";

type Subject =
  | { type: "order"; id: string; status: string }
  | { type: "training_registration"; id: string; status: string; trainingId: string }
  | { type: "subscription"; id: string; status: string };

async function findSubject(transactionId: string): Promise<Subject | null> {
  const order = await prisma.order.findUnique({
    where: { fedapayTransactionId: transactionId },
    select: { id: true, status: true },
  });
  if (order) return { type: "order", id: order.id, status: order.status };

  const registration = await prisma.trainingRegistration.findUnique({
    where: { fedapayTransactionId: transactionId },
    select: { id: true, status: true, trainingId: true },
  });
  if (registration) {
    return {
      type: "training_registration",
      id: registration.id,
      status: registration.status,
      trainingId: registration.trainingId,
    };
  }

  const subscription = await prisma.subscription.findUnique({
    where: { fedapayTransactionId: transactionId },
    select: { id: true, status: true },
  });
  if (subscription) return { type: "subscription", id: subscription.id, status: subscription.status };

  return null;
}

async function applyStatus(subject: Subject, newStatus: "PAID" | "FAILED" | "PENDING") {
  if (newStatus === "PENDING") return;

  switch (subject.type) {
    case "order": {
      if (subject.status !== newStatus) {
        await prisma.order.update({ where: { id: subject.id }, data: { status: newStatus } });
      }
      return;
    }
    case "training_registration": {
      const mapped = newStatus === "PAID" ? "CONFIRMED" : "FAILED";
      if (subject.status === mapped) return;

      await prisma.$transaction(async (tx) => {
        await tx.trainingRegistration.update({
          where: { id: subject.id },
          data: { status: mapped },
        });
        if (mapped === "FAILED") {
          // Le paiement n'a pas abouti : la place réservée à l'inscription
          // est relâchée (cahier des charges 7.4 — contrairement au stock
          // produit, la capacité d'un atelier est trop sensible pour
          // laisser une place bloquée par un paiement qui n'arrivera pas).
          await tx.training.update({
            where: { id: subject.trainingId },
            data: { seatsRemaining: { increment: 1 } },
          });
        }
      });
      return;
    }
    case "subscription": {
      if (newStatus === "PAID") {
        await activateSubscriptionPeriod(subject.id);
      } else if (subject.status !== "FAILED") {
        await prisma.subscription.update({ where: { id: subject.id }, data: { status: "FAILED" } });
      }
      return;
    }
  }
}

// Server-to-server notification from FedaPay (cahier des charges 5, 7.5).
// Never trust the webhook body for the payment status: the signature only
// proves FedaPay sent *something*, so the status used to update the order,
// registration or subscription is always re-read from FedaPay's API with
// our own secret key.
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

  const subject = await findSubject(String(transactionId));
  if (!subject) {
    // Pas forcément une erreur : webhook de test FedaPay, ou transaction
    // qui ne correspond à aucun objet de cette application.
    return NextResponse.json({ received: true });
  }

  try {
    await prisma.paymentEvent.create({
      data: {
        providerEventId: eventId,
        transactionId: String(transactionId),
        subjectType: subject.type,
        subjectId: subject.id,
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
    // un paiement confirmé sans avoir pu le vérifier nous-mêmes.
    return NextResponse.json({ error: "verification failed" }, { status: 500 });
  }

  await applyStatus(subject, mapFedapayStatusToOrderStatus(transaction.status));

  return NextResponse.json({ received: true });
}
