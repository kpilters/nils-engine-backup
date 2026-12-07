# ZEUS LAB EXPERTISE — Index

Espace dédié à l'expertise indépendante et à l'AMOA de NILS ENGINE. Emplacement validé par Kris le 05/12/2026.

## Principe directeur (Kris, 05/12/2026)

Kris est le **seul utilisateur** de cette mise en œuvre. L'objectif est de construire un **modèle de moteur**, sans usine à gaz de développement.

Application : recommandations proportionnées ; un seul conducteur ; pas d'infrastructure ni d'outil nouveau sans besoin démontré ; sources versionnées et retour arrière plutôt que duplication. Restent protégés : production en lecture seule, budget, intégrité de l'oubli.

**Données joueurs (05/12) :** Kris souhaite éprouver le modèle sur les données d'autres joueurs, avec un accès large à la base. Avis de l'expertise : lecture seule sur les données sportives, identité et contacts masqués avant les modèles, aucune copie dans le dépôt ni mémoire individuelle, pas d'écriture ni d'administration, base légale à vérifier. **Reporté le même jour :** la priorité est d'améliorer le chatbot par des tests de conversation.

## Notes

| N° | Date | Sujet | Fichier |
|---|---|---|---|
| 01 | 05/12/2026 | Initialisation | [01_NOTE_INITIALISATION.md](./01_NOTE_INITIALISATION.md) |
| 02 | 05/12/2026 | Message à ZEUS (commit, équivalence P1) et grille de contrôle. Commit : en attente | [02_MANDAT_COMMIT_ZEUS.md](./02_MANDAT_COMMIT_ZEUS.md) |
| 03 | 05/12/2026 | Avis sur le Lot 1 Performance ; correction de la note 01 | [03_AVIS_LOT1_PERFORMANCE.md](./03_AVIS_LOT1_PERFORMANCE.md) |
| 04 | 05/12/2026 | Cadrage P4, carte des thèmes validée, message à ZEUS (à transmettre) | [04_CADRAGE_P4_INTELLIGENCE_CONVERSATIONNELLE.md](./04_CADRAGE_P4_INTELLIGENCE_CONVERSATIONNELLE.md) |
| 05 | 05/12/2026 | Commit de clôture du Lot 1 : message à ZEUS (remplace celui de la note 02) et grille de contrôle. Commit : en attente | [05_COMMIT_CLOTURE_LOT1.md](./05_COMMIT_CLOTURE_LOT1.md) |
| 06 | 05/12/2026 | Contrôle du commit `a6d1091` : conforme avec réserve. Décision MOA : committer les 5 fichiers tels quels | [06_CONTROLE_COMMIT_LOT1.md](./06_CONTROLE_COMMIT_LOT1.md) |
| 07 | 05/12/2026 | Commit `5f8bd31` conforme, Lot 1 versionné ; prompt P4 consolidé (à transmettre) | [07_CONTROLE_FINAL_ET_PROMPT_P4.md](./07_CONTROLE_FINAL_ET_PROMPT_P4.md) |
| 08 | 05/12/2026 | Étude Obsidian comme atelier du référentiel sémantique ; essai à trois fiches proposé | [08_ETUDE_OBSIDIAN_REFERENTIEL.md](./08_ETUDE_OBSIDIAN_REFERENTIEL.md) |
| 09 | 05/12/2026 | Registre pilote 0.1, transféré à une session dédiée (l'expertise garde un rôle d'avis) | [../registre-semantique/PASSATION.md](../registre-semantique/PASSATION.md) |
| 10 | 05/12/2026 | P4 : plan détaillé et phasage proposés, message à ZEUS (à valider). Registre en attente de la stabilisation | [10_PLAN_PHASAGE_P4.md](./10_PLAN_PHASAGE_P4.md) |
| 11 | 05/12/2026 | Avis sur le plan P4 de ZEUS : sous-lot vitesse (P4.4), non le P4 cadré ; réponse à transmettre | [11_AVIS_PLAN_P4_ZEUS.md](./11_AVIS_PLAN_P4_ZEUS.md) |
| 12 | 05/12/2026 | Expertise P4.0 / P4.1 : référence non acceptable (historique non transmis, affirmation fausse sur les gardes budget) | [12_AVIS_P4_0_P4_1.md](./12_AVIS_P4_0_P4_1.md) |
| 13 | 05/12/2026 | Contrôle P4.1 bis (`7720980`) : référence acceptable avec réserves ; oubli prioritaire ; GO P4.2 conditionnel | [13_AVIS_P4_1BIS.md](./13_AVIS_P4_1BIS.md) |

**R1 :** en grande partie levé par `a6d1091` (05/12). Restent 5 fichiers non committés, `.claude/` hors commit et aucune copie hors poste.

**Décision MOA (05/12/2026) :** pas de commit pendant l'optimisation ; commit à l'issue de cette étape, par ZEUS, sous contrôle de l'expertise.

**R9 (élevé, ouvert) :** non-régression du Lot 1 trop étroite (voir note 03).

## Risques ouverts

| ID | Niveau | Risque | Statut |
|---|---|---|---|
| R1 | Élevé | Travail NILS ENGINE non versionné, sans dépôt distant | Ouvert |
| R2 | Élevé | IQC non reproductible | Ouvert |
| R3 | Élevé avant joueurs réels | Dossier données personnelles MNÉMO non vu | Ouvert |
| R4 | Modéré | Alpha sur Supabase de production et instance n8n existante | Ouvert |
| R5 | Modéré | Synthèses MNÉMO dépendantes du laboratoire et d'un poste | Ouvert |
| R6 | Modéré | Contacts Calendrier douteux affichés au joueur | Ouvert |
| R7 | Modéré | Registres de décisions multiples et divergents | Ouvert |
| R8 | Modéré | Session d'expertise dotée de connecteurs capables d'écrire | Ouvert |

## Arbitrages attendus de la maîtrise d'ouvrage

- Seuils de sortie de la phase performance.
- Contenu et critères d'Alpha 1.
- Go/No-Go P5-4 (recommandation : No-Go tant que R2 et R3 ne sont pas traités).
