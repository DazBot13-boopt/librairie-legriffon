"use client";

import { useActionState } from "react";
import { checkoutAction } from "@/app/commande/actions";
import { formatCfa } from "@/lib/format";
import type { DeliveryZone } from "@/generated/prisma/client";

const LABEL = "block text-sm font-medium text-parchment/80";
const ERR = "mt-1 text-sm text-[#eca0a0]";

export function CheckoutForm({ deliveryZones }: { deliveryZones: DeliveryZone[] }) {
  const [state, action, pending] = useActionState(checkoutAction, undefined);

  return (
    <form action={action} className="mystic-card space-y-5 p-6 sm:p-7">
      <div>
        <label htmlFor="recipientName" className={LABEL}>Nom du destinataire</label>
        <input id="recipientName" name="recipientName" type="text" required className="field-control mt-1.5" />
        {state?.errors?.recipientName && <p className={ERR}>{state.errors.recipientName[0]}</p>}
      </div>

      <div>
        <label htmlFor="recipientPhone" className={LABEL}>Téléphone</label>
        <input id="recipientPhone" name="recipientPhone" type="tel" required className="field-control mt-1.5" />
        {state?.errors?.recipientPhone && <p className={ERR}>{state.errors.recipientPhone[0]}</p>}
      </div>

      <div>
        <label htmlFor="addressLine" className={LABEL}>Adresse</label>
        <input id="addressLine" name="addressLine" type="text" required className="field-control mt-1.5" />
        {state?.errors?.addressLine && <p className={ERR}>{state.errors.addressLine[0]}</p>}
      </div>

      <div>
        <label htmlFor="city" className={LABEL}>Ville</label>
        <input id="city" name="city" type="text" required className="field-control mt-1.5" />
        {state?.errors?.city && <p className={ERR}>{state.errors.city[0]}</p>}
      </div>

      <div>
        <label htmlFor="deliveryZoneId" className={LABEL}>Zone de livraison</label>
        <select id="deliveryZoneId" name="deliveryZoneId" required className="field-control mt-1.5">
          <option value="">Choisir une zone</option>
          {deliveryZones.map((zone) => (
            <option key={zone.id} value={zone.id}>{zone.name} — {formatCfa(zone.feeCfa)}</option>
          ))}
        </select>
        {state?.errors?.deliveryZoneId && <p className={ERR}>{state.errors.deliveryZoneId[0]}</p>}
        <p className="mt-1.5 text-xs text-parchment/50">Tarifs indicatifs, à confirmer avant mise en production.</p>
      </div>

      {state?.message && <p className={ERR}>{state.message}</p>}

      <button type="submit" disabled={pending} className="btn-gold w-full px-4 py-3 text-sm disabled:opacity-60">
        {pending ? "Validation…" : "Confirmer la commande"}
      </button>
    </form>
  );
}
