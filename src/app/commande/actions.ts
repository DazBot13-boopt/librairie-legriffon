"use server";

import { redirect } from "next/navigation";
import { prisma } from "@/lib/prisma";
import { requireUser } from "@/lib/auth";
import { getCartWithItems } from "@/lib/cart";
import { checkoutSchema } from "@/lib/validation/checkout";
import { createTransactionWithCheckoutUrl, isFedaPayConfigured } from "@/lib/fedapay";

function splitRecipientName(fullName: string): { firstname: string; lastname: string } {
  const parts = fullName.trim().split(/\s+/);
  const firstname = parts[0] ?? fullName;
  const lastname = parts.slice(1).join(" ") || firstname;
  return { firstname, lastname };
}

export type CheckoutFormState =
  | { errors?: Record<string, string[]>; message?: string }
  | undefined;

export async function checkoutAction(
  _prevState: CheckoutFormState,
  formData: FormData,
): Promise<CheckoutFormState> {
  const user = await requireUser();

  const parsed = checkoutSchema.safeParse({
    recipientName: formData.get("recipientName"),
    recipientPhone: formData.get("recipientPhone"),
    addressLine: formData.get("addressLine"),
    city: formData.get("city"),
    deliveryZoneId: formData.get("deliveryZoneId"),
  });

  if (!parsed.success) {
    return { errors: parsed.error.flatten().fieldErrors };
  }

  const cart = await getCartWithItems();
  if (cart.items.length === 0) {
    return { message: "Votre panier est vide." };
  }

  const deliveryZone = await prisma.deliveryZone.findUnique({
    where: { id: parsed.data.deliveryZoneId },
  });
  if (!deliveryZone) {
    return { errors: { deliveryZoneId: ["Zone de livraison invalide."] } };
  }

  // Prix recalculés côté serveur à partir du panier actuel, jamais depuis
  // des valeurs envoyées par le client (cahier des charges 7.5).
  const subtotalCfa = cart.items.reduce(
    (sum, item) => sum + item.product.priceCfa * item.quantity,
    0,
  );
  const totalCfa = subtotalCfa + deliveryZone.feeCfa;

  let orderId: string;
  try {
    orderId = await prisma.$transaction(async (tx) => {
      // Décrément atomique du stock : la clause `stock: { gte: quantity }`
      // dans le WHERE fait échouer la mise à jour (count 0) si une autre
      // commande a épuisé le stock entre-temps, plutôt que de passer en
      // négatif (course critique, cahier des charges 7.4).
      for (const item of cart.items) {
        const result = await tx.product.updateMany({
          where: { id: item.productId, stock: { gte: item.quantity } },
          data: { stock: { decrement: item.quantity } },
        });
        if (result.count === 0) {
          throw new Error(`STOCK_INSUFFISANT:${item.product.name}`);
        }
      }

      const order = await tx.order.create({
        data: {
          userId: user.id,
          deliveryZoneId: deliveryZone.id,
          recipientName: parsed.data.recipientName,
          recipientPhone: parsed.data.recipientPhone,
          addressLine: parsed.data.addressLine,
          city: parsed.data.city,
          subtotalCfa,
          deliveryFeeCfa: deliveryZone.feeCfa,
          totalCfa,
          items: {
            create: cart.items.map((item) => ({
              productId: item.productId,
              productName: item.product.name,
              unitPriceCfa: item.product.priceCfa,
              quantity: item.quantity,
              lineTotalCfa: item.product.priceCfa * item.quantity,
            })),
          },
        },
      });

      await tx.cartItem.deleteMany({ where: { cartId: cart.id } });

      return order.id;
    });
  } catch (error) {
    if (error instanceof Error && error.message.startsWith("STOCK_INSUFFISANT:")) {
      const productName = error.message.split(":")[1];
      return {
        message: `Stock insuffisant pour "${productName}". Ajustez votre panier.`,
      };
    }
    throw error;
  }

  let checkoutUrl: string | null = null;

  if (isFedaPayConfigured()) {
    try {
      const { firstname, lastname } = splitRecipientName(parsed.data.recipientName);
      const appUrl = process.env.APP_URL ?? "http://localhost:3000";

      const result = await createTransactionWithCheckoutUrl({
        amountCfa: totalCfa,
        description: `Commande Le Griffon n° ${orderId.slice(-8).toUpperCase()}`,
        callbackUrl: `${appUrl}/commande/confirmation/${orderId}`,
        customer: { firstname, lastname, email: user.email },
      });

      await prisma.order.update({
        where: { id: orderId },
        data: { fedapayTransactionId: String(result.transactionId) },
      });

      checkoutUrl = result.checkoutUrl;
    } catch (error) {
      console.error("[checkout] échec de création de la transaction FedaPay", error);
      return {
        message:
          "Le paiement en ligne est momentanément indisponible. Votre commande est enregistrée : réessayez depuis votre compte.",
      };
    }
  } else {
    console.warn(
      "[checkout] FEDAPAY_SECRET_KEY absent : commande créée sans paiement en ligne (voir .env.example).",
    );
  }

  redirect(checkoutUrl ?? `/commande/confirmation/${orderId}`);
}
