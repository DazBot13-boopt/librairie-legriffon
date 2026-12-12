import Link from "next/link";
import { requireAdmin } from "@/lib/auth";
import { prisma } from "@/lib/prisma";
import { formatCfa } from "@/lib/format";
import { toggleProductActiveAction } from "@/app/admin/actions";

export default async function AdminProductsPage(props: PageProps<"/admin/produits">) {
  await requireAdmin();
  const searchParams = await props.searchParams;
  const q = typeof searchParams.q === "string" ? searchParams.q.trim() : "";

  const products = await prisma.product.findMany({
    where: q ? { name: { contains: q, mode: "insensitive" } } : {},
    include: { category: true, image: { select: { productId: true } } },
    orderBy: { createdAt: "desc" },
    take: 100,
  });

  return (
    <div className="mx-auto max-w-5xl px-4 py-10">
      <Link href="/admin" className="text-sm text-bordeaux underline hover:text-brand">
        ← Administration
      </Link>
      <div className="mt-2 flex flex-wrap items-center justify-between gap-3">
        <div>
          <h1 className="text-2xl font-semibold text-bordeaux">Produits</h1>
          <p className="text-sm text-foreground/60">{products.length} affichés</p>
        </div>
        <Link
          href="/admin/produits/nouveau"
          className="rounded-lg border border-gold bg-gold px-4 py-2 text-sm font-semibold text-bordeaux-dark hover:bg-gold/85"
        >
          + Nouveau produit
        </Link>
      </div>

      <form method="get" className="mt-4 flex gap-2">
        <input
          type="search"
          name="q"
          defaultValue={q}
          placeholder="Rechercher un produit…"
          className="w-full max-w-xs rounded border border-bordeaux/30 px-3 py-1.5 text-sm"
        />
        <button type="submit" className="rounded border border-bordeaux px-3 py-1.5 text-sm text-bordeaux">
          Chercher
        </button>
      </form>

      <div className="mt-6 overflow-x-auto">
        <table className="w-full min-w-[640px] text-left text-sm">
          <thead>
            <tr className="border-b border-bordeaux/20 text-xs uppercase text-foreground/50">
              <th className="py-2 pr-3">Image</th>
              <th className="py-2 pr-3">Produit</th>
              <th className="py-2 pr-3">Catégorie</th>
              <th className="py-2 pr-3">Prix</th>
              <th className="py-2 pr-3">Stock</th>
              <th className="py-2 pr-3">Statut</th>
              <th className="py-2 pr-3"></th>
            </tr>
          </thead>
          <tbody>
            {products.map((product) => (
              <tr key={product.id} className="border-b border-bordeaux/10">
                <td className="py-2 pr-3">
                  {product.image ? (
                    // eslint-disable-next-line @next/next/no-img-element
                    <img
                      src={`/images/produit/${product.id}`}
                      alt=""
                      className="h-12 w-12 rounded object-cover"
                    />
                  ) : (
                    <span className="flex h-12 w-12 items-center justify-center rounded bg-bordeaux/10 text-xs text-foreground/40">
                      —
                    </span>
                  )}
                </td>
                <td className="py-2 pr-3">
                  <Link href={`/admin/produits/${product.id}`} className="font-medium text-bordeaux hover:underline">
                    {product.name}
                  </Link>
                </td>
                <td className="py-2 pr-3 text-foreground/70">{product.category.name}</td>
                <td className="py-2 pr-3">{formatCfa(product.priceCfa)}</td>
                <td className="py-2 pr-3">{product.stock}</td>
                <td className="py-2 pr-3">
                  <form action={toggleProductActiveAction}>
                    <input type="hidden" name="productId" value={product.id} />
                    <button
                      type="submit"
                      className={`rounded-full px-2.5 py-0.5 text-xs font-medium ${
                        product.isActive
                          ? "bg-green-100 text-green-800"
                          : "bg-gray-200 text-gray-600"
                      }`}
                      title="Cliquer pour activer/désactiver"
                    >
                      {product.isActive ? "Actif" : "Inactif"}
                    </button>
                  </form>
                </td>
                <td className="py-2 pr-3 text-right">
                  <Link
                    href={`/admin/produits/${product.id}`}
                    className="text-sm text-bordeaux underline hover:text-brand"
                  >
                    Modifier
                  </Link>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
        {products.length === 0 && (
          <p className="py-8 text-center text-sm text-foreground/50">Aucun produit trouvé.</p>
        )}
      </div>
    </div>
  );
}
