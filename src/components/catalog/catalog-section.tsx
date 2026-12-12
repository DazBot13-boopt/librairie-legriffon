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

  const heading = filters.category
    ? categories.find((c) => c.slug === filters.category)?.name ?? title
    : title;

  return (
    <div className="mx-auto max-w-6xl px-4 py-14 sm:px-6">
      <p className="kicker">Le catalogue</p>
      <h1 className="mt-3 font-serif text-4xl font-semibold text-brand-deep sm:text-5xl">{heading}</h1>
      <div className="goldrule mt-6" />

      {!filters.category ? (
        // Entrée dans la rubrique : on présente d'abord les catégories.
        <div className="mt-10 grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
          {categories.map((category) => (
            <Link
              key={category.id}
              href={`${basePath}?categorie=${category.slug}`}
              className="mystic-card group flex items-center justify-between p-6"
            >
              <div>
                <h2 className="font-serif text-xl font-semibold text-parchment group-hover:text-brand-deep">
                  {category.name}
                </h2>
                <p className="mt-1 text-sm text-parchment/55">
                  {category.productCount} article{category.productCount > 1 ? "s" : ""}
                </p>
              </div>
              <span aria-hidden="true" className="text-brand transition-transform group-hover:translate-x-1">→</span>
            </Link>
          ))}
        </div>
      ) : (
        <>
          <div className="mt-6">
            <Link href={basePath} className="text-sm text-brand underline-offset-4 hover:text-brand-deep hover:underline">
              ← Toutes les catégories
            </Link>
          </div>

          <div className="mt-5">
            <FilterBar
              basePath={basePath}
              categories={categories}
              filters={filters}
              showAuthorFilter={showAuthorFilter}
            />
          </div>

          {products.length === 0 ? (
            <p className="mt-6 text-parchment/60">Aucun produit ne correspond à ces critères.</p>
          ) : (
            <div className="mt-2 grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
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
