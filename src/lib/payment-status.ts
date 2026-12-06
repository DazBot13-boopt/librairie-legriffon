import "server-only";
import { retrieveTransaction, mapFedapayStatusToOrderStatus } from "@/lib/fedapay";
import { activateSubscriptionPeriod } from "@/lib/subscription";
import { prisma } from "@/lib/prisma";

export type PaymentSubject =
  | { type: "order"; id: string; status: string }
  | { type: "training_registration"; id: string; status: string; trainingId: string }
  | { type: "subscription"; id: string; status: string };

export async function findSubject(transactionId: string): Promise<PaymentSubject | null> {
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

export async function applyStatus(subject: PaymentSubject, newStatus: "PAID" | "FAILED" | "PENDING") {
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

/**
 * Vérification active du statut d'une transaction auprès de l'API FedaPay,
 * puis application au bon objet (commande, inscription, abonnement).
 *
 * Complément indispensable au webhook : tant que le compte FedaPay n'est
 * pas vérifié, les webhooks ne peuvent pas être créés — c'est cet appel,
 * fait au retour du client sur la page de confirmation, qui confirme le
 * paiement. Il reste utile ensuite en filet de sécurité si un webhook se
 * perd.
 */
export async function syncTransactionStatus(transactionId: string): Promise<void> {
  const subject = await findSubject(transactionId);
  if (!subject) return;

  try {
    const transaction = await retrieveTransaction(transactionId);
    await applyStatus(subject, mapFedapayStatusToOrderStatus(transaction.status));
  } catch (error) {
    console.error("[paiement] échec de la vérification active FedaPay", error);
  }
}
