"use client";

import { useActionState } from "react";
import { registerAction } from "@/app/(auth)/actions";

export function RegisterForm() {
  const [state, action, pending] = useActionState(registerAction, undefined);

  return (
    <form action={action} className="space-y-4">
      <div>
        <label htmlFor="name" className="block text-sm font-medium">
          Nom
        </label>
        <input
          id="name"
          name="name"
          type="text"
          autoComplete="name"
          required
          className="mt-1 w-full rounded border border-bordeaux/30 px-3 py-2"
        />
        {state?.errors?.name && (
          <p className="mt-1 text-sm text-bordeaux">{state.errors.name[0]}</p>
        )}
      </div>

      <div>
        <label htmlFor="email" className="block text-sm font-medium">
          Email
        </label>
        <input
          id="email"
          name="email"
          type="email"
          autoComplete="email"
          required
          className="mt-1 w-full rounded border border-bordeaux/30 px-3 py-2"
        />
        {state?.errors?.email && (
          <p className="mt-1 text-sm text-bordeaux">{state.errors.email[0]}</p>
        )}
      </div>

      <div>
        <label htmlFor="password" className="block text-sm font-medium">
          Mot de passe
        </label>
        <input
          id="password"
          name="password"
          type="password"
          autoComplete="new-password"
          required
          className="mt-1 w-full rounded border border-bordeaux/30 px-3 py-2"
        />
        <p className="mt-1 text-xs text-foreground/60">
          10 caractères minimum, avec majuscule, minuscule et chiffre.
        </p>
        {state?.errors?.password && (
          <p className="mt-1 text-sm text-bordeaux">
            {state.errors.password[0]}
          </p>
        )}
      </div>

      {state?.message && (
        <p className="text-sm text-bordeaux">{state.message}</p>
      )}

      <button
        type="submit"
        disabled={pending}
        className="w-full rounded border border-gold bg-bordeaux px-4 py-2 font-medium text-gold disabled:opacity-60 hover:bg-bordeaux-dark"
      >
        {pending ? "Création…" : "Créer mon compte"}
      </button>
    </form>
  );
}
