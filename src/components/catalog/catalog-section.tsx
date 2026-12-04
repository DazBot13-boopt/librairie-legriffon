import {
  getCategoriesForSection,
  getProductsForSection,
  parseCatalogFilters,
} from "@/lib/catalog";
import Link from "next/link";
import type { Section } from "@/generated/prisma/client";
import { FilterBar } from "@/components/catalog/filter-bar";
import { ProductCard } from "@/components/catalog/product-card";

export async function CatalogSection({
  section,
  title,
  basePath,
  showAuthorFilter = false,
  searchParams,
}: {
  section: Section;
  title: string;
  basePath: string;
  showAuthorFilter?: boolean;
  searchParams: Record<string, string | string[] | undefined>;
}) {
  const filters = parseCatalogFilters(searchParams);
  const [categories, products] = await Promise.all([
    getCategoriesForSection(section),
    getProductsForSection(section, filters),
  ]);

  return (
    <div className="mx-auto max-w-5xl px-4 py-12">
      <h1 className="text-3xl font-semibold text-bordeaux">
        {filters.category
          ? categories.find((c) => c.slug === filters.category)?.name ?? title
          : title}
      </h1>

      {!filters.category ? (
        // Entrée dans la rubrique : on présente d'abord les catégories plutôt
        // qu'un listing mélangé de tous les produits — chaque catégorie mène
        // à sa propre liste (?categorie=<slug>).
        <div className="mt-8 grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
          {categories.map((category) => (
            <Link
              key={category.id}
              href={`${basePath}?categorie=${category.slug}`}
              className="group rounded-lg border border-bordeaux/25 bg-beige p-5 transition-colors hover:border-gold hover:bg-bordeaux"
            >
              <h2 className="text-lg font-semibold text-bordeaux group-hover:text-gold">
                {category.name}
              </h2>
              <p className="mt-1 text-sm text-foreground/60 group-hover:text-beige/80">
                {category._count.products} article{category._count.products > 1 ? "s" : ""}
              </p>
            </Link>
          ))}
        </div>
      ) : (
        <>
          <div className="mt-6">
            <Link href={basePath} className="text-sm text-bordeaux underline hover:text-gold">
              ← Toutes les catégories
            </Link>
          </div>

          <div className="mt-4">
            <FilterBar
              basePath={basePath}
              categories={categories}
              filters={filters}
              showAuthorFilter={showAuthorFilter}
            />
          </div>

          {products.length === 0 ? (
            <p className="text-foreground/60">Aucun produit ne correspond à ces critères.</p>
          ) : (
            <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
              {products.map((product) => (
                <ProductCard key={product.id} product={product} />
              ))}
            </div>
          )}
        </>
      )}
    </div>
  );
}
