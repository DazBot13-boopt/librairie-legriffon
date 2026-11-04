"use server";

import { revalidatePath } from "next/cache";
import { prisma } from "@/lib/prisma";
import { getCart, getOrCreateCart } from "@/lib/cart";

function parsePositiveInt(value: FormDataEntryValue | null, fallback = 1) {
  const n = Number(value);
  return Number.isInteger(n) && n > 0 ? n : fallback;
}

export async function addToCartAction(formData: FormData) {
  const productId = String(formData.get("productId") ?? "");
  if (!productId) return;
  const quantity = parsePositiveInt(formData.get("quantity"), 1);

  const product = await prisma.product.findUnique({ where: { id: productId } });
  if (!product || !product.isActive) return;

  const cart = await getOrCreateCart();

  await prisma.cartItem.upsert({
    where: { cartId_productId: { cartId: cart.id, productId } },
    update: { quantity: { increment: quantity } },
    create: { cartId: cart.id, productId, quantity },
  });

  revalidatePath("/", "layout");
}

export async function updateCartItemAction(formData: FormData) {
  const itemId = String(formData.get("itemId") ?? "");
  const quantity = parsePositiveInt(formData.get("quantity"), 0);
  if (!itemId) return;

  const cart = await getCart();
  if (!cart) return;

  // Scoped to the current cart: a crafted itemId for someone else's cart
  // item matches zero rows instead of mutating it.
  if (quantity <= 0) {
    await prisma.cartItem.deleteMany({ where: { id: itemId, cartId: cart.id } });
  } else {
    await prisma.cartItem.updateMany({
      where: { id: itemId, cartId: cart.id },
      data: { quantity },
    });
  }

  revalidatePath("/", "layout");
}

export async function removeCartItemAction(formData: FormData) {
  const itemId = String(formData.get("itemId") ?? "");
  if (!itemId) return;

  const cart = await getCart();
  if (!cart) return;

  await prisma.cartItem.deleteMany({ where: { id: itemId, cartId: cart.id } });

  revalidatePath("/", "layout");
}
