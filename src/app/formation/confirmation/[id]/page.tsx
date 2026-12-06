import { notFound } from "next/navigation";
import Link from "next/link";
import { requireUser } from "@/lib/auth";
import { prisma } from "@/lib/prisma";
import { formatCfa } from "@/lib/format";
import { syncTransactionStatus } from "@/lib/payment-status";

const STATUS_MESSAGE: Record<string, string> = {
  PENDING:
    "Paiement en attente de confirmation. Si vous venez de payer, rechargez cette page dans un instant.",
  CONFIRMED: "Inscription confirmée. Voici les détails d'accès.",
  FAILED: "Le paiement n'a pas abouti. Votre place a été relâchée, vous pouvez réessayer.",
  CANCELLED: "Cette inscription a été annulée.",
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

export default async function TrainingConfirmationPage(
  props: PageProps<"/formation/confirmation/[id]">,
) {
  const user = await requireUser();
  const { id } = await props.params;

  let registration = await prisma.trainingRegistration.findUnique({
    where: { id },
    include: { training: true },
  });

  // 404 plutôt que 403 : ne pas confirmer qu'une inscription existe si
  // elle n'appartient pas à l'utilisateur (IDOR, cahier des charges 7.4).
  if (!registration || registration.userId !== user.id) {
    notFound();
  }

  if (registration.status === "PENDING" && registration.fedapayTransactionId) {
    await syncTransactionStatus(registration.fedapayTransactionId);
    registration = (await prisma.trainingRegistration.findUnique({
      where: { id },
      include: { training: true },
    })) ?? registration;
  }

  const { training } = registration;

  return (
    <div className="mx-auto max-w-2xl px-4 py-12">
      <h1 className="text-3xl font-semibold text-bordeaux">{training.title}</h1>
      <p className="mt-2 text-sm font-medium">{STATUS_MESSAGE[registration.status]}</p>

      <dl className="mt-6 space-y-1 text-sm text-foreground/80">
        <div>
          <dt className="inline font-medium">Date : </dt>
          <dd className="inline">{dateFormatter.format(training.startAt)}</dd>
        </div>
        <div>
          <dt className="inline font-medium">Format : </dt>
          <dd className="inline">{MODE_LABEL[training.mode]}</dd>
        </div>
        <div>
          <dt className="inline font-medium">Montant payé : </dt>
          <dd className="inline">{formatCfa(registration.pricePaidCfa)}</dd>
        </div>
      </dl>

      {registration.status === "CONFIRMED" && (
        <div className="mt-6 rounded border border-gold/50 bg-beige p-4 text-sm">
          <h2 className="font-semibold text-bordeaux">Accès à l&apos;atelier</h2>
          {training.location && (
            <p className="mt-2">
              <span className="font-medium">Lieu : </span>
              {training.location}
            </p>
          )}
          {training.remoteLink && (
            <p className="mt-2">
              <span className="font-medium">Lien de connexion : </span>
              <a href={training.remoteLink} className="text-bordeaux underline">
                {training.remoteLink}
              </a>
            </p>
          )}
          {!training.location && !training.remoteLink && (
            <p className="mt-2 text-foreground/60">
              Les détails d&apos;accès vous seront communiqués directement.
            </p>
          )}
        </div>
      )}

      <Link href="/compte" className="mt-6 inline-block text-bordeaux underline">
        Voir mes formations
      </Link>
    </div>
  );
}
