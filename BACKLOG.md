# BACKLOG — NILS ENGINE (pilotage permanent)

Tenu par ZEUS. Statuts : PROPOSÉ, PRÉPARÉ, À LANCER, EN COURS, EN ATTENTE, FAIT, TERMINÉE, SUSPENDUE.
Priorité du programme (Kris, 29/11) : reprise effective des chantiers et première version opérationnelle de NILS ENGINE.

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
| NP1-ARB | Arbitrage de la configuration et du protocole | Kris | NP1-SEC-B | décision écrite | — | EN ATTENTE |
| NP1-CFG | Application selon D-011, puis qualification ciblée T1 à T5 | Kris (application), agents (essais), security (contrôle) | NP1-ARB, témoin créé par Kris | preuves des refus | interdictions anciennes et nouvelles vérifiées | EN ATTENTE |
| NP1-ISO | Solution d'isolation proportionnée avant toute donnée réelle | security, athena | NP1-ARB | proposition | — | DIFFÉRÉ (D-028) |
| NP1-MCP | Ouverture des connecteurs agent par agent, en lecture d'abord | ZEUS, security | R6 arbitrée | — | refus d'écriture observé sur un objet de test | BLOQUÉ (R6) |

- **Conditions d'arrêt** :
  - toute écriture distante ;
  - tout accès à un identifiant sensible ;
  - toute modification de configuration avant NP1-ARB.

## F01-R. Plan sécurisé de remise en route — PRÉPARÉ, non lancé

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
| F1-P1 | Chemin de NILS SHARED sur le W3, lisible et à jour | [I] : introuvable aux emplacements usuels | Kris |
| F1-P2 | Chemin de NILS LEGACY sur le W3 | [I] | Kris |
| F1-P3 | Passations `PASSATION_<CHANTIER>_2026-11-28.md` : envoyées, reçues, emplacement | [I] | Kris |
| F1-P4 | Accès en lecture seule à n8n et Supabase | BLOQUÉ (R6). F01-R démarre sans, en mode documentaire | — |
| F1-P5 | Règle des corpus : tout corpus non classé est traité comme scellé ; `06_SECURITY/rapports_detailles/` est réservé à SECURITY | applicable | tous |
| F1-P6 | CORE et JEV joignables, pour l'autorité sur le conducteur et sur les corpus | [I] | Kris |

- **Conditions d'arrêt** (mandat §7) :
  - contradiction entre passations sur le chemin critique ;
  - opération laissée à moitié faite ;
  - secret ou corpus scellé dans une source ;
  - modification d'un contrat gelé.
- **Dès que F1-P1 est levé**, ZEUS lance l'étape 1 en lecture seule. Pas de nouvel arbitrage nécessaire.

## ATLAS-E01. Première étude réelle d'ATLAS — PROPOSÉ

- **Sujet proposé** : l'état réel des compétences à reconnecter en P4, comparé au registre de LEGACY (08 §G1). Il alimente directement le volet « compétences du registre §8 » de F01-R et le chemin critique vers la bêta.
- **Mode** : étude approfondie, volet documentaire (NE-PREP-01, étapes F2-3 et F3), sans connecteur ni donnée sensible.
- **Prérequis** :
  - F1-P2 (LEGACY lisible) ;
  - accord de Kris sur le sujet et les dossiers ouverts en lecture ;
  - dossier d'étude dans `nils-engine`, à ouvrir au lancement.
- **Démontre** : les points 1 à 7 et 9 de F3. Le point 8 relève du volet réel.

## Missions indépendantes des blocages de sécurité

Elles sont toutes documentaires, sous GO 0.

| Id | Mission | Dépend de | Bloquée par R1 ou R6 |
|---|---|---|---|
| F01-R étapes 1 et 2 | Fiches chantier et graphe des dépendances | F1-P1, F1-P3 | non |
| ATLAS-E01 | Étude P4 ou LEGACY | F1-P2, accord de Kris | non |
| CORP-01 | Classement des corpus (développement, banc ouvert, scellé), par JEV et QUALYS, sur chemins et empreintes seulement | F1-P1, JEV | non |
| MNEMO-01 | Comparaison par empreinte des deux copies de `INTEGRATION_MNEMO_E1` (B2, A4) | F1-P1, CORE | non |
| QUAL-BA-01 | Conception du banc aveugle, par QUALYS et SECURITY (NE-PREP-01, étape 8) | accord de Kris | conception seulement |
| A1-GOUV | Validation de l'avenant ZEUS-CORE | Kris, puis accusé de CORE | non |

---

## Relevé des missions

Tenu ici en attendant l'autorisation d'un fichier `RELEVE_MISSIONS.md`.

| Mission | Date | Délégations | Cycles de correction | Difficultés | Coût | Prévu | Écart |
|---|---|---|---|---|---|---|---|
| NE-INST-01 | 28-29/11/2026 | 2 (atlas, security) | 0 | 1 refus d'outil, non contourné (lecture du réglage utilisateur) ; 2 erreurs de ZEUS corrigées (règle Write, décompte du cadrage) | non mesuré (environ 26 k jetons ATLAS, 70 k SECURITY) | — | — |
