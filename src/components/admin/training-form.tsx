"use client";

import { useActionState } from "react";
import type { AdminFormState } from "@/app/admin/actions";

type TrainingValues = {
  title: string;
  description: string;
  theme: string;
  mode: string;
  priceCfa: number;
  durationMin: number;
  capacity: number;
  startAtLocal: string; // format datetime-local
  location: string;
  remoteLink: string;
  isActive: boolean;
};

const THEMES: [string, string][] = [
  ["KABBALE", "Kabbale pratique"],
  ["ANGEOLOGIE", "Angéologie"],
  ["ASTROLOGIE", "Astrologie"],
  ["NUMEROLOGIE", "Numérologie"],
  ["GNOSE", "Gnose"],
  ["PHILOSOPHIE", "Philosophie ésotérique"],
  ["ALCHIMIE", "Alchimie"],
];

const MODES: [string, string][] = [
  ["PRESENTIEL", "Présentiel"],
  ["DISTANCE", "À distance"],
  ["HYBRIDE", "Présentiel + distance"],
];

export function TrainingForm({
  action,
  initial,
  submitLabel,
}: {
  action: (prevState: AdminFormState, formData: FormData) => Promise<AdminFormState>;
  initial?: TrainingValues;
  submitLabel: string;
}) {
  const [state, formAction, pending] = useActionState(action, undefined);

  return (
    <form action={formAction} className="mt-6 grid max-w-2xl gap-4">
      {state?.message && (
        <p className="rounded border border-red-300 bg-red-50 px-3 py-2 text-sm text-red-700">
          {state.message}
        </p>
      )}

      <div>
        <label htmlFor="title" className="block text-sm font-medium">Titre *</label>
        <input id="title" name="title" required defaultValue={initial?.title}
          className="mt-1 w-full rounded border border-bordeaux/30 px-3 py-2 text-sm" />
      </div>

      <div>
        <label htmlFor="description" className="block text-sm font-medium">Description *</label>
        <textarea id="description" name="description" required rows={3} defaultValue={initial?.description}
          className="mt-1 w-full rounded border border-bordeaux/30 px-3 py-2 text-sm" />
      </div>

      <div className="grid gap-4 sm:grid-cols-2">
        <div>
          <label htmlFor="theme" className="block text-sm font-medium">Thématique *</label>
          <select id="theme" name="theme" required defaultValue={initial?.theme ?? "KABBALE"}
            className="mt-1 w-full rounded border border-bordeaux/30 px-3 py-2 text-sm">
            {THEMES.map(([value, label]) => (
              <option key={value} value={value}>{label}</option>
            ))}
          </select>
        </div>
        <div>
          <label htmlFor="mode" className="block text-sm font-medium">Mode *</label>
          <select id="mode" name="mode" required defaultValue={initial?.mode ?? "HYBRIDE"}
            className="mt-1 w-full rounded border border-bordeaux/30 px-3 py-2 text-sm">
            {MODES.map(([value, label]) => (
              <option key={value} value={value}>{label}</option>
            ))}
          </select>
        </div>
      </div>

      <div className="grid gap-4 sm:grid-cols-3">
        <div>
          <label htmlFor="priceCfa" className="block text-sm font-medium">Prix (FCFA) *</label>
          <input id="priceCfa" name="priceCfa" type="number" min={0} required defaultValue={initial?.priceCfa}
            className="mt-1 w-full rounded border border-bordeaux/30 px-3 py-2 text-sm" />
        </div>
        <div>
          <label htmlFor="durationMin" className="block text-sm font-medium">Durée (min) *</label>
          <input id="durationMin" name="durationMin" type="number" min={15} step={15} required defaultValue={initial?.durationMin ?? 120}
            className="mt-1 w-full rounded border border-bordeaux/30 px-3 py-2 text-sm" />
        </div>
        <div>
          <label htmlFor="capacity" className="block text-sm font-medium">Places *</label>
          <input id="capacity" name="capacity" type="number" min={1} required defaultValue={initial?.capacity ?? 12}
            className="mt-1 w-full rounded border border-bordeaux/30 px-3 py-2 text-sm" />
        </div>
      </div>

      <div>
        <label htmlFor="startAt" className="block text-sm font-medium">Date et heure (Cotonou) *</label>
        <input id="startAt" name="startAt" type="datetime-local" required defaultValue={initial?.startAtLocal}
          className="mt-1 w-full rounded border border-bordeaux/30 px-3 py-2 text-sm" />
      </div>

      <div className="grid gap-4 sm:grid-cols-2">
        <div>
          <label htmlFor="location" className="block text-sm font-medium">Lieu (présentiel)</label>
          <input id="location" name="location" defaultValue={initial?.location}
            placeholder="Librairie Le Griffon, Cotonou"
            className="mt-1 w-full rounded border border-bordeaux/30 px-3 py-2 text-sm" />
        </div>
        <div>
          <label htmlFor="remoteLink" className="block text-sm font-medium">Lien visio (distance)</label>
          <input id="remoteLink" name="remoteLink" type="url" defaultValue={initial?.remoteLink}
            placeholder="https://meet…"
            className="mt-1 w-full rounded border border-bordeaux/30 px-3 py-2 text-sm" />
          <p className="mt-1 text-xs text-foreground/50">
            Visible uniquement par les inscrits confirmés.
          </p>
        </div>
      </div>

      <label className="flex items-center gap-2 text-sm">
        <input type="checkbox" name="isActive" defaultChecked={initial?.isActive ?? true} />
        Formation active (visible sur le site)
      </label>

      <div>
        <button type="submit" disabled={pending}
          className="rounded-lg border border-gold bg-gold px-5 py-2 font-semibold text-bordeaux-dark hover:bg-gold/85 disabled:opacity-60">
          {pending ? "Enregistrement…" : submitLabel}
        </button>
      </div>
    </form>
  );
}
