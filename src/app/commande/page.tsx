import { redirect } from "next/navigation";
import { requireUser } from "@/lib/auth";
import { getCartWithItems } from "@/lib/cart";
import { prisma } from "@/lib/prisma";
import { formatCfa } from "@/lib/format";
import { CheckoutForm } from "@/components/checkout/checkout-form";

export default async function CommandePage() {
  await requireUser();

  const cart = await getCartWithItems();
  if (cart.items.length === 0) {
    redirect("/panier");
  }

  const deliveryZones = await prisma.deliveryZone.findMany({ orderBy: { order: "asc" } });
  const subtotal = cart.items.reduce(
    (sum, item) => sum + item.product.priceCfa * item.quantity,
    0,
  );

  return (
    <div className="mx-auto max-w-3xl px-4 py-14 sm:px-6">
      <p className="kicker">Dernière étape</p>
      <h1 className="mt-3 font-serif text-4xl font-semibold text-brand-deep sm:text-5xl">Passer commande</h1>

      <section className="mystic-card mt-8 p-6">
        <h2 className="font-serif text-lg font-semibold text-brand-deep">Récapitulatif</h2>
        <ul className="mt-3 space-y-1.5 text-sm text-parchment/80">
          {cart.items.map((item) => (
            <li key={item.id} className="flex justify-between">
              <span>{item.product.name} × {item.quantity}</span>
              <span className="tabular-nums text-parchment">{formatCfa(item.product.priceCfa * item.quantity)}</span>
            </li>
          ))}
        </ul>
        <div className="mt-3 flex justify-between border-t border-line pt-3 font-serif font-semibold">
          <span className="text-parchment">Sous-total</span>
          <span className="text-brand">{formatCfa(subtotal)}</span>
        </div>
      </section>

      <div className="mt-8">
        <CheckoutForm deliveryZones={deliveryZones} />
      </div>
    </div>
  );
}
