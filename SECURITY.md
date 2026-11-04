# Politique de sécurité — Le Griffon

Ce projet suit une démarche *security by design* (cahier des charges V3,
section 7). Résumé opérationnel :

## Signaler une vulnérabilité

Ne pas ouvrir d'issue publique pour une faille exploitable. Contacter
directement le responsable technique désigné pour le projet.

## Cibles de triage et de correction

Ces délais sont des **objectifs opérationnels**, pas des garanties
contractuelles incluses d'office dans le budget (cahier des charges, section
7.3) :

| Situation                        | Triage          | Correction / mitigation            |
| --------------------------------- | --------------- | ----------------------------------- |
| Exploitation active / critique    | 4h ouvrées       | 24h si techniquement possible       |
| Critique non exploitée connue     | 1 jour ouvré     | 72h si correctif disponible         |
| Élevée                             | 2 jours ouvrés   | 7 jours calendaires                 |
| Moyenne / faible                   | Revue hebdo.     | Prochaine fenêtre de maintenance    |

## Chaîne d'approvisionnement logicielle

- Dépendances verrouillées par lockfile (`package-lock.json`), Dependabot
  activé (`.github/dependabot.yml`).
- `npm audit` (prod uniquement) et Semgrep tournent sur chaque pull request
  (`.github/workflows/ci.yml`).
- Un SBOM (CycloneDX/SPDX) et un rapport de scans seront générés à chaque
  livraison à partir de la phase « Livraison » (section 10).
- Politique de triage : exposition réelle, version installée, exploit connu,
  correctif disponible, impact métier. Aucune release ne doit partir avec une
  vulnérabilité critique exploitable connue sans mesure de réduction validée.

## Paiements (FedaPay)

- Intégration en client maison (`src/lib/fedapay.ts`), sans le SDK officiel
  `fedapay` : il épingle un `axios` `^0.28.0` avec des CVE non corrigées
  (SSRF via URL absolue, pollution de prototype, entre autres). Vérifié par
  `npm audit` lors de l'évaluation — rien de tel dans les dépendances de
  production du projet.
- Webhook (`/api/webhooks/fedapay`) : signature HMAC-SHA256 vérifiée en
  temps constant avant tout traitement, tolérance d'horodatage de 5
  minutes, idempotence via contrainte unique sur l'identifiant d'évènement
  (`payment_events.providerEventId`). Un même point d'entrée route vers
  les commandes, les inscriptions aux formations et les abonnements box
  (recherche par `fedapayTransactionId` dans les trois tables) ; le statut
  appliqué vient toujours d'un nouvel appel à l'API FedaPay, jamais du
  contenu brut du webhook.
- **Non vérifié contre un vrai compte FedaPay** faute d'accès réseau et de
  clés dans cet environnement de développement — à valider avant mise en
  production (voir le livrable « test de paiement réel Mobile Money »,
  cahier des charges section 9, et l'avertissement dans le README).

## Hors périmètre sans contrat de maintenance

La surveillance continue des avis de sécurité (CVE, GHSA, CISA KEV) et la
correction après livraison ne sont pas incluses tant qu'un contrat de
maintenance explicite n'a pas été signé (cahier des charges, section 9).
