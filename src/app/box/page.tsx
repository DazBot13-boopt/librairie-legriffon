import { prisma } from "@/lib/prisma";
import { formatCfa } from "@/lib/format";
import { SubscribeForm } from "@/components/box/subscribe-form";

export default async function BoxPage() {
  const plans = await prisma.boxPlan.findMany({
    where: { isActive: true },
    orderBy: { order: "asc" },
  });

  return (
    <div className="mx-auto max-w-5xl px-4 py-14 sm:px-6">
      <p className="kicker">Abonnement</p>
      <h1 className="mt-3 font-serif text-4xl font-semibold text-brand-deep sm:text-5xl">La Box Le Griffon</h1>
      <p className="mt-4 max-w-2xl font-serif text-lg italic leading-relaxed text-parchment/70">
        Chaque mois : un livre, une pierre et une bougie thématique, choisis pour accompagner votre pratique.
      </p>
      <div className="goldrule mt-6" />

      <div className="mt-10 grid gap-6 sm:grid-cols-3">
        {plans.map((plan) => (
          <div key={plan.id} className="mystic-card flex flex-col p-7 text-center">
            <h2 className="font-serif text-xl font-semibold text-brand-deep">{plan.name}</h2>
            <p className="mt-2 flex-1 text-sm text-parchment/65">{plan.description}</p>
            <p className="mt-5 font-serif text-3xl font-semibold text-brand">{formatCfa(plan.priceCfa)}</p>
            <p className="text-xs text-parchment/50">
              tous les {plan.billingPeriodMonths} {plan.billingPeriodMonths > 1 ? "mois" : "mois"}
            </p>
            <div className="mt-5">
              <SubscribeForm boxPlanId={plan.id} />
            </div>
          </div>
        ))}
      </div>

      <p className="mt-10 max-w-2xl text-sm leading-relaxed text-parchment/55">
        Le renouvellement se fait manuellement depuis votre compte (le prélèvement automatique n&apos;est pas
        encore confirmé techniquement avec notre prestataire de paiement) : vous recevrez l&apos;accès à chaque
        nouvelle période après chaque paiement.
      </p>
    </div>
  );
}
