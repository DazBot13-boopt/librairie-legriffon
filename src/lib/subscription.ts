import "server-only";
import { prisma } from "@/lib/prisma";

/**
 * Add `months` to `date`, clamping the day of month instead of rolling
 * over (31 Jan + 1 month → 28/29 Feb, not 2/3 Mar).
 */
export function addMonthsClamped(date: Date, months: number): Date {
  const year = date.getFullYear();
  const month = date.getMonth();
  const day = date.getDate();

  const targetMonthIndex = month + months;
  const lastDayOfTargetMonth = new Date(year, targetMonthIndex + 1, 0).getDate();
  const clampedDay = Math.min(day, lastDayOfTargetMonth);

  const result = new Date(date.getTime());
  result.setFullYear(year, targetMonthIndex, clampedDay);
  return result;
}

export async function getActiveSubscriptionForUser(userId: string) {
  return prisma.subscription.findFirst({
    where: { userId, status: { in: ["PENDING", "ACTIVE"] } },
    include: { boxPlan: true },
    orderBy: { createdAt: "desc" },
  });
}

/**
 * Applies a confirmed FedaPay payment to a subscription: starts the first
 * period, or extends the current one on renewal. Paiement récurrent
 * automatique non confirmé techniquement avec FedaPay (cahier des charges
 * 7.5) — chaque période est payée par un geste explicite de
 * l'utilisateur (voir src/app/box/actions.ts), jamais prélevée seule.
 */
export async function activateSubscriptionPeriod(subscriptionId: string) {
  const subscription = await prisma.subscription.findUniqueOrThrow({
    where: { id: subscriptionId },
    include: { boxPlan: true },
  });

  const now = new Date();
  const periodStart =
    subscription.currentPeriodEnd && subscription.currentPeriodEnd > now
      ? subscription.currentPeriodEnd
      : now;
  const periodEnd = addMonthsClamped(periodStart, subscription.boxPlan.billingPeriodMonths);

  await prisma.subscription.update({
    where: { id: subscriptionId },
    data: {
      status: "ACTIVE",
      currentPeriodStart: subscription.currentPeriodStart ?? now,
      currentPeriodEnd: periodEnd,
    },
  });
}
