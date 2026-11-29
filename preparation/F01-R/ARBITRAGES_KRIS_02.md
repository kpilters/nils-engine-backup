# Arbitrages demandés à Kris — lot 02 (29/11/2026, après la reprise)

Préparé par ZEUS. Une seule sollicitation. Réponse attendue : un mot par point. Les points sont classés par urgence et par effet sur l'Alpha.
Sources : `etudes/ATLAS-E01/PLAN.md` (passe 2) et `POSITION_ZEUS.md` ; extraits `preparation/F01-R/extraits/EX-1A` à `EX-1H` ; D-043 à D-048.

## A. Maintenant : trajectoire de l'Alpha (K1-a)

| # | Question | Recommandation de ZEUS | Pourquoi |
|---|---|---|---|
| A1 | Adopter la trajectoire « v3.2 ajustée » d'ATLAS (T-1 à T-5) : même ordre des phases ; qualification lancée tout de suite ; préparation de la P4 en parallèle de P2 ; B1 par vagues | **Oui** | Elle ne retarde rien et enlève le risque que le corpus R4/AIG, qui part de zéro, devienne le chemin critique |
| A2 | **Ajouter un lot I (P0, GO 2)** : socle local, réconciliation `INTEGRATION_MNEMO_E1`, contrats, conducteur reproductible dans le dépôt (I4), JEV (I5). Le plan d'ATLAS ne le contient pas | **Oui**, avec I4 comme prérequis de l'import n8n | Le plan v3.2 fait commencer le chemin critique par « patrimoine sous Git → conducteur reproductible ». Sans I4, l'avenant et l'import reposent sur un candidat non reproduit chez nous |
| A3 | **GO 2** pour le lot I : import du patrimoine dans le dépôt local, sans distant | **Oui, après** la passation de CORE et la décision sur la copie de référence de MNEMO (A6 du lot 01). ATHÉNA écrit le contrat d'import, puis SECURITY l'instruit | C'est l'étape qui fait passer NILS ENGINE de la préparation à la construction |
| A4 | Niveau exigé à l'Alpha (T-3) : conducteur v0.4, R4/AIG et continuité en **passe officielle** ; `data`, `debrief`, `eos` et `memoire` « intégrées dans v0.4 » avec un jalon S1-S9 ; pleine qualification à l'entrée de B1 | **Oui** | Une compétence n'est qualifiée que dans le conducteur commun ; les qualifier deux fois serait du gaspillage |
| A5 | `memoire` dans l'Alpha (D-046) : option (a), la garder, avec un repli décidé d'avance (sans E-2 résolu, l'Alpha avance sans `memoire`) | **Oui** | Le plan v3.2 l'inclut ; le repli évite que l'avenant bloque l'Alpha |
| A6 | Alpha en **recette**, avec des comptes de test ou `SYNTH-*` seulement | **Oui** | Sinon, les prérequis de SECURITY sur les comptes réels (R-S1, R-S2, R-V1, rotation des secrets, effacement) deviennent bloquants (EX-1D) |

## B. Sécurité (en tête du backlog de sécurité)

| # | Question | Recommandation de ZEUS |
|---|---|---|
| B1 | **Lot A-bis** (licences lisibles par les visiteurs) : appliqué ? La synthèse du lot A n'en parle pas, et le lot A ne portait que sur l'écriture et l'exécution (EX-1D) | Le faire confirmer par la session NILS SECURITY. **S'il est ouvert, c'est la seule exposition de données personnelles démontrée : priorité 1** |
| B2 | Relevé U1 (`club.mes_golfs`, `nils_calendrier`, H4) : la synthèse ne dit pas s'il est couvert. Les fichiers `U1_RELEVE_RESULTATS.md` et `MANDAT_NILS_SECURITY_SEC-U1.md` sont apparus dans `preparation/F01-R/` sans que ZEUS les ait créés | Dire leur origine. S'il s'agit du relevé, l'analyse revient à la session NILS SECURITY ou à l'agent SECURITY (à préciser) |
| B3 | **Secrets annoncés** (U2 : 23 fichiers, plus 2 emplacements nouveaux, dont `ETAT_CHANTIER_SKILLS.md` l. 14) | Vérification par Kris ; rotation si des valeurs sont en clair |
| B4 | **Portée de CS-1** : une bêta privée nommée (B1) compte-t-elle déjà comme « ouverture élargie » ? | Non : CS-1 s'applique à B2. À confirmer par SECURITY (Q-S2 d'ATLAS) |

## C. Avant l'import (K2) : pour information, pas de décision aujourd'hui
- Gel de l'avenant v0.4 (proposition de CORE, vérifiée par ATHÉNA) et gel de l'annexe au §8 (O-1 à O-3).
- Mécanisme de mise hors de portée des attendus (SECURITY, ALP-Q2).
- Version de référence de Règles (Q-K2).
- Import : instance n8n, exécutant de `verifier_import.js`, `callerIds` (nouvelle empreinte du gel).
- GO Cloud et enveloppe budgétaire : P2-a plafonné à 3 USD [D] ; ordre de grandeur de 660 tours pour la continuité et de 1 350 pour R4 [H].
- GO du corpus R4/AIG (JEV).

## D. Plus tard (K1-b) : après les réponses de SKILLS et de la session SECURITY
- Fournisseur LLM de recette pour Calendrier et Règles (B-6).
- Option A ou B de S-1 pour EOS Recette (elle conditionne Règles).
- Export étendu des définitions de production.
- Report de `departs.rechercher` (Q-K3) : recommandation oui.
- Conseil de jeu en B1 : le plan l'inclut « à son niveau actuel », mais son critère exige « qualifiée » ; mode (a) ou (b) de F-5 ; budget EOS (F-6). Contradiction à lever (EX-1F).
- LEGACY : validation du registre du patrimoine (décision 3 de L2) ; désignation d'un responsable DATA PLATFORM (L-6).

## E. Faits à me confirmer (sans décision)
- Gel du contrat R4/AIG v2 : date et trace (C-4).
- Un GO a-t-il couvert la génération de `R4_AIG_DEV` (B-J3) ?
- Validation de la baseline LEGACY du 23/11 : où est-elle consignée (L-4) ?

## Ce que ZEUS fait sans attendre, sous GO 0
- Index des envois groupés par session : `preparation/F01-R/ENVOIS_GROUPES_v3.md`.
- Fiches de chantier (F01-R étape 1) : `preparation/F01-R/fiches/FICHES_CHANTIERS.md`.
- Dès la réponse à A1 et A2 : reprise de `PLAN.md` dans `BACKLOG.md`, sans réécriture, avec le lot I ajouté.
- Dès la réponse à A3 : contrat d'import par ATHÉNA, puis instruction par SECURITY. DEVOS n'agit qu'après le GO 2.
