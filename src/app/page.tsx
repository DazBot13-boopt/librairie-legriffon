import Link from "next/link";

const PILIERS = [
  {
    href: "/librairie",
    label: "Librairie ésotérique",
    description:
      "Astrologie, tarot & oracles, rituels & magie, bougies & encens, pierres & cristaux.",
  },
  {
    href: "/dietetique",
    label: "Diététique",
    description:
      "Livres de bien-être, plantes médicinales, nutrition naturelle.",
  },
  {
    href: "/formation",
    label: "Formation spirituelle",
    description:
      "Kabbale pratique, gnose, philosophie ésotérique, alchimie — en présentiel et à distance.",
  },
];

export default function Home() {
  return (
    <div className="mx-auto max-w-5xl px-4 py-16">
      <section className="text-center">
        <h1 className="text-4xl font-semibold text-bordeaux">Le Griffon</h1>
        <p className="mt-4 text-lg text-foreground/80">
          Librairie ésotérique, bien-être et formations spirituelles à
          Cotonou.
        </p>
      </section>

      <section className="mt-12 grid gap-6 sm:grid-cols-3">
        {PILIERS.map((pilier) => (
          <Link
            key={pilier.href}
            href={pilier.href}
            className="rounded-lg border border-bordeaux/20 bg-beige p-6 transition hover:border-gold hover:shadow-md"
          >
            <h2 className="text-xl font-semibold text-bordeaux">
              {pilier.label}
            </h2>
            <p className="mt-2 text-sm text-foreground/70">
              {pilier.description}
            </p>
          </Link>
        ))}
      </section>
    </div>
  );
}
