import Link from "next/link";
import { requireUser } from "@/lib/auth";
import { prisma } from "@/lib/prisma";
import { formatCfa } from "@/lib/format";

const STATUS_LABEL: Record<string, string> = {
  PENDING: "En attente de paiement",
  PAID: "Payée",
  FAILED: "Paiement échoué",
  CANCELLED: "Annulée",
};

export default async function ComptePage() {
  const user = await requireUser();
  const orders = await prisma.order.findMany({
    where: { userId: user.id },
    orderBy: { createdAt: "desc" },
  });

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

      <p className="mt-8 text-sm text-foreground/60">
        Adresses réutilisables, accès aux formations et gestion des box
        arriveront avec les phases correspondantes du projet.
      </p>
    </div>
  );
}
