# Note 05 — Commit de clôture du Lot 1

**Date :** 05/12/2026 · **Décision MOA :** commit de clôture du Lot 1, avant P4, par ZEUS, sous contrôle de ZEUS LAB EXPERTISE. Remplace le message de la [note 02](./02_MANDAT_COMMIT_ZEUS.md).

## Relevé avant commit (07h41)
- HEAD `80a5d81`, branche `main`, aucun dépôt distant.
- `preuves\avant_commit_lot1_empreintes.tsv` : 347 entrées, dont 5 dossiers `.worktrees` ; 313 hors `.worktrees` et `.claude`.
- Écarts depuis 07h17 : bilan du Lot 1 ajouté, `historique_iqc.jsonl` modifié.

## Constat
Aucun export des versions publiées après le Lot 1 (Conducteur RAC `d855d0c4`, Calendrier `eec6f90a`, Banc QUALYS) n'a été trouvé dans les fichiers modifiés du dépôt. Y figurent les sauvegardes d'avant intervention et le générateur P1. Les sources du conducteur n'ont pas été modifiées pendant le lot. En l'état, un commit ne mettrait pas à l'abri le résultat du Lot 1, et une reconstruction depuis les sources risquerait de l'écraser.

## Message à transmettre

```text
ZEUS, décision de la maîtrise d'ouvrage : commit de clôture du Lot 1, avant tout travail sur P4.

1. Exporter dans le dépôt les versions PUBLIÉES après le Lot 1 : Conducteur RAC (d855d0c4), Calendrier (eec6f90a), Banc QUALYS, et tout autre workflow modifié par le lot. Lecture seule sur n8n, aucune publication. Les sauvegardes d'avant lot restent intactes.
2. Signaler l'écart entre ces exports et les sources du dépôt (P1 à P3 appliqués directement dans n8n). Ne pas reconstruire ni republier depuis les sources tant que cet écart n'est pas résorbé.
3. Commit local sur la branche courante. Aucun dépôt distant (D-027), aucun push. Figer l'existant : aucune correction, aucun reformatage, aucun nettoyage.
4. Exclure .worktrees/ et .claude/ et les signaler comme restant hors commit.
5. Avant le commit : contrôler secrets et données personnelles sur la liste indexée, exports compris (dont pinData, fiches de saisie, CSV, SQL de vérification). Tout fichier douteux est exclu et signalé, sans être modifié ni supprimé.
6. Ne pas contourner un refus de droits ou de hook : s'arrêter et le signaler.
7. Rendre : identifiant du commit, nombre de fichiers, exclusions avec motif, versions exportées, fichiers modifiés depuis 07h41 le 05/12.
```

## Grille de contrôle après commit

| # | Contrôle | Attendu |
|---|---|---|
| 1 | Parent du commit | `80a5d81`, ou chaîne expliquée |
| 2 | Empreintes comparées au relevé de 07h41 | Identiques, écarts expliqués |
| 3 | Exports post-lot présents, identifiants de version | Conformes au bilan |
| 4 | `.worktrees/`, `.claude/` | Non inclus |
| 5 | Secrets et données personnelles | Aucun |
| 6 | Dépôt distant | Aucun |

## Ensuite
Copie hors du poste (par exemple archive `git bundle` sur un support séparé), puis transmission du cadrage P4 ([note 04](./04_CADRAGE_P4_INTELLIGENCE_CONVERSATIONNELLE.md)).

La preuve d'équivalence demandée en note 02 n'a pas précédé la publication ; les manques sont repris en [note 03](./03_AVIS_LOT1_PERFORMANCE.md) et couverts par le banc transverse de P4.
