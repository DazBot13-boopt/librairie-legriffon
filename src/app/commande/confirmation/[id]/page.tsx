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

  // 404 plutôt que 403 : ne pas confirmer à un utilisateur qu'une commande
  // existe si elle ne lui appartient pas (IDOR, cahier des charges 7.4).
  if (!order || order.userId !== user.id) {
    notFound();
  }

  // Vérification active du paiement au retour du client : indispensable
  // tant que le webhook FedaPay n'est pas en place (compte non vérifié),
  // filet de sécurité ensuite.
  if (order.status === "PENDING" && order.fedapayTransactionId) {
    await syncTransactionStatus(order.fedapayTransactionId);
    order = (await prisma.order.findUnique({
      where: { id },
      include: { items: true, deliveryZone: true },
    })) ?? order;
  }

  return (
    <div className="mx-auto max-w-2xl px-4 py-12">
      <h1 className="text-3xl font-semibold text-bordeaux">Commande enregistrée</h1>
      <p className="mt-2 text-foreground/70">
        Commande n° {order.id.slice(-8).toUpperCase()}
      </p>
      <p className="mt-2 text-sm font-medium">
        {STATUS_MESSAGE[order.status] ?? order.status}
      </p>

      <ul className="mt-6 space-y-1 text-sm">
        {order.items.map((item) => (
          <li key={item.id} className="flex justify-between">
            <span>
              {item.productName} × {item.quantity}
            </span>
            <span>{formatCfa(item.lineTotalCfa)}</span>
          </li>
        ))}
      </ul>

      <div className="mt-4 space-y-1 border-t border-bordeaux/20 pt-4 text-sm">
        <div className="flex justify-between">
          <span>Sous-total</span>
          <span>{formatCfa(order.subtotalCfa)}</span>
        </div>
        <div className="flex justify-between">
          <span>Livraison ({order.deliveryZone.name})</span>
          <span>{formatCfa(order.deliveryFeeCfa)}</span>
        </div>
        <div className="flex justify-between text-base font-semibold">
          <span>Total</span>
          <span>{formatCfa(order.totalCfa)}</span>
        </div>
      </div>

      {!isFedaPayConfigured() && (
        <p className="mt-6 rounded border border-gold/50 bg-beige p-4 text-sm text-foreground/70">
          Le paiement en ligne (FedaPay) n&apos;est pas configuré sur cet
          environnement : cette commande reste « en attente » jusqu&apos;à
          ce qu&apos;un paiement soit confirmé manuellement.
        </p>
      )}

      <Link href="/compte" className="mt-6 inline-block text-bordeaux underline">
        Voir mes commandes
      </Link>
    </div>
  );
}
