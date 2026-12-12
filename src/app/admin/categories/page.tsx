import Link from "next/link";
import { requireAdmin } from "@/lib/auth";
import { prisma } from "@/lib/prisma";
import { createCategoryAction, deleteCategoryAction } from "@/app/admin/actions";
import { CategoryForm } from "@/components/admin/category-form";

const SECTION_LABEL: Record<string, string> = {
  LIBRAIRIE: "Librairie",
  DIETETIQUE: "Diététique",
  FOURNITURES: "Fournitures",
};

export default async function AdminCategoriesPage() {
  await requireAdmin();
  const categories = await prisma.category.findMany({
    orderBy: [{ section: "asc" }, { order: "asc" }],
    include: { _count: { select: { products: true } } },
  });

  const sections = ["LIBRAIRIE", "DIETETIQUE", "FOURNITURES"] as const;

  return (
    <div className="mx-auto max-w-3xl px-4 py-10">
      <Link href="/admin" className="text-sm text-bordeaux underline hover:text-brand">
        ← Administration
      </Link>
      <h1 className="mt-2 text-2xl font-semibold text-bordeaux">Catégories</h1>

      <div className="mt-6 grid gap-6">
        {sections.map((section) => (
          <div key={section} className="rounded-lg border border-bordeaux/15 bg-beige p-4">
            <h2 className="font-semibold text-bordeaux">{SECTION_LABEL[section]}</h2>
            <ul className="mt-2 divide-y divide-bordeaux/10 text-sm">
              {categories
                .filter((category) => category.section === section)
                .map((category) => (
                  <li key={category.id} className="flex items-center justify-between py-2">
                    <span>
                      {category.name}
                      <span className="ml-2 text-xs text-foreground/50">
                        {category._count.products} produit{category._count.products > 1 ? "s" : ""}
                      </span>
                    </span>
                    {category._count.products === 0 && (
                      <form action={deleteCategoryAction}>
                        <input type="hidden" name="categoryId" value={category.id} />
                        <button type="submit" className="text-xs text-red-600 hover:underline">
                          Supprimer
                        </button>
                      </form>
                    )}
                  </li>
                ))}
            </ul>
          </div>
        ))}
      </div>

      <div className="mt-8 rounded-lg border border-gold/40 bg-white/60 p-4">
        <h2 className="font-semibold text-bordeaux">Nouvelle catégorie</h2>
        <CategoryForm action={createCategoryAction} />
      </div>
    </div>
  );
}
