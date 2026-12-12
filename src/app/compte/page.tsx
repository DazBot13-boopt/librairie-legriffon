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
    <div className="mx-auto max-w-2xl px-4 py-16 sm:px-6">
      <p className="kicker">Votre espace</p>
      <h1 className="mt-3 font-serif text-4xl font-semibold text-brand-deep sm:text-5xl">Mon compte</h1>

      <dl className="mystic-card mt-7 space-y-2 p-6 text-parchment/80">
        <div><dt className="inline font-medium text-parchment">Nom : </dt><dd className="inline">{user.name ?? "—"}</dd></div>
        <div><dt className="inline font-medium text-parchment">Email : </dt><dd className="inline">{user.email}</dd></div>
        <div><dt className="inline font-medium text-parchment">Rôle : </dt><dd className="inline">{user.role}</dd></div>
      </dl>

      <h2 className="mt-12 font-serif text-2xl font-semibold text-brand-deep">Mes commandes</h2>
      {orders.length === 0 ? (
        <p className="mt-3 text-sm text-parchment/55">Aucune commande pour le moment.</p>
      ) : (
        <ul className="mt-4 divide-y divide-line/70">
          {orders.map((order) => (
            <li key={order.id} className="flex items-center justify-between py-3.5">
              <div>
                <Link href={`/commande/confirmation/${order.id}`} className="font-medium text-parchment underline-offset-4 hover:text-brand-deep hover:underline">
                  Commande n° {order.id.slice(-8).toUpperCase()}
                </Link>
                <p className="text-sm text-parchment/55">
                  {STATUS_LABEL[order.status] ?? order.status} — {order.createdAt.toLocaleDateString("fr-FR")}
                </p>
              </div>
              <span className="font-serif font-semibold text-brand">{formatCfa(order.totalCfa)}</span>
            </li>
          ))}
        </ul>
      )}

      <h2 className="mt-12 font-serif text-2xl font-semibold text-brand-deep">Mes formations</h2>
      {registrations.length === 0 ? (
        <p className="mt-3 text-sm text-parchment/55">Aucune inscription pour le moment.</p>
      ) : (
        <ul className="mt-4 divide-y divide-line/70">
          {registrations.map((registration) => (
            <li key={registration.id} className="flex items-center justify-between py-3.5">
              <div>
                <Link href={`/formation/confirmation/${registration.id}`} className="font-medium text-parchment underline-offset-4 hover:text-brand-deep hover:underline">
                  {registration.training.title}
                </Link>
                <p className="text-sm text-parchment/55">{TRAINING_STATUS_LABEL[registration.status] ?? registration.status}</p>
              </div>
              <span className="font-serif font-semibold text-brand">{formatCfa(registration.pricePaidCfa)}</span>
            </li>
          ))}
        </ul>
      )}

      <h2 className="mt-12 font-serif text-2xl font-semibold text-brand-deep">Mon abonnement box</h2>
      {!subscription ? (
        <p className="mt-3 text-sm text-parchment/55">
          Aucun abonnement.{" "}
          <Link href="/box" className="text-brand underline-offset-4 hover:underline">Découvrir les formules</Link>
        </p>
      ) : (
        <div className="mystic-card mt-4 p-6">
          <p className="font-serif text-lg font-semibold text-brand-deep">{subscription.boxPlan.name}</p>
          <p className="text-sm text-parchment/60">
            {SUBSCRIPTION_STATUS_LABEL[subscription.status] ?? subscription.status}
            {subscription.currentPeriodEnd && ` — accès jusqu'au ${dateFormatter.format(subscription.currentPeriodEnd)}`}
          </p>

          {subscription.status !== "CANCELLED" && (
            <div className="mt-4 flex items-center gap-4">
              <form action={renewAction}>
                <input type="hidden" name="subscriptionId" value={subscription.id} />
                <button type="submit" className="btn-gold px-4 py-2 text-sm">Renouveler</button>
              </form>
              <form action={cancelSubscriptionAction}>
                <input type="hidden" name="subscriptionId" value={subscription.id} />
                <button type="submit" className="text-sm text-parchment/60 underline-offset-4 hover:text-brand-deep hover:underline">Résilier</button>
              </form>
            </div>
          )}
        </div>
      )}

      <p className="mt-10 text-sm text-parchment/50">Adresses réutilisables arriveront avec une phase ultérieure du projet.</p>
    </div>
  );
}
