import Link from "next/link";
import { requireAdmin } from "@/lib/auth";
import { prisma } from "@/lib/prisma";
import { createProductAction } from "@/app/admin/actions";
import { ProductForm } from "@/components/admin/product-form";

export default async function NewProductPage() {
  await requireAdmin();
  const categories = await prisma.category.findMany({ orderBy: [{ section: "asc" }, { order: "asc" }] });

  return (
    <div className="mx-auto max-w-3xl px-4 py-10">
      <Link href="/admin/produits" className="text-sm text-bordeaux underline hover:text-brand">
        ← Produits
      </Link>
      <h1 className="mt-2 text-2xl font-semibold text-bordeaux">Nouveau produit</h1>
      <ProductForm
        action={createProductAction}
        categories={categories}
        submitLabel="Créer le produit"
      />
    </div>
  );
}
