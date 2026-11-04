import * as z from "zod";

export const checkoutSchema = z.object({
  recipientName: z.string().trim().min(2, "2 caractères minimum").max(120),
  recipientPhone: z
    .string()
    .trim()
    .min(8, "Numéro de téléphone invalide")
    .max(20),
  addressLine: z.string().trim().min(5, "Adresse trop courte").max(200),
  city: z.string().trim().min(2, "2 caractères minimum").max(100),
  deliveryZoneId: z.string().min(1, "Zone de livraison requise"),
});
