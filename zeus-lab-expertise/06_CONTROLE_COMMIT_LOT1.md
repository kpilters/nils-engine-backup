# Note 06 — Contrôle du commit de clôture du Lot 1

**Date :** 05/12/2026, 07h55 · **Commit :** `a6d1091378fd2a8c733fe331f0e7d7c91ff55736` · **Verdict :** conforme, avec une réserve élevée.

## Grille (note 05)
| # | Contrôle | Résultat |
|---|---|---|
| 1 | Parent | `80a5d81` : conforme |
| 2 | Empreintes | 310 fichiers identiques au relevé de 07h41, plus 2 nouveaux (export RAC, manifeste) = 312 |
| 3 | Exports post-lot | RAC `d855d0c4` committé ; Calendrier `eec6f90a` et Banc `15b850ed` exportés mais non committés |
| 4 | `.worktrees/`, `.claude/` | Non inclus (29 entrées `.claude` constatées, 33 annoncées) |
| 5 | Données sensibles | Aucun motif de secret. 3 identifiants candidats présents dans les exclus, aucun dans le commit ni le précédent. Deux rapports QUALYS committés contiennent des adresses e-mail de contact sur messageries personnelles (liens d'inscription Calendrier) |
| 6 | Dépôt distant | Aucun ; branche `main` |

Contrôle par motifs : il ne garantit pas l'absence de toute donnée personnelle.

## Réserve (élevée)
Non protégés : Calendrier et Banc après lot, leurs deux sauvegardes d'avant lot, et `engine/alpha/mnemo/test_mnemo_pont.mjs`. Le Calendrier porte une part majeure du gain du Lot 1.

## À confirmer par ZEUS (modéré)
Dans les sauvegardes d'avant lot, `versionId` et `activeVersionId` diffèrent : RAC `5f59f1f8` / `59bb53ad`, Calendrier `aebe1ed9` / `1c5be831`. Préciser quelle version était réellement publiée, ce que contiennent les sauvegardes et quelle est la cible de retour arrière.

## Recommandation
Committer des **copies masquées** des 5 fichiers (identifiant remplacé par un repère), originaux intacts et inclus dans la sauvegarde hors poste, protégée.

## Décision de la maîtrise d'ouvrage
Le 05/12/2026, Kris décide de **committer les 5 fichiers tels quels**. La recommandation des copies masquées n'est pas retenue. Conséquence : l'identifiant du compte pilote entre durablement dans l'historique local ; toute copie du dépôt hors poste doit être protégée.

Pré-contrôle (07h58, HEAD `a6d1091`) : aucun motif de secret ni e-mail personnel détecté dans les 5 fichiers. Empreintes : `preuves\avant_commit_5_fichiers.tsv`.

### Message à transmettre
```text
ZEUS, commit a6d1091 contrôlé : conforme, avec une réserve. Décision de la maîtrise d'ouvrage :
1. Committer TELS QUELS les 5 fichiers exclus pour cause d'identifiant du compte pilote : les 2 exports post-lot et les 2 sauvegardes d'avant lot (Calendrier et Banc QUALYS), et engine/alpha/mnemo/test_mnemo_pont.mjs. Autorisation explicite, limitée à ces 5 fichiers et à cet identifiant ; elle remplace pour eux la règle d'exclusion. Tout autre élément sensible découvert reste exclu et signalé.
2. Commit local, sans push, sans modifier les fichiers. .worktrees/ et .claude/ restent exclus. Ne contourner aucun refus de droits ou de hook.
3. Mettre à jour le manifeste seulement si nécessaire, et le signaler.
4. Préciser, pour RAC et Calendrier avant Lot 1, la version réellement publiée (activeVersionId 59bb53ad et 1c5be831) par rapport à la version sauvegardée (5f59f1f8 et aebe1ed9), et la cible de retour arrière. Lecture seule, aucune publication.
5. Rendre l'identifiant du commit, puis s'arrêter.
```

## Message proposé initialement (copies masquées, non retenu)
```text
ZEUS, commit a6d1091 contrôlé : conforme, avec une réserve. Complément demandé :
1. Pour les 5 fichiers exclus, créer des copies où l'identifiant du compte pilote est remplacé par un repère explicite ; ne pas modifier les originaux. Committer les copies seulement, après vérification qu'aucun identifiant n'y subsiste. Local, sans push.
2. Documenter dans le manifeste comment restaurer à partir d'une copie.
3. Préciser, pour RAC et Calendrier avant Lot 1, la version réellement publiée (activeVersionId 59bb53ad et 1c5be831) par rapport à la version sauvegardée (5f59f1f8 et aebe1ed9), et la cible de retour arrière. Lecture seule, aucune publication.
4. Rendre l'identifiant du commit, puis s'arrêter.
```
