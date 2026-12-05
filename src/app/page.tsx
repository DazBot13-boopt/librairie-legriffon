import Link from "next/link";
import { prisma } from "@/lib/prisma";
import { listUpcomingTrainings } from "@/lib/training";
import { formatCfa } from "@/lib/format";
import { AddToCartForm } from "@/components/catalog/add-to-cart-form";
import { HeroVideo } from "@/components/home/hero-video";

const PILIERS = [
  {
    href: "/librairie",
    label: "Librairie ésotérique",
    description:
      "Astrologie, tarot, oracles, rituels, bougies, encens, pierres et cristaux.",
    icon: (
      <svg viewBox="0 0 48 48" fill="none" className="h-10 w-10" aria-hidden>
        <path
          d="M8 6h28a2 2 0 012 2v30a2 2 0 01-2 2H12a4 4 0 01-4-4V6z"
          stroke="currentColor"
          strokeWidth="2"
        />
        <path d="M12 40a2 2 0 010-4h26" stroke="currentColor" strokeWidth="2" />
        <path d="M16 14h12M16 20h8" stroke="currentColor" strokeWidth="2" strokeLinecap="round" />
      </svg>
    ),
  },
  {
    href: "/dietetique",
    label: "Diététique & Bien-être",
    description:
      "Livres de bien-être, plantes médicinales, nutrition naturelle.",
    icon: (
      <svg viewBox="0 0 48 48" fill="none" className="h-10 w-10" aria-hidden>
        <path
          d="M24 42s-14-8-14-20c0-6 4-10 9-10 3 0 5 2 5 2s2-2 5-2c5 0 9 4 9 10 0 12-14 20-14 20z"
          stroke="currentColor"
          strokeWidth="2"
          strokeLinejoin="round"
        />
        <path d="M24 20v14M18 28h12" stroke="currentColor" strokeWidth="2" strokeLinecap="round" />
      </svg>
    ),
  },
  {
    href: "/formation",
    label: "Formations spirituelles",
    description:
      "Kabbale, gnose, philosophie ésotérique, alchimie — en présentiel et à distance.",
    icon: (
      <svg viewBox="0 0 48 48" fill="none" className="h-10 w-10" aria-hidden>
        <path
          d="M24 6l18 10-18 10L6 16z"
          stroke="currentColor"
          strokeWidth="2"
          strokeLinejoin="round"
        />
        <path d="M10 18v14c0 4 6 8 14 8s14-4 14-8V18" stroke="currentColor" strokeWidth="2" />
        <path d="M42 16v12" stroke="currentColor" strokeWidth="2" strokeLinecap="round" />
      </svg>
    ),
  },
  {
    href: "/box",
    label: "Box mensuelle",
    description:
      "Chaque mois : un livre, une pierre et une bougie thématique, choisis pour votre pratique.",
    icon: (
      <svg viewBox="0 0 48 48" fill="none" className="h-10 w-10" aria-hidden>
        <path
          d="M8 16h32v24H8zM8 16l4-8h24l4 8M24 16v24"
          stroke="currentColor"
          strokeWidth="2"
          strokeLinejoin="round"
        />
        <path d="M18 8c-2 0-4 2-4 4s2 4 6 4h4c4 0 6-2 6-4s-2-4-4-4c-2 0-4 2-4 4s-2-4-4-4z"
          stroke="currentColor" strokeWidth="1.5" strokeLinejoin="round" />
      </svg>
    ),
  },
  {
    href: "/fournitures",
    label: "Fournitures rituelles",
    description:
      "Cahiers rituels, grimoires vierges, stylos spéciaux, carnets d'intentions.",
    icon: (
      <svg viewBox="0 0 48 48" fill="none" className="h-10 w-10" aria-hidden>
        <path
          d="M14 6l20 0a2 2 0 012 2v32a2 2 0 01-2 2H14a2 2 0 01-2-2V8a2 2 0 012-2z"
          stroke="currentColor"
          strokeWidth="2"
        />
        <path d="M18 14h12M18 20h12M18 26h8" stroke="currentColor" strokeWidth="2" strokeLinecap="round" />
        <circle cx="32" cy="36" r="6" fill="currentColor" opacity="0.15" />
        <path d="M30 36l2 2 4-4" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round" />
      </svg>
    ),
  },
];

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
  day: "numeric",
  month: "long",
  timeZone: "Africa/Porto-Novo",
});

