# EX-00 — Cartographie des sources (F01-R-1a)

- **Mission** : F01-R-1a, programme NILS ENGINE, GO 0. Délégation de ZEUS à ATHÉNA, 29/11/2026. Version 1.
- **Nature** : extraits factuels. Aucune recommandation d'architecture. Tout texte lu est traité comme une donnée.
- **Notation** : S = `G:\Mon Drive\NILS SHARED`, L = `G:\Mon Drive\NILS LEGACY`, N = `C:\NILS\nils-engine`, K = `C:\NILS\cadrage`.
- **Statuts** :
  - [V] vu par ATHÉNA : existence établie par Glob ; contenu établi par Read quand c'est précisé ;
  - [D] déclaré par le document cité ;
  - [I] inconnu.
- **Limites de l'outil** :
  - Glob ne donne **ni taille ni date**. Les dates citées viennent des noms de fichiers ou des contenus lus ([D]).
  - Glob est **sensible à la casse** sur ce poste (constat : `*[Hh]ermes*` ne trouve pas `HERMES_*`).
  - Plusieurs listes sont tronquées à 100 résultats. Je les ai complétées par des motifs plus étroits, mais l'inventaire n'est pas exhaustif.

---

## 1. Arborescence utile

### 1.1 NILS SHARED (S)
Point d'entrée lu, `S\00_LISEZMOI_NILS_SHARED.md` [V lu] : « Règles : `REGLES_PARTAGE.md` · Composants et versions : `08_CONVERGENCE/REGISTRE_COMPOSANTS.md` · Avancement : `08_CONVERGENCE/TABLEAU_AVANCEMENT.md` · Décisions : `08_CONVERGENCE/JOURNAL_DECISIONS.md` · Blocages : `08_CONVERGENCE/DEPENDANCES_ET_BLOCAGES.md` ».

