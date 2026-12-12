import Link from "next/link";
import { notFound } from "next/navigation";
import { requireAdmin } from "@/lib/auth";
import { prisma } from "@/lib/prisma";
import { formatCfa } from "@/lib/format";
import { updateOrderStatusAction } from "@/app/admin/actions";

const STATUS_LABEL: Record<string, string> = {
  PENDING: "En attente",
  PAID: "Payée",
  FAILED: "Échouée",
  CANCELLED: "Annulée",
};

const STATUS_STYLE: Record<string, string> = {
  PENDING: "bg-amber-100 text-amber-800",
  PAID: "bg-green-100 text-green-800",
  FAILED: "bg-red-100 text-red-700",
  CANCELLED: "bg-gray-200 text-gray-600",
};

const dateFormatter = new Intl.DateTimeFormat("fr-FR", {
  dateStyle: "full",
  timeStyle: "short",
  timeZone: "Africa/Porto-Novo",
});

export default async function AdminOrderDetailPage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  await requireAdmin();
  const { id } = await params;

  const order = await prisma.order.findUnique({
    where: { id },
    include: {
      user: { select: { email: true, name: true } },
      deliveryZone: true,
      items: { include: { product: true } },
    },
  });
  if (!order) notFound();

  return (
    <div className="mx-auto max-w-3xl px-4 py-10">
      <Link href="/admin/commandes" className="text-sm text-bordeaux underline hover:text-brand">
        ← Commandes
      </Link>

      <div className="mt-2 flex flex-wrap items-center justify-between gap-3">
        <h1 className="text-2xl font-semibold text-bordeaux">
          Commande du {dateFormatter.format(order.createdAt)}
        </h1>
        <span className={`rounded-full px-3 py-1 text-sm font-medium ${STATUS_STYLE[order.status]}`}>
          {STATUS_LABEL[order.status]}
        </span>
      </div>

      {/* Changement de statut manuel : indispensable tant que FedaPay n'est
          pas configuré — les commandes restent « en attente » sinon. */}
      <form action={updateOrderStatusAction} className="mt-4 flex flex-wrap items-center gap-2 rounded-lg border border-bordeaux/15 bg-beige p-3 text-sm">
        <input type="hidden" name="orderId" value={order.id} />
        <span className="font-medium">Changer le statut :</span>
        {(["PENDING", "PAID", "FAILED", "CANCELLED"] as const).map((status) => (
          <button
            key={status}
            type="submit"
            name="status"
            value={status}
            disabled={order.status === status}
            className={`rounded-full px-3 py-1 text-xs font-medium ${
              order.status === status
                ? "cursor-default opacity-40 " + STATUS_STYLE[status]
                : STATUS_STYLE[status] + " hover:opacity-80"
            }`}
          >
            {STATUS_LABEL[status]}
          </button>
        ))}
      </form>

      <section className="mt-6 rounded-lg border border-bordeaux/15 p-4">
        <h2 className="font-semibold text-bordeaux">Client et livraison</h2>
        <dl className="mt-2 grid gap-x-6 gap-y-1 text-sm sm:grid-cols-2">
          <div><dt className="text-foreground/50">Nom</dt><dd>{order.recipientName}</dd></div>
          <div><dt className="text-foreground/50">Téléphone</dt><dd>{order.recipientPhone}</dd></div>
          <div><dt className="text-foreground/50">Compte</dt><dd>{order.user.email}</dd></div>
          <div><dt className="text-foreground/50">Adresse</dt><dd>{order.addressLine}, {order.city}</dd></div>
          <div><dt className="text-foreground/50">Zone</dt><dd>{order.deliveryZone.name}</dd></div>
        </dl>
      </section>

      <section className="mt-4 rounded-lg border border-bordeaux/15 p-4">
        <h2 className="font-semibold text-bordeaux">Articles</h2>
        <table className="mt-2 w-full text-sm">
          <thead>
            <tr className="border-b border-bordeaux/15 text-xs uppercase text-foreground/50">
              <th className="py-1 text-left">Produit</th>
              <th className="py-1 text-right">Prix unit.</th>
              <th className="py-1 text-right">Qté</th>
              <th className="py-1 text-right">Total</th>
            </tr>
          </thead>
          <tbody>
            {order.items.map((item) => (
              <tr key={item.id} className="border-b border-bordeaux/10">
                <td className="py-2">{item.product.name}</td>
                <td className="py-2 text-right">{formatCfa(item.unitPriceCfa)}</td>
                <td className="py-2 text-right">{item.quantity}</td>
                <td className="py-2 text-right">{formatCfa(item.unitPriceCfa * item.quantity)}</td>
              </tr>
            ))}
          </tbody>
        </table>
        <dl className="mt-3 space-y-1 text-right text-sm">
          <div><dt className="inline text-foreground/50">Sous-total : </dt><dd className="inline">{formatCfa(order.subtotalCfa)}</dd></div>
          <div><dt className="inline text-foreground/50">Livraison : </dt><dd className="inline">{formatCfa(order.deliveryFeeCfa)}</dd></div>
          <div className="text-base font-semibold"><dt className="inline">Total : </dt><dd className="inline">{formatCfa(order.totalCfa)}</dd></div>
        </dl>
      </section>
    </div>
  );
}
