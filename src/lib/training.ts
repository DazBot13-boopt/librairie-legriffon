import "server-only";
import { prisma } from "@/lib/prisma";
import { TrainingTheme } from "@/generated/prisma/client";

// Champs publics uniquement : ne jamais sélectionner `location`/`remoteLink`
// ici. "Accès privé après confirmation effective du paiement" (cahier des
// charges 4.4) — ces deux champs ne doivent être lus que pour une
// inscription CONFIRMED appartenant à l'utilisateur courant, voir la page
// de confirmation.
const PUBLIC_TRAINING_SELECT = {
  id: true,
  slug: true,
  title: true,
  description: true,
  theme: true,
  mode: true,
  priceCfa: true,
  startAt: true,
  durationMin: true,
  capacity: true,
  seatsRemaining: true,
} as const;

export async function listUpcomingTrainings(theme?: string) {
  const validTheme =
    theme && (Object.values(TrainingTheme) as string[]).includes(theme)
      ? (theme as TrainingTheme)
      : undefined;

  return prisma.training.findMany({
    where: {
      isActive: true,
      startAt: { gte: new Date() },
      ...(validTheme ? { theme: validTheme } : {}),
    },
    select: PUBLIC_TRAINING_SELECT,
    orderBy: { startAt: "asc" },
  });
}

export async function getPublicTrainingBySlug(slug: string) {
  return prisma.training.findUnique({
    where: { slug },
    select: PUBLIC_TRAINING_SELECT,
  });
}