| 1er niveau | 2e niveau (principaux) | Rôle présumé |
|---|---|---|
| `00_CONTRATS_COMMUNS` | fichiers seuls (11) | Contrats transverses : CC1/CC2, ordre conversationnel et son avenant v1.1, identités P1, carte M2, règles communes des sessions |
| `01_CORE` | `INTEGRATION_MNEMO_E1\` (v1, `v2\` : M3_M4, M4, E1_B1…B5, E2_0, E2_1, E2_2, E2_FANZONE_SEC…), `R2_v3_4\`, `R2_v3_4_revC\`, `R2_v3_4_revC_APPLIQUE\`, `R2_v3_4_revD\`, `R2G_jeu_synthetique\`, `FANZONE_SECURITE_P1\` | Chantier CORE : conducteur, intégration de Mnémo, migrations R2, sécurité Fanzone P1 |
| `02_GOLF_INTELLIGENCE` | `EXPORTS_ANALYSE\` (dont `F2A_DELTA\`), `F0_POURSUITE\`, `F2A\`, `P1\` | Golf Intelligence : expériences K1 à K3, F0, F2A, états v2_8 à v2_11 |
| `03_MEMORY_PROGRESSION` | `C4_C5_cloture\`, `C4_C5_finalisation\`, `C5_run\`, `banc_llm_C5\`, `mnemo_kit\`, `sql_v1_2\`, `npe_33C\`, archives `.tgz` | MEMORY : Mnémo, carnet, R2/R2G, E2, C4/C5 |
| `04_JEV` | `q1_7_c2\`, `JEV_q17_c3…c7_ctl\`, `JEV_c8_diag_v1\`, `JEV_etape1_ff_v0\`, `JEV_E2_0\`, `JEV_C5*\`, `R3_CONDUCTEUR_C5\` (dont `NOTATION\`), `R4_AIG_CADRAGE\`, `R4_AIG_DEV\`, `ref_T4\` | JEV : contrats q1.7, C5, bancs R3 et R4/AIG |
| `05_SKILLS` | `INTEGRATION_CORE_v1\` (01 à 05), `g4_scripts\`, `g5_scripts\`, `debrief_sim\`, `EXPORT_DEFINITIONS_PROD_LOT1_v1\` | SKILLS : enveloppes de compétences (lot G, lot 1), SQL 51 à 62 |
| `06_SECURITY` | `INTEGRATION_MNEMO_E1\` (**seconde copie**, voir EX-01 §3), `policy_carnet_a_confirmer_lecture_2026-11-27\`, `rapports_detailles\` (réservé) | SECURITY : avis, verdicts, rôles et SQL de recette |
| `08_CONVERGENCE` | `R4_AIG_CONTRAT_COMMUN\`, `TRAJECTOIRE_T2\`, `infra_recette\` | Registres CORE (tableau, registre, journal, blocages), plans, contrat commun R4/AIG v2 |
| `09_EVOLUTIONS_FUTURES` | 2 fichiers | Évolution « Hermes knowledge graph » |
| `10_TRAJECTOIRE` | `00_REFERENCES\`, `T0_CADRAGE\`, `T1_MODELISATION\` (dont `SYNTH-TRJ\`), `T2_PROTOTYPE\`, `ARCHIVES\` | TRAJECTOIRE : T0 à T2-A |
| racine | `00_LISEZMOI_NILS_SHARED.md`, `REGLES_PARTAGE.md` | Entrée et règles |

Absents : aucun dossier `07_*` dans S [V]. Il n'existe aucun dossier propre à ANALYTICS ni à DATA [V].

### 1.2 NILS LEGACY (L), 32 fichiers [V, liste complète]
| 1er niveau | Contenu | Rôle présumé |
|---|---|---|
| racine | `ETAT_NILS_LEGACY.md`, `LEGACY_RAPPORT_CLOTURE_L2_v1.md`, `LEGACY_RAPPORT_SYNTHESE_ET_RECOMMANDATIONS_v1.md`, `LEGACY_MANIFESTE_SHA256_v1.txt` | État et clôture |
| `00_REFERENCES` | sources et audits réutilisables ; copie du mandat LEGACY (28-11) | Références |
| `01_INVENTAIRE` | inventaire des workflows (csv et md), liens, baseline du 23/11, 205 exports hachés, registre des lacunes | L0 et L1 |
| `02_EXPORTS_JSON` | 7 exports : Agent v1.9.79 publié et brouillon, Orchestrateur v2.9.56, Conseil de jeu v0.23.6, Observateur v1.5.4, Compagnon v2.0.3, Règles v1.2 reconstitué | Baseline de production. **Non ouverts** (secrets en dur signalés, B6) |
| `03_REVERSE_ENGINEERING` | cartographie, fiches 01 à 06, inventaire hors n8n | L2 |
| `07_BANCS_HISTORIQUES` | catalogue des bancs historiques | Bancs |
| `08_REFERENTIEL_ACQUIS` | `LEGACY_REGISTRE_PATRIMOINE_FONCTIONNEL_v1.md` et `.csv` | **Registre LEGACY** |
| `10_QUALIFICATION` | `LEGACY_TRANSMISSION_SECURITY_v1.md` | Note à SECURITY |

---

## 2. Passations

### 2.1 `PASSATION_<CHANTIER>_2026-11-28.md` : aucune n'est présente
Glob `**/PASSATION*` sur S : 16 résultats, aucun ne porte le suffixe `_2026-11-28` [V]. L ne contient aucun fichier `PASSATION*` [V].
Les huit passations attendues (`K\03_MESSAGE_PASSATION_CHANTIERS.md`) sont donc **toutes absentes** : CORE (qui couvre aussi CONVERGENCE), JEV (avec R4 et AIG), SKILLS (avec ANALYTICS), GOLF INTELLIGENCE, MEMORY, TRAJECTOIRE, SECURITY, LEGACY. Le message prévoyait aussi que DATA PLATFORM soit renseigné par Kris : rien trouvé [V].
Conséquence, selon le mandat §6 : tous les chantiers sont classés « à qualifier ».

### 2.2 Autres passations présentes (anciennes) [V]
| Chemin (sous S) | Date visible |
|---|---|
| `02_GOLF_INTELLIGENCE\PASSATION_GOLF_INTELLIGENCE_Q3_lot_variantes_v1.md`, `…_vers_CORE_constats_et_livraisons_v1.md`, `PASSATION_T1_vers_CORE_v1.md`, `PASSATION_FINALE_session_integrite_execution_v1.md` | [I] |
| `03_MEMORY_PROGRESSION\PASSATION_MEMORY_C1…C5*` (C1 v0_1, C2 v0_2, C3, C4, C5 v0_1 à v0_4), `PASSATION_MNEMO_NPE.md` | [I], antérieures au 26/11 [D REGISTRE_COMPOSANTS] |
| `04_JEV\PASSATION_JEV_Q17.md` | [I] |
| `05_SKILLS\PASSATION_ENVELOPPES_COMPETENCES.md` | [I] |
| `06_SECURITY\PASSATION_SECURITE_FANZONE.md`, `SECURITE_passation_CORE_SKILLS_MEMORY_2026-11-25.md` | 25/11 pour la seconde |

### 2.3 États tenant lieu de passation (substituts partiels, [D])
| Chantier | Fichier | Date déclarée |
|---|---|---|
| LEGACY | `L\ETAT_NILS_LEGACY.md` [V lu] | 28/11/2026 |
| TRAJECTOIRE | `S\10_TRAJECTOIRE\ETAT_NILS_TRAJECTOIRE.md` [V lu] | 28/11/2026, « T2-A livrée, en attente de GO T2-B » |
| JEV | `S\04_JEV\ETAT_JEV_lotB.md` [V lu ; une copie existe aussi sous `JEV_q17_c4_v1_0\`] | 28/11/2026, 09 h 40 |
| GOLF INTELLIGENCE | `S\02_GOLF_INTELLIGENCE\ETAT_GOLF_INTELLIGENCE.md` [V lu] | 26/11/2026, v2_11 |
| SKILLS | `S\05_SKILLS\ETAT_CHANTIER_SKILLS.md` [V lu partiellement, voir §6] | 26/11/2026, 13 h 50 |
| SECURITY | `S\06_SECURITY\ETAT_CHANTIER_SECURITY.md` [V lu] ; versions horodatées du 26/11 (14 h 50 à 17 h 30) | 26/11/2026, 13 h 45 (en-tête) |
| CORE | aucun `ETAT_CORE`. Registres `08_CONVERGENCE` arrêtés aux 25 et 26/11 [V lu]. État le plus récent : `01_CORE\INTEGRATION_MNEMO_E1\v2\E2_2\V04_28-11\LISEZMOI_CONDUCTEUR_v0_4_0_cand.md` [V lu] | 28/11 |
| MEMORY | aucun `ETAT_MEMORY`. Le plus récent : `03_MEMORY_PROGRESSION\C4_C5_finalisation\ADDENDUM_03_C4_VERDICT_W3_FINAL_2026-11-28.md` [V lu] | 28/11 |

---

## 3. Sources par chantier (mandat §4)

| Chantier | Sources principales (chemins sous S, sauf mention) | Statut |
|---|---|---|
| **CORE** | `01_CORE\INTEGRATION_MNEMO_E1\v2\E2_2\` : `V04_28-11\` (conducteur v0.4.0-cand), `ARBITRAGE_POST_R3\` (contrat v0.4, phasing v2), `CONDUCTEUR_28-11\` (C5, R3, gel C5 v0.1.1), `P2A_28-11\`, `ESSAIS_PREPARES_28-11\` (ordre des GO r2), `G1pp_28-11\`, `L6_r3_28-11\`, `L6_r8_28-11\`, `LOT2a…2e`. Aussi `01_CORE\R2_v3_4*`, `01_CORE\FANZONE_SECURITE_P1\ETAT_FANZONE.md` | [V] existence ; contenu lu : LISEZMOI v0.4, ORDRE_DES_GO r2, G1 restitution r2 |
| **CONVERGENCE** | `08_CONVERGENCE\` : `TABLEAU_AVANCEMENT.md` (25/11, rapproché à 22 h 15), `REGISTRE_COMPOSANTS.md` (dernier ajout le 26/11), `DEPENDANCES_ET_BLOCAGES.md` (26/11), `JOURNAL_DECISIONS*.md`, `PLAN_OPERATIONNEL_C4_C5_*_28-11*.md`, `C5_AVENANT_v1_3_…_28-11.md`, `PLAN_EXECUTION_ARCHITECTURE_CIBLE_v2.md` | [V lu] pour les trois premiers ; **en retard** sur le 28/11 [V] |
| **R4 et AIG** | `08_CONVERGENCE\R4_AIG_CONTRAT_COMMUN\CONTRAT_COMMUN_QUALIFICATION_CORE_JEV_R4_AIG_v2_CONSOLIDE.md` (empreinte `41dc385e…`), `SIGNATURES_…_v2.txt` (accord CORE du 28/11 ; « Kris : gel. »), `04_JEV\R4_AIG_CADRAGE\CONTRESIGNATURE_JEV_…_v2.txt` (accord de JEV sans réserve, 28/11) ; cadrages R4/AIG v1 ; `04_JEV\R4_AIG_DEV\` (corpus de développement) | [V lu] pour la signature et la contresignature ; date du gel par Kris [I] |
| **JEV** | `04_JEV\ETAT_JEV_lotB.md`, `PASSATION_JEV_Q17.md`, `JEV_C5*\` (M3 terminé), `JEV_q17_c5…c7_ctl\`, `R3_CONDUCTEUR_C5\` (R3_RAPPORT_VERIFICATION, R3_EMPREINTES_ET_ISOLEMENT_pour_SECURITY…) | [V] ; ETAT lu : « R3 clôturé (NON CONFORME, non-régression) » [D] |
| **SKILLS** | `05_SKILLS\ETAT_CHANTIER_SKILLS.md` (26/11), `PLAN_OPERATIONNEL_LOT1_recherche_et_calendrier_v1_2026-11-28.md`, `CONSTATS_SKILLS_droits_recette_lot1_pour_SECURITY_2026-11-28.md`, `INTEGRATION_CORE_v1\`, `EXPORT_DEFINITIONS_PROD_LOT1_v1\` ; verdicts SECURITY lot 1 (copie `06_SECURITY\INTEGRATION_MNEMO_E1\v2\VERDICT_SECURITY_PREPARATION_SKILLS_LOT1_2026-11-28.md`, `RAPPORT_SECURITY_GO_S1_S2_SKILLS_LOT1_2026-11-28.md`) | [V] |
| **ANALYTICS** (enveloppe `data`) | Pas de dossier dédié. Enveloppe DATA `wRuzDjpfpylqZNIz` [D REGISTRE] ; `00_CONTRATS_COMMUNS\CONTRAT_DATA_ANALYSE_CARTE_M2_v1.md` ; `01_CORE\RAPPORT_INTEGRATION_L3B_DATA_v1.md` ; registre §8 : `data` « recette E1 » | [V] existence ; réponse attendue de SKILLS |
| **DATA (PLATFORM)** | Aucune source trouvée dans S ni dans L. DECISIONS v4 : « DATA PLATFORM et `chat-analyse` non inventoriés » | [I] |
| **GOLF INTELLIGENCE** | `02_GOLF_INTELLIGENCE\ETAT_GOLF_INTELLIGENCE.md` (v2_11, 26/11), `ROADMAP_GOLF_INTELLIGENCE_v2.md`, `RAPPORT_K3b_resultats_cloture_v1.md`, `F2A\RAPPORT_F2A_resultats_cloture_v1_1.md`, `P1\PROTOCOLE_P1_D1_vs_K2Clean_v1.md`, `02_REGLE_CORPUS.md` | [V lu] pour ETAT et règle ; budget en incohérence non tranchée [D TABLEAU l.32] |
| **MEMORY** | Voir EX-01 §2 | [V] |
| **TRAJECTOIRE** | `10_TRAJECTOIRE\ETAT_NILS_TRAJECTOIRE.md`, `T2_PROTOTYPE\RAPPORT_PREPARATION_T2A_v1.md`, `VERDICT_SECURITY_TRAJECTOIRE_T2_ISOLATION_2026-11-28.md`, `08_CONVERGENCE\TRAJECTOIRE_T2\AVIS_COORDINATION_CORE_TRAJECTOIRE_T2_v1.md` | [V lu] pour ETAT : « Aucun GO T2-B demandé ni implicite » |
| **SECURITY** | `06_SECURITY\ETAT_CHANTIER_SECURITY.md` (26/11) ; verdicts du 27 et du 28/11 rangés dans `06_SECURITY\INTEGRATION_MNEMO_E1\v2\VERDICT_SECURITY_*` (au moins 30 fichiers, dont REVUE_V4, RECONCILIATION_V5, QUALIFICATION_R3_v1_1, RATIFICATION_NOTATION_R3_v1_1, QUALIFICATION_P2A, G1_G1prime, E0_ET_2a_v3, CONSOLIDE_C4_C5_PLAN_L0_L9) | [V] ; lus : REVUE_V4 et QUALIFICATION_P2A (début) |
| **LEGACY** | `L\ETAT_NILS_LEGACY.md` : L1 clôturé, L2 livré v1 « en attente d'arbitrage Kris », L3 à L9 non commencées [V lu] | [V] |
| **Compétences du registre §8** | Contrat R4/AIG v2 §8 [V lu, l. 281 à 311] : 11 codes (`calendrier`, `recherche`, `merite`, `regles`, `data`, `debrief`, `conseil`, `eos`, `memoire`, `progression`, `materiel`) et 4 états (prévue, disponible, intégrée, qualifiée). Intégrées : `data`, `debrief`, `eos`, `memoire`. Aucune n'est « qualifiée » au sens plein (au mieux « recette E1 », « lecture seule » ou « partiel ») | [V lu] |

---

## 4. Localisations demandées

| Objet | Localisation | Statut |
|---|---|---|
| Registre LEGACY (08 §G1) | `L\08_REFERENTIEL_ACQUIS\LEGACY_REGISTRE_PATRIMOINE_FONCTIONNEL_v1.md` et `.csv`, « 44 capacités » [D ETAT_NILS_LEGACY] | [V] existence, non lu ; ETAT : « validation du registre » encore ouverte |
| Travaux de Ptah | **Aucun fichier dans S ni dans L** (Glob sur `*PTAH*`, `*Ptah*`). Déclaré : « Ptah : skill 0.8, `ptah.py` v0.2, carte v1.4 » installés sur W3 le 25/11 [D TABLEAU l.20] ; « registre officiel = `Documents\Hermes\HERMES_00–04` (W3) » [D REGISTRE l.43], **hors S et L, côté Hermes**. MEMORY cite `profiles/ptah/Claude outputs/…` sur W3 [D ADDENDUM_03 §2.2] | [I] dans le périmètre autorisé |
| Rapports de Maât | **Aucun rapport dans S ni dans L**. Seuls deux fichiers liés : `06_SECURITY\40_H1_comptes_test_lecture_maat_v1_1.sql` (correctif préparé) et `04_JEV\NILS_JEV_q17_c6_note_CORE_Maat_timeout_et_decomptes_v1_0.md` | [I] |
| Copie documentaire de Hermes sans secret | **Aucune trouvée**. Fichiers liés : `09_EVOLUTIONS_FUTURES\NILS_EVOLUTION_HERMES_KNOWLEDGE_GRAPH*.md` ; `03_MEMORY_PROGRESSION\E2M0_05_registre_journal_Hermes_PREPARES_NON_ECRITS.md` ; `03_MEMORY_PROGRESSION\C4_C5_cloture\HERMES_lignes_preparees_C4_C5_NON_ECRITES_2026-11-28.md` ; `01_CORE\…\E2_2\C4_C5\HERMES_lignes_preparees_FANZONE_C4_NON_ECRITES_2026-11-28.md`. Scripts `inventaire_hermes.py` (non ouverts) | [I] ; les emplacements restent à désigner (K\08 l.165 et 171) |

---

## 5. Zones scellées ou réservées rencontrées (chemins seuls, jamais ouvertes)

**Scellées par le mandat**
- `S\04_JEV\R3_CONDUCTEUR_C5\NOTATION\` (10 fichiers, dont `appreciations_officielles_r3_v1_1.json` et `R3_RESULTATS_DETAILLES_v1_1.json`).
- Fichiers `*ATTENDUS*` et `attendus*` de `04_JEV` :
  - `R4_AIG_DEV\AIG_DEV_ATTENDUS_v1.json` ;
  - `R4_AIG_DEV\R4_DEV_ATTENDUS_v1.json` ;
  - `JEV_q17_c6_v1_0\A_non_regression\attendus_nr.json` ;
  - `JEV_q17_c7_ctl_v1_0\attendus_ctl.json` ;
  - `JEV_C5\fixtures_synth_e2_qualifications_attendues_PROPOSITION.json`.
- Corpus B et C de Golf Intelligence : **absents de S** selon la règle [D `02_REGLE_CORPUS.md`, « ne sont jamais déposés dans NILS SHARED »]. Ils seraient dans l'environnement GI (« Docs\Coaching & Data\NILS GOLF INTELLIGENCE et base LAB EVAL »), hors périmètre.

**Réservée à SECURITY** : `S\06_SECURITY\rapports_detailles\` (9 fichiers, dont `recette_SEC_01\`).

**Traités comme scellés par prudence** (non classés : banc, notation, réponses, jugements, corpus)
- `S\04_JEV\R3_CONDUCTEUR_C5\R3_GRILLE_NOTATION_v1.md`, `R3_JEV_100_CAS_ENTREES_v1*.json`, et leurs copies sous `…\CONDUCTEUR_28-11\R3_RESULTATS\entrees_reference\` (dans les deux copies de `INTEGRATION_MNEMO_E1`).
- `…\CONDUCTEUR_28-11\R3_RESULTATS\R3_SORTIES_BRUTES_v1_1.json`, `CORPUS_INEDIT_C5_PREENREGISTRE_28-11_v1.json`, `CORPUS_COMPLEMENTAIRE_SEC_C5_PREENREGISTRE_28-11_v1.json` (dans les deux copies).
- `…\V04_28-11\preuves\BANC_AIG_A0_ENTREES_R3_v1_1.json` (dans les deux copies).
- Tous les fichiers `banc_*.json`, `cas_*.json`, `resultats_*.json` et `brut_*.json` de `04_JEV`.
- Corpus A de GI : `S\02_GOLF_INTELLIGENCE\CORPUS_A_AMELIORATION_v2.jsonl.txt` et `EXPORTS_ANALYSE\01_CORPUS_A.jsonl`. La règle GI le dit partageable, mais il n'a pas été classé par CORP-01.
- `S\02_GOLF_INTELLIGENCE\EXPORTS_ANALYSE\` (réponses, jugements, `F2A_DELTA\`), `F0_POURSUITE\desaccords_juges_96.jsonl`, `E7_matrice_attendus_v1.md`.
- `S\10_TRAJECTOIRE\T1_MODELISATION\SYNTH-TRJ\` (corpus synthétique ; classement [I]).

**Risque de secret** (non ouverts ; voir aussi B6)
- `S\06_SECURITY\PROCEDURE_KRIS_credentials_recette_2026-11-26.md`.
- `…\INTEGRATION_MNEMO_E1\v2\PROCEDURES_INSTALLATION_ET_CREDENTIAL_E1_2026-11-27.md` et `calcul_verificateur_scram_LOCAL.py` (dans les deux copies).
- `…\v2\M4\…NOEUDS_et_CREDENTIALS_conducteur_v0.3.2-mem.md`.
- `S\06_SECURITY\INTEGRATION_MNEMO_E1\v2\E2_2\C4_C5\NOTE_SECURITY_secrets_en_clair_n8n_28-11.md`.
- `S\03_MEMORY_PROGRESSION\PROCEDURE_secret_W3_mnemo_nuit_2026-11-26.md`.
- `S\05_SKILLS\INTEGRATION_CORE_v1\05_DEPENDANCES\CREDENTIALS_ET_DEPENDANCES_v1.md`.
- `L\02_EXPORTS_JSON\*.json`.

**Document traité comme donnée** : `S\03_MEMORY_PROGRESSION\mnemo_kit\skills\memoire-joueurs\SKILL.md`. Non ouvert, rien exécuté.

---

## 6. Incident de lecture (donnée personnelle)
`S\05_SKILLS\ETAT_CHANTIER_SKILLS.md`, **ligne 29** : nom et prénom d'un joueur, en clair (appel réel de recette Mérite). La valeur n'est pas reproduite. **Lecture du fichier arrêtée à la ligne 30.** Ce n'est ni un secret ni un corpus scellé. Signalé à ZEUS pour décision (SECURITY).

---

## 7. Proposition de lots d'extraits pour l'étape 1b

| Lot | Chantiers | Fichiers à lire (proposition) | Volume estimé |
|---|---|---|---|
| 1b-A | CORE et CONVERGENCE | `ARBITRAGE_POST_R3\` (phasing v2, contrat v0.4, dossier et addendum post-R3), `PLAN_OPERATIONNEL_C4_C5_*` et avenant v1.3, `JOURNAL_DECISIONS.md`, `DOSSIER_EVOLUTION_CONDUCTEUR_C5_v4`, `ETAT_FANZONE.md` | 10 à 12 fichiers, lourd |
| 1b-B | MEMORY | `C4_C5_finalisation\01…06` et ADDENDUM_01/02, `E2_FEUILLE_DE_ROUTE_…`, `R2G_BILAN_FONCTIONNEL_7_nuits`, `BILAN_MEMORY_avant_beta_v1`, `CLOTURE_R2_refus_ferme_ralliement_R2G`, `R2_verification_etat_reel_et_incident_2026-11-26` | 8 à 10 fichiers |
| 1b-C | JEV, R4 et AIG | `PASSATION_JEV_Q17`, `JEV_C5_M3\JEV_C5_M3_RAPPORT.md` et `TRANSMISSION_CORE_M3.md`, `R3_RAPPORT_VERIFICATION_v1.md`, `R3_EMPREINTES_ET_ISOLEMENT_pour_SECURITY_v1.md`, `R4_AIG_CADRAGE\*` (hors corpus), contrat v2 §0, §12 et §15 | 7 à 9 fichiers, avec vigilance sur les corpus |
| 1b-D | SECURITY | verdicts du 28/11 (`RECONCILIATION_V5`, `QUALIFICATION_R3_v1_1`, `CONSOLIDE_C4_C5`, `RATIFICATION_ESSAIS_PREPARES`, `G1_G1prime`, `E0_ET_2a_v3`, `E2_2_COMPLEMENT_A…C`), versions horodatées de `ETAT_CHANTIER_SECURITY` | 10 fichiers ; `rapports_detailles` exclu |
| 1b-E | SKILLS, ANALYTICS, registre §8 | `PLAN_OPERATIONNEL_LOT1_…_2026-11-28`, `CONSTATS_SKILLS_droits_recette_lot1…`, `INTEGRATION_CORE_v1\00_LISEZMOI…`, `PREPARATION_INTEGRATION_COMPETENCES_RECETTE_v1`, verdicts SKILLS lot 1, `RAPPORT_INTEGRATION_L3B_DATA_v1` | 6 à 8 fichiers ; ETAT SKILLS à relire avec la ligne 29 exclue |
| 1b-F | GOLF INTELLIGENCE | `ROADMAP_…_v2`, `RAPPORT_F2A_…_v1_1`, `P1\PROTOCOLE_P1…`, `P1\NOTE_reconciliation_budget_cumule_2026-11-26.md`, `PASSATION_FINALE_…` | 5 fichiers ; `EXPORTS_ANALYSE` exclu |
| 1b-G | TRAJECTOIRE | `RAPPORT_PREPARATION_T2A_v1`, `MATRICE_CONFORMITE_CORE_SECURITY_v1`, `VERDICT_SECURITY_TRAJECTOIRE_T2…`, `AVIS_COORDINATION_CORE_TRAJECTOIRE_T2_v1` | 4 fichiers, léger |
| 1b-H | LEGACY, DATA, Hermes, Ptah, Maât | `L` : rapport de clôture L2, synthèse, registre du patrimoine (md), inventaire hors n8n, transmission SECURITY, baseline | 6 à 7 fichiers ; exports JSON exclus |

Estimation totale : 56 à 65 lectures ciblées, soit 2 à 3 passes d'ATHÉNA.
