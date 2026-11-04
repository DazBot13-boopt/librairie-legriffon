"use server";

import { redirect } from "next/navigation";
import { revalidatePath } from "next/cache";
import { prisma } from "@/lib/prisma";
import { requireUser } from "@/lib/auth";
import { startPayment } from "@/lib/payment-flow";
import { getActiveSubscriptionForUser } from "@/lib/subscription";

export type SubscribeState = { message: string } | undefined;

export async function subscribeAction(
  _prevState: SubscribeState,
  formData: FormData,
): Promise<SubscribeState> {
  const user = await requireUser();
  const boxPlanId = String(formData.get("boxPlanId") ?? "");
  if (!boxPlanId) {
    return { message: "Formule introuvable." };
  }

  const existing = await getActiveSubscriptionForUser(user.id);
  if (existing) {
    return { message: "Vous avez déjà un abonnement en cours. Gérez-le depuis votre compte." };
  }

  const boxPlan = await prisma.boxPlan.findUnique({ where: { id: boxPlanId } });
  if (!boxPlan || !boxPlan.isActive) {
    return { message: "Formule introuvable." };
  }

  const subscription = await prisma.subscription.create({
    data: { userId: user.id, boxPlanId: boxPlan.id },
  });

  const payment = await startPayment({
    amountCfa: boxPlan.priceCfa,
    description: `Abonnement box « ${boxPlan.name} »`,
    callbackPath: `/box/confirmation/${subscription.id}`,
    customerEmail: user.email,
    customerFullName: user.name ?? user.email,
    linkTransaction: (transactionId) =>
      prisma.subscription.update({ where: { id: subscription.id }, data: { fedapayTransactionId: transactionId } }),
  });

  if ("errorMessage" in payment) {
    return { message: payment.errorMessage };
  }

  redirect(payment.redirectUrl);
}

export async function renewAction(formData: FormData) {
  const user = await requireUser();
  const subscriptionId = String(formData.get("subscriptionId") ?? "");

  const subscription = await prisma.subscription.findUnique({
    where: { id: subscriptionId },
    include: { boxPlan: true },
  });
  // 404-style silent no-op rather than exposing whether the id exists.
  if (!subscription || subscription.userId !== user.id || subscription.status === "CANCELLED") {
    return;
  }

  const payment = await startPayment({
    amountCfa: subscription.boxPlan.priceCfa,
    description: `Renouvellement box « ${subscription.boxPlan.name} »`,
    callbackPath: `/box/confirmation/${subscription.id}`,
    customerEmail: user.email,
    customerFullName: user.name ?? user.email,
    linkTransaction: (transactionId) =>
      prisma.subscription.update({ where: { id: subscription.id }, data: { fedapayTransactionId: transactionId } }),
  });

  if ("redirectUrl" in payment) {
    redirect(payment.redirectUrl);
  }
}

export async function cancelSubscriptionAction(formData: FormData) {
  const user = await requireUser();
  const subscriptionId = String(formData.get("subscriptionId") ?? "");

  const subscription = await prisma.subscription.findUnique({ where: { id: subscriptionId } });
  if (!subscription || subscription.userId !== user.id) {
    return;
  }

  await prisma.subscription.update({ where: { id: subscriptionId }, data: { status: "CANCELLED" } });
  revalidatePath("/compte");
}
