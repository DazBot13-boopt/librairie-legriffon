# Le Griffon

Plateforme web sur mesure pour la librairie ésotérique Le Griffon (Cotonou) :
vente de produits physiques, box par abonnement et réservation de
formations. Voir le cahier des charges V3 pour le périmètre complet.

**État actuel : Phase 1 — Fondations.** Dépôt, CI, base de données,
authentification (rôles client/admin) et design system de base. Le
catalogue, le panier, les paiements et les formations arrivent dans les
phases suivantes (voir section 10 du cahier des charges).

## Stack

- [Next.js 16](https://nextjs.org) (App Router, TypeScript, Turbopack)
- Tailwind CSS 4 — tokens de marque (bordeaux `#8B0000`, doré `#D4AF37`,
  beige) dans `src/app/globals.css`
- PostgreSQL + [Prisma 7](https://www.prisma.io) (générateur `prisma-client`,
  driver adapter `@prisma/adapter-pg`)
- Authentification maison : sessions chiffrées [iron-session](https://github.com/vvo/iron-session),
  mots de passe hachés en Argon2id (`@node-rs/argon2`)
- `proxy.ts` (ex-`middleware.ts` depuis Next 16) : CSP par nonce + garde
  d'accès optimiste sur `/compte` et `/admin`

## Démarrage local

```bash
cp .env.example .env
# éditer .env : DATABASE_URL et SESSION_SECRET (openssl rand -base64 32)

docker compose up -d       # Postgres local
npm install
npx prisma migrate dev     # crée les tables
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
| `npx prisma studio` | Explorateur de base de données |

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

## Déploiement

`Dockerfile` (multi-stage, utilisateur non-root, sortie `standalone`) +
`docker-compose.yml` (Postgres local uniquement — la production vise un VPS
dédié, voir section 5 et 7.6 du cahier des charges).
