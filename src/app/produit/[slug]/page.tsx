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
    where: { categoryId: product.categoryId, isActive: true, id: { not: product.id } },
    take: 4,
  });

  const outOfStock = product.stock <= 0;

  return (
    <div className="mx-auto max-w-4xl px-4 py-12 sm:px-6">
      <Link
        href={SECTION_PATH[product.category.section] ?? "/"}
        className="text-sm text-brand underline-offset-4 hover:text-brand-deep hover:underline"
      >
        ← {product.category.name}
      </Link>

      <div className="mt-6 grid gap-8 sm:grid-cols-2">
        <div>
          {product.image ? (
            // eslint-disable-next-line @next/next/no-img-element
            <img
              src={`/images/produit/${product.id}`}
              alt={product.name}
              className="w-full rounded-xl border border-gold/20 object-cover shadow-[0_24px_60px_-30px_rgba(217,180,90,0.4)]"
            />
          ) : (
            <div className="aspect-[4/3] w-full rounded-xl border border-line bg-surface" />
          )}
        </div>

        <div>
          <span className="text-[11px] font-semibold uppercase tracking-[0.16em] text-brand/80">{product.category.name}</span>
          <h1 className="mt-2 font-serif text-3xl font-semibold text-brand-deep sm:text-4xl">{product.name}</h1>
          {product.author && <p className="mt-1 font-serif text-lg italic text-parchment/60">{product.author}</p>}

          <div className="mt-5 flex items-center gap-4">
            <span className="font-serif text-3xl font-semibold text-brand">{formatCfa(product.priceCfa)}</span>
            {outOfStock ? (
              <span className="text-sm text-parchment/50">Rupture de stock</span>
            ) : (
              <span className="text-sm text-parchment/60">{product.stock} en stock</span>
            )}
          </div>

          {!outOfStock && (
            <div className="mt-6">
              <AddToCartForm productId={product.id} showQuantity maxStock={product.stock} />
            </div>
          )}
        </div>
      </div>

      <div className="goldrule mt-10" />
      <p className="mt-6 max-w-2xl whitespace-pre-line font-serif text-lg leading-relaxed text-parchment/80">
        {product.description}
      </p>

      {related.length > 0 && (
        <section className="mt-14">
          <h2 className="font-serif text-2xl font-semibold text-brand-deep">Vous pourriez aussi aimer</h2>
          <ul className="mt-5 grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
            {related.map((item) => (
              <li key={item.id}>
                <Link href={`/produit/${item.slug}`} className="mystic-card block p-4">
                  <p className="font-serif font-semibold text-parchment">{item.name}</p>
                  <p className="mt-1 text-sm text-brand">{formatCfa(item.priceCfa)}</p>
                </Link>
              </li>
            ))}
          </ul>
        </section>
      )}
    </div>
  );
}
