import "server-only";
import { prisma } from "@/lib/prisma";
import type { Section } from "@/generated/prisma/client";

export interface CatalogFilters {
  category?: string;
  author?: string;
  minPrice?: number;
  maxPrice?: number;
  inStockOnly?: boolean;
  sort?: "newest" | "price-asc" | "price-desc";
}

export function parseCatalogFilters(
  searchParams: Record<string, string | string[] | undefined>,
): CatalogFilters {
  const get = (key: string) => {
    const value = searchParams[key];
    return Array.isArray(value) ? value[0] : value;
  };

  const minPrice = get("min") ? Number(get("min")) : undefined;
  const maxPrice = get("max") ? Number(get("max")) : undefined;
  const sort = get("sort");

  return {
    category: get("categorie") || undefined,
    author: get("auteur") || undefined,
    minPrice: Number.isFinite(minPrice) ? minPrice : undefined,
    maxPrice: Number.isFinite(maxPrice) ? maxPrice : undefined,
    inStockOnly: get("disponible") === "1",
    sort: sort === "price-asc" || sort === "price-desc" ? sort : "newest",
  };
}

export async function getCategoriesForSection(section: Section) {
  const [categories, counts] = await Promise.all([
    prisma.category.findMany({
      where: { section },
      orderBy: { order: "asc" },
    }),
    prisma.product.groupBy({
      by: ["categoryId"],
      where: { isActive: true, category: { section } },
      _count: { _all: true },
    }),
  ]);
  const countByCategory = new Map(
    counts.map((count) => [count.categoryId, count._count._all]),
  );
  return categories.map((category) => ({
    ...category,
    productCount: countByCategory.get(category.id) ?? 0,
  }));
}

export async function getProductsForSection(
  section: Section,
  filters: CatalogFilters,
) {
  const orderBy =
    filters.sort === "price-asc"
      ? { priceCfa: "asc" as const }
      : filters.sort === "price-desc"
        ? { priceCfa: "desc" as const }
        : { createdAt: "desc" as const };

  const priceCfa: { gte?: number; lte?: number } = {};
  if (filters.minPrice !== undefined) priceCfa.gte = filters.minPrice;
  if (filters.maxPrice !== undefined) priceCfa.lte = filters.maxPrice;

  return prisma.product.findMany({
    where: {
      isActive: true,
      category: {
        section,
        ...(filters.category ? { slug: filters.category } : {}),
      },
      ...(filters.author
        ? { author: { contains: filters.author, mode: "insensitive" } }
        : {}),
      ...(Object.keys(priceCfa).length > 0 ? { priceCfa } : {}),
      ...(filters.inStockOnly ? { stock: { gt: 0 } } : {}),
    },
    include: { category: true, image: { select: { productId: true } } },
    orderBy,
  });
}

export async function getProductBySlug(slug: string) {
  return prisma.product.findUnique({
    where: { slug },
    include: { category: true, image: { select: { productId: true } } },
  });
}
