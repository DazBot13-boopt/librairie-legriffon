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
    <div className="mx-auto max-w-3xl px-4 py-14 sm:px-6">
      <p className="kicker">Votre sélection</p>
      <h1 className="mt-3 font-serif text-4xl font-semibold text-brand-deep sm:text-5xl">Mon panier</h1>
      <div className="goldrule mt-6" />

      {cart.items.length === 0 ? (
        <p className="mt-8 text-parchment/70">
          Votre panier est vide.{" "}
          <Link href="/librairie" className="text-brand underline-offset-4 hover:underline">
            Découvrir la librairie
          </Link>
        </p>
      ) : (
        <>
          <ul className="mt-8 divide-y divide-line/70">
            {cart.items.map((item) => (
              <li key={item.id} className="flex flex-wrap items-center gap-4 py-5">
                <div className="flex-1">
                  <Link href={`/produit/${item.product.slug}`} className="font-serif text-lg font-semibold text-parchment hover:text-brand-deep">
                    {item.product.name}
                  </Link>
                  <p className="text-sm text-parchment/55">{formatCfa(item.product.priceCfa)} / unité</p>
                </div>

                <form action={updateCartItemAction} className="flex items-center gap-2">
                  <input type="hidden" name="itemId" value={item.id} />
                  <input
                    type="number"
                    name="quantity"
                    min={1}
                    max={item.product.stock}
                    defaultValue={item.quantity}
                    className="field-control w-16 py-1.5 text-sm"
                  />
                  <button type="submit" className="btn-ghost px-3 py-1.5 text-xs">Mettre à jour</button>
                </form>

                <form action={removeCartItemAction}>
                  <input type="hidden" name="itemId" value={item.id} />
                  <button type="submit" className="text-xs text-parchment/60 underline-offset-4 hover:text-brand-deep hover:underline">Retirer</button>
                </form>

                <span className="w-24 text-right font-serif text-lg font-semibold text-brand">
                  {formatCfa(item.product.priceCfa * item.quantity)}
                </span>
              </li>
            ))}
          </ul>

          <div className="mt-8 flex items-center justify-between border-t border-line pt-5">
            <span className="font-serif text-xl font-semibold text-parchment">Sous-total</span>
            <span className="font-serif text-xl font-semibold text-brand">{formatCfa(subtotal)}</span>
          </div>
          <p className="mt-1 text-xs text-parchment/55">Frais de livraison calculés à l&apos;étape suivante.</p>

          <Link href="/commande" className="btn-gold mt-8 px-7 py-3 text-sm">
            Passer commande <span aria-hidden="true">→</span>
          </Link>
        </>
      )}
    </div>
  );
}
