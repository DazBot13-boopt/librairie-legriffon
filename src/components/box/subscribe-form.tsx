"use client";

import { useActionState } from "react";
import { subscribeAction } from "@/app/box/actions";

export function SubscribeForm({ boxPlanId }: { boxPlanId: string }) {
  const [state, action, pending] = useActionState(subscribeAction, undefined);

  return (
    <form action={action}>
      <input type="hidden" name="boxPlanId" value={boxPlanId} />
      {state?.message && <p className="mb-2 text-sm text-brand-deep">{state.message}</p>}
      <button type="submit" disabled={pending} className="btn-gold w-full px-4 py-2.5 text-sm disabled:opacity-60">
        {pending ? "Abonnement…" : "S'abonner"}
      </button>
    </form>
  );
}
