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
    <div className="mx-auto max-w-2xl px-4 py-12">
      <span className="text-xs font-medium uppercase tracking-wide text-gold">
        {THEME_LABEL[training.theme] ?? training.theme}
      </span>
      <h1 className="mt-1 text-3xl font-semibold text-bordeaux">{training.title}</h1>

      <dl className="mt-4 space-y-1 text-sm text-foreground/80">
        <div>
          <dt className="inline font-medium">Date : </dt>
          <dd className="inline">{dateFormatter.format(training.startAt)}</dd>
        </div>
        <div>
          <dt className="inline font-medium">Durée : </dt>
          <dd className="inline">{training.durationMin} minutes</dd>
        </div>
        <div>
          <dt className="inline font-medium">Format : </dt>
          <dd className="inline">{MODE_LABEL[training.mode]}</dd>
        </div>
      </dl>

      <p className="mt-4 whitespace-pre-line text-foreground/80">{training.description}</p>

      <p className="mt-6 text-sm text-foreground/60">
        Le lieu exact (ou le lien de connexion à distance) est communiqué sur
        la page de confirmation, une fois le paiement validé.
      </p>

      <div className="mt-6 flex items-center gap-4">
        <span className="text-2xl font-semibold">{formatCfa(training.priceCfa)}</span>
        <span className="text-sm text-foreground/60">
          {full
            ? "Complet"
            : `${training.seatsRemaining} place${training.seatsRemaining > 1 ? "s" : ""} restante${training.seatsRemaining > 1 ? "s" : ""} sur ${training.capacity}`}
        </span>
      </div>

      <div className="mt-6">
        {full ? (
          <p className="text-sm text-foreground/60">
            Cet atelier est complet. Revenez bientôt pour la prochaine session.
          </p>
        ) : (
          <RegisterForm trainingId={training.id} />
        )}
      </div>
    </div>
  );
}
