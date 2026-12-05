import Link from "next/link";
import { requireAdmin } from "@/lib/auth";
import { prisma } from "@/lib/prisma";
import { formatCfa } from "@/lib/format";
import {
  activateSubscriptionAction,
  cancelSubscriptionAdminAction,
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

  const subscriptions = await prisma.subscription.findMany({
    include: {
      user: { select: { email: true, name: true } },
      boxPlan: { select: { name: true, priceCfa: true } },
    },
    orderBy: { id: "desc" },
    take: 100,
  });

  return (
    <div className="mx-auto max-w-5xl px-4 py-10">
      <Link href="/admin" className="text-sm text-bordeaux underline hover:text-gold">
        ← Administration
      </Link>
      <h1 className="mt-2 text-2xl font-semibold text-bordeaux">Abonnements Box</h1>
      <p className="text-sm text-foreground/60">
        {subscriptions.length} abonnements — activez manuellement ceux payés en
        espèces ou par mobile money hors ligne.
      </p>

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
