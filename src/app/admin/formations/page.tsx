import Link from "next/link";
import { requireAdmin } from "@/lib/auth";
import { prisma } from "@/lib/prisma";
import { formatCfa } from "@/lib/format";
import { toggleTrainingActiveAction } from "@/app/admin/actions";

const THEME_LABEL: Record<string, string> = {
  KABBALE: "Kabbale",
  ANGEOLOGIE: "Angéologie",
  ASTROLOGIE: "Astrologie",
  NUMEROLOGIE: "Numérologie",
  GNOSE: "Gnose",
  PHILOSOPHIE: "Philosophie",
  ALCHIMIE: "Alchimie",
};

const dateFormatter = new Intl.DateTimeFormat("fr-FR", {
  dateStyle: "short",
  timeStyle: "short",
  timeZone: "Africa/Porto-Novo",
});

export default async function AdminTrainingsPage() {
  await requireAdmin();

  const trainings = await prisma.training.findMany({
    include: { _count: { select: { registrations: { where: { status: "CONFIRMED" } } } } },
    orderBy: { startAt: "asc" },
    take: 100,
  });

  return (
    <div className="mx-auto max-w-5xl px-4 py-10">
      <Link href="/admin" className="text-sm text-bordeaux underline hover:text-brand">
        ← Administration
      </Link>
      <div className="mt-2 flex flex-wrap items-center justify-between gap-3">
        <div>
          <h1 className="text-2xl font-semibold text-bordeaux">Formations</h1>
          <p className="text-sm text-foreground/60">{trainings.length} ateliers</p>
        </div>
        <Link
          href="/admin/formations/nouveau"
          className="rounded-lg border border-gold bg-gold px-4 py-2 text-sm font-semibold text-bordeaux-dark hover:bg-gold/85"
        >
          + Nouvelle formation
        </Link>
      </div>

      <div className="mt-6 overflow-x-auto">
        <table className="w-full min-w-[700px] text-left text-sm">
          <thead>
            <tr className="border-b border-bordeaux/20 text-xs uppercase text-foreground/50">
              <th className="py-2 pr-3">Date</th>
              <th className="py-2 pr-3">Titre</th>
              <th className="py-2 pr-3">Thème</th>
              <th className="py-2 pr-3">Prix</th>
              <th className="py-2 pr-3">Inscrits</th>
              <th className="py-2 pr-3">Statut</th>
              <th className="py-2 pr-3"></th>
            </tr>
          </thead>
          <tbody>
            {trainings.map((training) => (
              <tr key={training.id} className="border-b border-bordeaux/10">
                <td className="py-2 pr-3 whitespace-nowrap">{dateFormatter.format(training.startAt)}</td>
                <td className="py-2 pr-3">
                  <Link href={`/admin/formations/${training.id}`} className="font-medium text-bordeaux hover:underline">
                    {training.title}
                  </Link>
                </td>
                <td className="py-2 pr-3 text-foreground/70">{THEME_LABEL[training.theme]}</td>
                <td className="py-2 pr-3 whitespace-nowrap">{formatCfa(training.priceCfa)}</td>
                <td className="py-2 pr-3">
                  {training._count.registrations}/{training.capacity}
                </td>
                <td className="py-2 pr-3">
                  <form action={toggleTrainingActiveAction}>
                    <input type="hidden" name="trainingId" value={training.id} />
                    <button
                      type="submit"
                      className={`rounded-full px-2.5 py-0.5 text-xs font-medium ${
                        training.isActive ? "bg-green-100 text-green-800" : "bg-gray-200 text-gray-600"
                      }`}
                      title="Cliquer pour activer/désactiver"
                    >
                      {training.isActive ? "Actif" : "Inactif"}
                    </button>
                  </form>
                </td>
                <td className="py-2 pr-3 text-right">
                  <Link href={`/admin/formations/${training.id}`} className="text-bordeaux underline hover:text-brand">
                    Modifier
                  </Link>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
        {trainings.length === 0 && (
          <p className="py-8 text-center text-sm text-foreground/50">Aucune formation pour le moment.</p>
        )}
      </div>
    </div>
  );
}
