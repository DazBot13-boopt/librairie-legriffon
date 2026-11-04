# Le Griffon

Plateforme web sur mesure pour la librairie ésotérique Le Griffon (Cotonou) :
vente de produits physiques, box par abonnement et réservation de
formations. Voir le cahier des charges V3 pour le périmètre complet.

**État actuel : Phase 2 — Commerce.** Phase 1 (fondations, auth) terminée.
Catalogue (Librairie, Diététique, Fournitures de bureau) avec filtres,
panier persistant (anonyme puis fusionné au compte), commande avec calcul
de livraison par zone et décrément de stock transactionnel. Le paiement en
ligne (FedaPay/Mobile Money), les formations et les box restent à construire
(voir section 10 du cahier des charges, phases 3 et 4) — les commandes sont
pour l'instant créées avec le statut « en attente ».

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

## Démarrage local

```bash
cp .env.example .env
# éditer .env : DATABASE_URL et SESSION_SECRET (openssl rand -base64 32)

docker compose up -d       # Postgres local
npm install
npx prisma migrate dev     # crée les tables
npx prisma db seed         # catégories, ~24 produits de test, zones de livraison
npm run dev                # http://localhost:3000
```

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

## Déploiement

`Dockerfile` (multi-stage, utilisateur non-root, sortie `standalone`) +
`docker-compose.yml` (Postgres local uniquement — la production vise un VPS
dédié, voir section 5 et 7.6 du cahier des charges).
