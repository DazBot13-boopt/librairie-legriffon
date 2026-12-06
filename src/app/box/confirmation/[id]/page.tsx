import { notFound } from "next/navigation";
import Link from "next/link";
import { requireUser } from "@/lib/auth";
import { prisma } from "@/lib/prisma";
import { formatCfa } from "@/lib/format";
import { syncTransactionStatus } from "@/lib/payment-status";

const STATUS_MESSAGE: Record<string, string> = {
  PENDING:
    "Paiement en attente de confirmation. Si vous venez de payer, rechargez cette page dans un instant.",
  ACTIVE: "Abonnement actif. Merci !",
  FAILED: "Le paiement n'a pas abouti. Vous pouvez réessayer depuis votre compte.",
  CANCELLED: "Cet abonnement a été annulé.",
};

const dateFormatter = new Intl.DateTimeFormat("fr-FR", { dateStyle: "long" });

export default async function SubscriptionConfirmationPage(
  props: PageProps<"/box/confirmation/[id]">,
) {
  const user = await requireUser();
  const { id } = await props.params;

  let subscription = await prisma.subscription.findUnique({
    where: { id },
    include: { boxPlan: true },
  });

  if (!subscription || subscription.userId !== user.id) {
    notFound();
  }

  if (subscription.status === "PENDING" && subscription.fedapayTransactionId) {
    await syncTransactionStatus(subscription.fedapayTransactionId);
    subscription = (await prisma.subscription.findUnique({
      where: { id },
      include: { boxPlan: true },
    })) ?? subscription;
  }

  return (
    <div className="mx-auto max-w-2xl px-4 py-12">
      <h1 className="text-3xl font-semibold text-bordeaux">
        Abonnement « {subscription.boxPlan.name} »
      </h1>
      <p className="mt-2 text-sm font-medium">{STATUS_MESSAGE[subscription.status]}</p>

      <dl className="mt-6 space-y-1 text-sm text-foreground/80">
        <div>
          <dt className="inline font-medium">Montant : </dt>
          <dd className="inline">{formatCfa(subscription.boxPlan.priceCfa)}</dd>
        </div>
        {subscription.currentPeriodEnd && (
          <div>
            <dt className="inline font-medium">Accès jusqu&apos;au : </dt>
            <dd className="inline">{dateFormatter.format(subscription.currentPeriodEnd)}</dd>
          </div>
        )}
      </dl>

      <Link href="/compte" className="mt-6 inline-block text-bordeaux underline">
        Gérer mon abonnement
      </Link>
    </div>
  );
}
