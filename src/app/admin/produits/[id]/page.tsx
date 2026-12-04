import Link from "next/link";
import { notFound } from "next/navigation";
import { requireAdmin } from "@/lib/auth";
import { prisma } from "@/lib/prisma";
import { updateProductAction } from "@/app/admin/actions";
import { ProductForm } from "@/components/admin/product-form";

export default async function EditProductPage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  await requireAdmin();
  const { id } = await params;
  const [product, categories] = await Promise.all([
    prisma.product.findUnique({
      where: { id },
      include: { image: { select: { productId: true } } },
    }),
    prisma.category.findMany({ orderBy: [{ section: "asc" }, { order: "asc" }] }),
  ]);
  if (!product) notFound();

  const boundAction = updateProductAction.bind(null, product.id);

  return (
    <div className="mx-auto max-w-3xl px-4 py-10">
      <Link href="/admin/produits" className="text-sm text-bordeaux underline hover:text-gold">
        ← Produits
      </Link>
      <h1 className="mt-2 text-2xl font-semibold text-bordeaux">Modifier : {product.name}</h1>
      {product.image && (
        // eslint-disable-next-line @next/next/no-img-element
        <img
          src={`/images/produit/${product.id}`}
          alt=""
          className="mt-4 h-32 w-32 rounded-lg border border-bordeaux/20 object-cover"
        />
      )}
      <ProductForm
        action={boundAction}
        categories={categories}
        submitLabel="Enregistrer les modifications"
        initial={{
          name: product.name,
          description: product.description,
          priceCfa: product.priceCfa,
          stock: product.stock,
          author: product.author ?? "",
          categoryId: product.categoryId,
          isActive: product.isActive,
          hasImage: Boolean(product.image),
        }}
      />
    </div>
  );
}
