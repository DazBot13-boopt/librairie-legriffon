# Le Griffon

Plateforme web sur mesure pour la librairie ésotérique Le Griffon (Cotonou) :
vente de produits physiques, box par abonnement et réservation de
formations. Voir
[`docs/cahier-des-charges/`](./docs/cahier-des-charges/) pour le périmètre
complet (V3, référence) et [`DEPLOY.md`](./DEPLOY.md) pour la mise en ligne
sur un VPS.

**État actuel : Phase 4 — Formations et box.** Phases 1 (fondations), 2
(commerce) et 3 (paiements) terminées. Calendrier des ateliers (4
thématiques, capacité limitée, accès privé après paiement confirmé) et
abonnements box (mensuel/trimestriel/annuel, renouvellement manuel) — voir
section 10 du cahier des charges pour le détail des phases.

> **Paiement FedaPay non testé en conditions réelles.** Cet environnement
> de développement n'a ni accès réseau à `fedapay.com` ni compte FedaPay :
> l'intégration (commandes, formations, box) a été écrite à partir de la
> documentation publique et du code source du SDK officiel, mais le
> livrable « test de paiement réel Mobile Money » (cahier des charges,
> section 9) reste à faire avec de vraies clés sandbox. Sans
> `FEDAPAY_SECRET_KEY`, tout fonctionne en mode dégradé : commandes,
> inscriptions et abonnements sont créés normalement avec le statut « en
> attente », sans paiement en ligne.

> **Non testé en conditions réelles.** Cet environnement de développement
> n'a ni accès réseau à `fedapay.com` ni compte FedaPay : l'intégration a
> été écrite à partir de la documentation publique et du code source du
> SDK officiel (pour les formats de requête/réponse et la signature des
> webhooks), mais le livrable « test de paiement réel Mobile Money »
> (cahier des charges, section 9) reste à faire avec de vraies clés
> sandbox. Sans `FEDAPAY_SECRET_KEY`, l'application fonctionne en mode
> dégradé : les commandes sont créées normalement avec le statut « en
> attente », sans paiement en ligne (comportement de la phase 2).

## Stack

