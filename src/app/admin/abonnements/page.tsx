import Link from "next/link";
import { requireAdmin } from "@/lib/auth";
import { prisma } from "@/lib/prisma";
import { formatCfa } from "@/lib/format";
import {
  activateSubscriptionAction,
  cancelSubscriptionAdminAction,
  updateBoxPlanAction,
} from "@/app/admin/actions";

const STATUS_STYLE: Record<string, string> = {
  PENDING: "bg-amber-100 text-amber-800",
  ACTIVE: "bg-green-100 text-green-800",
  FAILED: "bg-red-100 text-red-700",
  CANCELLED: "bg-gray-200 text-gray-600",
};

const STATUS_LABEL: Record<string, string> = {
  PENDING: "En attente",
  ACTIVE: "Actif",
  FAILED: "Échoué",
  CANCELLED: "Annulé",
};

const dateFormatter = new Intl.DateTimeFormat("fr-FR", {
  dateStyle: "short",
  timeZone: "Africa/Porto-Novo",
});

export default async function AdminSubscriptionsPage() {
  await requireAdmin();

  const [subscriptions, boxPlans] = await Promise.all([
    prisma.subscription.findMany({
      include: {
        user: { select: { email: true, name: true } },
        boxPlan: { select: { name: true, priceCfa: true } },
      },
      orderBy: { id: "desc" },
      take: 100,
    }),
    prisma.boxPlan.findMany({ orderBy: { order: "asc" } }),
  ]);

  return (
    <div className="mx-auto max-w-5xl px-4 py-10">
      <Link href="/admin" className="text-sm text-bordeaux underline hover:text-brand">
        ← Administration
      </Link>
      <h1 className="mt-2 text-2xl font-semibold text-bordeaux">Abonnements Box</h1>
      <p className="text-sm text-foreground/60">
        {subscriptions.length} abonnements — activez manuellement ceux payés en
        espèces ou par mobile money hors ligne.
      </p>

      <h2 className="mt-8 text-lg font-semibold text-bordeaux">Formules de la box</h2>
      <p className="text-sm text-foreground/60">
        Modifiez les prix et les formules — les changements sont visibles
        immédiatement sur la page Box du site.
      </p>
      <div className="mt-3 grid gap-4 sm:grid-cols-2">
        {boxPlans.map((plan) => (
          <form
            key={plan.id}
            action={updateBoxPlanAction}
            className="rounded-lg border border-bordeaux/20 bg-beige p-4"
          >
            <input type="hidden" name="planId" value={plan.id} />
            <label className="block text-xs text-foreground/60">
              Nom de la formule
              <input
                name="name"
                defaultValue={plan.name}
                required
                className="mt-1 w-full rounded border border-bordeaux/30 px-2 py-1.5 text-sm"
              />
            </label>
            <div className="mt-2 flex gap-3">
              <label className="flex-1 text-xs text-foreground/60">
                Prix (FCFA)
                <input
                  name="priceCfa"
                  type="number"
                  min={0}
                  defaultValue={plan.priceCfa}
                  required
                  className="mt-1 w-full rounded border border-bordeaux/30 px-2 py-1.5 text-sm"
                />
              </label>
              <label className="w-24 text-xs text-foreground/60">
                Durée (mois)
                <input
                  name="billingPeriodMonths"
                  type="number"
                  min={1}
                  defaultValue={plan.billingPeriodMonths}
                  required
                  className="mt-1 w-full rounded border border-bordeaux/30 px-2 py-1.5 text-sm"
                />
              </label>
            </div>
            <label className="mt-2 block text-xs text-foreground/60">
              Description
              <textarea
                name="description"
                defaultValue={plan.description}
                rows={2}
                className="mt-1 w-full rounded border border-bordeaux/30 px-2 py-1.5 text-sm"
              />
            </label>
            <div className="mt-3 flex items-center justify-between">
              <label className="flex items-center gap-2 text-xs">
                <input type="checkbox" name="isActive" defaultChecked={plan.isActive} />
                Visible sur le site
              </label>
              <button
                type="submit"
                className="rounded border border-gold bg-bordeaux px-3 py-1.5 text-xs font-medium text-brand hover:bg-bordeaux-dark"
              >
                Enregistrer
              </button>
            </div>
          </form>
        ))}
      </div>

      <h2 className="mt-10 text-lg font-semibold text-bordeaux">Abonnements des clients</h2>
      <div className="mt-6 overflow-x-auto">
        <table className="w-full min-w-[720px] text-left text-sm">
          <thead>
            <tr className="border-b border-bordeaux/20 text-xs uppercase text-foreground/50">
              <th className="py-2 pr-3">Client</th>
              <th className="py-2 pr-3">Formule</th>
              <th className="py-2 pr-3">Prix</th>
              <th className="py-2 pr-3">Fin de période</th>
              <th className="py-2 pr-3">Statut</th>
              <th className="py-2 pr-3">Actions</th>
            </tr>
          </thead>
          <tbody>
            {subscriptions.map((sub) => (
              <tr key={sub.id} className="border-b border-bordeaux/10">
                <td className="py-2 pr-3">
                  {sub.user.name ?? sub.user.email}
                  <span className="block text-xs text-foreground/50">{sub.user.email}</span>
                </td>
                <td className="py-2 pr-3">{sub.boxPlan.name}</td>
                <td className="py-2 pr-3 whitespace-nowrap">{formatCfa(sub.boxPlan.priceCfa)}</td>
                <td className="py-2 pr-3 whitespace-nowrap">
                  {sub.currentPeriodEnd ? dateFormatter.format(sub.currentPeriodEnd) : "—"}
                </td>
                <td className="py-2 pr-3">
                  <span className={`rounded-full px-2.5 py-0.5 text-xs font-medium ${STATUS_STYLE[sub.status]}`}>
                    {STATUS_LABEL[sub.status]}
                  </span>
                </td>
                <td className="py-2 pr-3">
                  <div className="flex gap-2">
                    {sub.status !== "ACTIVE" && sub.status !== "CANCELLED" && (
                      <form action={activateSubscriptionAction}>
                        <input type="hidden" name="subscriptionId" value={sub.id} />
                        <button type="submit" className="rounded border border-green-600 px-2 py-0.5 text-xs font-medium text-green-700 hover:bg-green-50">
                          Activer
                        </button>
                      </form>
                    )}
                    {sub.status === "ACTIVE" && (
                      <form action={cancelSubscriptionAdminAction}>
                        <input type="hidden" name="subscriptionId" value={sub.id} />
                        <button type="submit" className="rounded border border-red-400 px-2 py-0.5 text-xs font-medium text-red-600 hover:bg-red-50">
                          Annuler
                        </button>
                      </form>
                    )}
                  </div>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
        {subscriptions.length === 0 && (
          <p className="py-8 text-center text-sm text-foreground/50">Aucun abonnement pour le moment.</p>
        )}
      </div>
    </div>
  );
}
