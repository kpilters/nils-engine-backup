---
name: pg-alpha-ops
description: >-
  Procédure stricte pour opérer sur les bases EOS (schéma engine) et FanZone (porte
  nils_consultation) de l'environnement Alpha dédié via C:\NILS\acces\pg_alpha.ps1.
  À charger par ZEUS ou BUILDER avant toute opération PostgreSQL Alpha.
---

# Opérations PostgreSQL Alpha (`pg_alpha.ps1`)

## Règles impératives
- Passer **uniquement** par `C:\NILS\acces\pg_alpha.ps1`. Ne jamais appeler `psql` directement ni lire `C:\NILS\restreint\`.
- Ne jamais afficher de mot de passe, d'hôte réel, ni de donnée personnelle.
- **EOS (`nils_deploiement_eos`)** : `verifier`, `lire`, `executer`, `ajuster` sur le seul schéma `engine`.
- **FanZone (`nils_deploiement_fz`)** : `verifier`, `lire` (requêtes nommées uniquement), `executer` (porte `nils_consultation` marquée `"porte": true` uniquement, après `VERIFIER` + `GUARDIAN`). Aucune écriture sur les tables métier.

## Séquence standard d'une migration
1. Vérifier la connexion et les gardes : `pg_alpha.ps1 -Agent POSEIDON -Cible <EOS|FANZONE> -Operation verifier`.
2. Essai à blanc annulé en fin de transaction : `-Operation executer -Essai -Fichier <chemin>`.
3. Exécution réelle du fichier qualifié (avec retour arrière listé).
4. Contrôle post-application par `lire` + journal horodaté en preuve `[V]`.