- [Next.js 16](https://nextjs.org) (App Router, TypeScript, Turbopack)
- Tailwind CSS 4 — tokens de marque (bordeaux `#8B0000`, doré `#D4AF37`,
  beige) dans `src/app/globals.css`
- PostgreSQL + [Prisma 7](https://www.prisma.io) (générateur `prisma-client`,
  driver adapter `@prisma/adapter-pg`)
- Authentification maison : sessions chiffrées [iron-session](https://github.com/vvo/iron-session),
  mots de passe hachés en Argon2id (`@node-rs/argon2`)
- `proxy.ts` (ex-`middleware.ts` depuis Next 16) : CSP par nonce + garde
  d'accès optimiste sur `/compte`, `/commande` et `/admin`
- Panier persistant par cookie opaque (anonyme) fusionné dans le panier du
  compte à la connexion (`src/lib/cart.ts`)
- [FedaPay](https://fedapay.com) en client maison (`src/lib/fedapay.ts`,
  `fetch` + `node:crypto`, zéro dépendance ajoutée) — voir « Sécurité »
  pour pourquoi pas le SDK officiel
- `src/lib/payment-flow.ts` : flux de paiement partagé entre commandes,
  inscriptions aux formations et abonnements box

## Démarrage local

```bash
cp .env.example .env
# éditer .env : DATABASE_URL et SESSION_SECRET (openssl rand -base64 32)

docker compose up -d       # Postgres local
npm install
npx prisma migrate dev     # crée les tables
npx prisma db seed         # catégories, ~24 produits, zones de livraison, 8 formations, 3 formules box (données de test)
npm run dev                # http://localhost:3000
```

Pour tester le paiement : renseigner `FEDAPAY_SECRET_KEY`,
`FEDAPAY_WEBHOOK_SECRET` et `FEDAPAY_ENVIRONMENT=sandbox` dans `.env` avec
de vraies clés sandbox FedaPay, et configurer l'URL de webhook
`https://<votre-tunnel>/api/webhooks/fedapay` dans le dashboard FedaPay
(un tunnel type ngrok est nécessaire en local, FedaPay ne peut pas joindre
`localhost`).

## Scripts

| Commande | Effet |
| --- | --- |
| `npm run dev` | Serveur de développement |
| `npm run build` | Build de production |
| `npm run lint` | ESLint |
| `npx tsc --noEmit` | Vérification des types |
| `npx prisma migrate dev` | Nouvelle migration en local |
| `npx prisma db seed` | Recharge les données de démonstration (`prisma/seed.ts`) |
| `npx prisma studio` | Explorateur de base de données — sert aussi de back-office provisoire pour éditer le catalogue avant qu'un véritable écran d'admin existe |

## Sécurité

Voir [`SECURITY.md`](./SECURITY.md) pour la politique de vulnérabilités et
les contrôles CI (`.github/workflows/ci.yml` : lint, typecheck, build,
`npm audit`, Semgrep, gitleaks).

Décisions notables pour cette phase :

- **Cache Components (PPR) désactivé** (`next.config.ts`) : forcerait
  chaque lecture de session derrière une limite `Suspense`, complexité pas
  justifiée tant que le catalogue (phase 2) n'a pas de contenu à mettre en
  cache statiquement.
- **CSP par nonce** plutôt qu'une CSP statique avec `unsafe-inline` : toutes
  les pages sont donc rendues dynamiquement (ce qui est de toute façon le
  cas dès qu'elles lisent la session via l'en-tête).
- **MFA administrateur** : colonnes présentes sur `User`
  (`mfaEnabled`/`mfaSecret`), flux d'activation à construire avec les
  premiers écrans d'administration — obligatoire avant mise en production
  (cahier des charges 7.4).
- **Stock décrémenté de façon atomique** à la commande (`UPDATE ... WHERE
  stock >= quantity`, dans une transaction) pour éviter la survente en cas
  de commandes concurrentes (cahier des charges 7.4).
- **Frais de livraison indicatifs** (`prisma/seed.ts`) : à valider avec le
  client avant mise en production (cahier des charges, section 11,
  question 4).
- **Adresse de livraison capturée à la commande**, pas encore de carnet
  d'adresses réutilisable sur le compte (simplification assumée pour cette
  phase, voir l'en-tête de `prisma/schema.prisma`).
- **Pas encore d'écran d'administration du catalogue** : `npx prisma
  studio` sert d'outil provisoire pour ajouter/modifier des produits en
  attendant un back-office dédié.
- **Client FedaPay maison plutôt que le SDK officiel `fedapay`** : ce
  paquet épingle une plage d'`axios` (`^0.28.0`) avec une longue liste de
  CVE sans correctif disponible, ce qu'interdit le cahier des charges
  (7.2 : interdiction de livrer avec une vulnérabilité critique/haute
  connue). Le client maison (`src/lib/fedapay.ts`) n'utilise que `fetch`
  et `node:crypto` ; son comportement (formats de requête/réponse,
  signature des webhooks) a été vérifié contre le code source du SDK
  officiel, pas contre un vrai compte FedaPay (voir l'avertissement en
  tête de fichier).
- **Statut de commande jamais déduit du corps du webhook** : à chaque
  notification, le statut vient d'un nouvel appel `GET
  /transactions/{id}` à l'API FedaPay avec notre clé secrète, jamais du
  contenu du payload reçu (cahier des charges 7.5).
- **Stock non restitué automatiquement** pour une commande `PENDING`
  abandonnée ou dont le paiement échoue : le stock est décrémenté à la
  création de la commande (réservation) et n'est pas relâché faute de
  mécanisme d'expiration pour l'instant — à construire si le volume de
  commandes non payées devient un problème réel.
- **Place de formation relâchée si le paiement échoue**, contrairement au
  stock produit ci-dessus : la capacité d'un atelier (souvent moins de 15
  places) est trop sensible pour laisser une place bloquée par un paiement
  qui n'aboutira jamais (voir le webhook, cas `training_registration` /
  `FAILED`).
- **Pas de prélèvement automatique pour les box** : FedaPay ne confirme
  pas techniquement son support de la récurrence (cahier des charges 7.5,
  section 11 question 3), donc chaque période (mensuelle, trimestrielle,
  annuelle) est payée par un geste explicite (bouton « Renouveler » sur
  `/compte`), jamais prélevée seule. Pas de relance automatique par email
  non plus : aucun fournisseur d'emails transactionnels n'est encore
  configuré sur ce projet, ce serait une nouvelle dépendance méritant sa
  propre décision plutôt qu'un choix pris au fil de l'eau.
- **Pas de tâche planifiée (cron)** : un abonnement dont la période est
  expirée reste affiché « Actif » avec sa date de fin (`currentPeriodEnd`)
  jusqu'à ce que l'utilisateur renouvelle ; il n'y a pas de statut
  distinct du type « expiré », ni de bascule automatique, faute de tâche
  planifiée dans le projet pour l'instant.

## Déploiement

Voir [`DEPLOY.md`](./DEPLOY.md) pour la procédure complète de mise en ligne
sur un VPS (`docker-compose.prod.yml` + Caddy pour le HTTPS automatique —
`docker-compose.yml` ne sert, lui, qu'à Postgres en local pour le
développement).
