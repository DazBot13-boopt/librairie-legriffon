import Link from "next/link";

export function SiteFooter() {
  return (
    <footer className="starfield mt-auto bg-night text-cream">
      <div className="relative mx-auto max-w-6xl px-4 py-14 sm:px-6">
        <div className="grid gap-10 sm:grid-cols-[1.5fr_1fr_1fr]">
          <div className="max-w-sm">
            <div className="flex items-center gap-2.5">
              <span aria-hidden="true" className="grid size-9 place-items-center rounded-full border border-gold/50 text-gold">
                <svg viewBox="0 0 24 24" fill="none" className="size-5">
                  <path d="M12 2l2.3 5.6L20 8l-4 4 1 6-5-3-5 3 1-6-4-4 5.7-.4L12 2z" stroke="currentColor" strokeWidth="1.3" strokeLinejoin="round" />
                </svg>
              </span>
              <span className="engraved text-xl text-cream">Le Griffon</span>
            </div>
            <p className="mt-4 font-serif text-base italic leading-relaxed text-cream/75">
              Librairie ésotérique — savoirs ancestraux, bien-être et transformation intérieure.
              Cotonou, Bénin.
            </p>
          </div>

          <div>
            <p className="text-[11px] font-semibold uppercase tracking-[0.22em] text-gold">Boutique</p>
            <ul className="mt-4 space-y-2.5 text-sm text-cream/85">
              <li><Link href="/librairie" className="transition-colors hover:text-gold">Librairie</Link></li>
              <li><Link href="/dietetique" className="transition-colors hover:text-gold">Diététique</Link></li>
              <li><Link href="/fournitures" className="transition-colors hover:text-gold">Fournitures</Link></li>
              <li><Link href="/formation" className="transition-colors hover:text-gold">Formations</Link></li>
              <li><Link href="/box" className="transition-colors hover:text-gold">Box mensuelle</Link></li>
            </ul>
          </div>

          <div>
            <p className="text-[11px] font-semibold uppercase tracking-[0.22em] text-gold">Informations</p>
            <ul className="mt-4 space-y-2.5 text-sm text-cream/85">
              <li><Link href="/confidentialite" className="transition-colors hover:text-gold">Confidentialité</Link></li>
              <li><Link href="/cgv" className="transition-colors hover:text-gold">Conditions de vente</Link></li>
              <li><Link href="/mentions-legales" className="transition-colors hover:text-gold">Mentions légales</Link></li>
            </ul>
          </div>
        </div>

        <div className="goldrule mt-12" />
        <p className="mt-6 text-center text-[11px] tracking-wide text-cream/55">
          © {new Date().getFullYear()} Le Griffon — RCCM RB/ABC/22 A 82600 — IFU 0202011950344
        </p>
      </div>
    </footer>
  );
}
