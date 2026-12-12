import Link from "next/link";
import { requireAdmin } from "@/lib/auth";
import { prisma } from "@/lib/prisma";
import { formatCfa } from "@/lib/format";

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
  dateStyle: "short",
  timeStyle: "short",
  timeZone: "Africa/Porto-Novo",
});

export default async function AdminOrdersPage() {
  await requireAdmin();

  const orders = await prisma.order.findMany({
    include: {
      user: { select: { email: true, name: true } },
      deliveryZone: true,
      _count: { select: { items: true } },
    },
    orderBy: { createdAt: "desc" },
    take: 100,
  });

  return (
    <div className="mx-auto max-w-5xl px-4 py-10">
      <Link href="/admin" className="text-sm text-bordeaux underline hover:text-brand">
        ← Administration
      </Link>
      <h1 className="mt-2 text-2xl font-semibold text-bordeaux">Commandes</h1>
      <p className="text-sm text-foreground/60">{orders.length} commandes</p>

      <div className="mt-6 overflow-x-auto">
        <table className="w-full min-w-[700px] text-left text-sm">
          <thead>
            <tr className="border-b border-bordeaux/20 text-xs uppercase text-foreground/50">
              <th className="py-2 pr-3">Date</th>
              <th className="py-2 pr-3">Client</th>
              <th className="py-2 pr-3">Téléphone</th>
              <th className="py-2 pr-3">Ville</th>
              <th className="py-2 pr-3">Articles</th>
              <th className="py-2 pr-3">Total</th>
              <th className="py-2 pr-3">Statut</th>
              <th className="py-2 pr-3"></th>
            </tr>
          </thead>
          <tbody>
            {orders.map((order) => (
              <tr key={order.id} className="border-b border-bordeaux/10">
                <td className="py-2 pr-3 whitespace-nowrap">
                  {dateFormatter.format(order.createdAt)}
                </td>
                <td className="py-2 pr-3">
                  {order.recipientName}
                  <span className="block text-xs text-foreground/50">{order.user.email}</span>
                </td>
                <td className="py-2 pr-3 whitespace-nowrap">{order.recipientPhone}</td>
                <td className="py-2 pr-3">{order.city}</td>
                <td className="py-2 pr-3">{order._count.items}</td>
                <td className="py-2 pr-3 whitespace-nowrap">{formatCfa(order.totalCfa)}</td>
                <td className="py-2 pr-3">
                  <span className={`rounded-full px-2.5 py-0.5 text-xs font-medium ${STATUS_STYLE[order.status]}`}>
                    {STATUS_LABEL[order.status]}
                  </span>
                </td>
                <td className="py-2 pr-3 text-right">
                  <Link href={`/admin/commandes/${order.id}`} className="text-bordeaux underline hover:text-brand">
                    Détail
                  </Link>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
        {orders.length === 0 && (
          <p className="py-8 text-center text-sm text-foreground/50">Aucune commande pour le moment.</p>
        )}
      </div>
    </div>
  );
}
