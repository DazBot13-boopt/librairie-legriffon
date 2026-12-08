import type { Metadata } from "next";

export const metadata: Metadata = {
  title: "Conditions générales de vente — Le Griffon",
  description: "Conditions générales de vente applicables aux commandes passées sur le site Le Griffon.",
};

export default function CgvPage() {
  return (
    <div className="mx-auto max-w-3xl px-4 py-10">
      <h1 className="text-2xl font-bold text-bordeaux sm:text-3xl">Conditions générales de vente</h1>
      <p className="mt-2 text-sm text-foreground/60">Dernière mise à jour : décembre 2026</p>

      <div className="mt-8 space-y-6 text-sm leading-relaxed text-foreground/85">
        <section>
          <h2 className="text-lg font-semibold text-bordeaux">1. Objet</h2>
          <p className="mt-2">
            Les présentes conditions régissent les ventes de produits (livres, produits diététiques,
            fournitures), d'abonnements box et d'inscriptions aux formations réalisées sur le site
            Le Griffon par tout client situé au Bénin ou à l'étranger.
          </p>
        </section>

        <section>
          <h2 className="text-lg font-semibold text-bordeaux">2. Prix</h2>
          <p className="mt-2">
            Les prix sont affichés en francs CFA (XOF), toutes taxes comprises. Les frais de livraison,
            le cas échéant, sont indiqués avant la validation de la commande. Le Griffon se réserve le
            droit de modifier ses prix à tout moment ; le prix applicable est celui affiché au moment
            de la commande.
          </p>
        </section>

        <section>
          <h2 className="text-lg font-semibold text-bordeaux">3. Commande</h2>
          <p className="mt-2">
            La commande est validée après confirmation du paiement. Le Griffon se réserve le droit
            d'annuler toute commande en cas d'indisponibilité du produit, d'erreur de prix manifeste
            ou de suspicion de fraude ; le client en est alors informé et intégralement remboursé.
          </p>
        </section>

        <section>
          <h2 className="text-lg font-semibold text-bordeaux">4. Paiement</h2>
          <p className="mt-2">
            Le paiement s'effectue en ligne via notre prestataire sécurisé FedaPay : Mobile Money
            (MTN, Moov) et cartes bancaires (Visa, Mastercard). La commande n'est expédiée qu'après
            encaissement effectif du paiement.
          </p>
        </section>

        <section>
          <h2 className="text-lg font-semibold text-bordeaux">5. Livraison</h2>
          <p className="mt-2">
            Les livraisons sont effectuées à l'adresse indiquée par le client lors de la commande.
            Les délais indicatifs sont de 24 à 72 heures sur Cotonou et ses environs, et peuvent varier
            pour les autres localités. Le client est responsable de l'exactitude des informations de
            livraison fournies.
          </p>
        </section>

        <section>
          <h2 className="text-lg font-semibold text-bordeaux">6. Abonnements box</h2>
          <p className="mt-2">
            Les abonnements box sont souscrits pour la durée indiquée dans la formule choisie.
            Chaque période d'abonnement court à compter de sa date d'activation. Le client peut
            annuler son abonnement à tout moment depuis son espace client ; l'annulation prend effet
            à la fin de la période en cours, sans remboursement de la période entamée.
          </p>
        </section>

        <section>
          <h2 className="text-lg font-semibold text-bordeaux">7. Formations</h2>
          <p className="mt-2">
            Les inscriptions aux formations sont confirmées après paiement, dans la limite des places
            disponibles. En cas d'annulation de la formation par Le Griffon, l'inscrit est intégralement
            remboursé. Toute demande d'annulation par le participant doit nous parvenir au plus tard
            48 heures avant le début de la formation pour donner lieu à remboursement.
          </p>
        </section>

        <section>
          <h2 className="text-lg font-semibold text-bordeaux">8. Rétractation et retours</h2>
          <p className="mt-2">
            Les produits défectueux ou non conformes à la commande peuvent être retournés dans un délai
            de 7 jours après réception, dans leur état d'origine, pour échange ou remboursement.
            Pour des raisons d'hygiène, les produits diététiques et cosmétiques ouverts ne sont ni
            repris ni échangés. Les livres ne sont repris que s'ils sont en parfait état.
          </p>
        </section>

        <section>
          <h2 className="text-lg font-semibold text-bordeaux">9. Responsabilité</h2>
          <p className="mt-2">
            Le Griffon ne saurait être tenu responsable des dommages résultant d'une mauvaise utilisation
            des produits vendus. Les contenus ésotériques et spirituels proposés (livres, formations)
            relèvent de la conviction personnelle de chacun et ne remplacent en aucun cas un avis
            médical, juridique ou financier professionnel.
          </p>
        </section>

        <section>
          <h2 className="text-lg font-semibold text-bordeaux">10. Litiges</h2>
          <p className="mt-2">
            En cas de litige, une solution amiable sera recherchée en priorité — contactez-nous via le
            bouton WhatsApp du site. À défaut, le litige relève des juridictions compétentes de Cotonou,
            Bénin.
          </p>
        </section>
      </div>
    </div>
  );
}
