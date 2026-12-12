import type { Metadata } from "next";

export const metadata: Metadata = {
  title: "Mentions légales — Le Griffon",
  description: "Mentions légales du site Le Griffon, librairie ésotérique à Cotonou, Bénin.",
};

export default function MentionsLegalesPage() {
  return (
    <div className="mx-auto max-w-3xl px-4 py-10">
      <h1 className="text-2xl font-bold text-bordeaux sm:text-3xl">Mentions légales</h1>

      <div className="mt-8 space-y-6 text-sm leading-relaxed text-foreground/85">
        <section>
          <h2 className="text-lg font-semibold text-bordeaux">Éditeur du site</h2>
          <p className="mt-2">
            <strong>Le Griffon</strong> — Librairie ésotérique, diététiques, commerce général et divers
            <br />
            Cotonou, Bénin
            <br />
            RCCM : RB/ABC/22 A 82600
            <br />
            IFU : 0202011950344
          </p>
        </section>

        <section>
          <h2 className="text-lg font-semibold text-bordeaux">Contact</h2>
          <p className="mt-2">
            Pour toute question concernant le site, vos commandes ou vos données, contactez-nous
            via le bouton WhatsApp présent sur le site ou par e-mail à l'adresse communiquée
            lors de vos commandes.
          </p>
        </section>

        <section>
          <h2 className="text-lg font-semibold text-bordeaux">Hébergement</h2>
          <p className="mt-2">
            Le site est hébergé sur la plateforme Hostless. Les paiements en ligne sont traités
            par FedaPay, prestataire de paiement agréé en Afrique de l'Ouest.
          </p>
        </section>

        <section>
          <h2 className="text-lg font-semibold text-bordeaux">Propriété intellectuelle</h2>
          <p className="mt-2">
            L'ensemble des contenus du site (textes, visuels, logo, vidéos) est la propriété de
            Le Griffon ou de leurs auteurs respectifs. Toute reproduction ou réutilisation sans
            autorisation préalable est interdite.
          </p>
        </section>

        <section>
          <h2 className="text-lg font-semibold text-bordeaux">Données personnelles</h2>
          <p className="mt-2">
            Le traitement de vos données personnelles est décrit dans notre{" "}
            <a href="/confidentialite" className="text-bordeaux underline hover:text-brand">
              politique de confidentialité
            </a>.
          </p>
        </section>
      </div>
    </div>
  );
}
