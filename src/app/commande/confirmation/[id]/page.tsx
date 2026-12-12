import { notFound } from "next/navigation";
import Link from "next/link";
import { requireUser } from "@/lib/auth";
import { prisma } from "@/lib/prisma";
import { formatCfa } from "@/lib/format";
import { isFedaPayConfigured } from "@/lib/fedapay";
import { syncTransactionStatus } from "@/lib/payment-status";

const STATUS_MESSAGE: Record<string, string> = {
  PENDING:
    "Paiement en attente de confirmation. Si vous venez de payer, cette page se mettra à jour sous peu — rechargez-la dans un instant.",
  PAID: "Paiement confirmé. Merci pour votre commande !",
  FAILED: "Le paiement n'a pas abouti. Vous pouvez réessayer depuis votre compte.",
  CANCELLED: "Cette commande a été annulée.",
};

export default async function OrderConfirmationPage(
  props: PageProps<"/commande/confirmation/[id]">,
) {
  const user = await requireUser();
  const { id } = await props.params;

  let order = await prisma.order.findUnique({
    where: { id },
    include: { items: true, deliveryZone: true },
  });

  if (!order || order.userId !== user.id) {
    notFound();
  }

  if (order.status === "PENDING" && order.fedapayTransactionId) {
    await syncTransactionStatus(order.fedapayTransactionId);
    order = (await prisma.order.findUnique({
      where: { id },
      include: { items: true, deliveryZone: true },
    })) ?? order;
  }

  return (
    <div className="mx-auto max-w-2xl px-4 py-14 sm:px-6">
      <p className="kicker">Merci</p>
      <h1 className="mt-3 font-serif text-4xl font-semibold text-brand-deep sm:text-5xl">Commande enregistrée</h1>
      <p className="mt-3 text-parchment/70">Commande n° {order.id.slice(-8).toUpperCase()}</p>
      <p className="mt-3 font-serif text-lg italic text-brand-deep">{STATUS_MESSAGE[order.status] ?? order.status}</p>

      <div className="mystic-card mt-7 p-6">
        <ul className="space-y-1.5 text-sm text-parchment/80">
          {order.items.map((item) => (
            <li key={item.id} className="flex justify-between">
              <span>{item.productName} × {item.quantity}</span>
              <span className="tabular-nums text-parchment">{formatCfa(item.lineTotalCfa)}</span>
            </li>
          ))}
        </ul>

        <div className="mt-4 space-y-1.5 border-t border-line pt-4 text-sm text-parchment/80">
          <div className="flex justify-between"><span>Sous-total</span><span className="tabular-nums">{formatCfa(order.subtotalCfa)}</span></div>
          <div className="flex justify-between"><span>Livraison ({order.deliveryZone.name})</span><span className="tabular-nums">{formatCfa(order.deliveryFeeCfa)}</span></div>
          <div className="flex justify-between border-t border-line pt-2 font-serif text-base font-semibold">
            <span className="text-parchment">Total</span><span className="text-brand">{formatCfa(order.totalCfa)}</span>
          </div>
        </div>
      </div>

      {!isFedaPayConfigured() && (
        <p className="mt-6 rounded-lg border border-gold/40 bg-surface p-4 text-sm text-parchment/70">
          Le paiement en ligne (FedaPay) n&apos;est pas configuré sur cet environnement : cette commande reste
          « en attente » jusqu&apos;à ce qu&apos;un paiement soit confirmé manuellement.
        </p>
      )}

      <Link href="/compte" className="mt-7 inline-block text-brand underline-offset-4 hover:text-brand-deep hover:underline">
        Voir mes commandes
      </Link>
    </div>
  );
}
