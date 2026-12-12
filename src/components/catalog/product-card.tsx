import Link from "next/link";
import { formatCfa } from "@/lib/format";
import { AddToCartForm } from "@/components/catalog/add-to-cart-form";
import type { Product } from "@/generated/prisma/client";

type ProductWithImage = Product & { image?: { productId: string } | null };

export function ProductCard({ product }: { product: ProductWithImage }) {
  const outOfStock = product.stock <= 0;

  return (
    <div className="mystic-card flex flex-col overflow-hidden">
      {product.image && (
        <Link href={`/produit/${product.slug}`} className="block overflow-hidden">
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img
            src={`/images/produit/${product.id}`}
            alt={product.name}
            className="aspect-[4/3] w-full object-cover opacity-95 transition-opacity hover:opacity-100"
            loading="lazy"
          />
        </Link>
      )}
      <div className="flex flex-1 flex-col p-5">
        <Link href={`/produit/${product.slug}`} className="flex-1">
          <h3 className="font-serif text-lg font-semibold text-parchment">{product.name}</h3>
          {product.author && <p className="mt-0.5 text-xs italic text-parchment/50">{product.author}</p>}
          <p className="mt-2 text-sm leading-relaxed text-parchment/60 line-clamp-2">{product.description}</p>
        </Link>
        <div className="mt-4 flex items-center justify-between border-t border-line/70 pt-3.5">
          <span className="font-serif text-lg font-semibold text-brand">{formatCfa(product.priceCfa)}</span>
          {outOfStock ? (
            <span className="text-xs text-parchment/45">Rupture de stock</span>
          ) : (
            <AddToCartForm productId={product.id} compact />
          )}
        </div>
      </div>
    </div>
  );
}
