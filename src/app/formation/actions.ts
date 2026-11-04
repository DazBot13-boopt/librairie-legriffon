"use server";

import { redirect } from "next/navigation";
import { prisma } from "@/lib/prisma";
import { requireUser } from "@/lib/auth";
import { startPayment } from "@/lib/payment-flow";

export type TrainingRegistrationState = { message: string } | undefined;

export async function registerForTrainingAction(
  _prevState: TrainingRegistrationState,
  formData: FormData,
): Promise<TrainingRegistrationState> {
  const user = await requireUser();
  const trainingId = String(formData.get("trainingId") ?? "");
  if (!trainingId) {
    return { message: "Formation introuvable." };
  }

  const training = await prisma.training.findUnique({ where: { id: trainingId } });
  if (!training || !training.isActive) {
    return { message: "Formation introuvable." };
  }

  let registrationId: string;
  try {
    registrationId = await prisma.$transaction(async (tx) => {
      // Même garde atomique que le stock produit : la place n'est réservée
      // que si la mise à jour affecte une ligne (cahier des charges 7.4).
      const result = await tx.training.updateMany({
        where: { id: training.id, seatsRemaining: { gte: 1 } },
        data: { seatsRemaining: { decrement: 1 } },
      });
      if (result.count === 0) {
        throw new Error("COMPLET");
      }

      const registration = await tx.trainingRegistration.create({
        data: {
          userId: user.id,
          trainingId: training.id,
          pricePaidCfa: training.priceCfa,
        },
      });

      return registration.id;
    });
  } catch (error) {
    if (error instanceof Error && error.message === "COMPLET") {
      return { message: "Cet atelier est complet." };
    }
    if (
      error &&
      typeof error === "object" &&
      "code" in error &&
      (error as { code?: string }).code === "P2002"
    ) {
      return { message: "Vous êtes déjà inscrit·e à cette formation." };
    }
    throw error;
  }

  const payment = await startPayment({
    amountCfa: training.priceCfa,
    description: `Formation « ${training.title} »`,
    callbackPath: `/formation/confirmation/${registrationId}`,
    customerEmail: user.email,
    customerFullName: user.name ?? user.email,
    linkTransaction: (transactionId) =>
      prisma.trainingRegistration.update({
        where: { id: registrationId },
        data: { fedapayTransactionId: transactionId },
      }),
  });

  if ("errorMessage" in payment) {
    return { message: payment.errorMessage };
  }

  redirect(payment.redirectUrl);
}
