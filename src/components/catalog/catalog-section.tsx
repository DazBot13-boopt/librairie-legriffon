import {
  getCategoriesForSection,
  getProductsForSection,
  parseCatalogFilters,
} from "@/lib/catalog";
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
      <h1 className="text-3xl font-semibold text-bordeaux">{title}</h1>

      <div className="mt-8">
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
    </div>
  );
}
