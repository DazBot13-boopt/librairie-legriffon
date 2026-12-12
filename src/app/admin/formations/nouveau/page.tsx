import Link from "next/link";
import { requireAdmin } from "@/lib/auth";
import { createTrainingAction } from "@/app/admin/actions";
import { TrainingForm } from "@/components/admin/training-form";

export default async function NewTrainingPage() {
  await requireAdmin();

  return (
    <div className="mx-auto max-w-3xl px-4 py-10">
      <Link href="/admin/formations" className="text-sm text-bordeaux underline hover:text-brand">
        ← Formations
      </Link>
      <h1 className="mt-2 text-2xl font-semibold text-bordeaux">Nouvelle formation</h1>
      <TrainingForm action={createTrainingAction} submitLabel="Créer la formation" />
    </div>
  );
}
