import Link from "next/link";
import { requireUser } from "@/lib/auth";
import { prisma } from "@/lib/prisma";
import { formatCfa } from "@/lib/format";
import { renewAction, cancelSubscriptionAction } from "@/app/box/actions";

const STATUS_LABEL: Record<string, string> = {
  PENDING: "En attente de paiement",
  PAID: "Payée",
  FAILED: "Paiement échoué",
  CANCELLED: "Annulée",
};

const TRAINING_STATUS_LABEL: Record<string, string> = {
  PENDING: "En attente de paiement",
  CONFIRMED: "Confirmée",
  FAILED: "Paiement échoué",
  CANCELLED: "Annulée",
};

const SUBSCRIPTION_STATUS_LABEL: Record<string, string> = {
  PENDING: "En attente de paiement",
  ACTIVE: "Actif",
  FAILED: "Paiement échoué",
  CANCELLED: "Résilié",
};

const dateFormatter = new Intl.DateTimeFormat("fr-FR", { dateStyle: "long" });

export default async function ComptePage() {
  const user = await requireUser();
  const [orders, registrations, subscription] = await Promise.all([
    prisma.order.findMany({ where: { userId: user.id }, orderBy: { createdAt: "desc" } }),
    prisma.trainingRegistration.findMany({
      where: { userId: user.id },
      include: { training: true },
      orderBy: { createdAt: "desc" },
    }),
    prisma.subscription.findFirst({
      where: { userId: user.id },
      include: { boxPlan: true },
      orderBy: { createdAt: "desc" },
    }),
  ]);

  return (
    <div className="mx-auto max-w-2xl px-4 py-16">
      <h1 className="text-3xl font-semibold text-bordeaux">Mon compte</h1>
      <dl className="mt-6 space-y-2 text-foreground/80">
        <div>
          <dt className="inline font-medium">Nom : </dt>
          <dd className="inline">{user.name ?? "—"}</dd>
        </div>
        <div>
          <dt className="inline font-medium">Email : </dt>
          <dd className="inline">{user.email}</dd>
        </div>
        <div>
          <dt className="inline font-medium">Rôle : </dt>
          <dd className="inline">{user.role}</dd>
        </div>
      </dl>

      <h2 className="mt-10 text-xl font-semibold text-bordeaux">Mes commandes</h2>
      {orders.length === 0 ? (
        <p className="mt-2 text-sm text-foreground/60">Aucune commande pour le moment.</p>
      ) : (
        <ul className="mt-4 divide-y divide-bordeaux/10">
          {orders.map((order) => (
            <li key={order.id} className="flex items-center justify-between py-3">
              <div>
                <Link
                  href={`/commande/confirmation/${order.id}`}
                  className="font-medium text-bordeaux underline"
                >
                  Commande n° {order.id.slice(-8).toUpperCase()}
                </Link>
                <p className="text-sm text-foreground/60">
                  {STATUS_LABEL[order.status] ?? order.status} —{" "}
                  {order.createdAt.toLocaleDateString("fr-FR")}
                </p>
              </div>
              <span className="font-medium">{formatCfa(order.totalCfa)}</span>
            </li>
          ))}
        </ul>
      )}

      <h2 className="mt-10 text-xl font-semibold text-bordeaux">Mes formations</h2>
      {registrations.length === 0 ? (
        <p className="mt-2 text-sm text-foreground/60">Aucune inscription pour le moment.</p>
      ) : (
        <ul className="mt-4 divide-y divide-bordeaux/10">
          {registrations.map((registration) => (
            <li key={registration.id} className="flex items-center justify-between py-3">
              <div>
                <Link
                  href={`/formation/confirmation/${registration.id}`}
                  className="font-medium text-bordeaux underline"
                >
                  {registration.training.title}
                </Link>
                <p className="text-sm text-foreground/60">
                  {TRAINING_STATUS_LABEL[registration.status] ?? registration.status}
                </p>
              </div>
              <span className="font-medium">{formatCfa(registration.pricePaidCfa)}</span>
            </li>
          ))}
        </ul>
      )}

      <h2 className="mt-10 text-xl font-semibold text-bordeaux">Mon abonnement box</h2>
      {!subscription ? (
        <p className="mt-2 text-sm text-foreground/60">
          Aucun abonnement.{" "}
          <Link href="/box" className="text-bordeaux underline">
            Découvrir les formules
          </Link>
        </p>
      ) : (
        <div className="mt-4 rounded border border-bordeaux/20 bg-beige p-4">
          <p className="font-medium">{subscription.boxPlan.name}</p>
          <p className="text-sm text-foreground/60">
            {SUBSCRIPTION_STATUS_LABEL[subscription.status] ?? subscription.status}
            {subscription.currentPeriodEnd &&
              ` — accès jusqu'au ${dateFormatter.format(subscription.currentPeriodEnd)}`}
          </p>

          {subscription.status !== "CANCELLED" && (
            <div className="mt-3 flex gap-3">
              <form action={renewAction}>
                <input type="hidden" name="subscriptionId" value={subscription.id} />
                <button type="submit" className="rounded border border-gold bg-bordeaux px-4 py-1.5 text-sm font-medium text-gold hover:bg-bordeaux-dark">
                  Renouveler
                </button>
              </form>
              <form action={cancelSubscriptionAction}>
                <input type="hidden" name="subscriptionId" value={subscription.id} />
                <button type="submit" className="text-sm text-bordeaux underline">
                  Résilier
                </button>
              </form>
            </div>
          )}
        </div>
      )}

      <p className="mt-8 text-sm text-foreground/60">
        Adresses réutilisables arriveront avec une phase ultérieure du projet.
      </p>
    </div>
  );
}
