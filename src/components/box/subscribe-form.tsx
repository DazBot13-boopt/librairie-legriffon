"use client";

import { useActionState } from "react";
import { subscribeAction } from "@/app/box/actions";

export function SubscribeForm({ boxPlanId }: { boxPlanId: string }) {
  const [state, action, pending] = useActionState(subscribeAction, undefined);

  return (
    <form action={action}>
      <input type="hidden" name="boxPlanId" value={boxPlanId} />
      {state?.message && <p className="mb-2 text-sm text-bordeaux">{state.message}</p>}
      <button
        type="submit"
        disabled={pending}
        className="w-full rounded border border-gold bg-bordeaux px-4 py-2 font-medium text-gold disabled:opacity-60 hover:bg-bordeaux-dark"
      >
        {pending ? "Abonnement…" : "S'abonner"}
      </button>
    </form>
  );
}
