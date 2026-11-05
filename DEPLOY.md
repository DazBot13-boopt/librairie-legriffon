# Déploiement sur un VPS

Guide pour mettre Le Griffon en ligne sur un serveur Linux (VPS). Correspond
à la phase 5 du cahier des charges (« Livraison » : tests, déploiement,
sauvegardes, formation — voir `docs/cahier-des-charges/`).

> **Avant de commencer : gouvernance (cahier des charges, section 12).**
> Aucun achat d'infrastructure (VPS, domaine) ne devrait se faire avant
> validation écrite du périmètre et du budget avec le client. Idéalement,
> le nom de domaine et les comptes de production (VPS, FedaPay) sont au
> nom du client, avec les accès nécessaires au prestataire — voir aussi
> « Principe de lancement » : prototypage sur un VPS du prestataire, puis
> migration vers un compte d'hébergement du client une fois validé.

## Ce qu'il faut avant de déployer

- Un VPS Linux (Ubuntu/Debian recommandé) avec accès root ou sudo, Docker
  et le plugin Compose installés (`curl -fsSL https://get.docker.com | sh`).
- Un nom de domaine, avec un enregistrement DNS **A** pointant vers l'IP
  du VPS (`exemple.com` → IP du serveur). Attendre que le DNS se propage
  avant la première tentative de certificat HTTPS (quelques minutes à
  quelques heures selon le registrar).
- Si le paiement en ligne doit être actif : des clés FedaPay (sandbox pour
  tester, live pour le lancement réel — voir l'avertissement du
  README.md : l'intégration n'a jamais été testée contre un vrai compte
  FedaPay, prévoir ce test avant le lancement officiel).

## Durcissement du serveur (une fois, cahier des charges 7.6)

```bash
# Pare-feu : seulement SSH, HTTP, HTTPS
sudo ufw allow OpenSSH
sudo ufw allow 80/tcp
sudo ufw allow 443/tcp
sudo ufw enable

# Compte non-root pour l'exploitation (si ce n'est pas déjà fait)
sudo adduser deploy
sudo usermod -aG docker,sudo deploy

# Authentification SSH par clé uniquement
# Sur votre machine : ssh-copy-id deploy@<ip-du-serveur>
# Sur le serveur, dans /etc/ssh/sshd_config :
#   PasswordAuthentication no
#   PermitRootLogin no
sudo systemctl restart ssh

# Protection anti-bruteforce SSH
sudo apt install -y fail2ban
```

## Déployer (une seule commande une fois configuré)

```bash
git clone https://github.com/DazBot13-boopt/ibrairie-legriffon.git
cd ibrairie-legriffon

cp .env.production.example .env
nano .env   # renseigner APP_DOMAIN, APP_URL, POSTGRES_PASSWORD, SESSION_SECRET
            # (et les clés FedaPay si le paiement en ligne doit être actif)

docker compose -f docker-compose.prod.yml up -d --build
```

Cette commande construit l'image de l'application, démarre PostgreSQL,
**applique les migrations Prisma automatiquement** (service `migrate`,
sans danger à rejouer à chaque déploiement), démarre l'application, puis
Caddy qui obtient tout seul un certificat HTTPS Let's Encrypt pour
`APP_DOMAIN`.

Au bout de quelques minutes (le temps que Caddy obtienne le certificat),
le site est accessible à **`https://<APP_DOMAIN>`**.

Vérifier que tout est démarré :

```bash
docker compose -f docker-compose.prod.yml ps
docker compose -f docker-compose.prod.yml logs -f app
curl -I https://<APP_DOMAIN>
```

## Premier démarrage : données de départ

Le dépôt contient un jeu de données de démonstration (24 produits, 8
formations, 3 formules de box, zones de livraison à tarifs indicatifs) —
utile pour la recette, à remplacer par le vrai catalogue du client avant
le lancement (cahier des charges, section 11, question 5 : qui fournit
textes/photos/prix).

```bash
docker compose -f docker-compose.prod.yml run --rm migrate npx prisma db seed
```

Pour l'instant il n'existe pas d'écran d'administration dédié (voir
README.md) : la gestion du catalogue se fait via Prisma Studio, à n'ouvrir
**jamais publiquement** (il n'a pas d'authentification) — seulement via un
tunnel SSH :

```bash
# Sur votre machine :
ssh -L 5555:localhost:5555 deploy@<ip-du-serveur>
# Sur le serveur, dans une autre session :
docker compose -f docker-compose.prod.yml run --rm --service-ports migrate npx prisma studio
# Puis ouvrir http://localhost:5555 sur votre machine
```

## Webhook FedaPay

Une fois des clés FedaPay renseignées dans `.env`, configurer l'URL de
webhook dans le dashboard FedaPay :

```
https://<APP_DOMAIN>/api/webhooks/fedapay
```

## Mettre à jour (déploiements suivants)

```bash
cd ibrairie-legriffon
git pull
docker compose -f docker-compose.prod.yml up -d --build
```

Les migrations s'appliquent automatiquement. En cas de problème après une
mise à jour, revenir à la version précédente :

```bash
git checkout <tag-ou-commit-precedent>
docker compose -f docker-compose.prod.yml up -d --build
```

Une migration de base de données n'est pas automatiquement réversible : la
restauration d'une sauvegarde (voir plus bas) reste le filet de sécurité
en cas de problème sérieux après migration.

## Sauvegardes (à automatiser — point ouvert)

Le cahier des charges demande des sauvegardes automatisées, chiffrées et
externalisées, avec un exercice de restauration documenté avant mise en
ligne (7.6, 7.9). Ceci n'est pas encore automatisé dans le dépôt — exemple
de commande manuelle à planifier (cron) et à adapter avec un stockage
distant (S3, Backblaze, etc., à choisir) :

```bash
docker compose -f docker-compose.prod.yml exec -T postgres \
  pg_dump -U griffon griffon | gzip > "griffon-$(date +%Y%m%d-%H%M).sql.gz"
```

Tester la restauration avant le lancement :

```bash
gunzip -c griffon-20261105-0000.sql.gz | \
  docker compose -f docker-compose.prod.yml exec -T postgres psql -U griffon griffon
```

## Checklist de recette (cahier des charges 7.9 et section 9)

À vérifier et consigner avant de considérer le site prêt pour le client :

- [ ] HTTPS valide (cadenas navigateur, pas d'avertissement)
- [ ] PostgreSQL inaccessible depuis Internet (`docker compose ps` ne doit
      montrer aucun port publié pour `postgres`)
- [ ] Aucun secret dans le dépôt (`git log`, `git grep` sur les clés)
- [ ] Parcours mobile : inscription, panier, commande, paiement réel
      Mobile Money, réservation de formation
- [ ] Accès refusé entre comptes (un client ne peut pas voir la commande
      d'un autre — voir les tests déjà faits en développement)
- [ ] Webhooks FedaPay : idempotents (déjà vérifié en développement, à
      revalider avec de vraies notifications)
- [ ] Sauvegarde restaurée avec succès (voir ci-dessus)
- [ ] **MFA administrateur** — bloquant selon le cahier des charges (7.4),
      **pas encore implémenté** à ce stade du projet
- [ ] Formation d'une heure du client pour gérer catalogue et formations

Une fois cette checklist validée des deux côtés : procès-verbal de recette
signé — c'est le signal formel que le site est prêt (cahier des charges,
section 9).
