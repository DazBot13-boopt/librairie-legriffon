import type { Metadata } from "next";

export const metadata: Metadata = {
  title: "Politique de confidentialité — Le Griffon",
  description: "Comment Le Griffon collecte, utilise et protège vos données personnelles.",
};

export default function ConfidentialitePage() {
  return (
    <div className="mx-auto max-w-3xl px-4 py-10">
      <h1 className="text-2xl font-bold text-bordeaux sm:text-3xl">Politique de confidentialité</h1>
      <p className="mt-2 text-sm text-foreground/60">Dernière mise à jour : décembre 2026</p>

      <div className="mt-8 space-y-6 text-sm leading-relaxed text-foreground/85">
        <section>
          <h2 className="text-lg font-semibold text-bordeaux">1. Qui sommes-nous ?</h2>
          <p className="mt-2">
            Le Griffon est une librairie ésotérique et boutique de produits diététiques située à Cotonou, Bénin
            (RCCM RB/ABC/22 A 82600 — IFU 0202011950344). Dans le cadre de notre activité de vente en ligne,
            nous collectons et traitons certaines données personnelles vous concernant.
          </p>
        </section>

        <section>
          <h2 className="text-lg font-semibold text-bordeaux">2. Les données que nous collectons</h2>
          <ul className="mt-2 list-disc space-y-1 pl-5">
            <li><strong>Données de compte</strong> : nom, adresse e-mail, mot de passe (stocké de manière chiffrée).</li>
            <li><strong>Données de commande</strong> : adresse de livraison, numéro de téléphone, contenu des commandes, historique d'achats.</li>
            <li><strong>Données de paiement</strong> : les paiements sont traités par notre prestataire FedaPay. Nous ne stockons jamais vos numéros de carte bancaire ni vos identifiants Mobile Money.</li>
            <li><strong>Données d'inscription aux formations</strong> : nom, e-mail, formations suivies.</li>
            <li><strong>Données de navigation</strong> : données techniques nécessaires au fonctionnement du site (session, panier).</li>
          </ul>
        </section>

        <section>
          <h2 className="text-lg font-semibold text-bordeaux">3. Pourquoi nous utilisons vos données</h2>
          <ul className="mt-2 list-disc space-y-1 pl-5">
            <li>Traiter et livrer vos commandes ;</li>
            <li>Gérer votre compte client et vos abonnements ;</li>
            <li>Organiser votre participation aux formations ;</li>
            <li>Vous contacter au sujet de vos commandes ou de votre compte ;</li>
            <li>Améliorer notre site et nos services ;</li>
            <li>Respecter nos obligations légales et comptables.</li>
          </ul>
        </section>

        <section>
          <h2 className="text-lg font-semibold text-bordeaux">4. Avec qui partageons-nous vos données ?</h2>
          <p className="mt-2">
            Vos données ne sont jamais vendues. Elles peuvent être partagées uniquement avec :
          </p>
          <ul className="mt-2 list-disc space-y-1 pl-5">
            <li><strong>FedaPay</strong>, notre prestataire de paiement sécurisé, pour le traitement des transactions ;</li>
            <li>Les <strong>services de livraison</strong>, pour l'acheminement de vos commandes ;</li>
            <li>Les <strong>autorités compétentes</strong>, uniquement lorsque la loi l'exige.</li>
          </ul>
        </section>

        <section>
          <h2 className="text-lg font-semibold text-bordeaux">5. Durée de conservation</h2>
          <p className="mt-2">
            Vos données sont conservées pendant la durée de vie de votre compte, et au-delà uniquement
            pour les durées imposées par les obligations comptables et fiscales en vigueur au Bénin.
          </p>
        </section>

        <section>
          <h2 className="text-lg font-semibold text-bordeaux">6. Sécurité</h2>
          <p className="mt-2">
            Nous mettons en œuvre des mesures techniques raisonnables pour protéger vos données :
            connexion chiffrée (HTTPS), mots de passe hachés, accès à la base de données restreint.
            Aucun système n'étant infaillible, nous vous recommandons de choisir un mot de passe robuste
            et de ne jamais le partager.
          </p>
        </section>

        <section>
          <h2 className="text-lg font-semibold text-bordeaux">7. Vos droits</h2>
          <p className="mt-2">Vous pouvez à tout moment :</p>
          <ul className="mt-2 list-disc space-y-1 pl-5">
            <li>Consulter les données de votre compte depuis votre espace client ;</li>
            <li>Demander la rectification de données inexactes ;</li>
            <li>Demander la suppression de votre compte et de vos données, sous réserve de nos obligations légales de conservation ;</li>
            <li>Nous contacter pour toute question relative à vos données.</li>
          </ul>
          <p className="mt-2">
            Pour exercer ces droits, contactez-nous via le bouton WhatsApp du site ou à l'adresse indiquée
            dans les mentions légales.
          </p>
        </section>

        <section>
          <h2 className="text-lg font-semibold text-bordeaux">8. Cookies</h2>
          <p className="mt-2">
            Le site utilise uniquement des cookies techniques indispensables à son fonctionnement
            (session de connexion, panier). Nous n'utilisons pas de cookies publicitaires ni de
            cookies de suivi tiers.
          </p>
        </section>

        <section>
          <h2 className="text-lg font-semibold text-bordeaux">9. Modifications</h2>
          <p className="mt-2">
            Cette politique peut être mise à jour pour refléter l'évolution de nos services ou de la
            réglementation. La version en vigueur est celle publiée sur cette page.
          </p>
        </section>
      </div>
    </div>
  );
}