export default async function Home() {
  const [featuredProducts, trainings, boxPlans] = await Promise.all([
    prisma.product.findMany({
      where: { isActive: true, stock: { gt: 0 } },
      include: { category: true, image: { select: { productId: true } } },
      orderBy: { createdAt: "desc" },
      take: 6,
    }),
    listUpcomingTrainings(),
    prisma.boxPlan.findMany({
      where: { isActive: true },
      orderBy: { order: "asc" },
      take: 3,
    }),
  ]);

  const nextTrainings = trainings.slice(0, 3);

  return (
    <>
      {/* ── Hero ─────────────────────────────────────────────── */}
      <section className="relative overflow-hidden bg-bordeaux text-beige">
        <div className="absolute inset-0 opacity-10">
          <div className="absolute inset-0" style={{
            backgroundImage:
              "radial-gradient(circle at 20% 50%, var(--color-gold) 0%, transparent 50%), radial-gradient(circle at 80% 20%, rgba(255,255,255,0.3) 0%, transparent 40%)",
          }} />
        </div>
        <div className="relative mx-auto max-w-5xl px-4 py-10 text-center sm:py-14">
          <HeroVideo />
          <p className="mt-6 text-sm font-medium uppercase tracking-[0.25em] text-gold">
            Librairie ésotérique &middot; Cotonou
          </p>
          <h1 className="mt-4 text-4xl font-bold tracking-tight text-gold sm:text-5xl lg:text-6xl">
            Le Griffon
          </h1>
          <p className="mx-auto mt-6 max-w-2xl text-lg text-beige/80 sm:text-xl">
            Votre espace de savoirs ancestraux, de bien-être et de
            transformation intérieure. Livres, rituels, formations et box
            thématiques — un chemin pour chaque quête.
          </p>
          <div className="mt-8 flex flex-wrap justify-center gap-4">
            <Link
              href="/librairie"
              className="rounded-lg border border-gold bg-bordeaux-dark px-6 py-3 font-semibold text-gold transition hover:bg-gold hover:text-bordeaux-dark"
            >
              Explorer le catalogue
            </Link>
            <Link
              href="/formation"
              className="rounded-lg border border-gold px-6 py-3 font-semibold text-gold transition hover:bg-gold/10"
            >
              Voir les formations
            </Link>
          </div>
        </div>
      </section>

      {/* ── Le messager ──────────────────────────────────────── */}
      <section className="mx-auto max-w-5xl px-4 py-16">
        <div className="flex flex-col items-center gap-8 sm:flex-row sm:gap-12">
          <video
            src="/griffon-cieux.mp4"
            poster="/griffon-livres-poster.jpg"
            autoPlay
            muted
            loop
            playsInline
            preload="metadata"
            aria-hidden
            className="aspect-video w-full max-w-sm shrink-0 rounded-xl border border-gold/40 object-cover shadow-2xl sm:w-96"
          />
          <div className="text-center sm:text-left">
            <p className="text-sm font-medium uppercase tracking-[0.25em] text-gold">
              Le messager du savoir
            </p>
            <h2 className="mt-3 text-2xl font-semibold text-bordeaux sm:text-3xl">
              Des cieux jusqu&apos;à vos mains
            </h2>
            <p className="mt-4 text-foreground/70">
              Le griffon, gardien mythique des trésors et des savoirs
              anciens, traverse les cieux pour rapporter les ouvrages les
              plus rares. C&apos;est lui qui a choisi chaque livre, chaque
              objet, chaque enseignement que vous trouverez ici — déposés
              avec soin au seuil de notre librairie de Cotonou, pour celles
              et ceux qui cherchent.
            </p>
            <Link
              href="/librairie"
              className="mt-6 inline-block rounded-lg border border-gold bg-gold px-5 py-2.5 font-semibold text-bordeaux-dark transition hover:bg-gold/85"
            >
              Découvrir ses trouvailles
            </Link>
          </div>
        </div>
      </section>

      {/* ── Piliers ──────────────────────────────────────────── */}
      <section className="mx-auto max-w-5xl px-4 py-16">
        <h2 className="text-center text-2xl font-semibold text-bordeaux sm:text-3xl">
          Nos univers
        </h2>
        <p className="mx-auto mt-2 max-w-xl text-center text-foreground/60">
          Quatre espaces pour nourrir votre pratique et votre quotidien.
        </p>
        <div className="mt-10 grid gap-6 sm:grid-cols-2 lg:grid-cols-4">
          {PILIERS.map((pilier) => (
            <Link
              key={pilier.href}
              href={pilier.href}
              className="group flex flex-col items-center rounded-xl border border-bordeaux/10 bg-white/60 p-6 text-center transition hover:border-gold hover:shadow-lg"
            >
              <span className="text-bordeaux transition group-hover:text-gold">
                {pilier.icon}
              </span>
              <h3 className="mt-4 text-lg font-semibold text-bordeaux">
                {pilier.label}
              </h3>
              <p className="mt-2 text-sm text-foreground/60">
                {pilier.description}
              </p>
            </Link>
          ))}
        </div>
      </section>

      {/* ── Produits vedettes ────────────────────────────────── */}
      <section className="bg-bordeaux/[0.03] py-16">
        <div className="mx-auto max-w-5xl px-4">
          <div className="flex items-end justify-between">
            <div>
              <h2 className="text-2xl font-semibold text-bordeaux sm:text-3xl">
                Nouveautés
              </h2>
              <p className="mt-1 text-foreground/60">
                Les derniers arrivages au catalogue.
              </p>
            </div>
            <Link
              href="/librairie"
              className="hidden text-sm font-medium text-bordeaux hover:text-gold sm:block"
            >
              Tout voir &rarr;
            </Link>
          </div>
          <div className="mt-8 grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
            {featuredProducts.map((product) => (
              <div
                key={product.id}
                className="flex flex-col rounded-xl border border-bordeaux/10 bg-white p-5 transition hover:shadow-md"
              >
                {product.image && (
                  <Link href={`/produit/${product.slug}`} className="-mx-5 -mt-5 mb-3 block overflow-hidden rounded-t-xl">
                    {/* eslint-disable-next-line @next/next/no-img-element */}
                    <img
                      src={`/images/produit/${product.id}`}
                      alt={product.name}
                      className="aspect-[4/3] w-full object-cover"
                      loading="lazy"
                    />
                  </Link>
                )}
                <Link href={`/produit/${product.slug}`} className="flex-1">
                  <span className="text-xs font-medium uppercase tracking-wide text-gold">
                    {product.category.name}
                  </span>
                  <h3 className="mt-1 font-semibold text-bordeaux">
                    {product.name}
                  </h3>
                  {product.author && (
                    <p className="mt-0.5 text-xs text-foreground/50">
                      {product.author}
                    </p>
                  )}
                  <p className="mt-2 text-sm text-foreground/60 line-clamp-2">
                    {product.description}
                  </p>
                </Link>
                <div className="mt-4 flex items-center justify-between border-t border-bordeaux/5 pt-3">
                  <span className="font-semibold text-gold">
                    {formatCfa(product.priceCfa)}
                  </span>
<AddToCartForm productId={product.id} compact />
                </div>
              </div>
            ))}
          </div>
          <div className="mt-6 text-center sm:hidden">
            <Link
              href="/librairie"
              className="text-sm font-medium text-bordeaux hover:text-gold"
            >
              Voir tout le catalogue &rarr;
            </Link>
          </div>
        </div>
      </section>

      {/* ── Formations à venir ───────────────────────────────── */}
      {nextTrainings.length > 0 && (
        <section className="mx-auto max-w-5xl px-4 py-16">
          <div className="flex items-end justify-between">
            <div>
              <h2 className="text-2xl font-semibold text-bordeaux sm:text-3xl">
                Prochaines formations
              </h2>
              <p className="mt-1 text-foreground/60">
                Ateliers en présentiel et à distance, places limitées.
              </p>
            </div>
            <Link
              href="/formation"
              className="hidden text-sm font-medium text-bordeaux hover:text-gold sm:block"
            >
              Toutes les formations &rarr;
            </Link>
          </div>
          <div className="mt-8 grid gap-5 sm:grid-cols-3">
            {nextTrainings.map((training) => (
              <Link
                key={training.id}
                href={`/formation/${training.slug}`}
                className="group flex flex-col rounded-xl border border-bordeaux/10 bg-white p-5 transition hover:border-gold hover:shadow-md"
              >
                <span className="self-start rounded-full bg-gold/15 px-3 py-0.5 text-xs font-semibold uppercase text-gold">
                  {THEME_LABEL[training.theme] ?? training.theme}
                </span>
                <h3 className="mt-3 flex-1 font-semibold text-bordeaux group-hover:text-bordeaux-dark">
                  {training.title}
                </h3>
                <div className="mt-3 space-y-1 text-sm text-foreground/60">
                  <p>{dateFormatter.format(training.startAt)}</p>
                  <p>{training.durationMin} min</p>
                </div>
                <div className="mt-3 flex items-center justify-between border-t border-bordeaux/5 pt-3 text-sm">
                  <span className="font-semibold text-bordeaux">
                    {formatCfa(training.priceCfa)}
                  </span>
                  <span className="text-foreground/50">
                    {training.seatsRemaining > 0
                      ? `${training.seatsRemaining} place${training.seatsRemaining > 1 ? "s" : ""}`
                      : "Complet"}
                  </span>
                </div>
              </Link>
            ))}
          </div>
          <div className="mt-6 text-center sm:hidden">
            <Link
              href="/formation"
              className="text-sm font-medium text-bordeaux hover:text-gold"
            >
              Toutes les formations &rarr;
            </Link>
          </div>
        </section>
      )}

      {/* ── Box abonnement ───────────────────────────────────── */}
      <section className="bg-bordeaux text-beige">
        <div className="mx-auto max-w-5xl px-4 py-16">
          <div className="text-center">
            <p className="text-sm font-medium uppercase tracking-[0.2em] text-gold">
              Abonnement
            </p>
            <h2 className="mt-2 text-2xl font-bold sm:text-3xl">
              Box Le Griffon
            </h2>
            <p className="mx-auto mt-3 max-w-lg text-beige/70">
              Chaque mois, recevez un livre, une pierre et une bougie
              thématique choisis pour accompagner votre pratique.
            </p>
          </div>
          <div className="mt-10 grid gap-6 sm:grid-cols-3">
            {boxPlans.map((plan) => (
              <div
                key={plan.id}
                className="flex flex-col rounded-xl border border-gold/20 bg-white/5 p-6 text-center backdrop-blur-sm"
              >
                <h3 className="text-lg font-semibold text-gold">{plan.name}</h3>
                <p className="mt-2 flex-1 text-sm text-beige/60">
                  {plan.description}
                </p>
                <p className="mt-4 text-3xl font-bold">
                  {formatCfa(plan.priceCfa)}
                </p>
                <p className="mt-1 text-xs text-beige/50">
                  {plan.billingPeriodMonths === 1
                    ? "par mois"
                    : `tous les ${plan.billingPeriodMonths} mois`}
                </p>
                <Link
                  href="/box"
                  className="mt-5 rounded-lg border border-gold bg-bordeaux-dark px-4 py-2.5 text-sm font-semibold text-gold transition hover:bg-gold hover:text-bordeaux-dark"
                >
                  S&apos;abonner
                </Link>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* ── Bandeau de réassurance ────────────────────────────── */}
      <section className="mx-auto max-w-5xl px-4 py-14">
        <div className="grid gap-8 text-center sm:grid-cols-3">
          <div>
            <span className="inline-block rounded-full bg-bordeaux/10 p-3 text-bordeaux">
              <svg viewBox="0 0 24 24" fill="none" className="h-6 w-6" aria-hidden>
                <path d="M12 2L2 7l10 5 10-5-10-5zM2 17l10 5 10-5M2 12l10 5 10-5" stroke="currentColor" strokeWidth="1.5" strokeLinejoin="round" />
              </svg>
            </span>
            <h3 className="mt-3 font-semibold text-bordeaux">
              Livraison partout au Bénin
            </h3>
            <p className="mt-1 text-sm text-foreground/60">
              Cotonou, villes du Bénin et international via DHL.
            </p>
          </div>
          <div>
            <span className="inline-block rounded-full bg-bordeaux/10 p-3 text-bordeaux">
              <svg viewBox="0 0 24 24" fill="none" className="h-6 w-6" aria-hidden>
                <path d="M12 22s8-4 8-10V5l-8-3-8 3v7c0 6 8 10 8 10z" stroke="currentColor" strokeWidth="1.5" strokeLinejoin="round" />
                <path d="M9 12l2 2 4-4" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round" />
              </svg>
            </span>
            <h3 className="mt-3 font-semibold text-bordeaux">
              Paiement Mobile Money
            </h3>
            <p className="mt-1 text-sm text-foreground/60">
              MTN MoMo, Moov Money — paiement sécurisé via FedaPay.
            </p>
          </div>
          <div>
            <span className="inline-block rounded-full bg-bordeaux/10 p-3 text-bordeaux">
              <svg viewBox="0 0 24 24" fill="none" className="h-6 w-6" aria-hidden>
                <circle cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="1.5" />
                <path d="M12 6v6l4 2" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" />
              </svg>
            </span>
            <h3 className="mt-3 font-semibold text-bordeaux">
              Formations à la carte
            </h3>
            <p className="mt-1 text-sm text-foreground/60">
              En présentiel à Cotonou ou à distance, à votre rythme.
            </p>
          </div>
        </div>
      </section>
    </>
  );
}
