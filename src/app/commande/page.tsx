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
    <div className="mx-auto max-w-3xl px-4 py-12">
      <h1 className="text-3xl font-semibold text-bordeaux">Passer commande</h1>

      <section className="mt-6 rounded-lg border border-bordeaux/20 bg-beige p-4">
        <h2 className="font-semibold">Récapitulatif</h2>
        <ul className="mt-2 space-y-1 text-sm">
          {cart.items.map((item) => (
            <li key={item.id} className="flex justify-between">
              <span>
                {item.product.name} × {item.quantity}
              </span>
              <span>{formatCfa(item.product.priceCfa * item.quantity)}</span>
            </li>
          ))}
        </ul>
        <div className="mt-2 flex justify-between border-t border-bordeaux/20 pt-2 font-medium">
          <span>Sous-total</span>
          <span>{formatCfa(subtotal)}</span>
        </div>
      </section>

      <div className="mt-8">
        <CheckoutForm deliveryZones={deliveryZones} />
      </div>
    </div>
  );
}
