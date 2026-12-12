"use client";

import { useActionState } from "react";
import { loginAction } from "@/app/(auth)/actions";

const LABEL = "block text-sm font-medium text-parchment/80";
const ERR = "mt-1 text-sm text-[#eca0a0]";

export function LoginForm() {
  const [state, action, pending] = useActionState(loginAction, undefined);

  return (
    <form action={action} className="space-y-4">
      <div>
        <label htmlFor="email" className={LABEL}>Email</label>
        <input id="email" name="email" type="email" autoComplete="email" required className="field-control mt-1.5" />
        {state?.errors?.email && <p className={ERR}>{state.errors.email[0]}</p>}
      </div>

      <div>
        <label htmlFor="password" className={LABEL}>Mot de passe</label>
        <input id="password" name="password" type="password" autoComplete="current-password" required className="field-control mt-1.5" />
        {state?.errors?.password && <p className={ERR}>{state.errors.password[0]}</p>}
      </div>

      {state?.message && <p className={ERR}>{state.message}</p>}

      <button type="submit" disabled={pending} className="btn-gold w-full px-4 py-2.5 text-sm disabled:opacity-60">
        {pending ? "Connexion…" : "Se connecter"}
      </button>
    </form>
  );
}
