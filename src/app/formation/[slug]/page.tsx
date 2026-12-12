import { notFound } from "next/navigation";
import { getPublicTrainingBySlug } from "@/lib/training";
import { formatCfa } from "@/lib/format";
import { RegisterForm } from "@/components/formation/register-form";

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
  HYBRIDE: "Présentiel, avec participation à distance possible",
};

const dateFormatter = new Intl.DateTimeFormat("fr-FR", {
  dateStyle: "full",
  timeStyle: "short",
  timeZone: "Africa/Porto-Novo",
});

export default async function TrainingPage(props: PageProps<"/formation/[slug]">) {
  const { slug } = await props.params;
  const training = await getPublicTrainingBySlug(slug);

  if (!training) {
    notFound();
  }

  const full = training.seatsRemaining <= 0;

  return (
    <div className="mx-auto max-w-2xl px-4 py-14 sm:px-6">
      <span className="text-[11px] font-semibold uppercase tracking-[0.16em] text-brand">
        {THEME_LABEL[training.theme] ?? training.theme}
      </span>
      <h1 className="mt-2 font-serif text-3xl font-semibold text-brand-deep sm:text-4xl">{training.title}</h1>

      <dl className="mt-5 space-y-1.5 text-sm text-parchment/80">
        <div><dt className="inline font-medium text-parchment">Date : </dt><dd className="inline">{dateFormatter.format(training.startAt)}</dd></div>
        <div><dt className="inline font-medium text-parchment">Durée : </dt><dd className="inline">{training.durationMin} minutes</dd></div>
        <div><dt className="inline font-medium text-parchment">Format : </dt><dd className="inline">{MODE_LABEL[training.mode]}</dd></div>
      </dl>

      <div className="goldrule mt-6" />
      <p className="mt-5 whitespace-pre-line font-serif text-lg leading-relaxed text-parchment/80">{training.description}</p>

      <p className="mt-6 text-sm text-parchment/55">
        Le lieu exact (ou le lien de connexion à distance) est communiqué sur la page de confirmation, une
        fois le paiement validé.
      </p>

      <div className="mt-7 flex items-center gap-4">
        <span className="font-serif text-3xl font-semibold text-brand">{formatCfa(training.priceCfa)}</span>
        <span className="text-sm text-parchment/60">{full ? "Complet" : "Inscriptions ouvertes"}</span>
      </div>

      <div className="mt-6">
        {full ? (
          <p className="text-sm text-parchment/60">Cet atelier est complet. Revenez bientôt pour la prochaine session.</p>
        ) : (
          <RegisterForm trainingId={training.id} />
        )}
      </div>
    </div>
  );
}
