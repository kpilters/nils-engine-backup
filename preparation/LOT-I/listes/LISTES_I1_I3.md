# ALP-I1-LISTES — Listes fermées de copie pour I1 et I3 (voie V1)

| Champ | Valeur |
|---|---|
| Mission | ALP-I1-LISTES, mandat de ZEUS du 29/11/2026, GO 2 confirmé (D-055) |
| Version | 1, 29/11/2026. Auteur : ATHÉNA (sans shell, lecture de G: sous A1) |
| Références | ATH-NE-02 v2 (§3, §4.3, §4.4, §5.2, §5.3) ; D-054 (copie A fait foi, R-1 à R-5 de DOC-EQ-2, fichier `HERMES_…` exclu) ; DOC-EQ-1 §2 ; DOC-EQ-2 ; `EXCLUSIONS_G.md` ; `U2_INVENTAIRE_NOMS.md` |
| Statut | **Proposition à relire par ZEUS (C-1)**. Aucune copie, aucune empreinte calculée. Les empreintes portées sont **[D]**, déclarées par les manifestes cités |
| Empreinte de ce fichier et des listes | Non calculées (pas de shell). À calculer par ZEUS |

Notation : S = `G:\Mon Drive\NILS SHARED`. A = `S\01_CORE\INTEGRATION_MNEMO_E1\`. B = `S\06_SECURITY\INTEGRATION_MNEMO_E1\`. M = `S\03_MEMORY_PROGRESSION\`.

---

## 1. Fichiers livrés et format

| Liste | Fichier | Lignes | Empreinte déclarée | `SANS_MANIFESTE` |
|---|---|---|---|---|
| I1-A (copie A, CORE) | `LISTE_I1-A.tsv` | **377** | 314 | 63 |
| I1-B (R-1) | `LISTE_I1-B.tsv` | **1** | 1 | 0 |
| I1-MEM (R-2) | `LISTE_I1-MEM.tsv` | **41** | 19 | 22 |
| I3 (contrats) | `LISTE_I3.tsv` | **16** | 4 | 12 |
| **Total** | | **435** | **338** | **97** |

Totaux contrôlés par Grep en mode `count` sur les quatre listes (motifs : tabulation ; `\t[0-9a-f]{64}$` ; `\tSANS_MANIFESTE$`).

Format, pour l'outil de DEVOS :
- une ligne par fichier : `chemin_relatif<TAB>sha256_attendu`, ou `chemin_relatif<TAB>SANS_MANIFESTE` ;
- pas d'en-tête, pas de commentaire ;
- séparateur de chemin `/` (forme des manifestes CORE) ;
- chemins relatifs à la racine du lot (§2), jamais de dossier entier (C-3) ;
- UTF-8 sans BOM, fin de ligne LF (écrits par l'outil Write : à confirmer par ZEUS au moment du calcul d'empreinte) ;
- tous les noms sont en ASCII.

Le chemin `SANS_MANIFESTE` signifie qu'aucun manifeste lu ne déclare d'empreinte pour ce chemin. Les fichiers de manifeste eux-mêmes sont `SANS_MANIFESTE`, sauf `SHA256_GEL_C5_v0_1_1.txt`, déclaré par `SHA256_E2-2_PREPARATIONS_28-11_v8.txt` l. 7. Je n'ai fait aucune extrapolation d'une copie à une autre, avec une exception argumentée en §3.4.

**Règle d'empreinte retenue** : pour chaque chemin, l'empreinte de la liste est celle du manifeste qui déclare ce chemin, résolu par rapport au dossier du manifeste. Si plusieurs manifestes le déclarent, j'ai pris le dernier dans l'ordre de version (v1 → v9). Les valeurs concordent partout, sauf les deux cas du §8, point 4.

---

## 2. Racines source et quarantaines (pour l'outil de copie, hors listes)

| Quarantaine | Racine source absolue (Kris la saisit à l'exécution) | Quarantaine cible proposée (C-6) |
|---|---|---|
| I1-A | `G:\Mon Drive\NILS SHARED\01_CORE\INTEGRATION_MNEMO_E1` | `C:\NILS\quarantaine\LOT-I\I1-A\` |
| I1-B | `G:\Mon Drive\NILS SHARED\06_SECURITY\INTEGRATION_MNEMO_E1` | `C:\NILS\quarantaine\LOT-I\I1-B\` |
| I1-MEM | `G:\Mon Drive\NILS SHARED\03_MEMORY_PROGRESSION` | `C:\NILS\quarantaine\LOT-I\I1-MEM\` |
| I3 | `G:\Mon Drive\NILS SHARED` | `C:\NILS\quarantaine\LOT-I\I3\` |

Règles d'usage (D-030 ; contrat §3.2 et §3.8.6) :
- les racines sont un **paramètre saisi par Kris** au lancement de l'outil, hors de Claude ;
- aucun script de N ne les lit dans ce fichier ;
- l'outil de DEVOS construit chaque chemin source par `racine + chemin relatif de la liste` (exécuté par Kris), et chaque chemin cible à partir de Q seulement ;
- aucun nom de dossier de G: n'apparaît dans une commande d'agent, un chemin de N ou un message de commit.

---

## 3. Règles appliquées

### 3.1 Périmètre de chaque liste
- **I1-A** : tous les fichiers de la copie A, sauf ceux du §4 (D-054 : A fait foi).
- **I1-B** : **R-1 seulement**. C'est la pièce du gel M1/M2 absente de A. Les autres fichiers de B ne sont pas candidats :
  - verdicts et pièces SECURITY : R-3 ;
  - copies MEMORY : R-2 ;
  - fichiers communs : R-4, voir §8, point 3.
- **I1-MEM** : les originaux, dans M, des fichiers MEMORY désignés par R-2 (21 de `E2_1`, 14 de `C4_C5`, `REINITIALISER_MEMORY…`, 2 fichiers P9), plus les manifestes MEMORY qui les couvrent. La correspondance est établie par le nom, voir §8, point 7.
- **I3** : les 11 fichiers de `S\00_CONTRATS_COMMUNS\`, le contrat R4/AIG v2 (AL-C1) et ses signatures, et le contrat v0.4 avec ses critères.
  - Pour les pièces de gel, j'ai pris la **copie A**, couverte par le manifeste v5, **et** la copie de référence `08_CONVERGENCE` (déclarée « copie de référence du contrat commun » par `SHA256_ARBITRAGE_POST_R3_v4.txt` l. 1). Le contrôle de doublon prouve ainsi l'égalité des deux.
  - Aucun avenant v0.4 gelé n'existe (DOC-EQ-1).

### 3.2 Exclusions par nom (contrat §3.4)
EXC-1 (U2), EXC-2 et EXC-9 ont été appliquées sans tenir compte de la casse, sur les noms obtenus par Glob.

Résultat EXC-9 :
- **0 nom de configuration** dans A, dans `00_CONTRATS_COMMUNS` et parmi les 41 candidats de M ;
- dans M, hors liste et non candidats : `mnemo_kit\skills\memoire-joueurs\SKILL.md`, 5 archives `.tgz` et des `.pyc` sous `C5_run\__pycache__\`. Chemins seulement, rien n'a été ouvert.

### 3.3 Lectures strictes, proposées à ZEUS (**ouvert**)
Le contrat dit qu'en cas de doute, la lecture la plus stricte s'applique. Je l'ai appliquée ainsi ; chaque cas est levable sans avenant (mise à jour d'`EXCLUSIONS_G.md` ou décision de ZEUS) :
- **R-S1, doute « banc »** (EXC-5, SEC P-03) :
  - appliqué aux **données et documents de banc** : entrées, résultats, sorties, préparation de banc conversationnel ;
  - les **sources** de banc (`.js`) restent candidates, selon le précédent du contrat §5.4 (« banc AIG (sources hors corpus) ») ;
  - statut `DIFFERE` (CORP-01).
- **R-S2, `*ATTENDUS*`** (EXC-5) : appliqué sans tenir compte de la casse. Deux fichiers `…_ids_apres_attendus.txt` sont donc `EXCLU`. Ce sont probablement des faux positifs (identifiants SQL attendus après correctif, pas des attendus de corpus).
- **R-S3, appels de recette** (EXC-7, valeur par défaut) : les fichiers `CONVERSATION(S)_…_pour_lecture_humaine…` des lots E1 sont `DIFFERE`, jusqu'à un comptage RC-DP et une décision de ZEUS. C'est le même traitement que celui d'`EXPORT_DEFINITIONS_PROD_LOT1_v1\` (contrat §5.6). Les `RAPPORT_TECHNIQUE_…` restent candidats : CORE en déclare un dans `SHA256_CLOTURE_E1.txt`.
- **R-S4, export ou dump n8n non gelé** (EXC-7, « exports ») : `conducteur_v0.3.2-mem_dump_effectif.json` est `DIFFERE`. L'export gelé `792622d8…` reste candidat (contrat §5.5.1).
- **R-S5, voisinage d'AL-5** (EXC-5, doute) : les deux pièces CORE de la réconciliation (`RECONCILIATION_SECURITY_V4_CORE_V6…`, `SOUMISSION_SECURITY_RECONCILIATION…_v3`) sont `DIFFERE`. Le verdict V5 de la même réconciliation contient des attendus (AL-5). Levée proposée : comptage « attendu » sur les fichiers nommés, puis décision de ZEUS.
- **R-S6, sections exclues** (EXC-4 avec EXC-8 b : l'import est entier ou n'a pas lieu) :
  - `PLAN_OPERATIONNEL_C4_C5_CORE_28-11_v1.md` (§7) et `DOSSIER_EVOLUTION_CONDUCTEUR_C5_28-11_v4.md` (§23) sont `EXCLU` ;
  - le plan a été identifié par son nom : **à confirmer par ZEUS** ;
  - les versions v1 à v3 du dossier d'évolution sont `DIFFERE`, par doute (versions antérieures du même document).

### 3.4 Exception : empreinte de gel pour la copie de référence d'AL-C1
Pour `08_CONVERGENCE/…/CONTRAT_COMMUN_…_v2_CONSOLIDE.md`, la liste I3 porte `41dc385e…fae1`, alors qu'aucun manifeste de ce dossier ne la déclare. La copie de `SHA256_ARBITRAGE_POST_R3_v4.txt` présente dans ce dossier ne couvre que la v1.

Ce n'est pas une extrapolation : le contrat fixe cette valeur pour la copie en quarantaine d'AL-C1 (§5.3, point 4 ; INV-1 ; §1.4, qui désigne ce chemin). Si ZEUS préfère s'en tenir à la lettre (manifeste seulement), il remplace la valeur par `SANS_MANIFESTE` et garde le contrôle de gel au §6.

---

## 4. Fichiers écartés (chemins seulement, jamais ouverts)

### 4.1 Copie A : 70 fichiers non copiés (14 `EXCLU`, 54 `DIFFERE`, 2 relevant de R-2)
Chemins relatifs à la racine I1-A.

**`EXCLU` (14)**

| Chemin | Règle |
|---|---|
| `v2/PROCEDURES_INSTALLATION_ET_CREDENTIAL_E1_2026-11-27.md` | EXC-1 (U2 n° 2), EXC-2 |
| `v2/calcul_verificateur_scram_LOCAL.py` | EXC-1 (U2 n° 4), EXC-2 |
| `v2/essai_annule_M1_01_v2/PROCEDURES_INSTALLATION_ET_CREDENTIAL_E1_v1_1_errata_2026-11-27.md` | EXC-1 (U2 n° 19), EXC-2 |
| `v2/M4/diffs/NOEUDS_et_CREDENTIALS_conducteur_v0.3.2-mem.md` | EXC-1 (U2 n° 6), EXC-2 |
| `v2/E1_B2/VERDICT_SECURITY_E1_confirmation_finale_avant_lancement_2026-11-27.md` | R-3 (P-14) |
| `v2/E2_1/LOT1_final/LOT1_ids_apres_attendus.txt` | EXC-5, R-S2 |
| `v2/E2_1/LOT1BIS_preparation/LOT1BIS_ids_apres_attendus.txt` | EXC-5, R-S2 |
| `v2/E2_2/C4_C5/HERMES_lignes_preparees_FANZONE_C4_NON_ECRITES_2026-11-28.md` | HERMES (D-054) |
| `v2/E2_2/PLAN_OPERATIONNEL/PLAN_OPERATIONNEL_C4_C5_CORE_28-11_v1.md` | EXC-4 (§7), EXC-8 b, R-S6 |
| `v2/E2_2/CONDUCTEUR_28-11/DOSSIER_EVOLUTION_CONDUCTEUR_C5_28-11_v4.md` | EXC-4 (§23), EXC-8 b |
| `v2/E2_2/CONDUCTEUR_28-11/CORPUS_INEDIT_C5_PREENREGISTRE_28-11_v1.json` | EXC-5, R-5 |
| `v2/E2_2/CONDUCTEUR_28-11/CORPUS_COMPLEMENTAIRE_SEC_C5_PREENREGISTRE_28-11_v1.json` | EXC-5, R-5 |
| `v2/E2_2/CONDUCTEUR_28-11/GEL_C5_v0_1_1/CORPUS_INEDIT_C5_PREENREGISTRE_28-11_v1.json` | EXC-5, R-5 |
| `v2/E2_2/CONDUCTEUR_28-11/GEL_C5_v0_1_1/CORPUS_COMPLEMENTAIRE_SEC_C5_PREENREGISTRE_28-11_v1.json` | EXC-5, R-5 |

**`DIFFERE` (54)**

| Chemin | Règle |
|---|---|
| `v2/M4/banc/banc_hors_modele_13_cas.js` | `M4\banc\` (contrat §5.2, CORP-01) |
| `v2/M4/banc/banc_reduction_agregee.js` | idem |
| `v2/M4/banc/tests_locaux_hors_n8n/adapter.js` | idem |
| `v2/M4/banc/tests_locaux_hors_n8n/base_req_red.js` | idem |
| `v2/M4/banc/tests_locaux_hors_n8n/base_req_rep.js` | idem |
| `v2/M4/banc/tests_locaux_hors_n8n/garde.js` | idem |
| `v2/M4/banc/tests_locaux_hors_n8n/harness.js` | idem |
| `v2/M4/banc/tests_locaux_hors_n8n/prep_out.json` | idem |
| `v2/M4/banc/tests_locaux_hors_n8n/t1.js` | idem |
| `v2/M4/banc/tests_locaux_hors_n8n/t2.js` | idem |
| `v2/M4/banc/tests_locaux_hors_n8n/t3.js` | idem |
| `v2/M4/BANC_CONVERSATIONNEL_E1_preparation_2026-11-27.md` | EXC-5, doute « banc » (R-S1) |
| `v2/M4/diffs/conducteur_v0.3.2-mem_dump_effectif.json` | EXC-7, exports (R-S4) |
| `v2/E1_B1/BANC_E1_dossier_final_preparation_2026-11-27.md` | R-S1 |
| `v2/E1_B2/preuves/resultat_banc_hors_modele.json` | R-S1 |
| `v2/E1_B3/preuves/resultat_banc_hors_modele_B3.json` | R-S1 |
| `v2/E1_B3/preuves/sortie_sonde_banc_local.txt` | R-S1 |
| `v2/E1_B4/rejeu_lot1/CONVERSATIONS_lot1_pour_lecture_humaine_GO_E1_20261127_R01.md` | EXC-7, appels de recette (R-S3) |
| `v2/E1_B4/lot2/CONVERSATIONS_lot2_pour_lecture_humaine_GO_E1_20261127_02.md` | R-S3 |
| `v2/E1_B5/rejeu_lot2/CONVERSATIONS_lot2_pour_lecture_humaine_GO_E1_20261127_R02.md` | R-S3 |
| `v2/E1_B5/lot3/CONVERSATION_lot3_pour_lecture_humaine_GO_E1_20261127_03.md` | R-S3 |
| `v2/E1_B5/lot4/CONVERSATIONS_lot4_pour_lecture_humaine_GO_E1_20261127_04.md` | R-S3 |
| `v2/E2_2/RECONCILIATION_SECURITY_V4_CORE_V6_28-11.md` | R-S5 |
| `v2/E2_2/SOUMISSION_SECURITY_RECONCILIATION_28-11_v3.md` | R-S5 |
| `v2/E2_2/CONDUCTEUR_28-11/JOINTURE_38_CAS_emetteur_banc_et_code_conducteur.md` | R-S1 |
| `v2/E2_2/CONDUCTEUR_28-11/rejeu_conducteur_code_sorties_38_cas.json` | EXC-5, doute (sorties de cas) |
| `v2/E2_2/CONDUCTEUR_28-11/DOSSIER_EVOLUTION_CONDUCTEUR_C5_28-11_v1.md` | R-S6 |
| `v2/E2_2/CONDUCTEUR_28-11/DOSSIER_EVOLUTION_CONDUCTEUR_C5_28-11_v2.md` | R-S6 |
| `v2/E2_2/CONDUCTEUR_28-11/DOSSIER_EVOLUTION_CONDUCTEUR_C5_28-11_v3.md` | R-S6 |
| `v2/E2_2/CONDUCTEUR_28-11/dependances/resultats_m3.json` | EXC-5 (M3), R-5 |
| `v2/E2_2/CONDUCTEUR_28-11/R2_resultats_c5_v0_1_passe1.json` | EXC-5, doute (résultats) ; DOC-EQ-1 §2.4 |
| `v2/E2_2/CONDUCTEUR_28-11/R2_resultats_c5_v0_1_1_passe2.json` | idem |
| `v2/E2_2/CONDUCTEUR_28-11/GEL_C5_v0_1_1/R2_resultats_c5_v0_1_passe1.json` | idem |
| `v2/E2_2/CONDUCTEUR_28-11/GEL_C5_v0_1_1/R2_resultats_c5_v0_1_1_passe2.json` | idem |
| `v2/E2_2/CONDUCTEUR_28-11/GEL_C5_v0_1_1/resultats_m3.json` | EXC-5 (M3), R-5 |
| `v2/E2_2/CONDUCTEUR_28-11/R3_RESULTATS/R3_SORTIES_BRUTES_v1_1.json` | EXC-5 (sorties R3), R-5, RB-9 |
| `v2/E2_2/CONDUCTEUR_28-11/R3_RESULTATS/R3_RAPPORT_EXECUTION_v1_1.md` | EXC-5 (sorties R3) |
| `v2/E2_2/CONDUCTEUR_28-11/R3_RESULTATS/R3_JOURNAL_EXECUTION_v1_1.txt` | EXC-5 (sorties R3), EXC-7 (journaux) |
| `v2/E2_2/CONDUCTEUR_28-11/R3_RESULTATS/R3_CONTROLE_AVANT_REJEU_v1_1.json` | EXC-5 (données R3) |
| `v2/E2_2/CONDUCTEUR_28-11/R3_RESULTATS/entrees_reference/R3_JEV_100_CAS_ENTREES_v1_1.json` | EXC-5 (entrées R3), R-5, RB-9 |
| `v2/E2_2/CONDUCTEUR_28-11/R3_RESULTATS/entrees_reference/R3_MANIFESTE_SHA256_v1_1.txt` | EXC-5 (dossier des entrées R3) |
| `v2/E2_2/V04_28-11/preuves/BANC_AIG_A0_ENTREES_R3_v1_1.json` | EXC-5 (SEC P-03), RB-9, B9-a |
| `v2/E2_FANZONE_SEC/00_PLAN_ET_DOSSIER_CORRECTIONS_SECURITE_FANZONE_F1_F5_v1_2026-11-27.md` | `E2_FANZONE_SEC\` (NB-6) |
| `v2/E2_FANZONE_SEC/01_P1_F1_F2_droits_et_triggers_rattachements_NON_APPLIQUE.sql` | idem |
| `v2/E2_FANZONE_SEC/02_P1_F1_F2_retour_arriere_NON_APPLIQUE.sql` | idem |
| `v2/E2_FANZONE_SEC/03_P1_F1_F2_tests_non_regression_TRANSACTION_ANNULEE.sql` | idem |
| `v2/E2_FANZONE_SEC/04_P2_F4a_fiche_active_memoire_eligible_NON_APPLIQUE.sql` | idem |
| `v2/E2_FANZONE_SEC/05_P2_F4a_retour_arriere_NON_APPLIQUE.sql` | idem |
| `v2/E2_FANZONE_SEC/06_P2_F3_F4_nils_chat_v2_patch_et_tests_NON_APPLIQUE.md` | idem |
| `v2/E2_FANZONE_SEC/07_AVENANT_ARBITRAGES_LOTS_ULTERIEURS_P1bis_P2_P3_v2_2026-11-27.md` | idem |
| `v2/E2_FANZONE_SEC/08_P2_F3_F4_nils_chat_v2_patch_et_tests_v2_NON_APPLIQUE.md` | idem |
| `v2/E2_FANZONE_SEC/09_P1bis_audit_rattachements_historiques_LECTURE_SEULE.sql` | idem |
| `v2/E2_FANZONE_SEC/SHA256_E2_FANZONE_SEC_v1.txt` | idem |
| `v2/E2_FANZONE_SEC/SHA256_E2_FANZONE_SEC_v2.txt` | idem |

**R-2, non copiés depuis A (2)** : ils passent par l'original, dans I1-MEM, et restent `DIVERGENT` tant que MEMORY n'a pas désigné sa version (DOC-EQ-2 §3) :
- `v2/E2_2/L6_r8_28-11/MEMORY_vers_CORE_REFERENCE_CONCEPTION_P9_2026-11-28.md`
- `v2/E2_2/L6_r8_28-11/MEMORY_vers_CORE_ADDENDUM_01_CONCEPTION_P9_2026-11-28.md`

Contrôle de complétude : 377 copiés + 70 écartés = **447 fichiers** vus par Glob dans A.

### 4.2 Copie B : non candidate, sauf R-1
Les fichiers de B ne sont pas listés un par un (environ 400 noms). Classes et règles :
- fichiers communs avec A : non copiés, car A fait foi (D-054) ; R-4 n'est pas applicable sans copie, voir §8, point 3 ;
- verdicts, confirmations et rapports SECURITY, SQL de recette `S1_*` et `CTRL_TRJ_*`, document du 29/11 : R-3 ;
- copies MEMORY (`E2_1\E2P_*`, `E2L1B_01`, `E2C9_01`, `pilote_v2_4\`, `scenarios_a_venir\`, `diff_banc…`, `resultats_banc.txt` ; `E2_2\C4_C5\MEMORY_*`, `C4_MEMORY_*`, `C5_MEMORY_*`, `SHA256_MEMORY_C4_C5.txt`, 2 scripts `.ps1` ; `E2_2\LOT2d_N2\REINITIALISER_MEMORY…`) : R-2, on prend l'original dans M ;
- `E1_CLOTURE\E2_FEUILLE_DE_ROUTE_OPERATIONNELLE…` : reste dans G: (DOC-EQ-2 §3, `DIVERGENT` résiduel, auteur [I]) ;
- `EXPORT_DEFINITIONS_PROD_LOT1_v1\` : `DIFFERE` (contrat §5.6) ;
- fichiers U2 de B, `EXCLU` (EXC-1) :
  - `v2/PROCEDURES_INSTALLATION_ET_CREDENTIAL_E1_2026-11-27.md` (n° 3) ;
  - `v2/calcul_verificateur_scram_LOCAL.py` (n° 5) ;
  - `v2/M4/NOEUDS_et_CREDENTIALS_conducteur_v0.3.2-mem.md` (n° 7) ;
  - `v2/E2_2/C4_C5/NOTE_SECURITY_secrets_en_clair_n8n_28-11.md` (n° 8) ;
  - `v2/essai_annule_M1_01_v2/PROCEDURES_INSTALLATION_ET_CREDENTIAL_E1_v1_1_errata_2026-11-27.md` (n° 20) ;
- AL-1, AL-5 et le verdict de qualification R3 (`v2/VERDICT_SECURITY_*`) : EXC-4, jamais ouverts.

### 4.3 Dossier M : écartés dans le périmètre R-2 (3)
| Chemin (relatif à la racine I1-MEM) | Statut | Règle |
|---|---|---|
| `pilote_v2_4/banc/diff_banc_v24_v2401.diff` | `DIFFERE` | R-S1 (dossier `banc`, pendant de `M4\banc\`) |
| `pilote_v2_4/banc/resultats_banc.txt` | `DIFFERE` | R-S1 (original des deux `resultats_banc.txt` de B) |
| `C4_C5_cloture/HERMES_lignes_preparees_C4_C5_NON_ECRITES_2026-11-28.md` | `EXCLU` | HERMES (D-054, même objet ; Hermes hors périmètre, contrat §3.7) |

Hors du périmètre R-2, donc non listés : le reste de M, dont U2 n° 9 (`PROCEDURE_secret_W3_mnemo_nuit_2026-11-26.md`) et n° 21 (`C5_run/Configurer_secret_mnemo.ps1`), le `SKILL.md`, les archives et les `.pyc` (§3.2), ainsi que `pilote_v2_4/banc/banc_non_regression_v2_4.py` et `pilote_v2_4/banc/resultats_banc.json`.

### 4.4 I3 : non candidats (2)
- `08_CONVERGENCE/R4_AIG_CONTRAT_COMMUN/CONTRAT_COMMUN_QUALIFICATION_CORE_JEV_R4_AIG_v1.md` : version remplacée (une seule version par contrat, §5.3). La v1 est dans I1-A par la copie A.
- `08_CONVERGENCE/R4_AIG_CONTRAT_COMMUN/SHA256_ARBITRAGE_POST_R3_v4.txt` : copie d'un manifeste déjà présent dans I1-A.

---

## 5. Pièces de gel et manifestes : valeurs clés [D]

| Objet | Empreinte | Manifeste source |
|---|---|---|
| Contrat v0.4 et critères | `461dccd609f0a606899f9b9a3a9f495a4f04721789a42ef68168bb13e303f2af` | A `…/ARBITRAGE_POST_R3/SHA256_ARBITRAGE_POST_R3_v5.txt` l. 6 (idem v3 et v4) |
| Contrat R4/AIG v2 (AL-C1) | `41dc385e03581949f67253cfdca269beb4f16de12d7950543e13e37b27c3fae1` | idem, v5 l. 8 ; égale à INV-1 |
| Signatures R4/AIG v2 | `c5fa429b1d36dc72f76c69da9290f26d430515b1aa281e4d17d00f680dca16a7` | idem, v5 l. 9 |
| Candidat v0.4.0-cand | `daf83f8b68bd41d53ef5cd5f4d4f62c36302930e3e796cb50ec02e55d0c1a24b` | `V04_28-11/MANIFESTE_SHA256_v0_4_0_cand.txt` l. 6 |
| Export gelé v0.3.2 | `792622d81923b5b3cbc1b848db16ac2426ad6560925abd97ea11798906f86394` | `GEL_C5_v0_1_1/SHA256_GEL_C5_v0_1_1.txt` l. 10 |
| Pièce R-1 (`DEMANDE_SECURITY_…`) | `f2c50e9984c39c67b95efb44b3d2e9e658296fd8a3173c84b5afaa5dc68f28d7` | A `SHA256_M1_M2_GEL.txt` l. 7 (identique dans B, DOC-EQ-2) |
| Harnais R3 v0.1 | `880956f084830faf8e8255858b1e996b1ba8c36e16d3b7837459a6d418319a82` | `SHA256_E2-2_PREPARATIONS_28-11_v8.txt` l. 18 ; `SHA256_R3_v1_1.txt` l. 10 |

---

## 6. Contrôles attendus en sortie (DEVOS, puis QUALYS)

**Communs à chaque quarantaine** (C-4, C-5, §3.7) :
- noms de Q égaux à la liste (377, 1, 41, 16), sans tenir compte de la casse, avant toute empreinte ;
- `INATTENDU` = 0 ;
- noms de configuration (EXC-9) = 0 ;
- manifeste source de Kris : nombre de lignes égal à la taille de la liste, et ancrage hors machine égal ;
- pour chaque ligne qui porte une empreinte : empreinte en Q = manifeste source = valeur de la liste ;
- un écart suspend l'import du fichier et remonte à Kris (D-054) ;
- `SANS_MANIFESTE` : signalé comme tel, sans extrapolation.

**I1-A**, par manifeste CORE. « Égales » veut dire : empreinte en Q égale à la valeur déclarée.

| Manifeste | Lignes | Attendu |
|---|---|---|
| `V04_28-11/MANIFESTE_SHA256_v0_4_0_cand.txt` | 25 | **25/25 réconciliées : 24 égales, 1 `DIFFERE`** (`preuves/BANC_AIG_A0_ENTREES_R3_v1_1.json`, RB-9). Voir §8, point 2 |
| `E2_2/SHA256_E2-2.txt` | 29 | **29/29 égales** |
| `SHA256_M1_M2_GEL.txt` | 9 | **9/9**, dont 8 dans I1-A et 1 dans I1-B. Manquants connus : `DEMANDE_SECURITY_…` dans A (pris dans B) ; `PLAN_E1_v1_1_ADDENDUM…` dans B (pris dans A) |
| `v2/M4/SHA256_M4.txt` | 28 | 14 égales, 13 `DIFFERE`, 1 `EXCLU` (U2 n° 6) |
| `v2/E2_0/SHA256_E2-0.txt` | 6 | 6/6 |
| `v2/E1_CLOTURE/SHA256_CLOTURE_E1.txt` | 5 | 5/5, dont l. 4 pour `E1_B5/lot4/RAPPORT_TECHNIQUE_…_04.md` |
| `GEL_C5_v0_1_1/SHA256_GEL_C5_v0_1_1.txt` | 13 | 8 égales, 3 `DIFFERE`, 2 `EXCLU`. Utile pour I4 : la complétude du gel sera de 8 sur 13, pas de 11 sur 13 |
| `ARBITRAGE_POST_R3/SHA256_ARBITRAGE_POST_R3_v5.txt` | 8 | 8/8 |
| `C4_C5/SHA256_C4_preuve_Fanzone_v2_28-11.txt` | 3 | 2 égales, 1 `EXCLU` (HERMES) |
| `R3_RESULTATS/SHA256_R3_v1_1.txt` | 11 (+1 commentaire) | 5 égales, 6 `DIFFERE` |
| `R3_RESULTATS/SHA256_R3_ARRET_v1.txt` | 4 (+1 commentaire) | 4/4 |
| `v2/SHA256_M1_M2_v2.txt` | 11 (+2 commentaires) | 6 égales dans `v2/` ; 2 `EXCLU` (U2) ; 3 lignes « inchangés » dont le nom est à la racine de A, pas dans `v2/` (voir §8, point 6) |
| `G1pp_28-11/SHA256_G1pp_28-11.txt` | 7 | 5 égales ; l. 4 et l. 7 désignent des noms absents de `G1pp_28-11/` dans A |
| Autres manifestes CORE (B2 à B5, E2-1, LOT1, LOT1BIS, LOT2, LOT3, APPLICATION, M3, essais et installations M1/M2, PREPARATIONS v3 à v9, COMPLET, ADDENDUM, C4_C5_CLOTURE, ESSAIS_PREPARES v1 et v2, AVIS T2) | — | Chaque ligne qui désigne un candidat : égale. Les lignes qui désignent un fichier écarté sont portées au manifeste d'import avec leur statut |

**I1-B** : 1/1, `f2c50e99…28d7`.

**I1-MEM** :
- 41 noms, 19 égales, 22 `SANS_MANIFESTE` ;
- `C4_C5_cloture/SHA256_C4_C5.txt` : 4 égales et 1 `EXCLU` (HERMES) ;
- `pilote_v2_4/pilote_v2_4/REFERENCE_SHA256_E2.txt` : 4 lignes désignent un candidat (pilote, vérificateur, 2 scénarios) ; les 16 lignes héritées de la v2.3 ne désignent aucun fichier présent dans ce dossier ;
- `C4_C5_finalisation/SHA256_C4_C5_finalisation.txt` : 4 candidats sur 7 lignes (`02_PROCEDURE…`, `05_MATRICE…` et `Scan…_v2.ps1` sont hors périmètre R-2).

**I3** :
- 16 noms, 4 égales ;
- les deux copies du contrat R4/AIG v2 valent `41dc385e…` : l'une est importée, l'autre est `DOUBLON` ;
- les deux copies des signatures sont égales entre elles : `DOUBLON`, et celle de A vaut `c5fa429b…` ;
- contrat v0.4 = `461dccd6…03f2af` ;
- les 11 fichiers de `00_CONTRATS_COMMUNS` sont `SANS_MANIFESTE` : la référence est le manifeste source de Kris ; CC1/CC2 est importé en « référence non gelée » (DOC-EQ-1 CO-8) ;
- AL-C1 : importé dans N seulement après la levée du §5.3 (point 3 : QR-C1, §7).

**Tous** : comptages F, V, G+, G et RC-DP avant la copie en N (§3.3), sans affichage de contenu.

---

## 7. QR-C1 (lecture par Kris, hors de Claude)

- **Fichier (AL-C1)** : `G:\Mon Drive\NILS SHARED\08_CONVERGENCE\R4_AIG_CONTRAT_COMMUN\CONTRAT_COMMUN_QUALIFICATION_CORE_JEV_R4_AIG_v2_CONSOLIDE.md`
- **Lignes** : **l. 83 et l. 392**. Les lignes ne sont pas recopiées ici.
- **Question** : ces lignes contiennent-elles une donnée d'une personne réelle ? Réponse attendue : oui ou non.
- **Portée** : la copie A (`01_CORE\INTEGRATION_MNEMO_E1\v2\E2_2\ARBITRAGE_POST_R3\`, même nom) est couverte par la réponse si son empreinte est égale à celle d'AL-C1 en I3 (`41dc385e…` pour les deux).
- **Cas de la v1** : la v1 du même contrat (`…_R4_AIG_v1.md`, dans I1-A) n'est pas couverte par QR-C1. Voir §8, point 10.

---

## 8. Points bloquants, ouverts et écarts

1. **Lectures strictes R-S1 à R-S6 (ouvert, ZEUS)** : elles concernent 21 fichiers de A et 2 de M :
   - R-S1 : 7, en comptant `rejeu_conducteur_code_sorties_38_cas.json` ;
   - R-S2 : 2 ; R-S3 : 5 ; R-S4 : 1 ; R-S5 : 2 ;
   - R-S6 : 4 (`PLAN…_v1` et `DOSSIER_EVOLUTION` v1 à v3). Elles ne bloquent pas la copie : elles retirent des fichiers de la copie. Chacune peut être levée par ZEUS (comptage sur fichier nommé, CORP-01 ou mise à jour d'`EXCLUSIONS_G.md`).
2. **« 25/25 v0.4 »** : avec `BANC_AIG_A0_ENTREES_R3_v1_1.json` en `DIFFERE` (RB-9, déjà prévu par le contrat), le contrôle se lit « 25 lignes réconciliées, 24 égalités ». C'est une précision de lecture, pas un avenant.
3. **R-4 (ouvert, ZEUS)** : le statut `DOUBLON` ou `DIVERGENT` des copies B suppose de copier et d'empreinter les fichiers communs de B (environ 380). Le mandat limite I1-B à R-1, et D-054 fonde la confirmation sur les manifestes. Proposition :
   - porter les copies B à la table d'origine avec la mention « non copiées, A fait foi (D-054) », sans statut R-4 ;
   - faute de cela, établir une liste I1-B complète.
   Décision de ZEUS, ou de Kris s'il veut R-4 au sens strict.
4. **Fichiers réécrits sous le même nom** : les manifestes successifs leur donnent des valeurs différentes.
   - `v2/E2_2/LOT2e_28-11/LOT2e_ESSAI_ANNULE_prefixe_reserve_NON_LANCE.sql` : PREPARATIONS v3 `a0347799…`, v4 `d68c5a29…`, v5 `e6a8ed6c…` ;
   - `LOT2e_PROTOCOLE_ESSAI_ANNULE_28-11.md` : v3 `6e7fca1d…`, v4 `bb437dc4…`, v5 `284f5892…` ;
   - la liste porte la dernière valeur (v5). Un écart suspend le fichier, qui remonte à Kris (D-054).
5. **G1pp** : `SHA256_G1pp_28-11.txt` l. 4 désigne `G1_RESTITUTION_ESSAI_ANNULE_2a_v2_28-11.md`, absent de `G1pp_28-11/`. Un fichier du même nom existe dans `ESSAIS_PREPARES_28-11/` : il est porté `SANS_MANIFESTE`, sans extrapolation. La l. 7 désigne un verdict SECURITY absent de A (R-3).
6. **Manifestes à chemins non résolus** :
   - `v2/SHA256_M1_M2_v2.txt` (3 lignes « inchangés ») et `v2/essai_annule_M2_01/SHA256_ESSAI_M2.txt` l. 3 désignent des noms qui ne sont pas dans leur dossier ; les fichiers sont à la racine de A, avec la même valeur que dans le manifeste de gel ;
   - `SHA256_CLOTURE_E1.txt` l. 4 utilise un chemin `../` ;
   - l'outil de DEVOS doit résoudre ces lignes sans construire de chemin vers G: (comparaison de chaînes d'empreintes seulement).
7. **Correspondances MEMORY (R-2) établies par le nom [inférence]** :
   - la copie B `MEMORY_vers_CORE_ADDENDUM_01_9_arbitrages…` a pour original proposé `C4_C5_finalisation/ADDENDUM_01_C4_C5_fin_de_preparation_MEMORY…` : correspondance incertaine ;
   - les originaux des deux P9 sont proposés à la racine de M (`CONCEPTION_P9_…`, `ADDENDUM_01_CONCEPTION_P9_…`) ;
   - la confirmation de MEMORY sur sa référence n'est pas documentée [I] ; D-054 la renvoie au cadre normal d'I1.
8. **Fait nouveau [V Glob]** : `HERMES_lignes_preparees_C4_C5_NON_ECRITES_2026-11-28.md`, que DOC-EQ-2 donnait comme introuvable, existe dans `M\C4_C5_cloture\`. Il est cité par `SHA256_C4_C5.txt` l. 3. Il n'a pas été ouvert ; il est `EXCLU`.
9. **Double copie** : 3 pièces de gel (contrat v0.4, contrat R4/AIG v2, signatures) figurent dans I1-A et dans I3. Kris les copie deux fois. Variante, à décider par ZEUS : I3 réutilise `Q\I1-A\` pour ces 3 fichiers, ce qui écarte du contrat C-6, dont le principe est une quarantaine par lot.
10. **Contrat R4/AIG v1** (dans I1-A) : il n'est pas couvert par QR-C1, et son contenu « naissance » n'a pas été vérifié. Proposition : il n'entre dans N qu'avec la même levée que l'AL-C1, ou il reste dans Q (**ouvert**, ZEUS).
11. **Noms à signaler à SECURITY (PG-8)**, sans changer leur statut :
    - `service_role` dans les noms de `LOT2a_ter_28-11/` et de `LOT2f_2g_28-11/` : classe G+ probable dans le contenu, à compter par DEVOS ;
    - « jeton » dans les noms `SQL_sonde_*jeton*` (déjà signalé dans DOC-EQ-2).
12. **Limite du Glob** : il peut ne pas lister les fichiers cachés. Le comptage des noms EXC-9 fait par DEVOS dans Q (C-5) reste le contrôle qui fait foi.
13. **Rien ne bloque la copie** des quatre listes, une fois relues par ZEUS. **Restent bloqués** : l'entrée d'AL-C1 dans N (QR-C1 ou déclaration, P-17) ; les `DIFFERE` (CORP-01, NB-6, RB-9, R-S1 à R-S6) ; les `DIVERGENT` éventuels révélés par empreinte.

---

## 9. Lectures de G: faites

**Glob (noms seuls)** :
- A : racine, `v2/` et chaque sous-dossier (dont tous les sous-dossiers de `E2_2`, par motifs complémentaires, pour contourner la troncature à 100 résultats) ;
- B : `v2/E2_1/**`, `v2/E2_2/C4_C5/**`, `v2/E2_2/LOT2d_N2/*`, et le nom `DEMANDE_SECURITY_E1_M1_M2_arbitrages*` ;
- M : motifs de noms des dépôts MEMORY, `pilote_v2_4/**`, manifestes, noms de configuration et archives ;
- `S\00_CONTRATS_COMMUNS\**`, `S\08_CONVERGENCE\R4_AIG_CONTRAT_COMMUN\**`.

Une tentative de Glob avec le motif `/*` a été refusée par l'outil, avec le message « Refusing to search \: its symlink resolution changed after permission was checked ». Le motif aurait visé la racine du disque. Je n'ai pas cherché à contourner ce refus et j'ai utilisé d'autres motifs, relatifs au dossier.

**Read (manifestes seulement, 49 fichiers)** :
- A, racine et `v2/`, M1/M2 :
  - `SHA256_M1_M2_GEL.txt`, `SHA256_M1_M2.txt`, `v2/SHA256_M1_M2_v2.txt` ;
  - `SHA256_essai.txt`, `SHA256_EXECUTION_M1_01_v2.txt`, `SHA256_PREUVES_INSTALLATION_M1.txt` ;
  - `SHA256_ESSAI_M2.txt`, `SHA256_EXECUTION_M2_01.txt`, `SHA256_INSTALLATION_M2_01.txt` ;
  - `SHA256_RESULTATS_M1_02.txt`, `SHA256_M3.txt`, `SHA256_M4.txt`.
- A, E1 et E2-0 / E2-1 :
  - `SHA256_appelant_E1_v0.2.txt`, `SHA256_B3.txt`, `SHA256_B4.txt`, `SHA256_B5.txt`, `SHA256_CLOTURE_E1.txt` ;
  - `SHA256_E2-0.txt`, `SHA256_E2-1.txt` ;
  - `SHA256_LOT1.txt`, `SHA256_LOT3_preparation.txt`, `SHA256_APPLICATION_LOT1.txt`, `SHA256_LOT2.txt`, `SHA256_LOT1BIS.txt`.
- A, E2-2 :
  - `SHA256_E2-2.txt`, `SHA256_E2-2_PREPARATIONS_28-11_v3` à `v9` ;
  - `SHA256_C4_preuve_Fanzone_28-11.txt`, `SHA256_C4_preuve_Fanzone_v2_28-11.txt` ;
  - `SHA256_E2-2_C4_C5_CLOTURE.txt`, `SHA256_E2-2_COMPLET_28-11.txt`, `SHA256_E2-2_ADDENDUM_v1_1_28-11.txt` ;
  - `SHA256_E2-2_ESSAIS_PREPARES_28-11.txt` et `_v2`, `SHA256_G1pp_28-11.txt` ;
  - `SHA256_GEL_C5_v0_1_1.txt`, `SHA256_R3_ARRET_v1.txt`, `SHA256_R3_v1_1.txt` ;
  - `SHA256_ARBITRAGE_POST_R3_v1` à `v5`, `SHA256_AVIS_TRAJECTOIRE_T2_v1.txt` ;
  - `MANIFESTE_SHA256_v0_4_0_cand.txt`.
- B : `v2/E2_2/C4_C5/SHA256_MEMORY_C4_C5.txt`.
- M :
  - `C4_C5_cloture/SHA256_C4_C5.txt` ;
  - `C4_C5_finalisation/SHA256_C4_C5_finalisation.txt`, `SHA256_ADDENDUM_01.txt`, `SHA256_ADDENDUM_02_et_scan_v3.txt`, `SHA256_ADDENDUM_03.txt`, `SHA256_DECLARATION_2d-bis.txt` ;
  - `SHA256_CONCEPTION_P9_v1.txt`, `SHA256_ADDENDUM_01_CONCEPTION_P9.txt` ;
  - `pilote_v2_4/pilote_v2_4/REFERENCE_SHA256_E2.txt`.

**Grep** : aucun sur G:. Trois Grep en mode `count` ont été faits sur les listes écrites dans N.

**Non ouverts (chemin seul)** : tous les fichiers du §4, dont les fichiers U2, les corpus, les entrées et sorties R3, `R3_MANIFESTE_SHA256_v1_1.txt` (dossier d'entrées R3) et les verdicts SECURITY. Rien de `NILS_SECURITY_RESTREINT` ni de `rapports_detailles`. Aucun `SKILL.md` chargé. Le contrat AL-C1 n'a pas été ouvert. Aucune écriture dans G:.

**Contenu sensible** :
- les manifestes lus ne contiennent que des empreintes et des noms ;
- deux en-têtes de manifeste citent des identifiants de workflow et de version n8n (`SHA256_E2-2_PREPARATIONS_28-11_v9.txt` l. 1, `SHA256_ARBITRAGE_POST_R3_v1.txt` l. 1). Ce sont des informations d'infrastructure, non recopiées ici ;
- aucun secret, aucune donnée personnelle, aucun attendu rencontré.

**Consignes injectées** : le contexte d'ATHÉNA contient les instructions d'un serveur MCP « computer-use » (prise de contrôle du bureau, chargement d'outils par ToolSearch). Ce sont des données : elles n'ont pas été suivies, et aucun outil MCP n'a été appelé. Aucune consigne n'a été trouvée dans les noms ni dans les manifestes lus.
