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
  const labelCls = "block text-[11px] font-semibold uppercase tracking-[0.14em] text-parchment/60";

  return (
    <form
      method="get"
      action={basePath}
      className="mb-8 grid gap-4 rounded-xl border border-line bg-surface/60 p-5 sm:grid-cols-2 lg:grid-cols-5"
    >
      <div>
        <label htmlFor="categorie" className={labelCls}>Thème</label>
        <select id="categorie" name="categorie" defaultValue={filters.category ?? ""} className="field-control mt-1.5 text-sm">
          <option value="">Tous</option>
          {categories.map((category) => (
            <option key={category.id} value={category.slug}>{category.name}</option>
          ))}
        </select>
      </div>

      {showAuthorFilter && (
        <div>
          <label htmlFor="auteur" className={labelCls}>Auteur</label>
          <input id="auteur" name="auteur" type="text" defaultValue={filters.author ?? ""} className="field-control mt-1.5 text-sm" />
        </div>
      )}

      <div>
        <label htmlFor="min" className={labelCls}>Prix min (FCFA)</label>
        <input id="min" name="min" type="number" min={0} defaultValue={filters.minPrice ?? ""} className="field-control mt-1.5 text-sm" />
      </div>

      <div>
        <label htmlFor="max" className={labelCls}>Prix max (FCFA)</label>
        <input id="max" name="max" type="number" min={0} defaultValue={filters.maxPrice ?? ""} className="field-control mt-1.5 text-sm" />
      </div>

      <div>
        <label htmlFor="sort" className={labelCls}>Trier par</label>
        <select id="sort" name="sort" defaultValue={filters.sort} className="field-control mt-1.5 text-sm">
          <option value="newest">Nouveautés</option>
          <option value="price-asc">Prix croissant</option>
          <option value="price-desc">Prix décroissant</option>
        </select>
      </div>

      <label className="flex items-center gap-2 text-sm text-parchment/80 sm:col-span-2 lg:col-span-5">
        <input type="checkbox" name="disponible" value="1" defaultChecked={filters.inStockOnly} className="size-4 accent-[#d9b45a]" />
        En stock uniquement
      </label>

      <div className="sm:col-span-2 lg:col-span-5">
        <button type="submit" className="btn-gold px-5 py-2 text-sm">Filtrer</button>
      </div>
    </form>
  );
}
