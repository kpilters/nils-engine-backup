# Note 02 — Message à ZEUS : commit de mise à l'abri et équivalence P1

**Date :** 05/12/2026 · **Décision MOA :** commit réalisé par ZEUS, contrôlé par ZEUS LAB EXPERTISE.
**Relevé avant commit :** `preuves\avant_commit_empreintes.tsv` (07h17, HEAD `80a5d81`, branche `main`, 346 entrées dont 5 dossiers `.worktrees`).

## Message à transmettre

```text
ZEUS, décision de la maîtrise d'ouvrage : deux actions, dans cet ordre.

A. COMMIT DE MISE À L'ABRI de C:\NILS\nils-engine, avant toute publication du lot P1.
- Commit local sur la branche courante. Aucun dépôt distant (D-027), aucun push.
- Figer l'existant tel quel : aucune correction, aucun reformatage, aucun nettoyage dans ce commit.
- Exclure .worktrees/ et .claude/ ; me les signaler comme restant hors commit.
- Avant le commit : contrôler secrets et données personnelles sur la liste indexée (dont fiches de saisie, CSV, SQL de vérification, sauvegardes de workflows). Tout fichier douteux est exclu et signalé, sans être modifié ni supprimé.
- Ne pas contourner un refus de droits ou de hook : s'arrêter et le signaler.
- Rendre : identifiant du commit, nombre de fichiers, liste des exclusions avec motif, fichiers modifiés depuis 07h17 le 05/12.

B. PREUVE D'ÉQUIVALENCE DU LOT P1, avant publication.
- Entrées figées et réponses JEV, modèle, MNÉMO et FanZone enregistrées, rejouées hors ligne sans appel payant.
- Cas minimaux : Calendrier, question rédigée, relance elliptique, demande d'oubli, panne MNÉMO, dépassement de budget.
- Comparer ancienne et nouvelle version : requête envoyée au modèle, compétence appelée, réponse finale, écritures mémoire. Aucun écart hormis dates, durées et identifiants techniques.
- Indiquer la version de retour arrière.
- Remettre la méthode et les résultats pour contrôle avant de publier.
Si P1 est déjà publié, le dire et fournir la preuve a posteriori.
```

## Grille de contrôle après commit

| # | Contrôle | Attendu |
|---|---|---|
| 1 | Parent du nouveau commit | `80a5d81`, ou chaîne expliquée |
| 2 | Empreintes du commit comparées au relevé | Identiques, tout écart expliqué |
| 3 | Entrées du relevé absentes du commit | Seulement les exclusions justifiées |
| 4 | `.worktrees/`, `.claude/` | Non inclus |
| 5 | Secrets et données personnelles | Aucun dans le commit |
| 6 | Dépôt distant | Aucun |

## Pré-contrôle effectué

Sur les quatre sauvegardes de workflows `lot1_ref_20261205` : pas de `pinData` ni de `staticData`, aucun motif de clé ou d'adresse e-mail détecté. Recherche par motifs seulement, qui ne couvre pas les autres fichiers.

## Correction à la note 01

Le `.gitignore` indique un dépôt strictement local (D-027, aucun distant). La copie hors poste recommandée en R1 doit donc passer par une sauvegarde sur un support séparé (par exemple une archive `git bundle`), à décider par la maîtrise d'ouvrage après le commit.
