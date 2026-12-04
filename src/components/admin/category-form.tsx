"use client";

import { useActionState } from "react";
import type { AdminFormState } from "@/app/admin/actions";

export function CategoryForm({
  action,
}: {
  action: (prevState: AdminFormState, formData: FormData) => Promise<AdminFormState>;
}) {
  const [state, formAction, pending] = useActionState(action, undefined);

  return (
    <form action={formAction} className="mt-3 flex flex-wrap items-end gap-3">
      {state?.message && (
        <p className="w-full rounded border border-red-300 bg-red-50 px-3 py-2 text-sm text-red-700">
          {state.message}
        </p>
      )}
      <div className="flex-1">
        <label htmlFor="name" className="block text-xs font-medium">
          Nom
        </label>
        <input
          id="name"
          name="name"
          required
          className="mt-1 w-full rounded border border-bordeaux/30 px-3 py-1.5 text-sm"
        />
      </div>
      <div>
        <label htmlFor="section" className="block text-xs font-medium">
          Rubrique
        </label>
        <select
          id="section"
          name="section"
          required
          className="mt-1 rounded border border-bordeaux/30 px-3 py-1.5 text-sm"
        >
          <option value="LIBRAIRIE">Librairie</option>
          <option value="DIETETIQUE">Diététique</option>
          <option value="FOURNITURES">Fournitures</option>
        </select>
      </div>
      <button
        type="submit"
        disabled={pending}
        className="rounded border border-gold bg-gold px-4 py-1.5 text-sm font-semibold text-bordeaux-dark hover:bg-gold/85 disabled:opacity-60"
      >
        {pending ? "Ajout…" : "Ajouter"}
      </button>
    </form>
  );
}
