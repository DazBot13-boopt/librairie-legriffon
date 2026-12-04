"use server";

import { revalidatePath } from "next/cache";
import { redirect } from "next/navigation";
import sharp from "sharp";
import { prisma } from "@/lib/prisma";
import { requireAdmin } from "@/lib/auth";
import type { Section } from "@/generated/prisma/client";

function slugify(text: string): string {
  return text
    .normalize("NFD")
    .replace(/[̀-ͯ]/g, "")
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/(^-|-$)/g, "")
    .slice(0, 60);
}

async function uniqueProductSlug(base: string, excludeId?: string) {
  let slug = base;
  for (let i = 2; ; i++) {
    const existing = await prisma.product.findUnique({ where: { slug } });
    if (!existing || existing.id === excludeId) return slug;
    slug = `${base}-${i}`;
  }
}

const MAX_IMAGE_BYTES = 5 * 1024 * 1024; // upload brut max 5 Mo

async function processImage(file: File): Promise<{ data: Uint8Array<ArrayBuffer>; mime: string } | null> {
  if (!file || file.size === 0) return null;
  if (file.size > MAX_IMAGE_BYTES) {
    throw new Error("Image trop lourde (5 Mo maximum).");
  }
  const input = Buffer.from(await file.arrayBuffer());
  // Compression uniforme : max 1200px de côté, WebP qualité 80 — largement
  // suffisant pour des vignettes catalogue et léger à stocker en base.
  const compressed = await sharp(input)
    .rotate() // respecte l'orientation EXIF des photos de téléphone
    .resize(1200, 1200, { fit: "inside", withoutEnlargement: true })
    .webp({ quality: 80 })
    .toBuffer();
  // Copie dans un ArrayBuffer neuf : Prisma attend Uint8Array<ArrayBuffer>
  // (et non ArrayBufferLike) pour les champs Bytes.
  const arrayBuffer = compressed.buffer.slice(
    compressed.byteOffset,
    compressed.byteOffset + compressed.byteLength,
  ) as ArrayBuffer;
  return { data: new Uint8Array(arrayBuffer), mime: "image/webp" };
}

function parseProductForm(formData: FormData) {
  const name = String(formData.get("name") ?? "").trim();
  const description = String(formData.get("description") ?? "").trim();
  const priceCfa = Math.round(Number(formData.get("priceCfa")));
  const stock = Math.max(0, Math.round(Number(formData.get("stock") ?? 0)));
  const categoryId = String(formData.get("categoryId") ?? "");
  const author = String(formData.get("author") ?? "").trim() || null;
  const isActive = formData.get("isActive") === "on";

  if (!name || !description) throw new Error("Nom et description sont obligatoires.");
  if (!Number.isFinite(priceCfa) || priceCfa < 0) throw new Error("Prix invalide.");
  if (!categoryId) throw new Error("Choisissez une catégorie.");

  return { name, description, priceCfa, stock, categoryId, author, isActive };
}

export type AdminFormState = { message?: string } | undefined;

export async function createProductAction(
  _prevState: AdminFormState,
  formData: FormData,
): Promise<AdminFormState> {
  await requireAdmin();
  try {
    const fields = parseProductForm(formData);
    const slug = await uniqueProductSlug(slugify(fields.name) || "produit");
    const image = await processImage(formData.get("image") as File);

    await prisma.product.create({
      data: {
        ...fields,
        slug,
        ...(image ? { image: { create: { data: image.data, mime: image.mime } } } : {}),
      },
    });
  } catch (error) {
    return { message: error instanceof Error ? error.message : "Erreur inattendue." };
  }

  revalidatePath("/", "layout");
  redirect("/admin/produits");
}

export async function updateProductAction(
  productId: string,
  _prevState: AdminFormState,
  formData: FormData,
): Promise<AdminFormState> {
  await requireAdmin();
  try {
    const fields = parseProductForm(formData);
    const image = await processImage(formData.get("image") as File);
    const removeImage = formData.get("removeImage") === "on";

    await prisma.product.update({
      where: { id: productId },
      data: {
        ...fields,
        ...(image
          ? {
              image: {
                upsert: {
                  create: { data: image.data, mime: image.mime },
                  update: { data: image.data, mime: image.mime },
                },
              },
            }
          : removeImage
            ? { image: { delete: true } }
            : {}),
      },
    });
  } catch (error) {
    return { message: error instanceof Error ? error.message : "Erreur inattendue." };
  }

  revalidatePath("/", "layout");
  redirect("/admin/produits");
}

export async function toggleProductActiveAction(formData: FormData) {
  await requireAdmin();
  const productId = String(formData.get("productId") ?? "");
  if (!productId) return;

  const product = await prisma.product.findUnique({ where: { id: productId } });
  if (!product) return;

  await prisma.product.update({
    where: { id: productId },
    data: { isActive: !product.isActive },
  });

  revalidatePath("/", "layout");
  revalidatePath("/admin/produits");
}

export async function createCategoryAction(
  _prevState: AdminFormState,
  formData: FormData,
): Promise<AdminFormState> {
  await requireAdmin();
  try {
    const name = String(formData.get("name") ?? "").trim();
    const section = String(formData.get("section") ?? "") as Section;
    if (!name) throw new Error("Le nom est obligatoire.");
    if (!["LIBRAIRIE", "DIETETIQUE", "FOURNITURES"].includes(section)) {
      throw new Error("Rubrique invalide.");
    }

    const base = slugify(name) || "categorie";
    let slug = base;
    for (let i = 2; await prisma.category.findUnique({ where: { slug } }); i++) {
      slug = `${base}-${i}`;
    }

    const maxOrder = await prisma.category.aggregate({
      where: { section },
      _max: { order: true },
    });

    await prisma.category.create({
      data: { name, section, slug, order: (maxOrder._max.order ?? 0) + 1 },
    });
  } catch (error) {
    return { message: error instanceof Error ? error.message : "Erreur inattendue." };
  }

  revalidatePath("/", "layout");
  redirect("/admin/categories");
}

export async function deleteCategoryAction(formData: FormData) {
  await requireAdmin();
  const categoryId = String(formData.get("categoryId") ?? "");
  if (!categoryId) return;

  const count = await prisma.product.count({ where: { categoryId } });
  if (count > 0) return; // non destructive: refuse de supprimer si des produits y sont rattachés

  await prisma.category.delete({ where: { id: categoryId } });
  revalidatePath("/", "layout");
  revalidatePath("/admin/categories");
}

export async function updateOrderStatusAction(formData: FormData) {
  await requireAdmin();
  const orderId = String(formData.get("orderId") ?? "");
  const status = String(formData.get("status") ?? "");
  if (!orderId || !["PENDING", "PAID", "FAILED", "CANCELLED"].includes(status)) return;

  await prisma.order.update({
    where: { id: orderId },
    data: { status: status as "PENDING" | "PAID" | "FAILED" | "CANCELLED" },
  });

  revalidatePath("/admin/commandes");
  revalidatePath(`/admin/commandes/${orderId}`);
}
