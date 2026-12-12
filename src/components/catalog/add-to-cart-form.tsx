"use client";

import { useRef, useState, useTransition } from "react";
import { addToCartAction } from "@/app/panier/actions";

/**
 * Formulaire d'ajout au panier avec retour visuel immédiat :
 * « Ajout… » pendant la requête puis « ✓ Ajouté ! » pendant ~2s,
 * sans rechargement de la page.
 */
export function AddToCartForm({
  productId,
  showQuantity = false,
  compact = false,
  maxStock,
}: {
  productId: string;
  showQuantity?: boolean;
  compact?: boolean;
  maxStock?: number;
}) {
  const [pending, startTransition] = useTransition();
  const [added, setAdded] = useState(false);
  const formRef = useRef<HTMLFormElement>(null);
  const timerRef = useRef<ReturnType<typeof setTimeout>>(null);

  function handleSubmit(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const formData = new FormData(event.currentTarget);
    startTransition(async () => {
      await addToCartAction(formData);
      setAdded(true);
      if (timerRef.current) clearTimeout(timerRef.current);
      timerRef.current = setTimeout(() => setAdded(false), 2500);
    });
  }

  return (
    <form
      ref={formRef}
      onSubmit={handleSubmit}
      className={showQuantity ? "flex items-center gap-3" : undefined}
    >
      <input type="hidden" name="productId" value={productId} />
      {showQuantity ? (
        <>
          <label htmlFor="quantity" className="text-sm text-parchment/80">
            Quantité
          </label>
          <input
            id="quantity"
            type="number"
            name="quantity"
            min={1}
            max={maxStock}
            defaultValue={1}
            className="field-control w-24"
          />
        </>
      ) : (
        <input type="hidden" name="quantity" value="1" />
      )}
      <button
        type="submit"
        disabled={pending || added}
        className={`inline-flex items-center justify-center rounded-md font-semibold transition-all duration-200 ${
          compact ? "px-3.5 py-1.5 text-xs" : "px-5 py-2.5 text-sm"
        } ${
          added
            ? "scale-105 border border-gold bg-gold/15 text-brand-deep"
            : pending
              ? "cursor-wait border border-gold/40 bg-gold/40 text-night/70"
              : "btn-gold"
        }`}
      >
        {added ? "✓ Ajouté !" : pending ? "Ajout…" : "Ajouter au panier"}
      </button>
    </form>
  );
}
