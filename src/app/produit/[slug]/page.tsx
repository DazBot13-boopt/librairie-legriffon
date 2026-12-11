import { notFound } from "next/navigation";
import Link from "next/link";
import { prisma } from "@/lib/prisma";
import { getProductBySlug } from "@/lib/catalog";
import { formatCfa } from "@/lib/format";
import { addToCartAction } from "@/app/panier/actions";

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

      {product.imageUrl && (
        // eslint-disable-next-line @next/next/no-img-element
        <img
          src={product.imageUrl}
          alt={product.name}
          className="mt-6 w-full max-w-xs rounded-lg object-cover shadow-md"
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
        <form action={addToCartAction} className="mt-6 flex items-center gap-3">
          <input type="hidden" name="productId" value={product.id} />
          <label htmlFor="quantity" className="text-sm">
            Quantité
          </label>
          <input
            id="quantity"
            name="quantity"
            type="number"
            min={1}
            max={product.stock}
            defaultValue={1}
            className="w-20 rounded border border-bordeaux/30 px-2 py-1.5"
          />
          <button
            type="submit"
            className="rounded border border-gold bg-bordeaux px-4 py-2 font-medium text-gold hover:bg-bordeaux-dark"
          >
            Ajouter au panier
          </button>
        </form>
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
