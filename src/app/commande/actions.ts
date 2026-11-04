"use server";

import { redirect } from "next/navigation";
import { prisma } from "@/lib/prisma";
import { requireUser } from "@/lib/auth";
import { getCartWithItems } from "@/lib/cart";
import { checkoutSchema } from "@/lib/validation/checkout";
import { startPayment } from "@/lib/payment-flow";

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

  const payment = await startPayment({
    amountCfa: totalCfa,
    description: `Commande Le Griffon n° ${orderId.slice(-8).toUpperCase()}`,
    callbackPath: `/commande/confirmation/${orderId}`,
    customerEmail: user.email,
    customerFullName: parsed.data.recipientName,
    linkTransaction: (transactionId) =>
      prisma.order.update({ where: { id: orderId }, data: { fedapayTransactionId: transactionId } }),
  });

  if ("errorMessage" in payment) {
    return { message: payment.errorMessage };
  }

  redirect(payment.redirectUrl);
}
