import Link from "next/link";

export function SiteFooter() {
  return (
    <footer className="bg-bordeaux text-beige">
      <div className="mx-auto max-w-5xl px-4 py-8">
        <div className="grid gap-6 sm:grid-cols-3">
          <div>
            <p className="text-lg font-semibold tracking-wide text-gold">Le Griffon</p>
            <p className="mt-2 text-xs leading-relaxed text-beige/80">
              Librairie ésotérique — Diététiques, commerce général et divers.
              <br />
              Cotonou, Bénin
            </p>
          </div>
          <div>
            <p className="text-sm font-semibold text-gold">Boutique</p>
            <ul className="mt-2 space-y-1 text-xs text-beige/80">
              <li><Link href="/librairie" className="hover:text-gold">Librairie</Link></li>
              <li><Link href="/dietetique" className="hover:text-gold">Diététique</Link></li>
              <li><Link href="/fournitures" className="hover:text-gold">Fournitures</Link></li>
              <li><Link href="/formation" className="hover:text-gold">Formations</Link></li>
              <li><Link href="/box" className="hover:text-gold">Box mensuelle</Link></li>
            </ul>
          </div>
          <div>
            <p className="text-sm font-semibold text-gold">Informations légales</p>
            <ul className="mt-2 space-y-1 text-xs text-beige/80">
              <li><Link href="/confidentialite" className="hover:text-gold">Politique de confidentialité</Link></li>
              <li><Link href="/cgv" className="hover:text-gold">Conditions générales de vente</Link></li>
              <li><Link href="/mentions-legales" className="hover:text-gold">Mentions légales</Link></li>
            </ul>
          </div>
        </div>
        <div className="mt-6 border-t border-gold/20 pt-4 text-center text-xs text-beige/60">
          © {new Date().getFullYear()} Le Griffon — RCCM RB/ABC/22 A 82600 — IFU 0202011950344
        </div>
      </div>
    </footer>
  );
}
