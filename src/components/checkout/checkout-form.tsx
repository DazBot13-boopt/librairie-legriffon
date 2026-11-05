"use client";

import { useActionState } from "react";
import { checkoutAction } from "@/app/commande/actions";
import { formatCfa } from "@/lib/format";
import type { DeliveryZone } from "@/generated/prisma/client";

export function CheckoutForm({ deliveryZones }: { deliveryZones: DeliveryZone[] }) {
  const [state, action, pending] = useActionState(checkoutAction, undefined);

  return (
    <form action={action} className="space-y-4">
      <div>
        <label htmlFor="recipientName" className="block text-sm font-medium">
          Nom du destinataire
        </label>
        <input
          id="recipientName"
          name="recipientName"
          type="text"
          required
          className="mt-1 w-full rounded border border-bordeaux/30 px-3 py-2"
        />
        {state?.errors?.recipientName && (
          <p className="mt-1 text-sm text-bordeaux">{state.errors.recipientName[0]}</p>
        )}
      </div>

      <div>
        <label htmlFor="recipientPhone" className="block text-sm font-medium">
          Téléphone
        </label>
        <input
          id="recipientPhone"
          name="recipientPhone"
          type="tel"
          required
          className="mt-1 w-full rounded border border-bordeaux/30 px-3 py-2"
        />
        {state?.errors?.recipientPhone && (
          <p className="mt-1 text-sm text-bordeaux">{state.errors.recipientPhone[0]}</p>
        )}
      </div>

      <div>
        <label htmlFor="addressLine" className="block text-sm font-medium">
          Adresse
        </label>
        <input
          id="addressLine"
          name="addressLine"
          type="text"
          required
          className="mt-1 w-full rounded border border-bordeaux/30 px-3 py-2"
        />
        {state?.errors?.addressLine && (
          <p className="mt-1 text-sm text-bordeaux">{state.errors.addressLine[0]}</p>
        )}
      </div>

      <div>
        <label htmlFor="city" className="block text-sm font-medium">
          Ville
        </label>
        <input
          id="city"
          name="city"
          type="text"
          required
          className="mt-1 w-full rounded border border-bordeaux/30 px-3 py-2"
        />
        {state?.errors?.city && (
          <p className="mt-1 text-sm text-bordeaux">{state.errors.city[0]}</p>
        )}
      </div>

      <div>
        <label htmlFor="deliveryZoneId" className="block text-sm font-medium">
          Zone de livraison
        </label>
        <select
          id="deliveryZoneId"
          name="deliveryZoneId"
          required
          className="mt-1 w-full rounded border border-bordeaux/30 px-3 py-2"
        >
          <option value="">Choisir une zone</option>
          {deliveryZones.map((zone) => (
            <option key={zone.id} value={zone.id}>
              {zone.name} — {formatCfa(zone.feeCfa)}
            </option>
          ))}
        </select>
        {state?.errors?.deliveryZoneId && (
          <p className="mt-1 text-sm text-bordeaux">{state.errors.deliveryZoneId[0]}</p>
        )}
        <p className="mt-1 text-xs text-foreground/50">
          Tarifs indicatifs, à confirmer avant mise en production.
        </p>
      </div>

      {state?.message && <p className="text-sm text-bordeaux">{state.message}</p>}

      <button
        type="submit"
        disabled={pending}
        className="w-full rounded border border-gold bg-bordeaux px-4 py-2.5 font-medium text-gold disabled:opacity-60 hover:bg-bordeaux-dark"
      >
        {pending ? "Validation…" : "Confirmer la commande"}
      </button>
    </form>
  );
}
