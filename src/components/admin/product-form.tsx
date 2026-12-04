"use client";

import { useActionState } from "react";
import type { AdminFormState } from "@/app/admin/actions";

type CategoryOption = { id: string; name: string; section: string };

type ProductValues = {
  name: string;
  description: string;
  priceCfa: number;
  stock: number;
  author: string;
  categoryId: string;
  isActive: boolean;
  hasImage: boolean;
};

export function ProductForm({
  action,
  categories,
  initial,
  submitLabel,
}: {
  action: (prevState: AdminFormState, formData: FormData) => Promise<AdminFormState>;
  categories: CategoryOption[];
  initial?: ProductValues;
  submitLabel: string;
}) {
  const [state, formAction, pending] = useActionState(action, undefined);

  const sectionLabel: Record<string, string> = {
    LIBRAIRIE: "Librairie",
    DIETETIQUE: "Diététique",
    FOURNITURES: "Fournitures",
  };

  return (
    <form action={formAction} className="mt-6 grid max-w-2xl gap-4">
      {state?.message && (
        <p className="rounded border border-red-300 bg-red-50 px-3 py-2 text-sm text-red-700">
          {state.message}
        </p>
      )}

      <div>
        <label htmlFor="name" className="block text-sm font-medium">
          Nom du produit *
        </label>
        <input
          id="name"
          name="name"
          required
          defaultValue={initial?.name}
          className="mt-1 w-full rounded border border-bordeaux/30 px-3 py-2 text-sm"
        />
      </div>

      <div>
        <label htmlFor="description" className="block text-sm font-medium">
          Description *
        </label>
        <textarea
          id="description"
          name="description"
          required
          rows={4}
          defaultValue={initial?.description}
          className="mt-1 w-full rounded border border-bordeaux/30 px-3 py-2 text-sm"
        />
      </div>

      <div className="grid gap-4 sm:grid-cols-2">
        <div>
          <label htmlFor="priceCfa" className="block text-sm font-medium">
            Prix (FCFA) *
          </label>
          <input
            id="priceCfa"
            name="priceCfa"
            type="number"
            min={0}
            required
            defaultValue={initial?.priceCfa}
            className="mt-1 w-full rounded border border-bordeaux/30 px-3 py-2 text-sm"
          />
        </div>
        <div>
          <label htmlFor="stock" className="block text-sm font-medium">
            Stock
          </label>
          <input
            id="stock"
            name="stock"
            type="number"
            min={0}
            defaultValue={initial?.stock ?? 0}
            className="mt-1 w-full rounded border border-bordeaux/30 px-3 py-2 text-sm"
          />
        </div>
      </div>

      <div className="grid gap-4 sm:grid-cols-2">
        <div>
          <label htmlFor="categoryId" className="block text-sm font-medium">
            Catégorie *
          </label>
          <select
            id="categoryId"
            name="categoryId"
            required
            defaultValue={initial?.categoryId ?? ""}
            className="mt-1 w-full rounded border border-bordeaux/30 px-3 py-2 text-sm"
          >
            <option value="" disabled>
              Choisir…
            </option>
            {(["LIBRAIRIE", "DIETETIQUE", "FOURNITURES"] as const).map((section) => (
              <optgroup key={section} label={sectionLabel[section]}>
                {categories
                  .filter((category) => category.section === section)
                  .map((category) => (
                    <option key={category.id} value={category.id}>
                      {category.name}
                    </option>
                  ))}
              </optgroup>
            ))}
          </select>
        </div>
        <div>
          <label htmlFor="author" className="block text-sm font-medium">
            Auteur (livres, optionnel)
          </label>
          <input
            id="author"
            name="author"
            defaultValue={initial?.author}
            className="mt-1 w-full rounded border border-bordeaux/30 px-3 py-2 text-sm"
          />
        </div>
      </div>

      <div>
        <label htmlFor="image" className="block text-sm font-medium">
          Image du produit
        </label>
        {initial?.hasImage && (
          <label className="mt-1 flex items-center gap-2 text-xs text-foreground/70">
            <input type="checkbox" name="removeImage" />
            Retirer l&apos;image actuelle (sinon elle est conservée, ou
            remplacée si vous en envoyez une nouvelle)
          </label>
        )}
        <input
          id="image"
          name="image"
          type="file"
          accept="image/*"
          className="mt-1 w-full rounded border border-bordeaux/30 px-3 py-2 text-sm file:mr-3 file:rounded file:border-0 file:bg-bordeaux file:px-3 file:py-1 file:text-xs file:text-gold"
        />
        <p className="mt-1 text-xs text-foreground/50">
          JPG/PNG/WebP, 5 Mo max — compressée automatiquement.
        </p>
      </div>

      <label className="flex items-center gap-2 text-sm">
        <input type="checkbox" name="isActive" defaultChecked={initial?.isActive ?? true} />
        Produit actif (visible dans la boutique)
      </label>

      <div className="flex gap-3">
        <button
          type="submit"
          disabled={pending}
          className="rounded-lg border border-gold bg-gold px-5 py-2 font-semibold text-bordeaux-dark hover:bg-gold/85 disabled:opacity-60"
        >
          {pending ? "Enregistrement…" : submitLabel}
        </button>
      </div>
    </form>
  );
}
