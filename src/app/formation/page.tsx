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
    <div className="mx-auto max-w-6xl px-4 py-14 sm:px-6">
      <p className="kicker">Transmission</p>
      <h1 className="mt-3 font-serif text-4xl font-semibold text-brand-deep sm:text-5xl">Formations spirituelles</h1>
      <p className="mt-4 max-w-2xl font-serif text-lg italic leading-relaxed text-parchment/70">
        Kabbale pratique, angéologie, astrologie, numérologie, philosophie ésotérique, alchimie — ateliers en
        présentiel avec participation à distance possible.
      </p>
      <div className="goldrule mt-6" />

      <form method="get" className="mt-8 flex flex-wrap items-end gap-3">
        <div>
          <label htmlFor="theme" className="block text-[11px] font-semibold uppercase tracking-[0.14em] text-parchment/60">
            Thématique
          </label>
          <select id="theme" name="theme" defaultValue={theme ?? ""} className="field-control mt-1.5 text-sm">
            <option value="">Toutes</option>
            {Object.entries(THEME_LABEL).map(([value, label]) => (
              <option key={value} value={value}>{label}</option>
            ))}
          </select>
        </div>
        <button type="submit" className="btn-gold px-5 py-2.5 text-sm">Filtrer</button>
      </form>

      {trainings.length === 0 ? (
        <p className="mt-10 text-parchment/60">
          Aucun atelier à venir pour le moment{theme ? " dans cette thématique" : ""}.
        </p>
      ) : (
        <div className="mt-10 grid gap-5 sm:grid-cols-2">
          {trainings.map((training) => (
            <Link key={training.id} href={`/formation/${training.slug}`} className="mystic-card group flex flex-col p-6">
              <span className="self-start rounded-full border border-gold/30 bg-gold/10 px-3 py-0.5 text-[11px] font-semibold uppercase tracking-[0.14em] text-brand">
                {THEME_LABEL[training.theme] ?? training.theme}
              </span>
              <h2 className="mt-3 font-serif text-xl font-semibold text-parchment group-hover:text-brand-deep">{training.title}</h2>
              <p className="mt-2 text-sm text-parchment/65">{dateFormatter.format(training.startAt)}</p>
              <p className="text-sm text-parchment/65">{MODE_LABEL[training.mode]}</p>
              <div className="mt-4 flex items-center justify-between border-t border-line/70 pt-3.5 text-sm">
                <span className="font-serif text-base font-semibold text-brand">{formatCfa(training.priceCfa)}</span>
                <span className="text-parchment/55">
                  {training.seatsRemaining > 0 ? "Inscriptions ouvertes" : "Complet"}
                </span>
              </div>
            </Link>
          ))}
        </div>
      )}
    </div>
  );
}
