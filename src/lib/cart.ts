import "server-only";
import { cookies } from "next/headers";
import { randomBytes } from "node:crypto";
import { prisma } from "@/lib/prisma";
import { getCurrentUser } from "@/lib/auth";
import type { Prisma } from "@/generated/prisma/client";

const CART_TOKEN_COOKIE = "griffon_cart";
const CART_TOKEN_MAX_AGE = 60 * 60 * 24 * 90; // 90 jours

function newCartToken(): string {
  return randomBytes(24).toString("base64url");
}

/**
 * Lecture seule : ne crée rien, ne pose pas de cookie. C'est ce qu'il faut
 * pour afficher un badge "panier" sur chaque page sans matérialiser un
 * panier (et un cookie) pour chaque simple visiteur anonyme.
 */
export async function getCart() {
  const user = await getCurrentUser();
  if (user) {
    return prisma.cart.findUnique({ where: { userId: user.id } });
  }

  const token = (await cookies()).get(CART_TOKEN_COOKIE)?.value;
  if (!token) return null;
  return prisma.cart.findUnique({ where: { token } });
}

/**
 * Panier persistant (cahier des charges 4.7) : rattaché au compte une fois
 * connecté, identifié par un jeton de cookie opaque sinon. Crée le panier
 * au besoin — réservé aux actions qui ajoutent réellement un article.
 */
export async function getOrCreateCart() {
  const existing = await getCart();
  if (existing) return existing;

  const user = await getCurrentUser();
  if (user) {
    return prisma.cart.create({ data: { userId: user.id } });
  }

  const cookieStore = await cookies();
  const token = newCartToken();
  const cart = await prisma.cart.create({ data: { token } });
  cookieStore.set(CART_TOKEN_COOKIE, token, {
    httpOnly: true,
    secure: process.env.NODE_ENV === "production",
    sameSite: "lax",
    path: "/",
    maxAge: CART_TOKEN_MAX_AGE,
  });
  return cart;
}

/**
 * Fusionne le panier anonyme (cookie) du navigateur courant dans le panier
 * du compte qui vient de se connecter, puis nettoie le cookie. Les
 * quantités des articles communs s'additionnent.
 */
export async function mergeAnonymousCartIntoUser(userId: string) {
  const cookieStore = await cookies();
  const token = cookieStore.get(CART_TOKEN_COOKIE)?.value;
  if (!token) return;

  const anonymousCart = await prisma.cart.findUnique({
    where: { token },
    include: { items: true },
  });
  if (!anonymousCart || anonymousCart.items.length === 0) {
    cookieStore.delete(CART_TOKEN_COOKIE);
    return;
  }

  const userCart = await prisma.cart.upsert({
    where: { userId },
    update: {},
    create: { userId },
  });

  await prisma.$transaction([
    ...anonymousCart.items.map((item) =>
      prisma.cartItem.upsert({
        where: {
          cartId_productId: { cartId: userCart.id, productId: item.productId },
        },
        update: { quantity: { increment: item.quantity } },
        create: {
          cartId: userCart.id,
          productId: item.productId,
          quantity: item.quantity,
        },
      }),
    ),
    prisma.cart.delete({ where: { id: anonymousCart.id } }),
  ]);

  cookieStore.delete(CART_TOKEN_COOKIE);
}

type CartWithItems = Prisma.CartGetPayload<{
  include: { items: { include: { product: true } } };
}>;

export async function getCartWithItems(): Promise<CartWithItems> {
  const cart = await getCart();
  if (!cart) {
    return {
      id: "",
      userId: null,
      token: null,
      createdAt: new Date(0),
      updatedAt: new Date(0),
      items: [],
    };
  }

  return prisma.cart.findUniqueOrThrow({
    where: { id: cart.id },
    include: {
      items: {
        include: { product: true },
        orderBy: { createdAt: "asc" },
      },
    },
  });
}

export async function getCartItemCount(): Promise<number> {
  const cart = await getCart();
  if (!cart) return 0;

  const result = await prisma.cartItem.aggregate({
    where: { cartId: cart.id },
    _sum: { quantity: true },
  });
  return result._sum.quantity ?? 0;
}
