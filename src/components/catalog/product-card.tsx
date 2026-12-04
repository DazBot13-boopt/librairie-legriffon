import Link from "next/link";
import { formatCfa } from "@/lib/format";
import { AddToCartForm } from "@/components/catalog/add-to-cart-form";
import type { Product } from "@/generated/prisma/client";

export function ProductCard({ product }: { product: Product }) {
  const outOfStock = product.stock <= 0;

  return (
    <div className="flex flex-col rounded-lg border border-bordeaux/20 bg-beige p-4">
      <Link href={`/produit/${product.slug}`} className="flex-1">
        <h3 className="font-semibold text-bordeaux">{product.name}</h3>
        {product.author && (
          <p className="mt-1 text-xs text-foreground/60">{product.author}</p>
        )}
        <p className="mt-2 text-sm text-foreground/70 line-clamp-2">
          {product.description}
        </p>
      </Link>

      <div className="mt-3 flex items-center justify-between">
        <span className="font-medium">{formatCfa(product.priceCfa)}</span>
        {outOfStock ? (
          <span className="text-xs text-foreground/50">Rupture de stock</span>
        ) : (
<AddToCartForm productId={product.id} compact />
        )}
      </div>
    </div>
  );
}
