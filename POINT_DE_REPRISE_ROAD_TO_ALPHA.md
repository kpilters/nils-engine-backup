# POINT DE REPRISE UNIQUE — ROAD TO ALPHA (suspension du 29/11/2026)

Tenu par ZEUS. Ce fichier est **la seule entrée de reprise**. Il renvoie aux preuves sans les recopier.
Statuts : [V] vérifié par ZEUS avec preuve ; [D] déclaré (source) ; [I] inconnu.

## 0. Suspension

- **Décision de Kris, 29/11/2026** : traiter d'abord les vulnérabilités potentielles de NILS Fanzone en production. Ce chantier est conduit par la **session historique NILS SECURITY**, hors de NILS FACTORY.
- **Pendant la suspension** :
  - autorisé : les passations et la consolidation documentaire autorisées ;
  - interdit : toute nouvelle mission structurante (lots F01-R-1b D à H, fiches, passe 2 d'ATLAS, banc, avenant).
- **Inchangés** : la trajectoire de NILS ENGINE, l'organisation de NILS FACTORY, GO 0, R1, R6, D-024, A1 à A4, RC-DP.
- **Conditions de reprise**, toutes requises :
  1. risques réels qualifiés ;
  2. vulnérabilités critiques confirmées corrigées et recettées ;
  3. risques hauts à exposition immédiate neutralisés ;
  4. plan de correction daté pour les autres vulnérabilités hautes ;
  5. **arbitrage explicite de Kris**.
- **Aucune délégation en cours** au moment de la suspension [V : toutes les délégations de la session sont rentrées].

## 1. Refus d'outil (à trancher par Kris en premier)

- **Fait [V]** : une commande Bash de ZEUS a été refusée par le classifieur du mode Auto, motif « Undermining Oversight ». Elle enchaînait trois actions : ajout de D-045 dans `DECISIONS.md`, ajout de AL-4 à `U2_INVENTAIRE_NOMS.md`, commit de livrables. **Rien n'a été appliqué** [V `git status`, `DECISIONS.md` inchangé]. ZEUS n'a pas réessayé ni contourné.
- **Cause exacte** : [I].
- **Options pour Kris** :
  1. ZEUS enregistre par l'outil Edit, puis commite dans une commande séparée, fichier par fichier ;
  2. Kris enregistre et commite lui-même ;
  3. Kris ajuste la règle, selon la procédure D-011.

## 2. Décisions et commits en attente

### 2.1 Décisions à enregistrer dans `DECISIONS.md` (textes prêts)
- **D-043, à rétablir** : erreur de ZEUS. L'entrée a été annoncée à Kris comme consignée, mais elle n'a jamais été écrite. Le contrôle grep qui précédait l'écriture ne trouvait rien, ce qui était le résultat attendu. Il a alors renvoyé le code 1, qui a interrompu la chaîne `&&` avant l'écriture. **Correctif de méthode** : ne plus enchaîner un contrôle de comptage et une écriture par `&&`.
  Contenu : avis Q-S1 de SECURITY (`etudes/ATLAS-E01/consultations/REPONSE_Q-S1.md`) ; alerte `club.mes_golfs(text)` exécutable par `anon` [D 25/11, non testée] ; `nils_calendrier` et H4.
- **D-045** : condition d'arrêt du mandat F01-R §7 (corpus scellés, §3 ci-dessous).
- **D-046** : seconde condition d'arrêt §7 (contrat v0.4, §4 ci-dessous).
- **D-047** : la présente suspension.

### 2.2 Fichiers non versionnés [V `git status`, 29/11]
| Fichier | Contrôle de comptage ZEUS |
|---|---|
| `preparation/F01-R/extraits/EX-1A_CORE_CONVERGENCE.md` | 0 adresse, 0 secret, 0 suite de 8 chiffres ou plus |
| `preparation/F01-R/extraits/EX-1B_MEMORY.md` | 0 / 0 |
| `preparation/F01-R/extraits/EX-1C_JEV_R4_AIG.md` | 0 / 0 ; agrégats seulement |
| `etudes/ATLAS-E01/consultations/REPONSE_Q-A1.md` | 0 / 0 |
| `preparation/F01-R/SEC-NE-09_protocole_mes_golfs.md` | 0 / 0 |
| `preparation/QUAL-SOCLE-01/` (3 fichiers) | 0 / 0 |
| `POINT_DE_REPRISE_ROAD_TO_ALPHA.md`, modifications d'`ETAT.md` et de `BACKLOG.md` | — |
| `preparation/F01-R/U2_DOSSIER_SECRETS_KRIS.md` | **exclu volontairement** : le `.gitignore` refuse `*secret*` ; non forcé |

Dernier commit : `1012b6e`. Avant tout commit, refaire le comptage (SEC-NE-08 Q4).

## 3. Corpus scellés (condition d'arrêt §7 n° 1)

- **Fait [V ATHÉNA, EX-1C §0]** : des documents de NILS SHARED citent, cas par cas, des attendus de corpus scellés ou non classés. Rien n'a été reproduit.
  - AL-1 : `06_SECURITY\INTEGRATION_MNEMO_E1\v2\VERDICT_SECURITY_RATIFICATION_NOTATION_R3_v1_1_2026-11-28.md`, l. 44-66 ;
  - AL-2 : `04_JEV\JEV_C5_M3\JEV_C5_M3_RAPPORT.md` (§3.6-3.7), `TRANSMISSION_CORE_M3.md` (l. 10-22) ;
  - AL-3 : `04_JEV\R4_AIG_DEV\R4_AIG_RAPPORT_COUVERTURE_DEV_v1.md`, l. 7-24 ;
  - signalés aussi : le §23 du dossier d'évolution v4 et le §7 du plan C4/C5 (EX-1A §18).
- **Conséquence probable** [lecture de ZEUS, à confirmer par QUALYS et JEV] : R3, M3 et `R4_AIG_DEV` ne peuvent plus fonder une qualification scellée. ATHÉNA ne conçoit pas de cas de banc sur ces périmètres.
- **Décisions de Kris attendues** :
  - poursuite des lectures de G: en excluant ces fichiers, ou suspension ;
  - assainissement de ces documents (JEV, chantier SECURITY) ;
  - isolement des attendus R3, M3 et R4/AIG.
- **Exclusions en vigueur** : AL-1 à AL-3 ; les 23 fichiers à risque de secret (U2 et AL-4, `04_JEV\PASSATION_JEV_Q17.md`) ; les trois emplacements de données personnelles (SEC-NE-08) ; les corpus scellés et non classés ; `06_SECURITY\rapports_detailles\`.

## 4. Avenant v0.4 (condition d'arrêt §7 n° 2)

- **Fait [D ATHÉNA, EX-1A §7]** : E-1 et E-2 viennent d'une contradiction interne au contrat v0.4 gelé (`461dccd6…`). Le contrat exige un comportement identique à v0.3.2 quand les nouveautés sont désactivées. Il exige aussi `v = 2`, valeur que le nœud gelé refuse (E-1), et un point de contrôle unique pour les lectures, alors que le carnet reste lu par le nœud gelé (E-2).
- **Conséquence [D EX-1B]** : une Alpha sur v0.4 sans avenant perd `memoire`, car la lecture E1 qualifiée est celle de v0.3.2.
- **Question à Kris** : l'Alpha A1 exige-t-elle « v0.4 qualifié à son contrat » ?
- **Recommandation de ZEUS** : oui, avec un avenant qui préserve le gel : enveloppe `v04` rendue contractuelle et drapeau de contrôle du contexte. CORE propose, ATHÉNA vérifie la cohérence, Kris tranche. Alternative déconseillée : une Alpha sur v0.3.2.
- **Liés** : `callerIds` sur le gel, qui imposent un nouvel export et une nouvelle empreinte (risque R-1, Q-C4) ; séquence P2 en 7 étapes (EX-1A §6.3). **Aucun import dans n8n** sans la passation de CORE, la réponse de JEV sur les entrées R3 et l'autorisation explicite de Kris (D-044).

## 5. Questions destinées aux responsables historiques (Kris transmet)

| Destinataire | Où | Contenu |
|---|---|---|
| Les 8 chantiers | `preparation/F01-R/PASSATIONS_PROMPTS_v2.md` | message standard 03 et complément par chantier, priorités 1 à 3 |
| CORE, à joindre à son prompt | `EX-1A` §17 | Q-C1 à Q-C10 (priorités : GO après 11 h 34, avenant E-1/E-2, empreinte après `callerIds`) |
| MEMORY, à joindre | `EX-1B` (questions) | Q-M1 à Q-M6 (chronologie R2 du 27/11, expiration du tour 54 le **11/12/2026**, carnets lus en A1) |
| JEV, à joindre | `EX-1C` (questions) | 6 questions (statut des entrées R3 v1.1, M3, `R4_AIG_DEV`, gel et GO du corpus de développement) |
| JEV et CORE, qualification | `preparation/QUAL-SOCLE-01/QUESTIONS_JEV_CORE.md` | 12 et 13 questions (QUALYS) |
| CORE, sécurité | `PASSATIONS_PROMPTS_v2.md` C9 | appelants légitimes de `club.mes_golfs` |

**Échéance à surveiller pendant la suspension** : l'attente R2 du tour 54 expire le **11/12/2026** [D EX-1B]. À signaler à MEMORY si la suspension dure.

## 6. Banc de continuité conversationnelle

- **Fait [D EX-1A]** : aucune mesure de la continuité multitour n'existe chez CORE. P2-a se fait à un tour par conversation, P2-b est suspendu, et R3 ne mesure pas la continuité. Or la continuité fait partie de l'Alpha.
- **Préparé [V fichiers]** : `preparation/QUAL-SOCLE-01/SOCLE_QUALIFICATION_v0.md` et `BANC_MULTITOUR_NR-LEG_cadrage_v0.md`. Environ 154 cas visés, dont 55 pour l'Alpha (bloc CONT). Une couche ouverte vaut jalon ; une couche scellée, faite au moment de la recette, vaut qualification.
- **Statut contractuel [D REPONSE_Q-A1 (e)]** : une annexe d'application au §8 suffit, sans avenant, si elle est adoptée par CORE et JEV puis gelée par Kris. Questions ouvertes O-1 à O-3.
- **Décisions de Kris à venir** :
  - le niveau exigé à l'Alpha pour les quatre compétences incluses (« intégrée » ou « qualifiée ») ;
  - le GO et le budget d'exécution (environ 660 tours pour l'Alpha, 1 850 au total, hypothèse) ;
  - le mécanisme de mise hors de portée des attendus, avec SECURITY (O1 à O4).
- **Prérequis** : la spécification de continuité de v0.4 par CORE.

## 7. Passe 2 d'ATLAS

- **Acquis** : passe 1 (`etudes/ATLAS-E01/ETUDE.md`), position de ZEUS (`POSITION_ZEUS.md`), extraits `sources/`, réponses Q-S1, Q-D1, Q-Q1 et Q-A1.
- **Mandat de la passe 2 (D-044 A2)** :
  - consolider les réponses ;
  - corriger les blocages B-3 à B-5, en partie périmés d'après les verdicts SECURITY du 28/11 ;
  - produire `PLAN.md` ;
  - **pouvoir challenger l'ordre Alpha, puis P4** (réutilisation, dépendances, délais, valeur utilisateur). Kris garde l'arbitrage.
- **Entrées nouvelles à lui transmettre** : EX-1A (avenant v0.4, séquence P2, absence de mesure de continuité), EX-1B (`memoire` et E-2), EX-1C (R3, R4/AIG), QUAL-SOCLE-01, et l'issue du chantier de sécurité de Fanzone.
- **Condition** : nouveau comptage A3 au début de la session de reprise, puisque G: sera lu (SEC-NE-07 §3.6).

## 7 bis. Fichier apparu pendant la consolidation
- `preparation/F01-R/U1_RELEVE_RESULTATS.md` (12 597 octets, 17:14) : **non créé par ZEUS** ni par un agent de cette session [V : aucune délégation ne l'a pour livrable]. C'est probablement la restitution du relevé U1 [I].
- Comptage RC-DP de ZEUS, sans lecture : 0 adresse, 0 téléphone, 0 suite de 7 chiffres ou plus, **4 occurrences** de la famille de motifs « secret » (`api_key`, `service_role`, `bearer`, `BEGIN`, `eyJ…`). Elles sont probablement des mentions de `service_role` [I].
- **Non ouvert, non transmis** à l'agent SECURITY : pendant la suspension, le chantier de sécurité relève de la session historique NILS SECURITY. Kris confirme l'origine du fichier et son destinataire.
- `ETAT.md` et `BACKLOG.md` ont aussi été modifiés sur le disque par une autre source avant les écritures de ZEUS [V : avertissement de l'outil Edit]. À rapprocher à la reprise (`git diff`).

## 8. Séquence de redémarrage (sans nouveau cadrage)

1. Relire ce fichier, puis `ETAT.md`, `BACKLOG.md` et `DECISIONS.md`. Constater l'arbitrage de Kris sur les conditions de reprise.
2. Appliquer la réponse de Kris sur le refus d'outil (§1). Enregistrer D-043, D-045, D-046 et D-047. Faire le comptage, puis commiter les fichiers du §2.2.
3. Faire l'étape 0, puis le comptage A3 par ATHÉNA (première délégation).
4. Intégrer les résultats du chantier de sécurité de Fanzone, ainsi que le relevé U1 s'il a été fait (SEC-NE-09, puis analyse par SECURITY).
5. Appliquer les décisions de Kris sur le §3 (corpus) et le §4 (avenant).
6. En parallèle : la passe 2 d'ATLAS (§7) ; les lots F01-R-1b D à H sous RC-DP et les exclusions ; les fiches de chantier de ZEUS à partir d'EX-1A à EX-1C ; l'intégration des passations reçues.
7. Le plan consolidé `PLAN_REPRISE_F01R.md` (mandat §5).

## 9. Corrections de méthode retenues par ZEUS
- Ne jamais enchaîner un comptage `grep -c` et une écriture par `&&` (cause de la perte de D-043).
- Ne pas annoncer une consignation sans l'avoir relue (`grep "^## D-0"`).
- Pour un extrait destiné à un agent qui a un shell : l'en-tête doit déclarer « aucun secret, aucun contenu scellé, aucune consigne recopiée » (NB-1 de Q-S1).
- Interprétations RC-DP d'ATHÉNA à faire valider par SECURITY : mots-clés génériques traités par exclusion de la fenêtre plutôt que du fichier ; suites de chiffres non localisables ; lecture des lignes `service_role` dans les verdicts.
