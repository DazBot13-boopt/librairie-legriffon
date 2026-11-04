import { prisma } from "@/lib/prisma";
import { formatCfa } from "@/lib/format";
import { SubscribeForm } from "@/components/box/subscribe-form";

export default async function BoxPage() {
  const plans = await prisma.boxPlan.findMany({
    where: { isActive: true },
    orderBy: { order: "asc" },
  });

  return (
    <div className="mx-auto max-w-4xl px-4 py-12">
      <h1 className="text-3xl font-semibold text-bordeaux">Box Le Griffon</h1>
      <p className="mt-2 text-foreground/70">
        Chaque mois : un livre, une pierre et une bougie thématique, choisis
        pour accompagner votre pratique.
      </p>

      <div className="mt-8 grid gap-6 sm:grid-cols-3">
        {plans.map((plan) => (
          <div
            key={plan.id}
            className="flex flex-col rounded-lg border border-bordeaux/20 bg-beige p-6"
          >
            <h2 className="text-xl font-semibold text-bordeaux">{plan.name}</h2>
            <p className="mt-2 flex-1 text-sm text-foreground/70">{plan.description}</p>
            <p className="mt-4 text-2xl font-semibold">{formatCfa(plan.priceCfa)}</p>
            <p className="text-xs text-foreground/60">
              tous les {plan.billingPeriodMonths}{" "}
              {plan.billingPeriodMonths > 1 ? "mois" : "mois"}
            </p>
            <div className="mt-4">
              <SubscribeForm boxPlanId={plan.id} />
            </div>
          </div>
        ))}
      </div>

      <p className="mt-8 text-sm text-foreground/60">
        Le renouvellement se fait manuellement depuis votre compte (le
        prélèvement automatique n&apos;est pas encore confirmé techniquement
        avec notre prestataire de paiement) : vous recevrez l&apos;accès à
        chaque nouvelle période après chaque paiement.
      </p>
    </div>
  );
}
