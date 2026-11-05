import type { Category } from "@/generated/prisma/client";
import type { CatalogFilters } from "@/lib/catalog";

export function FilterBar({
  basePath,
  categories,
  filters,
  showAuthorFilter,
}: {
  basePath: string;
  categories: Category[];
  filters: CatalogFilters;
  showAuthorFilter: boolean;
}) {
  return (
    <form
      method="get"
      action={basePath}
      className="mb-8 grid gap-3 rounded-lg border border-bordeaux/20 bg-beige p-4 sm:grid-cols-2 lg:grid-cols-5"
    >
      <div>
        <label htmlFor="categorie" className="block text-xs font-medium">
          Thème
        </label>
        <select
          id="categorie"
          name="categorie"
          defaultValue={filters.category ?? ""}
          className="mt-1 w-full rounded border border-bordeaux/30 px-2 py-1.5 text-sm"
        >
          <option value="">Tous</option>
          {categories.map((category) => (
            <option key={category.id} value={category.slug}>
              {category.name}
            </option>
          ))}
        </select>
      </div>

      {showAuthorFilter && (
        <div>
          <label htmlFor="auteur" className="block text-xs font-medium">
            Auteur
          </label>
          <input
            id="auteur"
            name="auteur"
            type="text"
            defaultValue={filters.author ?? ""}
            className="mt-1 w-full rounded border border-bordeaux/30 px-2 py-1.5 text-sm"
          />
        </div>
      )}

      <div>
        <label htmlFor="min" className="block text-xs font-medium">
          Prix min (FCFA)
        </label>
        <input
          id="min"
          name="min"
          type="number"
          min={0}
          defaultValue={filters.minPrice ?? ""}
          className="mt-1 w-full rounded border border-bordeaux/30 px-2 py-1.5 text-sm"
        />
      </div>

      <div>
        <label htmlFor="max" className="block text-xs font-medium">
          Prix max (FCFA)
        </label>
        <input
          id="max"
          name="max"
          type="number"
          min={0}
          defaultValue={filters.maxPrice ?? ""}
          className="mt-1 w-full rounded border border-bordeaux/30 px-2 py-1.5 text-sm"
        />
      </div>

      <div>
        <label htmlFor="sort" className="block text-xs font-medium">
          Trier par
        </label>
        <select
          id="sort"
          name="sort"
          defaultValue={filters.sort}
          className="mt-1 w-full rounded border border-bordeaux/30 px-2 py-1.5 text-sm"
        >
          <option value="newest">Nouveautés</option>
          <option value="price-asc">Prix croissant</option>
          <option value="price-desc">Prix décroissant</option>
        </select>
      </div>

      <label className="flex items-center gap-2 text-sm sm:col-span-2 lg:col-span-5">
        <input
          type="checkbox"
          name="disponible"
          value="1"
          defaultChecked={filters.inStockOnly}
        />
        En stock uniquement
      </label>

      <div className="sm:col-span-2 lg:col-span-5">
        <button
          type="submit"
          className="rounded border border-gold bg-bordeaux px-4 py-1.5 text-sm font-medium text-gold hover:bg-bordeaux-dark"
        >
          Filtrer
        </button>
      </div>
    </form>
  );
}
