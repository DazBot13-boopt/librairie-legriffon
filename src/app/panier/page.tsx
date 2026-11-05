import Link from "next/link";
import { getCartWithItems } from "@/lib/cart";
import { formatCfa } from "@/lib/format";
import { updateCartItemAction, removeCartItemAction } from "@/app/panier/actions";

export default async function PanierPage() {
  const cart = await getCartWithItems();
  const subtotal = cart.items.reduce(
    (sum, item) => sum + item.product.priceCfa * item.quantity,
    0,
  );

  return (
    <div className="mx-auto max-w-3xl px-4 py-12">
      <h1 className="text-3xl font-semibold text-bordeaux">Mon panier</h1>

      {cart.items.length === 0 ? (
        <p className="mt-6 text-foreground/70">
          Votre panier est vide.{" "}
          <Link href="/librairie" className="text-bordeaux underline">
            Découvrir la librairie
          </Link>
        </p>
      ) : (
        <>
          <ul className="mt-6 divide-y divide-bordeaux/10">
            {cart.items.map((item) => (
              <li key={item.id} className="flex flex-wrap items-center gap-4 py-4">
                <div className="flex-1">
                  <Link
                    href={`/produit/${item.product.slug}`}
                    className="font-medium text-bordeaux"
                  >
                    {item.product.name}
                  </Link>
                  <p className="text-sm text-foreground/60">
                    {formatCfa(item.product.priceCfa)} / unité
                  </p>
                </div>

                <form action={updateCartItemAction} className="flex items-center gap-2">
                  <input type="hidden" name="itemId" value={item.id} />
                  <input
                    type="number"
                    name="quantity"
                    min={1}
                    max={item.product.stock}
                    defaultValue={item.quantity}
                    className="w-16 rounded border border-bordeaux/30 px-2 py-1 text-sm"
                  />
                  <button
                    type="submit"
                    className="rounded border border-bordeaux/30 px-2 py-1 text-xs"
                  >
                    Mettre à jour
                  </button>
                </form>

                <form action={removeCartItemAction}>
                  <input type="hidden" name="itemId" value={item.id} />
                  <button type="submit" className="text-xs text-bordeaux underline">
                    Retirer
                  </button>
                </form>

                <span className="w-24 text-right font-medium">
                  {formatCfa(item.product.priceCfa * item.quantity)}
                </span>
              </li>
            ))}
          </ul>

          <div className="mt-6 flex items-center justify-between border-t border-bordeaux/20 pt-4">
            <span className="text-lg font-semibold">Sous-total</span>
            <span className="text-lg font-semibold">{formatCfa(subtotal)}</span>
          </div>
          <p className="mt-1 text-xs text-foreground/60">
            Frais de livraison calculés à l&apos;étape suivante.
          </p>

          <Link
            href="/commande"
            className="mt-6 inline-block rounded border border-gold bg-bordeaux px-6 py-2.5 font-medium text-gold hover:bg-bordeaux-dark"
          >
            Passer commande
          </Link>
        </>
      )}
    </div>
  );
}
