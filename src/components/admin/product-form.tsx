"use client";

import { useActionState, useRef, useState } from "react";
import type { AdminFormState } from "@/app/admin/actions";

type CategoryOption = { id: string; name: string; section: string };

type ProductValues = {
  id?: string;
  name: string;
  description: string;
  priceCfa: number;
  stock: number;
  author: string;
  categoryId: string;
  isActive: boolean;
  hasImage: boolean;
};

const MAX_DIMENSION = 1200;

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
  const [previewUrl, setPreviewUrl] = useState<string | null>(null);
  const [compressing, setCompressing] = useState(false);
  const imageInputRef = useRef<HTMLInputElement>(null);

  const sectionLabel: Record<string, string> = {
    LIBRAIRIE: "Librairie",
    DIETETIQUE: "Diététique",
    FOURNITURES: "Fournitures",
  };

  // Compression directement dans le navigateur : la photo du téléphone
  // (souvent 3-8 Mo) est réduite à ~100 Ko avant l'envoi, donc ça passe
  // vite même en connexion lente et on ne heurte plus aucune limite.
  function handleImageChange() {
    const input = imageInputRef.current;
    const file = input?.files?.[0];
    if (!input || !file) return;

    const objectUrl = URL.createObjectURL(file);
    setPreviewUrl(objectUrl);
    setCompressing(true);

    const img = new Image();
    img.onload = () => {
      try {
        const scale = Math.min(1, MAX_DIMENSION / Math.max(img.width, img.height));
        const canvas = document.createElement("canvas");
        canvas.width = Math.round(img.width * scale);
        canvas.height = Math.round(img.height * scale);
        const ctx = canvas.getContext("2d");
        if (!ctx) return;
        ctx.drawImage(img, 0, 0, canvas.width, canvas.height);
        canvas.toBlob(
          (blob) => {
            if (blob && blob.size < file.size) {
              const dataTransfer = new DataTransfer();
              dataTransfer.items.add(new File([blob], "photo.webp", { type: "image/webp" }));
              input.files = dataTransfer.files;
            }
            setCompressing(false);
          },
          "image/webp",
          0.82,
        );
      } catch {
        setCompressing(false);
      }
    };
    img.onerror = () => setCompressing(false);
    img.src = objectUrl;
  }

  const currentImageUrl =
    initial?.hasImage && initial.id ? `/images/produit/${initial.id}` : null;

  return (
    <form action={formAction} className="mt-6 grid max-w-2xl gap-5">
      {state?.message && (
        <p className="rounded border border-red-300 bg-red-50 px-3 py-2 text-sm text-red-700">
          {state.message}
        </p>
      )}

      <div>
        <label htmlFor="image" className="block text-sm font-medium">
          Photo du produit
        </label>
        <div className="mt-2 flex items-start gap-4">
          {(previewUrl ?? currentImageUrl) && (
            // eslint-disable-next-line @next/next/no-img-element
            <img
              src={previewUrl ?? currentImageUrl ?? ""}
              alt="Aperçu"
              className="h-24 w-24 rounded-lg border border-bordeaux/20 object-cover"
            />
          )}
          <div className="flex-1">
            <input
              ref={imageInputRef}
              id="image"
              name="image"
              type="file"
              accept="image/*"
              onChange={handleImageChange}
              className="w-full rounded border border-bordeaux/30 bg-white px-3 py-2 text-sm file:mr-3 file:rounded file:border-0 file:bg-bordeaux file:px-3 file:py-1 file:text-xs file:text-brand"
            />
            <p className="mt-1 text-xs text-foreground/50">
              Prends la photo directement avec ton téléphone ou choisis-la dans
              la galerie — elle est réduite automatiquement, envoi rapide même
              en connexion lente.
              {compressing && <span className="ml-1 font-medium text-bordeaux">Préparation de la photo…</span>}
            </p>
            {initial?.hasImage && (
              <label className="mt-2 flex items-center gap-2 text-xs text-foreground/70">
                <input type="checkbox" name="removeImage" />
                Retirer l&apos;image actuelle
              </label>
            )}
          </div>
        </div>
      </div>

      <div>
        <label htmlFor="name" className="block text-sm font-medium">
          Nom du produit *
        </label>
        <input
          id="name"
          name="name"
          required
          defaultValue={initial?.name}
          placeholder="ex : Savon de purification à la sauge"
          className="mt-1 w-full rounded border border-bordeaux/30 px-3 py-2 text-sm"
        />
      </div>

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
            Choisir le rayon…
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
        <label htmlFor="description" className="block text-sm font-medium">
          Description *
        </label>
        <textarea
          id="description"
          name="description"
          required
          rows={3}
          defaultValue={initial?.description}
          placeholder="ex : Savon artisanal pour les rituels de purification, parfum sauge blanche, 100 g."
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
            step={50}
            required
            defaultValue={initial?.priceCfa}
            placeholder="ex : 2500"
            className="mt-1 w-full rounded border border-bordeaux/30 px-3 py-2 text-sm"
          />
        </div>
        <div>
          <label htmlFor="stock" className="block text-sm font-medium">
            Quantité en stock
          </label>
          <input
            id="stock"
            name="stock"
            type="number"
            min={0}
            defaultValue={initial?.stock ?? 10}
            className="mt-1 w-full rounded border border-bordeaux/30 px-3 py-2 text-sm"
          />
        </div>
      </div>

      <div>
        <label htmlFor="author" className="block text-sm font-medium">
          Auteur <span className="font-normal text-foreground/50">(uniquement pour les livres)</span>
        </label>
        <input
          id="author"
          name="author"
          defaultValue={initial?.author}
          className="mt-1 w-full rounded border border-bordeaux/30 px-3 py-2 text-sm"
        />
      </div>

      <label className="flex items-center gap-2 text-sm">
        <input type="checkbox" name="isActive" defaultChecked={initial?.isActive ?? true} />
        Visible dans la boutique (décoche pour cacher sans supprimer)
      </label>

      <div>
        <button
          type="submit"
          disabled={pending || compressing}
          className="w-full rounded-lg border border-gold bg-gold px-5 py-3 text-base font-semibold text-bordeaux-dark hover:bg-gold/85 disabled:opacity-60 sm:w-auto"
        >
          {pending ? "Enregistrement…" : compressing ? "Préparation de la photo…" : submitLabel}
        </button>
      </div>
    </form>
  );
}
