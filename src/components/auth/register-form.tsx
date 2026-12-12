"use client";

import { useActionState } from "react";
import { registerAction } from "@/app/(auth)/actions";

const LABEL = "block text-sm font-medium text-parchment/80";
const ERR = "mt-1 text-sm text-[#eca0a0]";

export function RegisterForm() {
  const [state, action, pending] = useActionState(registerAction, undefined);

  return (
    <form action={action} className="space-y-4">
      <div>
        <label htmlFor="name" className={LABEL}>Nom</label>
        <input id="name" name="name" type="text" autoComplete="name" required className="field-control mt-1.5" />
        {state?.errors?.name && <p className={ERR}>{state.errors.name[0]}</p>}
      </div>

      <div>
        <label htmlFor="email" className={LABEL}>Email</label>
        <input id="email" name="email" type="email" autoComplete="email" required className="field-control mt-1.5" />
        {state?.errors?.email && <p className={ERR}>{state.errors.email[0]}</p>}
      </div>

      <div>
        <label htmlFor="password" className={LABEL}>Mot de passe</label>
        <input id="password" name="password" type="password" autoComplete="new-password" required className="field-control mt-1.5" />
        <p className="mt-1.5 text-xs text-parchment/55">10 caractères minimum, avec majuscule, minuscule et chiffre.</p>
        {state?.errors?.password && <p className={ERR}>{state.errors.password[0]}</p>}
      </div>

      {state?.message && <p className={ERR}>{state.message}</p>}

      <button type="submit" disabled={pending} className="btn-gold w-full px-4 py-2.5 text-sm disabled:opacity-60">
        {pending ? "Création…" : "Créer mon compte"}
      </button>
    </form>
  );
}
