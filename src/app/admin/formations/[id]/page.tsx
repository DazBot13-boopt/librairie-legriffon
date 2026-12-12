import Link from "next/link";
import { notFound } from "next/navigation";
import { requireAdmin } from "@/lib/auth";
import { prisma } from "@/lib/prisma";
import { updateTrainingAction } from "@/app/admin/actions";
import { TrainingForm } from "@/components/admin/training-form";

function toLocalInput(date: Date): string {
  // datetime-local attend "YYYY-MM-DDTHH:mm" en heure de Cotonou (UTC+1).
  const cotonou = new Date(date.getTime() + 60 * 60 * 1000);
  return cotonou.toISOString().slice(0, 16);
}

export default async function EditTrainingPage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  await requireAdmin();
  const { id } = await params;

  const training = await prisma.training.findUnique({
    where: { id },
    include: {
      registrations: {
        where: { status: "CONFIRMED" },
        include: { user: { select: { email: true, name: true } } },
      },
    },
  });
  if (!training) notFound();

  const boundAction = updateTrainingAction.bind(null, training.id);

  return (
    <div className="mx-auto max-w-3xl px-4 py-10">
      <Link href="/admin/formations" className="text-sm text-bordeaux underline hover:text-brand">
        ← Formations
      </Link>
      <h1 className="mt-2 text-2xl font-semibold text-bordeaux">Modifier : {training.title}</h1>

      {training.registrations.length > 0 && (
        <section className="mt-4 rounded-lg border border-bordeaux/15 bg-beige p-4">
          <h2 className="font-semibold text-bordeaux">
            Inscrits confirmés ({training.registrations.length})
          </h2>
          <ul className="mt-2 text-sm">
            {training.registrations.map((registration) => (
              <li key={registration.id} className="py-1">
                {registration.user.name ?? registration.user.email}
                <span className="ml-2 text-xs text-foreground/50">{registration.user.email}</span>
              </li>
            ))}
          </ul>
        </section>
      )}

      <TrainingForm
        action={boundAction}
        submitLabel="Enregistrer les modifications"
        initial={{
          title: training.title,
          description: training.description,
          theme: training.theme,
          mode: training.mode,
          priceCfa: training.priceCfa,
          durationMin: training.durationMin,
          capacity: training.capacity,
          startAtLocal: toLocalInput(training.startAt),
          location: training.location ?? "",
          remoteLink: training.remoteLink ?? "",
          isActive: training.isActive,
        }}
      />
    </div>
  );
}
