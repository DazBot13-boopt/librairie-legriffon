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
    description: "Astrologie, tarot, oracles, rituels, bougies, encens, pierres et cristaux.",
    icon: (
      <svg viewBox="0 0 48 48" fill="none" className="h-9 w-9" aria-hidden>
        <path d="M8 6h28a2 2 0 012 2v30a2 2 0 01-2 2H12a4 4 0 01-4-4V6z" stroke="currentColor" strokeWidth="1.6" />
        <path d="M12 40a2 2 0 010-4h26" stroke="currentColor" strokeWidth="1.6" />
        <path d="M16 14h12M16 20h8" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" />
      </svg>
    ),
  },
  {
    href: "/dietetique",
    label: "Diététique & bien-être",
    description: "Livres de bien-être, plantes médicinales, nutrition naturelle.",
    icon: (
      <svg viewBox="0 0 48 48" fill="none" className="h-9 w-9" aria-hidden>
        <path d="M24 42s-14-8-14-20c0-6 4-10 9-10 3 0 5 2 5 2s2-2 5-2c5 0 9 4 9 10 0 12-14 20-14 20z" stroke="currentColor" strokeWidth="1.6" strokeLinejoin="round" />
        <path d="M24 20v14M18 28h12" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" />
      </svg>
    ),
  },
  {
    href: "/formation",
    label: "Formations spirituelles",
    description: "Kabbale, gnose, philosophie ésotérique, alchimie — présentiel et distance.",
    icon: (
      <svg viewBox="0 0 48 48" fill="none" className="h-9 w-9" aria-hidden>
        <path d="M24 6l18 10-18 10L6 16z" stroke="currentColor" strokeWidth="1.6" strokeLinejoin="round" />
        <path d="M10 18v14c0 4 6 8 14 8s14-4 14-8V18" stroke="currentColor" strokeWidth="1.6" />
        <path d="M42 16v12" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" />
      </svg>
    ),
  },
  {
    href: "/fournitures",
    label: "Fournitures rituelles",
    description: "Cahiers rituels, grimoires vierges, stylos spéciaux, carnets d'intentions.",
    icon: (
      <svg viewBox="0 0 48 48" fill="none" className="h-9 w-9" aria-hidden>
        <path d="M14 6l20 0a2 2 0 012 2v32a2 2 0 01-2 2H14a2 2 0 01-2-2V8a2 2 0 012-2z" stroke="currentColor" strokeWidth="1.6" />
        <path d="M18 14h12M18 20h12M18 26h8" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" />
        <path d="M30 36l2 2 4-4" stroke="currentColor" strokeWidth="1.4" strokeLinecap="round" strokeLinejoin="round" />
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
    prisma.boxPlan.findMany({ where: { isActive: true }, orderBy: { order: "asc" }, take: 3 }),
  ]);

  const nextTrainings = trainings.slice(0, 3);

  return (
    <>
      {/* ── Hero ─────────────────────────────────────────────── */}
      <section className="relative overflow-hidden bg-cream">
        <div className="aura pointer-events-none absolute inset-0" />
        <div className="relative mx-auto max-w-4xl px-4 py-16 text-center sm:py-24">
          <div className="motion-rise">
            <HeroVideo />
          </div>
          <p className="kicker kicker-both mt-10 justify-center">Librairie ésotérique · Cotonou</p>
          <h1 className="engraved mt-5 text-5xl text-brand-deep sm:text-6xl lg:text-7xl">Le Griffon</h1>
          <p className="lede mx-auto mt-7 max-w-2xl">
            Votre espace de savoirs ancestraux, de bien-être et de transformation intérieure.
            Livres, rituels, formations et box thématiques — un chemin pour chaque quête.
          </p>
          <div className="mt-9 flex flex-wrap justify-center gap-4">
            <Link href="/librairie" className="btn-gold px-7 py-3.5 text-sm">
              Explorer le catalogue <span aria-hidden="true">→</span>
            </Link>
            <Link href="/formation" className="btn-ghost px-6 py-3.5 text-sm font-semibold">
              Voir les formations
            </Link>
          </div>
        </div>
      </section>

      {/* ── Le messager ──────────────────────────────────────── */}
      <section className="mx-auto max-w-6xl px-4 py-20 sm:px-6">
        <div className="flex flex-col items-center gap-10 sm:flex-row sm:gap-14">
          <video
            src="/griffon-cieux.mp4"
            poster="/griffon-livres-poster.jpg"
            autoPlay
            muted
            loop
            playsInline
            preload="metadata"
            aria-hidden
            className="aspect-video w-full max-w-sm shrink-0 rounded-xl border border-brand/15 object-cover shadow-[0_24px_60px_-34px_rgba(18,78,54,0.4)] sm:w-96"
          />
          <div className="text-center sm:text-left">
            <p className="kicker">Le messager du savoir</p>
            <h2 className="mt-4 text-3xl sm:text-4xl">Des cieux jusqu&apos;à vos mains</h2>
            <p className="mt-5 font-serif text-lg leading-relaxed text-foreground/75 sm:text-xl">
              Le griffon, gardien mythique des trésors et des savoirs anciens, traverse les cieux pour
              rapporter les ouvrages les plus rares. C&apos;est lui qui a choisi chaque livre, chaque objet,
              chaque enseignement que vous trouverez ici — déposés avec soin au seuil de notre librairie
              de Cotonou, pour celles et ceux qui cherchent.
            </p>
            <Link href="/librairie" className="btn-gold mt-7 px-6 py-3 text-sm">
              Découvrir ses trouvailles <span aria-hidden="true">→</span>
            </Link>
          </div>
        </div>
      </section>

      {/* ── Piliers ──────────────────────────────────────────── */}
      <section className="mx-auto max-w-6xl px-4 py-16 sm:px-6">
        <div className="text-center">
          <p className="kicker kicker-both justify-center">Nos univers</p>
          <h2 className="mt-4 text-3xl sm:text-4xl">Quatre portes vers le savoir</h2>
          <p className="mx-auto mt-3 max-w-xl text-muted">
            Quatre espaces pour nourrir votre pratique et votre quotidien.
          </p>
        </div>
        <div className="mt-12 grid gap-5 sm:grid-cols-2 lg:grid-cols-4">
          {PILIERS.map((pilier) => (
            <Link key={pilier.href} href={pilier.href} className="mystic-card group flex flex-col items-center p-7 text-center">
              <span className="grid size-16 place-items-center rounded-full border border-brand/25 text-brand transition-colors group-hover:border-brand group-hover:bg-brand-soft">
                {pilier.icon}
              </span>
              <h3 className="mt-5 font-serif text-xl font-semibold text-brand-deep">{pilier.label}</h3>
              <p className="mt-2 text-sm leading-relaxed text-muted">{pilier.description}</p>
            </Link>
          ))}
        </div>
      </section>

      {/* ── Nouveautés ───────────────────────────────────────── */}
      <section className="border-y border-line bg-surface-2/60 py-20">
        <div className="mx-auto max-w-6xl px-4 sm:px-6">
          <div className="flex items-end justify-between gap-4">
            <div>
              <p className="kicker">Les trouvailles</p>
              <h2 className="mt-3 text-3xl sm:text-4xl">Nouveautés</h2>
            </div>
            <Link href="/librairie" className="hidden text-sm font-semibold text-brand transition-colors hover:text-brand-deep sm:block">
              Tout voir →
            </Link>
          </div>
          <div className="mt-10 grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
            {featuredProducts.map((product) => (
              <div key={product.id} className="mystic-card flex flex-col overflow-hidden">
                {product.image && (
                  <Link href={`/produit/${product.slug}`} className="block overflow-hidden">
                    {/* eslint-disable-next-line @next/next/no-img-element */}
                    <img src={`/images/produit/${product.id}`} alt={product.name} className="aspect-[4/3] w-full object-cover" loading="lazy" />
                  </Link>
                )}
                <div className="flex flex-1 flex-col p-5">
                  <Link href={`/produit/${product.slug}`} className="flex-1">
                    <span className="text-[11px] font-semibold uppercase tracking-[0.16em] text-brand/80">{product.category.name}</span>
                    <h3 className="mt-1.5 font-serif text-lg font-semibold text-brand-deep">{product.name}</h3>
                    {product.author && <p className="mt-0.5 text-xs italic text-muted">{product.author}</p>}
                    <p className="mt-2 text-sm leading-relaxed text-muted line-clamp-2">{product.description}</p>
                  </Link>
                  <div className="mt-4 flex items-center justify-between border-t border-line pt-3.5">
                    <span className="font-serif text-lg font-semibold text-brand">{formatCfa(product.priceCfa)}</span>
                    <AddToCartForm productId={product.id} compact />
                  </div>
                </div>
              </div>
            ))}
          </div>
          <div className="mt-8 text-center sm:hidden">
            <Link href="/librairie" className="text-sm font-semibold text-brand hover:text-brand-deep">Voir tout le catalogue →</Link>
          </div>
        </div>
      </section>

      {/* ── Formations à venir ───────────────────────────────── */}
      {nextTrainings.length > 0 && (
        <section className="mx-auto max-w-6xl px-4 py-20 sm:px-6">
          <div className="flex items-end justify-between gap-4">
            <div>
              <p className="kicker">Transmission</p>
              <h2 className="mt-3 text-3xl sm:text-4xl">Prochaines formations</h2>
            </div>
            <Link href="/formation" className="hidden text-sm font-semibold text-brand transition-colors hover:text-brand-deep sm:block">
              Toutes les formations →
            </Link>
          </div>
          <div className="mt-10 grid gap-5 sm:grid-cols-3">
            {nextTrainings.map((training) => (
              <Link key={training.id} href={`/formation/${training.slug}`} className="mystic-card group flex flex-col p-6">
                <span className="self-start rounded-full border border-gold/40 bg-gold/10 px-3 py-0.5 text-[11px] font-semibold uppercase tracking-[0.14em] text-gold">
                  {THEME_LABEL[training.theme] ?? training.theme}
                </span>
                <h3 className="mt-4 flex-1 font-serif text-lg font-semibold text-brand-deep">{training.title}</h3>
                <div className="mt-3 space-y-1 text-sm text-muted">
                  <p>{dateFormatter.format(training.startAt)}</p>
                  <p>{training.durationMin} min</p>
                </div>
                <div className="mt-4 flex items-center justify-between border-t border-line pt-3.5 text-sm">
                  <span className="font-serif text-base font-semibold text-brand">{formatCfa(training.priceCfa)}</span>
                  <span className="text-muted">
                    {training.seatsRemaining > 0 ? `${training.seatsRemaining} place${training.seatsRemaining > 1 ? "s" : ""}` : "Complet"}
                  </span>
                </div>
              </Link>
            ))}
          </div>
        </section>
      )}

      {/* ── Citation ─────────────────────────────────────────── */}
      <section className="starfield relative overflow-hidden bg-night text-cream">
        <div className="relative mx-auto max-w-5xl px-4 py-20 text-center sm:px-6 sm:py-24">
          <p className="kicker kicker-both justify-center">Notre promesse</p>
          <blockquote className="mt-8 font-serif text-[clamp(1.8rem,4.5vw,3.25rem)] font-normal italic leading-[1.2] text-cream">
            « Des savoirs rares, choisis un à un, et transmis avec soin. »
          </blockquote>
        </div>
      </section>

      {/* ── Box abonnement ───────────────────────────────────── */}
      <section className="starfield relative overflow-hidden bg-night text-cream">
        <div className="relative mx-auto max-w-6xl px-4 py-20 sm:px-6">
          <div className="text-center">
            <p className="kicker kicker-both justify-center">Abonnement</p>
            <h2 className="mt-4 text-3xl text-cream sm:text-4xl">La Box Le Griffon</h2>
            <p className="mx-auto mt-3 max-w-lg text-cream/70">
              Chaque mois, recevez un livre, une pierre et une bougie thématique choisis pour accompagner votre pratique.
            </p>
          </div>
          <div className="mt-12 grid gap-6 sm:grid-cols-3">
            {boxPlans.map((plan) => (
              <div key={plan.id} className="flex flex-col rounded-xl border border-gold/25 bg-white/[0.06] p-7 text-center backdrop-blur-sm">
                <h3 className="font-serif text-xl font-semibold text-gold">{plan.name}</h3>
                <p className="mt-2 flex-1 text-sm text-cream/70">{plan.description}</p>
                <p className="mt-5 font-serif text-4xl font-semibold text-cream">{formatCfa(plan.priceCfa)}</p>
                <p className="mt-1 text-xs text-cream/60">
                  {plan.billingPeriodMonths === 1 ? "par mois" : `tous les ${plan.billingPeriodMonths} mois`}
                </p>
                <Link href="/box" className="mt-6 inline-flex items-center justify-center rounded-md bg-cream px-5 py-2.5 text-sm font-semibold text-brand-deep transition hover:bg-white">
                  S&apos;abonner
                </Link>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* ── Réassurance ──────────────────────────────────────── */}
      <section className="mx-auto max-w-6xl px-4 py-16 sm:px-6">
        <div className="grid gap-10 text-center sm:grid-cols-3">
          {[
            { t: "Livraison partout au Bénin", d: "Cotonou, villes du Bénin et international via DHL.", p: "M12 2L2 7l10 5 10-5-10-5zM2 17l10 5 10-5M2 12l10 5 10-5" },
            { t: "Paiement Mobile Money", d: "MTN MoMo, Moov Money — paiement sécurisé via FedaPay.", p: "M12 22s8-4 8-10V5l-8-3-8 3v7c0 6 8 10 8 10z|M9 12l2 2 4-4" },
            { t: "Formations à la carte", d: "En présentiel à Cotonou ou à distance, à votre rythme.", p: "circle|M12 6v6l4 2" },
          ].map((item) => (
            <div key={item.t} className="flex flex-col items-center">
              <span className="grid size-12 place-items-center rounded-full border border-brand/25 text-brand">
                <svg viewBox="0 0 24 24" fill="none" className="h-6 w-6" aria-hidden>
                  {item.p.split("|").map((d, i) =>
                    d === "circle" ? (
                      <circle key={i} cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="1.5" />
                    ) : (
                      <path key={i} d={d} stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round" />
                    ),
                  )}
                </svg>
              </span>
              <h3 className="mt-4 font-serif text-lg font-semibold text-brand-deep">{item.t}</h3>
              <p className="mt-1.5 text-sm text-muted">{item.d}</p>
            </div>
          ))}
        </div>
      </section>
    </>
  );
}
