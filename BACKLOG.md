# BACKLOG — NILS ENGINE (pilotage permanent)

Tenu par ZEUS. Statuts : PROPOSÉ, PRÉPARÉ, À LANCER, EN COURS, EN ATTENTE, FAIT, TERMINÉE, SUSPENDUE.
Priorité du programme (Kris, 29/11) : reprise effective des chantiers et première version opérationnelle de NILS ENGINE.

> **▶ REPRISE (D-048, 29/11/2026)** : la suspension ci-dessous est levée. Les missions reprennent dans l'ordre d'ETAT.
>
> **Conditions de SECURITY (bloquantes pour l'événement visé)**
>
> | Id | Condition | Bloque | Statut |
> |---|---|---|---|
> | CS-1 | Corrections prévues à S+1 faites | toute ouverture élargie de la bêta (B2 et au-delà de B1) | À FAIRE (session NILS SECURITY) |
> | CS-2 | Lot C appliqué | la première migration de production issue de NILS FACTORY | À FAIRE |
> | CS-3 | B4 fait | la reprise de la PWA interclubs | À FAIRE |
> | SEC-A-bis | Lot A-bis : licences lisibles par les visiteurs | — | [I] : appliqué ? À confirmer par Kris ; en tête du backlog de sécurité si ouvert |
>
> **État après la reprise (29/11, soir)** : F01-R-1b FAIT (lots A à H) ; F01-R-1c v1 FAIT ; ATLAS-E01 passe 2 FAITE (`PLAN.md` proposé, 31 missions, à reprendre dans ce backlog après la décision de Kris sur `ARBITRAGES_KRIS_02.md` A1 et A2, avec le lot I ajouté) ; consultations de la passe 2 (Q-A2, Q-S2, Q-Q2, Q-D2) PROPOSÉES, non lancées : elles ne bloquent pas K1.
>
> **(historique) ⏸ SUSPENSION TEMPORAIRE (Kris, 29/11/2026)** : priorité aux vulnérabilités de NILS Fanzone en production, conduites par la session historique NILS SECURITY. Toutes les missions ci-dessous sont **EN ATTENTE**, et aucune nouvelle mission structurante n'est lancée. Les passations et la consolidation documentaire autorisées continuent. Reprise sur arbitrage explicite de Kris, aux conditions de `POINT_DE_REPRISE_ROAD_TO_ALPHA.md` §0.
>
> | Mission | État figé | Reprise (point de reprise) |
> |---|---|---|
> | F01-R-1a | FAIT | — |
> | F01-R-1b | lots A, B, C FAITS (non versionnés) ; D à H non lancés | §8, étape 6 |
> | F01-R-1c (fiches de ZEUS) | non commencée | §8, étape 6 |
> | F01-R-PA (passations) | prompts prêts, envoi par Kris | §5 (autorisé pendant la suspension) |
> | ATLAS-E01 | passe 1 et consultations Q-S1, Q-D1, Q-Q1, Q-A1 FAITES ; passe 2 non lancée | §7 |
> | SEC-NE-09 (relevé U1) | protocole FAIT ; exécution par Kris | §8, étape 4 |
> | U2 (secrets potentiels) | dossier remis à Kris ; 23 fichiers exclus | §3 |
> | QUAL-SOCLE-01 | v0 FAIT (non versionné) | §6 |
> | Avenant v0.4 | à décider par Kris, proposition de CORE | §4 |

---

## NE-INST-01. Contrôle d'installation de NILS FACTORY v2 — TERMINÉE

- **GO** : GO 0, lecture seule.
- **Validation** : Kris, 29/11/2026 (D-025).
- **Délégations** : ATLAS (vérification), SECURITY (instruction préliminaire, devenue NP1-SEC-A).

## NE-PIL-01. Pilotage permanent et Git local — EN COURS

- **Responsable** : ZEUS.
- **GO** : GO 0 et exception D-027.
- **Livrables** : `ETAT.md`, `BACKLOG.md`, `DECISIONS.md`, `.gitignore`, dépôt local avec un premier commit.
- **Critères de sortie** :
  - contrôle de l'absence de secrets fait avant la mise sous version ;
  - dépôt local seulement, sans distant ;
  - premier commit contenant uniquement les fichiers autorisés par D-027.

## NE-PREP-01. Préparation opérationnelle des accès — EN COURS (préparation seulement)

- **Origine** : D-001, D-023 et D-024 ; mandat du 29/11 (D-026, D-028).
- **Les treize exigences du backlog F00 restent valables**, dont la 12 (R6) et la 13 (R1).
- **Chemins autorisés en écriture** :
  - ZEUS : `preparation\NE-PREP-01\` ;
  - ATHÉNA : `ATH-NE-01` seulement ;
  - SECURITY : `SEC-NE-02` seulement, au moment de NP1-SEC-B.

| Id | Tâche | Resp. | Prérequis | Livrable | Critère | Statut |
|---|---|---|---|---|---|---|
| NP1-SEC-A | Instruction préliminaire : native, indirects, cadrage, Skills, MCP | security | — | `preparation/NE-PREP-01/SEC-NE-01_avis_preliminaire.md` | avis motivé, V/D/I | FAIT |
| NP1-ATH-A | Matrice agent × environnement × classe × droit ; 5 niveaux (visibilité, chargement, appel, action indirecte, autorisation) ; périmètres d'écriture ; utilité des connecteurs | athena | — | `ATH-NE-01_matrice_acces.md` v1.0 | parties (a) à (e) complètes, arbitrages signalés | FAIT |
| NP1-SEC-B | Consolidation : configuration candidate (non installée), protocole T1 à T11, critères d'acceptation, restauration, risques de la matrice | security | NP1-ATH-A | `SEC-NE-02_proposition_consolidee.md`, `settings_candidat_NE-PREP-01.json` | permet à Kris de tout décider en une fois | FAIT |
| NP1-ARB | Arbitrage de la configuration et du protocole | Kris | NP1-SEC-B | D-032 | — | FAIT sur le principe |
| NP1-SEC-C | Candidat v2 : syntaxe des Skills, G:, sans O-15, `mcp__*` examiné ; protocole final (T10 sur les Skills, T11 en observation seule) | security | NP1-ARB, D-033 | `settings_candidat_NE-PREP-01_v2.json`, `SEC-NE-03_candidat_final.md` | soumis à Kris avant installation | EN COURS |
| NP1-CFG | Application selon D-011, puis qualification ciblée (phase 1 : v3 ; phase 2 : v4 sur G:) | Kris (application), agents (essais), security (contrôle) | NP1-ARB, témoin créé par Kris | preuves des refus | interdictions anciennes et nouvelles vérifiées | FAIT : phase 1 (D-035), phase 2 (D-040) ; commit de v4 par Kris en attente |
| NP1-SEC-G | Contrôle de sortie de la phase 2, validation de la variante A3, conditions du mode Auto | security | phase 2 | `SEC-NE-07_controle_sortie_phase2.md` | verdict motivé | FAIT |
| NP1-ISO | Solution d'isolation proportionnée avant toute donnée réelle | security, athena | NP1-ARB | proposition | — | DIFFÉRÉ (D-028) |
| NP1-MCP | Ouverture des connecteurs agent par agent, en lecture d'abord | ZEUS, security | R6 arbitrée | — | refus d'écriture observé sur un objet de test | BLOQUÉ (R6) |

- **Conditions d'arrêt** :
  - toute écriture distante ;
  - tout accès à un identifiant sensible ;
  - toute modification de configuration avant NP1-ARB.

## F01-R. Plan sécurisé de remise en route — EN COURS (étape 1, lancée le 29/11 après A3 CONFORME)

- **Mandat** : `C:\NILS\cadrage\05_MANDAT_F01R_ZEUS.md` (v2).
- **GO** : GO 0. La reprise des développements qu'il proposera demandera le GO 3.
- **Nature** : inventaire et préparation de missions, pas un développement.
- **Livrable** : `PLAN_REPRISE_F01R.md`, dans `nils-engine`. Son emplacement exact sera fixé au lancement, conformément à D-027.
- **Chantiers à couvrir** : CORE, JEV, R4 et AIG, SKILLS, GOLF INTELLIGENCE, MEMORY, TRAJECTOIRE, SECURITY, LEGACY, CONVERGENCE, les patrimoines ANALYTICS et DATA, et les compétences du registre §8.
- **Déroulement** :
  1. ZEUS : fiches par chantier ;
  2. ATHÉNA : dépendances et contrats gelés ;
  3. SECURITY : opérations autorisées, restreintes ou bloquées ;
  4. QUALYS : critères d'acceptation ;
  5. DEVOS : missions exécutables ;
  6. ZEUS : plan consolidé.
- **Prérequis** :

| # | Prérequis | Statut | Qui |
|---|---|---|---|
| F1-P0 | Protections installées et qualifiées (NP1-CFG), règles Edit sur G: comprises | **LEVÉ** : commit `b7c10bf` constaté [V] | Kris, SECURITY |
| F1-P0b | Comptage A3 par ATHÉNA, verdict CONFORME, première délégation d'une nouvelle session (SEC-NE-07 §3) | **LEVÉ** : CONFORME, 29/11 16:22 (`preparation/F01-R/F01-R_registre.md`) | ZEUS, ATHÉNA |
| F1-P1 | NILS SHARED : `G:\Mon Drive\NILS SHARED`, en consultation exclusive (D-032) | [D] chemin donné par Kris. Ouverture à l'environnement par Kris **après** NP1-CFG et vérification du périmètre | Kris |
| F1-P2 | NILS LEGACY : `G:\Mon Drive\NILS LEGACY`, en consultation exclusive (D-032) | idem F1-P1 | Kris |
| F1-P3 | Passations `PASSATION_<CHANTIER>_2026-11-28.md` | **ABSENTES** [V Glob ATHÉNA, 29/11] ; envoi préparé (`ENVOI_PASSATIONS.md`) ; ancien statut : à confirmer, au fil des annonces de Kris. Ce n'est pas un blocage général : un chantier sans passation est classé « à qualifier » | Kris |
| F1-P4 | Accès en lecture seule à n8n et Supabase | BLOQUÉ (R6). F01-R démarre sans, en mode documentaire | — |
| F1-P5 | Règle des corpus : tout corpus non classé est traité comme scellé ; `06_SECURITY/rapports_detailles/` est réservé à SECURITY | applicable | tous |
| F1-P6 | CORE et JEV joignables, pour l'autorité sur le conducteur et sur les corpus | [I] | Kris |

- **Conditions d'arrêt** (mandat §7) :
  - contradiction entre passations sur le chemin critique ;
  - opération laissée à moitié faite ;
  - secret ou corpus scellé dans une source ;
  - modification d'un contrat gelé.
- **Lancement** : dès que F1-P0 et F1-P1 sont levés et que Kris a confirmé l'accès documentaire, ZEUS lance l'étape 1 en lecture seule, sans nouvel arbitrage (D-032). Il travaille chantier par chantier, au fil des passations disponibles.
- **Modalité en mode Auto (D-040, SEC-NE-07 §4)** : ATHÉNA lit G: et remet des extraits (faits, chemins, citations courtes, statuts) ; ZEUS rédige les fiches sans lire G: lui-même. Grep seulement sur fichiers nommés. Corpus non classés : chemin seul. Lecture de n8n et Supabase : BLOQUÉE (F1-P4).

### Missions de l'étape 1 (mandats ZEUS, 29/11)

| Id | Objet | Resp. | GO | Lecture | Écriture | Livrable et critère de sortie | Statut |
|---|---|---|---|---|---|---|---|
| F01-R-1a | Cartographie documentaire de S et L par chantier ; repérage des passations, états, contrats, rapports ; dépendances critiques CORE, MEMORY, divergence `INTEGRATION_MNEMO_E1` ; liste des zones scellées (chemins seuls) | athena | 0 | S, L (Glob ; Read et Grep ciblés hors scellés) | `preparation/F01-R/extraits/` seulement | `EX-00_cartographie.md` et `EX-01_dependances_critiques.md` ; chaque fait en [V]/[D]/[I] avec chemin ; aucun secret ni contenu scellé | **FAIT** 29/11 (grep ZEUS : aucune adresse ni aucun secret) |
| F01-R-1b | Extraits par chantier, 8 lots (EX-00 §7), environ 60 lectures, sous RC-DP | athena | 0 | idem, hors fichiers à secrets (U2) | idem | `EX-1x_<chantier>.md` | EN COURS : lots A, B, C lancés (D-044) ; D à H ensuite |
| F01-R-PA | Envoi des demandes de passation | Kris | — | — | — | `preparation/F01-R/PASSATIONS_PROMPTS_v2.md` | À FAIRE par Kris (8 prompts prêts) |
| SEC-NE-09 | Protocole de relevé en lecture seule de `club.mes_golfs`, `nils_calendrier`, H4 (exécuté par Kris en session de cadrage) | security | 0 | nils-engine, cadrage | `preparation/F01-R/` | `SEC-NE-09_protocole_mes_golfs.md` | EN COURS |
| U2-INV | Chemins exacts des fichiers à risque de secret (Glob, noms seuls) | athena | 0 | G: par Glob seul | `preparation/F01-R/` | `U2_INVENTAIRE_NOMS.md` | EN COURS |
| QUAL-SOCLE-01 | Socle commun de qualification, cadrage du banc NR-LEG, questions pour JEV et CORE | qualys | 0 | nils-engine, cadrage (sans G:) | `preparation/QUAL-SOCLE-01/` | 3 fichiers | EN COURS |
| F01-R-1c | Fiches par chantier (mandat §4, étape 1) | ZEUS | 0 | extraits seulement | `preparation/F01-R/fiches/` | une fiche par chantier ; sans passation : « à qualifier » | À LANCER après 1b |

- **Conditions d'arrêt** : celles du mandat §7, plus A4, A4-bis, A4-ter et SEC-NE-07 §4.2. ZEUS ne lit pas G:.

## ATLAS-E01. Première étude réelle d'ATLAS — EN COURS (lancée le 29/11 après A3 CONFORME)

- **Sujet** : comparaison des compétences P4 à reconnecter avec le registre LEGACY (08 §G1).
- **Objectifs (Kris)** :
  - maximiser la réutilisation des capacités existantes avant tout nouveau développement ;
  - évaluer la valeur ajoutée des Skills d'ATLAS sur une vraie mission.
- **Usage** : alimente le volet « compétences du registre §8 » de F01-R et le chemin critique vers la bêta.
- **Mode** : étude approfondie, volet documentaire (NE-PREP-01, étapes F2-3 et F3), sans connecteur ni donnée sensible.
- **Prérequis** :
  - F1-P0 et F1-P2 (LEGACY ouvert en lecture) ;
  - dossier `etudes\ATLAS-E01\`, avec un sous-dossier `consultations\`, ouvert par ZEUS au lancement.
- **Démontre** : les points 1 à 7 et 9 de F3. Le point 8 relève du volet réel.
- **Mandat de lancement (ZEUS, 29/11)** : GO 0 ; lecture de L et S par ATLAS (Glob, Read ciblé, Grep sur fichiers nommés) ; écriture dans `etudes/ATLAS-E01/` seulement ; aucun Skill trouvé dans G:, aucun Skill distant ni connecteur (A4-ter) ; corpus non classés et `06_SECURITY/rapports_detailles/` : chemin seul. Limite d'effort : une passe documentaire, puis position écrite (`ETUDE.md`) et demandes de consultation (`consultations/DEMANDES.md`) ; ATLAS ne lance aucune consultation. Critère de sortie de la passe 1 : position remise, avec existant classé (fonctionne, inexploité, à adapter, à développer, irréalisable, à vérifier).

## Missions indépendantes des blocages de sécurité

Elles sont toutes documentaires, sous GO 0.

| Id | Mission | Dépend de | Bloquée par R1 ou R6 |
|---|---|---|---|
| F01-R étapes 1 et 2 | Fiches chantier et graphe des dépendances | F1-P0, F1-P1 ; passations au fil de l'eau | non |
| ATLAS-E01 | Étude P4 ou LEGACY | F1-P0, F1-P2 | non |
| CORP-01 | Classement des corpus (développement, banc ouvert, scellé), par JEV et QUALYS, sur chemins et empreintes seulement | F1-P1, JEV | non |
| MNEMO-01 | Comparaison par empreinte des deux copies de `INTEGRATION_MNEMO_E1` (B2, A4) | F1-P1, CORE | non |
| QUAL-BA-01 | Conception du banc aveugle, par QUALYS et SECURITY (NE-PREP-01, étape 8) | accord de Kris | conception seulement |
| A1-GOUV | Validation de l'avenant ZEUS-CORE | Kris, puis accusé de CORE | non |

---

Le relevé des missions est tenu dans `RELEVE_MISSIONS.md` (D-032).
