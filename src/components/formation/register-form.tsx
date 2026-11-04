"use client";

import { useActionState } from "react";
import { registerForTrainingAction } from "@/app/formation/actions";

export function RegisterForm({ trainingId }: { trainingId: string }) {
  const [state, action, pending] = useActionState(registerForTrainingAction, undefined);

  return (
    <form action={action}>
      <input type="hidden" name="trainingId" value={trainingId} />
      {state?.message && <p className="mb-3 text-sm text-bordeaux">{state.message}</p>}
      <button
        type="submit"
        disabled={pending}
        className="rounded bg-bordeaux px-6 py-2.5 font-medium text-beige disabled:opacity-60"
      >
        {pending ? "Inscription…" : "S'inscrire et payer"}
      </button>
    </form>
  );
}
