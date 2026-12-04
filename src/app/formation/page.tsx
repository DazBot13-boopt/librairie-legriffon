import Link from "next/link";
import { listUpcomingTrainings } from "@/lib/training";
import { formatCfa } from "@/lib/format";

const THEME_LABEL: Record<string, string> = {
  KABBALE: "Kabbale pratique",
  ANGEOLOGIE: "Angéologie",
  ASTROLOGIE: "Astrologie",
  NUMEROLOGIE: "Numérologie",
  GNOSE: "Gnose",
  PHILOSOPHIE: "Philosophie ésotérique",
  ALCHIMIE: "Alchimie",
};

const MODE_LABEL: Record<string, string> = {
  PRESENTIEL: "Présentiel",
  DISTANCE: "À distance",
  HYBRIDE: "Présentiel + distance",
};

const dateFormatter = new Intl.DateTimeFormat("fr-FR", {
  dateStyle: "full",
  timeStyle: "short",
  timeZone: "Africa/Porto-Novo",
});

export default async function FormationPage(props: PageProps<"/formation">) {
  const searchParams = await props.searchParams;
  const themeParam = searchParams.theme;
  const theme = Array.isArray(themeParam) ? themeParam[0] : themeParam;

  const trainings = await listUpcomingTrainings(theme);

  return (
    <div className="mx-auto max-w-5xl px-4 py-12">
      <h1 className="text-3xl font-semibold text-bordeaux">Formation spirituelle</h1>
      <p className="mt-2 text-foreground/70">
        Kabbale pratique, angéologie, astrologie, numérologie, philosophie ésotérique, alchimie — ateliers en
        présentiel avec participation à distance possible.
      </p>

      <form method="get" className="mt-6 flex flex-wrap items-end gap-3">
        <div>
          <label htmlFor="theme" className="block text-xs font-medium">
            Thématique
          </label>
          <select
            id="theme"
            name="theme"
            defaultValue={theme ?? ""}
            className="mt-1 rounded border border-bordeaux/30 px-2 py-1.5 text-sm"
          >
            <option value="">Toutes</option>
            {Object.entries(THEME_LABEL).map(([value, label]) => (
              <option key={value} value={value}>
                {label}
              </option>
            ))}
          </select>
        </div>
        <button type="submit" className="rounded border border-gold bg-bordeaux px-4 py-1.5 text-sm font-medium text-gold hover:bg-bordeaux-dark">
          Filtrer
        </button>
      </form>

      {trainings.length === 0 ? (
        <p className="mt-8 text-foreground/60">
          Aucun atelier à venir pour le moment{theme ? " dans cette thématique" : ""}.
        </p>
      ) : (
        <div className="mt-8 grid gap-4 sm:grid-cols-2">
          {trainings.map((training) => (
            <Link
              key={training.id}
              href={`/formation/${training.slug}`}
              className="rounded-lg border border-bordeaux/20 bg-beige p-5 hover:border-gold hover:shadow-md"
            >
              <span className="text-xs font-medium uppercase tracking-wide text-gold">
                {THEME_LABEL[training.theme] ?? training.theme}
              </span>
              <h2 className="mt-1 text-lg font-semibold text-bordeaux">{training.title}</h2>
              <p className="mt-2 text-sm text-foreground/70">
                {dateFormatter.format(training.startAt)}
              </p>
              <p className="text-sm text-foreground/70">{MODE_LABEL[training.mode]}</p>
              <div className="mt-3 flex items-center justify-between text-sm">
                <span className="font-medium">{formatCfa(training.priceCfa)}</span>
                <span className="text-foreground/60">
                  {training.seatsRemaining > 0
                    ? `${training.seatsRemaining} place${training.seatsRemaining > 1 ? "s" : ""} restante${training.seatsRemaining > 1 ? "s" : ""}`
                    : "Complet"}
                </span>
              </div>
            </Link>
          ))}
        </div>
      )}
    </div>
  );
}
