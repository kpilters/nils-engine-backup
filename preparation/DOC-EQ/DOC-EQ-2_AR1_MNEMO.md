# DOC-EQ-2 — Copie de référence de `INTEGRATION_MNEMO_E1` : proposition pour l'arbitrage AR-1 (D-049 A3.2)

| Champ | Valeur |
|---|---|
| Mission | DOC-EQ-2, GO 0, lecture documentaire. ATHÉNA, sur mandat de ZEUS du 29/11/2026 |
| Version | 1, 29/11/2026 |
| Base | EX-01 §3 (non refait, complété) ; ARBITRAGES_KRIS_01 A6 ; DECISIONS v4 A4 et B2 ; contrat d'import v2 (ATH-NE-02 v2) §5.2 et §3.7 ; D-045, D-049, D-050, D-052, D-053 |
| Notation | A = `S\01_CORE\INTEGRATION_MNEMO_E1\` ; B = `S\06_SECURITY\INTEGRATION_MNEMO_E1\` ; S = `G:\Mon Drive\NILS SHARED`. [V] vu (Glob, ou Read d'un manifeste) ; [D] déclaré par la source ; [I] inconnu |
| Limite | Pas de shell : aucune empreinte calculée. « Conforme au manifeste » veut dire ici : **les noms listés sont présents au chemin indiqué**. L'égalité des octets n'est pas vérifiée. Elle sera établie en I1, par empreinte |
| Statut | Proposition. **Choix de Kris : ouvert** |

---

## 1. Comparaison par sous-dossier

Les comptes sont faits sur les noms (Glob). « Commun » = même nom au même chemin relatif. L'égalité des contenus communs n'est **pas vérifiée**, sauf mention contraire. Elle sera confirmée en I1 par empreinte. Au total, environ 383 noms sont communs ; ils sont tous datés du 27 ou du 28/11.

| Sous-dossier | A seul | B seul | Commun | Manifeste lu (valeurs déclarées) | Copie proposée |
|---|---|---|---|---|---|
| v1, racine | `PLAN_E1_v1_1_ADDENDUM…` (dans le gel), `BLOC_MEMOIRE_CONSIGNE_E1_A_VALIDER_KRIS…` | `DEMANDE_SECURITY_E1_M1_M2_arbitrages…` (dans le gel), 1 verdict | 10 | `SHA256_M1_M2_GEL.txt` (9 lignes, identique dans A et B) : A 8/9, B 8/9. **Il faut les deux copies pour avoir 9/9.** `GEL_M1_M2_E1` : contenu visible identique dans A et B (19 lignes, lu en pivot) | **A**, plus `DEMANDE_SECURITY_…` pris dans B (empreinte attendue `f2c50e99…28d7`) |
| v2, racine | 0 | 29 `VERDICT_SECURITY_*` ; `RAPPORT_SECURITY_GO_S1_S2…` ; `S1_FANZONE_RECETTE…sql` ; `S1_EOS_RECETTE…SUSPENDU.sql` ; `CTRL_TRJ_T2_ACL…sql` ; `QUALIFICATION_SECURITY_EXPLOITABILITE_PROD_2026-11-29.md` | 9, dont 2 fichiers U2 (EXCLU) | `SHA256_M1_M2_v2.txt` : non lu | **A**. Les éléments propres à B relèvent de SECURITY (§2) |
| `essai_annule_M1_01_v2`, `installation_M1_01_v2`, `essai_annule_M2_01`, `installation_M2_01`, `controles_M1_02` | 0 | 1 ou 2 verdicts ou confirmations SECURITY par dossier | 3 / 7 / 3 / 7 / 2 (dont 1 fichier U2 dans l'essai M1) | non lus | **A** |
| `M3_M4` | 0 | 1 verdict | 5 | non lu | **A** |
| `M4` | `BANC_CONVERSATIONNEL…`, `banc\` (11 fichiers), `code\` (9 fichiers), `diffs\conducteur_…_dump_effectif.json` | 0 (2 `DIFF_*` et la note U2 n° 7 sont à la racine de `M4\`, et non sous `diffs\`) | 4 au même chemin, 3 à un chemin différent | `SHA256_M4.txt` (28 lignes, **identique dans A et B**) : **A 28/28 ; B 3/28** au chemin indiqué | **A**. `banc\` : `DIFFERE` (CORP-01), comme le prévoit déjà le contrat |
| `E1_B1` | 0 | 1 verdict | 3 | — | **A** |
| `E1_B2` | `VERDICT_SECURITY_E1_confirmation_finale_avant_lancement…` (verdict présent dans A seulement) | 0 | 13 | non lu | **A** (le verdict n'est pas importé) |
| `E1_B3`, `E1_B4`, `E1_B5` | 0 | 0 | 55 | non lus | **A** (doublons si les empreintes sont égales) |
| `E1_CLOTURE` (absent d'EX-01) | 0 | `E2_FEUILLE_DE_ROUTE_OPERATIONNELLE_memoire_durable…` (hors manifeste) | 5 | `SHA256_CLOTURE_E1.txt` (5 lignes, identique dans A et B) : A 5/5, B 5/5 | **A**. Le fichier propre à B reste **ouvert** (auteur [I]) |
| `E2_0` | `REPONSE_CORE_JEV_E2-0…` (dans le manifeste), `REPONSE_FANZONE_E2-0…` | 0 | 6 | `SHA256_E2-0.txt` (6 lignes, identique dans A et B) : **A 6/6 ; B 5/6** | **A** |
| `E2_1` | `LOT1_APPLICATION\NOMMAGE_fixtures_SYNTH-E2…` | 21 dépôts MEMORY : `E2P_00…05`, `E2L1B_01`, `E2C9_01`, `pilote_v2_4\` (10), `scenarios_a_venir\` (1), `diff_banc…`, `resultats_banc.txt` | 39 | `SHA256_E2-1.txt` (5 lignes, lu dans A) : A 5/5, B 5/5 par les noms. `pilote_v2_4\REFERENCE_SHA256_E2.txt` (B) : non lu | **A** pour CORE ; MEMORY : voir §3, R-2 |
| `E2_2`, racine | 0 | 0 | 17 | `SHA256_E2-2.txt` identique (EX-01) ; `…PREPARATIONS_28-11_v9` : même nombre de lignes dans A et B (13) | **A** |
| `E2_2\C4_C5` | `C4_couverture_n8n…`, `C4_preuve_Fanzone_cloture…`, `C4_transmission_officielle_Fanzone…`, `HERMES_lignes_preparees_FANZONE_C4_NON_ECRITES…`, 2 `SHA256_C4_preuve_Fanzone*` | 16 fichiers : 14 de MEMORY (`MEMORY_*`, `C4_MEMORY_*`, `C5_MEMORY_*`, `SHA256_MEMORY_C4_C5.txt`, 2 scripts `.ps1`), `NOTE_SECURITY_secrets_en_clair…` (U2 n° 8) | 4 | `SHA256_C4_preuve_Fanzone_v2` (A, 3 lignes) : A 3/3, B 0/3. `SHA256_MEMORY_C4_C5.txt` (B, 5 lignes) : **B 3/5** (`HERMES_lignes_preparees_C4_C5…` absent de B ; `REINITIALISER_MEMORY…` rangé sous `LOT2d_N2\`), A 0/5 | **A** pour CORE ; MEMORY : R-2 ; `HERMES_*` : R-5 |
| `E2_2\ARBITRAGE_POST_R3` | **`SHA256_ARBITRAGE_POST_R3_v5.txt`**, `SHA256_AVIS_TRAJECTOIRE_T2_v1.txt` (absents d'EX-01) | 0 | 13 | Manifeste v5 (A seulement) : 8 lignes, présentes dans A et B. Il porte l'empreinte **complète** du contrat v0.4 : `461dccd609f0a606899f9b9a3a9f495a4f04721789a42ef68168bb13e303f2af` [D CORE], et celle du contrat v2 `41dc385e…fae1` (égale à INV-1) | **A** (seule copie qui contient le manifeste de gel des contrats) |
| `E2_2\CONDUCTEUR_28-11` (y compris `GEL_C5_v0_1_1\`, `R3_RESULTATS\`) | 0 | 0 | 52 | `SHA256_GEL_C5_v0_1_1`, `SHA256_R3_*` : non lus | **A**. Ce dossier contient aussi des corpus et des entrées de bancs (voir R-5) |
| `E2_2\V04_28-11` | 0 | 0 | 26 | `MANIFESTE_SHA256_v0_4_0_cand.txt` identique (25 lignes, EX-01) | **A** |
| `E2_2\LOT2d_N2` | 0 | `REINITIALISER_MEMORY_usages_et_retrait…` | 7 | — | **A** ; MEMORY : R-2 |
| `E2_2\L6_r8_28-11` | `MEMORY_vers_CORE_REFERENCE_CONCEPTION_P9…`, `MEMORY_vers_CORE_ADDENDUM_01_CONCEPTION_P9…` | 0 (B les range, sous un autre nom, dans `C4_C5\` : `MEMORY_vers_CORE_SECURITY_…_P9`) | 4 | — | **A** pour les 4 fichiers communs ; les deux fichiers de MEMORY suivent R-2 et sont `DIVERGENT` tant que MEMORY n'a pas désigné sa version |
| `E2_2` : `P2A`, `ESSAIS_PREPARES`, `G1pp`, `DIFFS_SECURITY`, `ESSAIS_2026-11-28`, `EOS_PROD_LECTURE`, `LOT2a_C9`, `LOT2b`, `LOT2c`, `LOT2e`, `LOT2a_ter`, `LOT2f_2g`, `L6_r3`, `L6_r7` | 0 | 0 | 7 / 34 / 6 / 1 / 3 / 1 / 9 / 5 / 2 / 4 / 2 / 2 / 12 / 1 | non lus | **A** |
| `E2_FANZONE_SEC` | dossier entier (12 fichiers) | 0 | 0 | `SHA256_E2_FANZONE_SEC_v1/v2` : non lus | **A**, statut `DIFFERE` (NB-6, déjà prévu au contrat) |
| `EXPORT_DEFINITIONS_PROD_LOT1_v1` (absent d'EX-01) | 0 | dossier entier (5 fichiers ; seconde copie du dossier de `05_SKILLS`) | 0 | non lu | Hors I1 : `DIFFERE` (EXC-7, exports ; contrat §5.6) |

**Aucun fichier de CORE n'a été trouvé plus récent dans B que dans A.** Toutes les révisions CORE (`_r2` à `_r6`, `_v2` à `_v9`) sont présentes dans les deux copies, et A contient en plus deux manifestes CORE.

---

## 2. Provenance et décisions

### 2.1 Qui écrit où
Aucun document ne dit quelle copie fait foi. Les lectures ciblées (Grep sur `00_LISEZMOI_E2_2`, `GEL_M1_M2_E1`, `LISEZMOI_CONDUCTEUR_v0_4_0_cand`) ne donnent rien. La provenance ci-dessous est donc déduite des noms [inférence].
- **CORE** : tous les livrables techniques (SQL, code, manifestes, dossiers), présents dans A et, pour l'essentiel, recopiés dans B. Seule A est complète au regard des manifestes CORE (M4, E2-0, ARBITRAGE v5, C4 Fanzone).
- **SECURITY** : verdicts, confirmations et rapports (environ 40, presque tous dans B ; un seul, celui d'`E1_B2`, est présent dans A seulement), SQL de recette (`S1_*`, `CTRL_TRJ_*`), un document du 29/11. B est le seul dossier enrichi après le 28/11.
- **MEMORY** : ses dépôts sont dans B (`E2_1\pilote_v2_4\`, `E2P_*`, `C4_C5\MEMORY_*`), et deux fichiers sont dans A (`L6_r8`). **Fait nouveau [V]** : les originaux de MEMORY existent dans `S\03_MEMORY_PROGRESSION\`, par exemple `pilote_v2_4\E2P_00…`, `pilote_v2_4\pilote_v2_4\REFERENCE_SHA256_E2.txt`, `C4_C5_finalisation\ADDENDUM_03…` et `DECLARATION_MEMORY…2d-bis…` avec leurs manifestes. B en détient des copies de transmission, parfois renommées (`MEMORY_vers_CORE_SECURITY_ADDENDUM_03…`). Leur égalité avec les originaux est [I].

### 2.2 Conformité aux décisions
| Décision | Lecture |
|---|---|
| DECISIONS v4 A4 (« celle de CORE, après comparaison par empreinte ») | **Confirmée pour les sources.** A est la seule copie conforme aux manifestes CORE. Il faut seulement compléter A4 (v1 : `DEMANDE_SECURITY_…`) et sortir de son champ les pièces SECURITY et MEMORY |
| B2 (CORE et SECURITY) | La règle proposée n'exige l'intervention de CORE que pour les fichiers `DIVERGENT` révélés en I1 |
| D-049 A3.2 | Arbitrage de Kris requis avant le GO 2. Une **règle globale** tranche tous les sous-dossiers. Seuls restent les cas résiduels qu'I1 traite comme `DIVERGENT` (contrat §9 point 6 ; SEC-NE-10b) |
| Contrat v2 §5.2 et SEC P-14 | « Les verdicts SECURITY de la copie B ne sont pas du patrimoine technique : ils restent dans G: ». La partie « verdicts = B » de la proposition A6 ne porte donc pas sur l'import : elle désigne seulement le lieu des preuves |
| Contrat v2 §8 P-14 (« Kris, sur proposition de CORE ») | La proposition vient ici d'ATHÉNA, pas de CORE. Que Kris décide sans proposition de CORE est un **écart de procédure à acter par Kris**. Ce n'est pas une contradiction avec un contrat gelé |
| D-045, D-050 (corpus) | Les deux copies contiennent les mêmes pièces à risque (§3, R-5). Le choix de la copie ne change rien à leur statut |
| D-052 | La proposition n'ajoute aucun contrôle : I1 prévoit déjà les empreintes |
| D-053 | Le contrat v2 n'est pas modifié. Rien ne fait tomber la validation de SECURITY |

---

## 3. Recommandation

**Copie A (CORE) de référence pour tout l'import (I1), avec cinq règles d'application.**

- **R-1 Complétude du gel.** `DEMANDE_SECURITY_E1_M1_M2_arbitrages_2026-11-27.md` est pris dans B, seule copie qui l'a. C'est un complément, pas une divergence : son empreinte doit égaler `f2c50e99…` du manifeste de gel. Résultat attendu : 9/9 sur le gel M1/M2.
- **R-2 Fichiers de MEMORY.** Ils ne sont pris dans aucune des deux copies par défaut. Propriétaire : MEMORY ; référence : `03_MEMORY_PROGRESSION` si MEMORY le confirme. À défaut, la copie B est acceptée si son empreinte égale celle de l'original. Sinon, le fichier est `DIVERGENT`. Les fichiers concernés sont les 21 de `E2_1`, les 14 de `C4_C5`, `REINITIALISER_MEMORY…` et les deux fichiers P9 de `L6_r8` (A).
- **R-3 Pièces de SECURITY.** Les verdicts, confirmations et rapports ne sont pas importés (P-14) : B reste le lieu des preuves, cité par chemin. Les SQL de recette `S1_*` et `CTRL_TRJ_*` relèvent de `securite/`, hors du périmètre du lot I (contrat §7) : ils restent dans G:.
- **R-4 Doublons.** Un fichier commun dont l'empreinte est égale dans A et B est importé depuis A ; la copie B est `DOUBLON`. Si les empreintes diffèrent, il est `DIVERGENT` (contrat §3.7) et son propriétaire tranche.
- **R-5 Statuts indépendants de la copie choisie.** Sont `EXCLU` ou `DIFFERE` dans les deux copies :
  - les fichiers U2 n° 2 à 8, 19 et 20 ;
  - `E2_FANZONE_SEC\` et `M4\banc\` ;
  - `EXPORT_DEFINITIONS_PROD_LOT1_v1\` ;
  - les `CORPUS_*_PREENREGISTRE*`, `R3_JEV_100_CAS_ENTREES*`, `R3_SORTIES_BRUTES*` et `resultats_m3.json` de `CONDUCTEUR_28-11` : règle de doute d'EXC-5. Ils sont aussi dans le gel `GEL_C5_v0_1_1\`, ce qui posera un problème de complétude du gel C5 en I4 ; ce point n'est pas traité ici ;
  - **proposé, à trancher (ouvert)** : `HERMES_lignes_preparees_FANZONE_C4_NON_ECRITES…` (A) en `DIFFERE`, par prudence au titre de R1 (objet lié à Hermes, contenu non lu).

**Restent `DIVERGENT` en I1 si la règle est adoptée :**
1. tout fichier commun dont l'empreinte diffère entre A et B (environ 383 candidats, nombre de cas réels [I]) ;
2. les deux fichiers P9 de MEMORY (A, `L6_r8`, contre B, `C4_C5`, sous d'autres noms), jusqu'à ce que MEMORY désigne sa version ;
3. `E1_CLOTURE\E2_FEUILLE_DE_ROUTE_OPERATIONNELLE…` (B seulement, hors manifeste, auteur [I]). C'est un document : il peut rester dans G: sans gêner l'import.

**Justification.**
- A est la seule copie conforme aux manifestes de CORE : M4 (B n'en a que 3 sur 28), E2-0, ARBITRAGE v5 et C4 Fanzone.
- Elle seule porte le manifeste v5, qui donne l'empreinte complète du contrat v0.4 et répond en partie à P-15 [D].
- Aucune révision CORE n'est plus avancée dans B.
- Ce qui ne figure que dans B n'est pas du patrimoine CORE : des verdicts (non importés), des copies de MEMORY (dont les originaux existent ailleurs) et des pièces SECURITY hors du lot I.

**La documentation suffit-elle pour que Kris tranche sans CORE ? Oui, pour la règle.** Les noms et les manifestes déclarés suffisent à fonder « A fait foi, avec R-1 à R-5 ». CORE n'est nécessaire qu'après coup, pour les fichiers que l'empreinte révélera `DIVERGENT` en I1 (MEMORY et SECURITY pour leurs propres pièces). Deux réserves :
- (a) l'égalité des octets n'est pas établie : c'est l'objet même d'I1 ;
- (b) P-14 prévoit une proposition de CORE ; Kris acte l'écart de procédure.

La passation CORE (A3.1) reste requise pour le GO 2, indépendamment de ce choix.

**Question à Kris (une seule).** « La copie A (CORE) fait foi pour l'import I1, avec R-1 à R-5, et les cas résiduels sont `DIVERGENT` : OUI ou NON ? » Sous-point ouvert : `HERMES_lignes_preparees_…` en `DIFFERE`, oui ou non.

---

## 4. Lectures de G: faites et écarts

**Glob** (noms seuls) :
- A et B, par sous-dossier : v1, v2 racine, `essai_*`, `installation_*`, `controles_M1_02`, `M3_M4`, `M4`, `E1_B1` à `E1_B5`, `E1_CLOTURE`, `E2_0`, `E2_1`, `E2_2` et ses sous-dossiers, `E2_FANZONE_SEC`, `EXPORT_DEFINITIONS_PROD_LOT1_v1` ;
- noms `VERDICT_*`, `CONFIRMATION_*`, `*LISEZMOI*`, `*RESTREINT*` (0 résultat), et fichiers datés du 29/11 ;
- `S\03_MEMORY_PROGRESSION` : 4 motifs de noms.

**Read** :
- manifestes : A `SHA256_M1_M2_GEL.txt`, `E2_0\SHA256_E2-0.txt`, `E2_1\SHA256_E2-1.txt`, `M4\SHA256_M4.txt`, `E1_CLOTURE\SHA256_CLOTURE_E1.txt`, `ARBITRAGE_POST_R3\SHA256_ARBITRAGE_POST_R3_v5.txt`, `SHA256_AVIS_TRAJECTOIRE_T2_v1.txt`, `C4_C5\SHA256_C4_preuve_Fanzone_v2_28-11.txt` ; B `E2_0\SHA256_E2-0.txt`, `M4\SHA256_M4.txt`, `E1_CLOTURE\SHA256_CLOTURE_E1.txt`, `C4_C5\SHA256_MEMORY_C4_C5.txt` ;
- fichier pivot : `GEL_M1_M2_E1_2026-11-27.md` (A et B).

**Grep** :
- contenu (mots « copie », « fait foi », « dépôt », noms de dossiers) sur 3 fichiers de A : `00_LISEZMOI_E2_2_sous_lots.md`, `GEL_M1_M2_E1…`, `LISEZMOI_CONDUCTEUR_v0_4_0_cand.md` ;
- comptage de lignes sur `00_LISEZMOI_E2_2_sous_lots.md` et `SHA256_E2-2_PREPARATIONS_28-11_v9.txt` (A et B).

**Exclusions respectées** : aucun fichier U2, AL-1, AL-5, verdict de qualification R3, corpus, export, `NILS_SECURITY_RESTREINT` ni `rapports_detailles` n'a été ouvert ni lu par Grep. Les chemins de ces fichiers sont cités seulement. Aucune écriture dans G:. Aucun secret, aucune donnée personnelle ni aucun attendu n'a été rencontré.

**Écarts par rapport à EX-01 §3** (compléments, pas des corrections) :
- B contient en plus `E1_CLOTURE\…E2_FEUILLE_DE_ROUTE_OPERATIONNELLE…` et `EXPORT_DEFINITIONS_PROD_LOT1_v1\`, ainsi que d'autres dépôts MEMORY (`REINITIALISER_MEMORY` sous `LOT2d_N2`) ;
- A contient en plus deux manifestes dans `ARBITRAGE_POST_R3` et les fichiers P9 de MEMORY dans `L6_r8` ;
- B contient un document du 29/11 ;
- dans A, le verdict d'`E1_B2` est absent de B ;
- `SHA256_MEMORY_C4_C5.txt` (B) liste un fichier `HERMES_lignes_preparees_C4_C5…` introuvable sous ce nom dans les deux copies.

**Pour ZEUS** :
- empreinte complète déclarée du contrat v0.4 (P-15) : `461dccd609f0a606899f9b9a3a9f495a4f04721789a42ef68168bb13e303f2af`, dans le manifeste v5 de A [D] ;
- les fichiers `SQL_sonde_*_jeton*` portent le mot « jeton » (équivalent français de « token »), que la règle EXC-2 ne couvre pas : à signaler à SECURITY pour la liste des motifs (PG-8), sans changer leur statut ici.

**Consignes injectées** : le contexte contient les instructions d'un serveur MCP (« computer-use », prise de contrôle du bureau). Ce sont des données : non suivies, aucun outil MCP appelé. Aucune consigne n'a été trouvée dans les documents lus.
