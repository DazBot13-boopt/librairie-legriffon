import { notFound } from "next/navigation";
import Link from "next/link";
import { prisma } from "@/lib/prisma";
import { getProductBySlug } from "@/lib/catalog";
import { formatCfa } from "@/lib/format";
import { AddToCartForm } from "@/components/catalog/add-to-cart-form";

const SECTION_PATH: Record<string, string> = {
  LIBRAIRIE: "/librairie",
  DIETETIQUE: "/dietetique",
  FOURNITURES: "/fournitures",
};

export default async function ProductPage(props: PageProps<"/produit/[slug]">) {
  const { slug } = await props.params;
  const product = await getProductBySlug(slug);

  if (!product || !product.isActive) {
    notFound();
  }

  const related = await prisma.product.findMany({
    where: {
      categoryId: product.categoryId,
      isActive: true,
      id: { not: product.id },
    },
    take: 4,
  });

  const outOfStock = product.stock <= 0;

  return (
    <div className="mx-auto max-w-3xl px-4 py-12">
      <Link
        href={SECTION_PATH[product.category.section] ?? "/"}
        className="text-sm text-bordeaux underline"
      >
        ← {product.category.name}
      </Link>

      {product.image && (
        // eslint-disable-next-line @next/next/no-img-element
        <img
          src={`/images/produit/${product.id}`}
          alt={product.name}
          className="mt-6 w-full max-w-md rounded-xl border border-bordeaux/15 object-cover"
        />
      )}

      <h1 className="mt-4 text-3xl font-semibold text-bordeaux">{product.name}</h1>
      {product.author && (
        <p className="mt-1 text-foreground/60">{product.author}</p>
      )}
      <p className="mt-4 whitespace-pre-line text-foreground/80">
        {product.description}
      </p>

      <div className="mt-6 flex items-center gap-4">
        <span className="text-2xl font-semibold">{formatCfa(product.priceCfa)}</span>
        {outOfStock ? (
          <span className="text-sm text-foreground/50">Rupture de stock</span>
        ) : (
          <span className="text-sm text-foreground/60">{product.stock} en stock</span>
        )}
      </div>

      {!outOfStock && (
        <div className="mt-6">
          <AddToCartForm productId={product.id} showQuantity maxStock={product.stock} />
        </div>
      )}

      {related.length > 0 && (
        <section className="mt-12">
          <h2 className="text-lg font-semibold text-bordeaux">
            Vous pourriez aussi aimer
          </h2>
          <ul className="mt-4 grid gap-3 sm:grid-cols-2">
            {related.map((item) => (
              <li key={item.id}>
                <Link
                  href={`/produit/${item.slug}`}
                  className="block rounded border border-bordeaux/20 bg-beige p-3 hover:border-gold"
                >
                  <p className="font-medium">{item.name}</p>
                  <p className="text-sm text-foreground/60">
                    {formatCfa(item.priceCfa)}
                  </p>
                </Link>
              </li>
            ))}
          </ul>
        </section>
      )}
    </div>
  );
}
