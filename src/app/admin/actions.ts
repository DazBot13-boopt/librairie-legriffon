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

export type AdminFormState = { message?: string; success?: boolean } | undefined;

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

function parseTrainingForm(formData: FormData) {
  const title = String(formData.get("title") ?? "").trim();
  const description = String(formData.get("description") ?? "").trim();
  const theme = String(formData.get("theme") ?? "");
  const mode = String(formData.get("mode") ?? "");
  const priceCfa = Math.round(Number(formData.get("priceCfa")));
  const durationMin = Math.round(Number(formData.get("durationMin")));
  const capacity = Math.round(Number(formData.get("capacity")));
  // Le navigateur envoie du datetime-local sans fuseau : on l'interprète
  // en heure de Cotonou (UTC+1, pas d'heure d'été au Bénin).
  const startAtRaw = String(formData.get("startAt") ?? "");
  const location = String(formData.get("location") ?? "").trim() || null;
  const remoteLink = String(formData.get("remoteLink") ?? "").trim() || null;
  const isActive = formData.get("isActive") === "on";

  const themes = ["KABBALE", "ANGEOLOGIE", "ASTROLOGIE", "NUMEROLOGIE", "GNOSE", "PHILOSOPHIE", "ALCHIMIE"];
  if (!title || !description) throw new Error("Titre et description sont obligatoires.");
  if (!themes.includes(theme)) throw new Error("Thématique invalide.");
  if (!["PRESENTIEL", "DISTANCE", "HYBRIDE"].includes(mode)) throw new Error("Mode invalide.");
  if (!Number.isFinite(priceCfa) || priceCfa < 0) throw new Error("Prix invalide.");
  if (!Number.isFinite(durationMin) || durationMin < 15) throw new Error("Durée invalide (min 15 min).");
  if (!Number.isFinite(capacity) || capacity < 1) throw new Error("Capacité invalide.");
  const startAt = new Date(`${startAtRaw}:00+01:00`);
  if (!startAtRaw || Number.isNaN(startAt.getTime())) throw new Error("Date invalide.");

  return {
    title, description, priceCfa, durationMin, capacity,
    startAt, location, remoteLink, isActive,
    theme: theme as "KABBALE" | "ANGEOLOGIE" | "ASTROLOGIE" | "NUMEROLOGIE" | "GNOSE" | "PHILOSOPHIE" | "ALCHIMIE",
    mode: mode as "PRESENTIEL" | "DISTANCE" | "HYBRIDE",
  } as const;
}

export async function createTrainingAction(
  _prevState: AdminFormState,
  formData: FormData,
): Promise<AdminFormState> {
  await requireAdmin();
  try {
    const fields = parseTrainingForm(formData);
    const base = slugify(fields.title) || "formation";
    let slug = base;
    for (let i = 2; await prisma.training.findUnique({ where: { slug } }); i++) {
      slug = `${base}-${i}`;
    }

    await prisma.training.create({
      data: { ...fields, slug, seatsRemaining: fields.capacity },
    });
  } catch (error) {
    return { message: error instanceof Error ? error.message : "Erreur inattendue." };
  }

  revalidatePath("/", "layout");
  redirect("/admin/formations");
}

export async function updateTrainingAction(
  trainingId: string,
  _prevState: AdminFormState,
  formData: FormData,
): Promise<AdminFormState> {
  await requireAdmin();
  try {
    const fields = parseTrainingForm(formData);
    const existing = await prisma.training.findUnique({ where: { id: trainingId } });
    if (!existing) throw new Error("Formation introuvable.");

    // Si la capacité change, les places restantes suivent le même écart
    // (sans jamais passer sous zéro ni dépasser la nouvelle capacité).
    const delta = fields.capacity - existing.capacity;
    const seatsRemaining = Math.max(
      0,
      Math.min(fields.capacity, existing.seatsRemaining + delta),
    );

    await prisma.training.update({
      where: { id: trainingId },
      data: { ...fields, seatsRemaining },
    });
  } catch (error) {
    return { message: error instanceof Error ? error.message : "Erreur inattendue." };
  }

  revalidatePath("/", "layout");
  redirect("/admin/formations");
}

export async function toggleTrainingActiveAction(formData: FormData) {
  await requireAdmin();
  const trainingId = String(formData.get("trainingId") ?? "");
  if (!trainingId) return;

  const training = await prisma.training.findUnique({ where: { id: trainingId } });
  if (!training) return;

  await prisma.training.update({
    where: { id: trainingId },
    data: { isActive: !training.isActive },
  });

  revalidatePath("/", "layout");
  revalidatePath("/admin/formations");
}

export async function activateSubscriptionAction(formData: FormData) {
  await requireAdmin();
  const subscriptionId = String(formData.get("subscriptionId") ?? "");
  if (!subscriptionId) return;

  const subscription = await prisma.subscription.findUnique({
    where: { id: subscriptionId },
    include: { boxPlan: true },
  });
  if (!subscription) return;

  const now = new Date();
  const end = new Date(now);
  end.setMonth(end.getMonth() + subscription.boxPlan.billingPeriodMonths);

  await prisma.subscription.update({
    where: { id: subscriptionId },
    data: {
      status: "ACTIVE",
      currentPeriodStart: now,
      currentPeriodEnd: end,
    },
  });

  revalidatePath("/admin/abonnements");
  revalidatePath("/compte");
}

export async function updateBoxPlanAction(formData: FormData) {
  await requireAdmin();
  const planId = String(formData.get("planId") ?? "");
  if (!planId) return;

  const name = String(formData.get("name") ?? "").trim();
  const description = String(formData.get("description") ?? "").trim();
  const priceCfa = Math.round(Number(formData.get("priceCfa")));
  const billingPeriodMonths = Math.max(
    1,
    Math.round(Number(formData.get("billingPeriodMonths") ?? 1)),
  );
  const isActive = formData.get("isActive") === "on";

  if (!name || !Number.isFinite(priceCfa) || priceCfa < 0) return;

  await prisma.boxPlan.update({
    where: { id: planId },
    data: { name, description, priceCfa, billingPeriodMonths, isActive },
  });

  revalidatePath("/admin/abonnements");
  revalidatePath("/box");
}

export async function cancelSubscriptionAdminAction(formData: FormData) {
  await requireAdmin();
  const subscriptionId = String(formData.get("subscriptionId") ?? "");
  if (!subscriptionId) return;

  await prisma.subscription.update({
    where: { id: subscriptionId },
    data: { status: "CANCELLED" },
  });

  revalidatePath("/admin/abonnements");
  revalidatePath("/compte");
}

export async function saveSettingAction(
  _prevState: AdminFormState,
  formData: FormData,
): Promise<AdminFormState> {
  await requireAdmin();
  const key = String(formData.get("key") ?? "");
  const value = String(formData.get("value") ?? "").trim();
  if (!/^[a-z_]+$/.test(key)) {
    return { message: "Réglage invalide." };
  }

  // Le numéro WhatsApp ne garde que les chiffres (ex : +229 01 23 45 67 89
  // devient 2290123456789) pour construire le lien wa.me.
  const cleanValue = key === "whatsapp_number" ? value.replace(/[^0-9]/g, "") : value;

  if (cleanValue) {
    await prisma.siteSetting.upsert({
      where: { key },
      update: { value: cleanValue },
      create: { key, value: cleanValue },
    });
  } else {
    await prisma.siteSetting.deleteMany({ where: { key } });
  }

  revalidatePath("/", "layout");
  return { message: "Réglage enregistré.", success: true };
}
