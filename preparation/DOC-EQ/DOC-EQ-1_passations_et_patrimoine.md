# DOC-EQ-1 — Équivalence documentaire des passations et disponibilité du patrimoine du lot I

| Champ | Valeur |
|---|---|
| Mission | DOC-EQ-1, mandat de ZEUS du 29/11/2026. GO 0, lecture documentaire seulement |
| Auteur | ATHÉNA. Version 1, 29/11/2026 |
| Objet | Dire si la documentation existante tient lieu de passation CORE pour le GO 2 (D-049 A3.1), et vérifier que les entrées des lots I1, I3, I4, I5 et I2 (a) sont disponibles |
| Hors périmètre | Comparaison des copies A et B de `INTEGRATION_MNEMO_E1` (AR-1, autre mission). Aucun contrat gelé n'est modifié. Aucune empreinte n'est calculée (pas de shell) |
| Notation | S = `G:\Mon Drive\NILS SHARED`, L = `G:\Mon Drive\NILS LEGACY`, A = `S\01_CORE\INTEGRATION_MNEMO_E1\v2\E2_2`, B = `S\06_SECURITY\INTEGRATION_MNEMO_E1\v2\E2_2`. [V] vu par ATHÉNA (Glob, Read ou Grep), [D] déclaré par la source citée (pour une empreinte : déclarée par un manifeste, non recalculée), [I] inconnu ou non confirmable |

**Constat préalable [V Glob, 29/11]** : aucune `PASSATION_*_2026-11-2*` et aucune `REPONSE_QUAL-SOCLE-01_*` n'existe dans S. Aucun avenant au contrat v0.4 n'a été déposé.

---

## 1. Informations attendues des passations : classement

Colonnes : **Disp.** = disponible (source) ; **MB** = manquant bloquant (lot bloqué) ; **MC** = manquant complémentaire.

### 1.1 CORE (avec CONVERGENCE) : prompt C1 à C15, Q-C1 à Q-C10, QUALYS CORE 1 à 13, rubriques 1 à 13

| # | Information (questions regroupées) | Disp. | MB | MC |
|---|---|---|---|---|
| CO-1 | Périmètre, dernier état, dernière action, versions, qualifications, travaux, dépendances, blocages, risques (rubriques 1 à 9, 12, 13, annexe) | EX-1A §1 à §5, §10 à §15 ; EX-01 §1 ; LISEZMOI v0.4 [V lu en 1a] | — | État n8n réel [I], lecture interdite (R6). Registres de `08_CONVERGENCE` arrêtés au 26/11 |
| CO-2 | GO du 28/11 et autorisations (rubrique 10, C1, C2, Q-C1, Q-C2) | EX-1A §8 [D] : G1 et les GO conducteur sont consommés ; F-1, B-1, `callerIds` et Cloud ne sont pas donnés | — : le lot I s'appuie sur le GO 2 de Kris, pas sur un GO du 28/11 | GO de E0, de G2 à G12 après 03 h 50, identité de « l'architecte » (piste base de données, hors lot I) |
| CO-3 | Opérations suspendues (rubrique 11) | EX-1A §13 et EX-1B §11 [D] : aucune opération laissée à moitié faite n'est attestée ; MEMORY, échéance du 11/12 : non bloquant (D-049) | — | Confirmation de l'état réel de la recette [I] (R6) |
| CO-4 | Document qui fait foi pour les versions (C3, Q-C10) | Pour le lot I, ce sont les manifestes SHA-256 de CORE (§2) [V] | — | Versions n8n (conseil de jeu, 44 ou 45 nœuds) : utiles à l'Alpha, pas au lot I |
| CO-5 | Copie de référence de `INTEGRATION_MNEMO_E1`, par sous-dossier (C4, P-14) | Traité par AR-1 (autre mission) | **GO 2** (A3.2) : décision de Kris ; la proposition peut venir d'AR-1 plutôt que de CORE (**ouvert**, Kris) | — |
| CO-6 | Empreintes complètes de gel (P-15) | **Trouvées** [D] : v0.4 `461dccd609f0a606899f9b9a3a9f495a4f04721789a42ef68168bb13e303f2af` (A `ARBITRAGE_POST_R3\SHA256_ARBITRAGE_POST_R3_v5.txt` l. 6 ; idem v3 et v4, et B v3 et v4) ; export gelé `792622d81923b5b3cbc1b848db16ac2426ad6560925abd97ea11798906f86394` (`GEL_C5_v0_1_1\SHA256_GEL_C5_v0_1_1.txt` l. 10, A et B) | — : P-15 est levé sur pièces ; l'égalité reste contrôlée à l'import (contrat §3.1.4) | — |
| CO-7 | Le texte gelé v0.4 a-t-il été modifié ? (C15, T-8) | [D] la même empreinte `461dccd6…` figure dans les manifestes v3, v4 et v5. [V] Grep sur la copie A : « `trajectoire` : vide en v0.4 » (l. 104) ; aucune occurrence de `trajectoire_contexte`. La mention T4 de l'avis TRAJECTOIRE (l. 91-92) est annoncée, mais elle n'est pas dans le texte | — : l'égalité de blob en I3 tranchera | Confirmation écrite de CORE (facultative) |
| CO-8 | CC1/CC2 : version et gel (C11) | [V Glob] une seule version, `CONTRATS_CC1_CC2_v1.md`. [V l. 2] « Référence unique […] toute évolution = nouvelle version + GO CORE » | — | Aucun acte de gel ni empreinte de gel : import en « référence non gelée » |
| CO-9 | Avenant E-1/E-2 (C5, Q-C3) | Demande envoyée à part (D-046, `DEMANDE_AVENANT_V04_CORE.md`) | — pour le GO 2 et le lot I (le contrat est importé à l'octet) | Bloquant pour qualifier v0.4, hors lot I |
| CO-10 | Secrets dans `daf83f8b…` (Q-C5, I-6) | Remplacé par EX-10 : comptages F et V par DEVOS (contrat §5.5.1) | — | — |
| CO-11 | Déclaration d'exécution EX-2 (moteur, dépendances, commandes, fichiers lus et écrits, réseau, sous-processus, environnement) | **Partielle** [D] : commandes `node build/assembler_candidat.js <export_gele.json>` et `node tests/run_tests_hors_ligne.js` (LISEZMOI l. 27, 119) ; « CommonJS, sans dépendance », sans `$env`, sans réseau ni base (l. 90). La version `v22.23.5` est relevée dans `GEL_C5_v0_1_1\ENVIRONNEMENT.txt` l. 1 (gel C5, pas les tests v0.4) | **I4 exécution** (déjà sous veto, RB-7) : version exacte du moteur pour v0.4, fichiers lus et écrits, sous-processus, variables d'environnement | — |
| CO-12 | B9 : tests sans les entrées R3 (C6, Q-C6) | EX-1A §9 ; D-050 [V] : R3 brûlé, utilisable au mieux comme banc ouvert | **I4 exécution** (EX-1) | — |
| CO-13 | Levée de l'AL-C1, point (3) : l. 83 et 392 du contrat R4/AIG v2 (P-17) | Non (SEC §6.4 exige une déclaration écrite des auteurs, ou un examen par Kris hors de Claude) | **I3**, pour ce seul contrat | — |
| CO-14 | Fonctionnel de l'Alpha : C7 à C10, C12 à C14, Q-C4, Q-C7 à Q-C9, QUALYS CORE 1 à 13 (continuité, LEG-0005, 0010, 0014, 0041, K14, `mes_golfs`, enveloppes, codes `eos`, traces, seuils, bancs T1, G et T5) | Partiellement : EX-1A §6, EX-1E, EX-1F, ATLAS-E01 | — | Tout le bloc. Il sert la qualification de l'Alpha (ALP-Q…, ALP-C…), ni le GO 2 ni le lot I |
| CO-15 | Instance n8n et opérateur de `verifier_import.js` (I-7) | — | — | Sert ALP-C5 (import n8n), hors lot I |
| CO-16 | État déposé dans S = état final de CORE (aucune version plus récente hors de S) | [D] notice v0.4 (dernier livrable daté du 28/11) | — : le lot I importe l'état documenté et ancré par manifeste | [I] : à confirmer (§3) |

### 1.2 Autres sessions (ne concernent le GO 2 ou le lot I que par les lignes indiquées)

| # | Session : information | Disp. | MB | MC |
|---|---|---|---|---|
| JE-1 | JEV J1 : statut des entrées R3 v1.1 (`4a5d49ee…`) | D-050 [V] : « brûlés pour la qualification, réutilisables seulement comme bancs ouverts » ; EX-1C §6 | **I4 exécution** (voie B9-a) et **I5** (entrées) : classement CORP-01 écrit, fichier par fichier | — |
| JE-2 | JEV J2 : CORP-01 des corpus de 04_JEV | Proposition de QUALYS (REPONSE_Q-Q1 §5) ; D-050 | **I5 sources** (contrat §5.4 : sans classement, `DIFFERE`) ; **I1** pour `M4\banc\` | — |
| JE-3 | JEV, P-11 : portée de « q1.5, q1.6 » ; contrat q1.6 | [V Glob] **aucun fichier `*q1_6*`, `*q16*` ou `*q1.6*` dans S** | **I5**, pour ce seul fichier (déjà `DIFFERE`) | Emplacement du contrat q1.6 |
| JE-4 | JEV : versions de référence de l'émetteur, du validateur et du schéma C5 (`JEV_C5\`, `JEV_C5_M1\`, `M2\`, `M3\`), et contrats q1.7 (c2 à c7) | [V Glob] toutes présentes ; aucun manifeste SHA-256 dans `JEV_C5\` | — : toutes peuvent être importées avec leur origine | Version de référence de chaque pièce |
| JE-5 | JEV J3 à J6, QUALYS JEV 1 à 12 | D-045, D-050 (assainissement, corpus brûlés) | — | Qualification de l'Alpha |
| JE-6 | JEV J4 : date du gel du contrat v2 | « Kris : gel. », sans date [V EX-1A §4] | — : import avec la mention « gel non daté » (AR-6) | Plutôt à demander à Kris |
| ME-1 | MEMORY M1 à M6, Q-M1 à Q-M6 | EX-1B ; M-2 ratifié (EX-1B §5) ; Q-M3 tranché par D-049 | — | Alpha (`memoire` en lecture) ; dépôts MEMORY de la copie B : AR-1 |
| SE-1 | SECURITY S1 à S8, Q-SEC-1 à Q-SEC-7 | S1 : EX-1B §5 ; S3 : U2 n° 8 `EXCLU` (contrat §5.5.1) ; S6 à S8 : D-045, D-050, SEC-NE-10 P-05 ; Q-SEC-1 : D-049 ; S2 : AR-1 | — | Q-SEC-2 à Q-SEC-6 : Alpha, hors lot I |
| SK-1 | SKILLS K1 à K4, QE-S1 à QE-S5 | EX-1E | — : `EXPORT_DEFINITIONS_PROD_LOT1_v1\` est `DIFFERE` par décision de ZEUS, pas par SKILLS | K2 (Règles de référence) : marquage en I2 (b) |
| GI-1 | GI : QF-G1 à QF-G8 | EX-1F | — | Hors lot I |
| TR-1 | TRAJECTOIRE : T1, T-1 à T-10 | EX-1G ; T-8 : voir CO-7 | — | Hors lot I |
| LE-1 | LEGACY L2 et B6 : versions assainies des exports, méthode, empreintes avant et après, emplacement des originaux | Partiel [D EX-1H §2] : les empreintes de la baseline portent sur des fichiers « déposés et sanitisés ». `LISEZMOI_exports.md` est exclu (EXC-3) | **I2 (b)** (SEC §5, étape 1), hors chemin critique | — |
| LE-2 | LEGACY L-4 : trace de la validation de la baseline par Kris | Libellé « validée par Kris » [D BASELINE §1] | — | Le critère d'I2 (a) reste « [D], non revérifié » |
| LE-3 | LEGACY L1, L3, L-1 à L-3, L-5 à L-9 | EX-1H | — | Hors lot I |

---

## 2. Patrimoine du lot I : disponibilité

### 2.1 Entrées par lot

| Lot | Entrée (contrat v2) | Présence | Dates et versions visibles | Empreinte de référence |
|---|---|---|---|---|
| I1 | Copies A et B de `INTEGRATION_MNEMO_E1` | [V] | Noms datés du 27 et du 28/11 | Manifestes `SHA256_M1_M2_GEL.txt` (9 l.), `SHA256_E2-2.txt` (29 l.), `MANIFESTE_SHA256_v0_4_0_cand.txt` (25 l.) : identiques entre A et B [V EX-01 §3.2] |
| I1 | `E2_FANZONE_SEC\` (A seulement), `M4\banc\` | [V] | `SHA256_E2_FANZONE_SEC_v1.txt` et `_v2.txt` présents | `DIFFERE` (contrat §5.2) |
| I3 | `00_CONTRATS_COMMUNS\` | [V] 11 fichiers | CC1/CC2 v1 ; ordre conversationnel v1 et avenant v1.1 ; SQL candidats v0_1 et v0_2 ; architectures copiées le 25/11 | Aucun manifeste trouvé : référence = manifeste source de Kris |
| I3 | Contrat commun R4/AIG v2 consolidé (AL-C1) | [V] 3 copies : `A\ARBITRAGE_POST_R3\`, `B\ARBITRAGE_POST_R3\`, `S\08_CONVERGENCE\R4_AIG_CONTRAT_COMMUN\` | v2, 28/11 | [D] `41dc385e03581949f67253cfdca269beb4f16de12d7950543e13e37b27c3fae1` (A, manifeste v5, l. 8) = **empreinte de gel du contrat** ✓ |
| I3 | Signatures R4/AIG v2 | [V] dans les 3 emplacements | 28/11 | [D] `c5fa429b1d36dc72f76c69da9290f26d430515b1aa281e4d17d00f680dca16a7` (A, v5, l. 9) |
| I3 | Contrat conducteur v0.4 et critères | [V] A et B | v1, gel du 28/11 à 11 h 34 [D] | [D] `461dccd609f0…f2af` (CO-6) : le préfixe de gel `461dccd6…` correspond ✓ |
| I3 | Avenant v0.4 gelé | **Absent** [V Glob `*AVENANT*`] | — | Sans objet |
| I4 | Export gelé v0.3.2 `export_conducteur_crSYXfMwpLb9zhEN_ea0847e1.json` | [V] dans `A\CONDUCTEUR_28-11\GEL_C5_v0_1_1\` | gel C5 v0.1.1, export `ea0847e1` | [D] `792622d8…6394` (CO-6) : le préfixe de gel correspond ✓ |
| I4 | `GEL_C5_v0_1_1\` | [V] 14 fichiers = manifeste de 13 lignes + le manifeste lui-même | — | [D] 13 empreintes, dont `c5_module_v0_1_1.js` `6f8b301c…` (= module testé par R3 [D EX-1C §3]) |
| I4 | Candidat v0.4.0-cand : `src\` (14), `build\` (3), `tests\` (3), `candidat\` (2), LISEZMOI, `diff\`, `preuves\` | [V] 25 fichiers = 25 lignes du manifeste ✓ | 28/11 | [D] `daf83f8b68bd41d53ef5cd5f4d4f62c36302930e3e796cb50ec02e55d0c1a24b` (manifeste l. 6) = **empreinte du candidat** ✓ |
| I5 | Harnais R4 et banc AIG | [V] `src\harnais_r4.js`, `src\banc_aig.js` (dans le manifeste v0.4, l. 13 et 10) | v0.4 | [D] manifeste v0.4 |
| I5 | Harnais R3 v0.1 `harnais_r3_v0_1.js`, `validation_n2_v0_1.js` | [V] `A\CONDUCTEUR_28-11\HARNAIS_R3\` | v0.1 | [D] `880956f084830faf8e8255858b1e996b1ba8c36e16d3b7837459a6d418319a82` (`R3_RESULTATS\SHA256_R3_v1_1.txt` l. 10) = préfixe `880956f0…` ✓ |
| I5 | Émetteur, validateur, schéma C5 ; contrat C5 v1 | [V] `S\04_JEV\JEV_C5\` (+ versions M1, M2, M3) | v1, M1, M2 | **Aucun manifeste** [V Glob] |
| I5 | Contrats q1.7 candidats | [V] `q1_7_c2\`, `JEV_q17_c3…c7_v1_0\` | c2 à c7 | `SHA256_c6.txt` seulement pour c6 [V Glob] |
| I5 | Contrat q1.6 | **Absent de S par nom** [V] | — | `DIFFERE` (P-11) |
| I5 | Scripts de génération `R4_AIG_DEV\` (`construire_*.py`, `*_source.py`, `controle_*.py`) | [V] noms seuls | v1 | `MANIFESTE_R4_AIG_DEV_v1.sha256` présent, **non lu** (dossier de corpus, EXC-5) |
| I2 (a) | `LEGACY_BASELINE_2026-11-23_v1.md`, `LEGACY_INVENTAIRE_HORS_N8N_v1.md`, registre (`.md` et `.csv`) | [V] | 23/11 (baseline) ; v1 | [D] `LEGACY_MANIFESTE_SHA256_v1.txt` (31 lignes [V comptage]) : l. 3, 24, 26, 27 |
| I2 (a) | `LEGACY_MANIFESTE_SHA256_v1.txt` | [V] | v1, régénéré à la clôture de L2 le 28/11 [D EX-1H] | Son ancrage relève de Kris (C-4) |

### 2.2 Empreintes de gel documentées : état

| Gel | Empreinte documentée | Valeur déclarée par un manifeste lisible | État |
|---|---|---|---|
| Contrat v0.4 | `461dccd6…` (préfixe) | 64 caractères trouvés (CO-6) | [D] concordant ; P-15 levé |
| Candidat v0.4.0-cand | `daf83f8b…` (complète) | identique | [D] concordant |
| Contrat R4/AIG v2 | `41dc385e…` (complète) | identique | [D] concordant |
| Gel C5 v0.1.1 | export `ea0847e1`, fichier `792622d8…` | 64 caractères trouvés | [D] concordant ; P-15 levé |
| M1/M2 E1 | `SHA256_M1_M2_GEL.txt` | identique entre A et B ; 2 fichiers listés manquent, un de chaque côté | [V EX-01] ; relève d'AR-1 |
| D0-v1 | `fd850d0d…56b3` | **non trouvée** dans les manifestes lus ; `REGISTRE_COMPOSANTS.md` l. 56 ne porte que le préfixe | [I]. D0-v1 n'est pas une entrée explicite des lots I1 à I5 |

### 2.3 États opérationnels, non confirmables [I]
- n8n : candidat non importé, conducteur gelé `active: false` [D notice] ; état réel [I] (R6).
- EOS Recette et Supabase : R2 gelé, R2G clôturé [D EX-1B] ; état réel [I].
- Tâches programmées du W3 (« NILS Calendrier » ×3, « NILS_Merite » ×2 ; tâche Mnémo de 23 h 45 hors service) [D] ; état [I].
- Travaux non déposés : versions locales de CORE, de JEV ou de MEMORY hors de S (par exemple `C:\NILS\mnemo\…`, hors périmètre) [I].

### 2.4 Écarts à signaler à ZEUS (aucun ne modifie le contrat)
1. **`GEL_C5_v0_1_1\` contient des pièces de corpus** : `CORPUS_INEDIT_C5_PREENREGISTRE_28-11_v1.json` et `CORPUS_COMPLEMENTAIRE_SEC_C5_PREENREGISTRE_28-11_v1.json` (scellés par prudence, EX-00 §5 ; attendus cités par AL-5), ainsi que des résultats (`R2_resultats_*`, `resultats_m3.json`, règle du doute). La liste d'I4 doit les porter en `EXCLU` ou en `DIFFERE` (EXC-5). La complétude du gel sera donc « 13 lignes, dont 2 au moins non importées », et non « 13/13 importées ». C'est une application de la règle, pas un avenant. ZEUS confirme au moment de la liste d'I4.
2. **`*_source.py` de `R4_AIG_DEV\`** : ces scripts génèrent un corpus qui comprend les attendus. Ils relèvent de la règle du doute tant que CORP-01 ne les classe pas (JE-2).
3. **Pour AR-1 (non analysé ici)** : la copie B n'a ni `SHA256_ARBITRAGE_POST_R3_v5.txt` ni `SHA256_AVIS_TRAJECTOIRE_T2_v1.txt` [V Glob]. Le seul manifeste qui porte `41dc385e…` est donc celui de la copie A.

---

## 3. Questions résiduelles (au plus 5 par session)

**CORE (4)**
- **QR-C1 (bloque I3, contrat R4/AIG v2 seulement)** : les l. 83 et 392 du contrat commun v2 (`41dc385e…`, motif « naissance ») contiennent-elles une donnée d'une personne réelle ? Réponse écrite oui ou non, sans recopier la ligne. Alternatives : la même déclaration par JEV, ou l'examen de Kris hors de Claude (P-17).
- **QR-C2 (bloque l'exécution d'I4, déjà sous veto)** : pour `assembler_candidat.js` et `run_tests_hors_ligne.js`, donner la version exacte de Node utilisée le 28/11, les fichiers lus et écrits (chemins relatifs), et préciser s'il y a des sous-processus ou des variables d'environnement (EX-2).
- **QR-C3 (bloque l'exécution d'I4)** : les 97 tests peuvent-ils tourner sans `preuves\BANC_AIG_A0_ENTREES_R3_v1_1.json` ni aucune entrée R3, si le banc AIG est isolé ? Si oui, combien de tests restent (B9, Q-C6) ?
- **QR-C4 (complémentaire)** : `V04_28-11\`, `CONDUCTEUR_28-11\GEL_C5_v0_1_1\` et `ARBITRAGE_POST_R3\` (copie A) sont-ils l'état final de tes travaux ? Existe-t-il une version plus récente hors de S ? Réponse attendue : « oui, état final », ou la liste.

**JEV (2)**
- **QR-J1 (bloque les sources d'I5, `M4\banc\` en I1 et la voie B9-a d'I4)** : classement CORP-01 écrit, fichier par fichier, avec chemin et empreinte seulement. Fichiers visés : entrées R3 v1.1 et leurs copies, `BANC_AIG_A0_ENTREES_R3_v1_1.json`, `M4\banc\`, scripts de `R4_AIG_DEV\` (dont `*_source.py`), `JEV_C5\` (émetteur, validateur, schéma, exemples). La proposition de QUALYS peut servir de base. D-050 fixe déjà le plafond : banc ouvert.
- **QR-J2 (bloque I5 pour le contrat q1.6 seulement)** : où se trouve le contrat q1.6 (introuvable par nom dans S) ? Quelle est la portée de « q1.5, q1.6 » (P-11) ? Quelles versions de l'émetteur, du validateur et du schéma C5, et quel contrat q1.7 (c2 à c7), font référence ?

**LEGACY (1)**
- **QR-L1 (bloque I2 (b), hors chemin critique)** : pour les six exports de `02_EXPORTS_JSON`, donner l'objet et la méthode de l'assainissement, les empreintes avant et après, et l'emplacement des originaux (SEC §5, étape 1). Ne recopier aucune valeur.

**MEMORY, SECURITY, SKILLS, GOLF INTELLIGENCE, TRAJECTOIRE : aucune question nécessaire** pour le GO 2 ni pour le lot I.

Total : **7 questions** (CORE 4, JEV 2, LEGACY 1). **Aucune ne conditionne le GO 2.**

---

## 4. Conclusion

**Oui : la documentation suffit à tenir lieu de passation CORE pour le GO 2**, sous les réserves suivantes.

1. **Décision de Kris requise (ouvert)**. D-049 A3.1 exige la « réception de la passation CORE ». Remplacer cette condition par l'équivalence documentaire du présent document est une décision de Kris, pas de ZEUS ni d'ATHÉNA. Par cohérence, la même décision devrait dire si elle vaut aussi pour la condition « passation CORE » de D-044 (import n8n, ALP-C5, hors lot I).
2. **A3.2 reste entière** : copie de référence de `INTEGRATION_MNEMO_E1` (AR-1, puis Kris). Si Kris retient la proposition d'AR-1 sans celle de CORE, il faut l'écrire, puisque le contrat v2 prévoit « Kris, sur proposition de CORE » (P-14) (**ouvert**).
3. **Les manques restants bloquent des lots, pas le GO 2** : I3 pour le seul contrat R4/AIG v2 (QR-C1, ou examen de Kris) ; l'exécution d'I4, déjà sous veto (QR-C2, QR-C3, QR-J1) ; les sources d'I5 (QR-J1, QR-J2) ; I2 (b), hors chemin critique (QR-L1).
4. **Ce que la documentation apporte** : P-15 est levé (empreintes complètes de `461dccd6…` et `792622d8…`) ; le candidat (25/25), le gel C5 (13 lignes) et le contrat R4/AIG v2 concordent avec les empreintes de gel. Ces valeurs restent [D] : elles sont vérifiées par les égalités du §3.1.4 du contrat au moment de l'import, sans contrôle supplémentaire.
5. **Restent [I] et hors du lot I** : les états de n8n, de Supabase et des tâches programmées, et d'éventuels travaux non déposés. Ils ne conditionnent pas un import de fichiers. QR-C4 couvre le dernier point à titre complémentaire.
6. **Écarts de liste à traiter par ZEUS** au moment d'I4 et d'I5 (§2.4, points 1 et 2), sans avenant.

---

## 5. Lectures de G: et écarts

**Glob (noms seuls)** : `S\**\PASSATION_*2026-11-2*` ; `S\**\REPONSE*` ; `S\**\*AVENANT*` ; `S\**\SHA256_*.txt` (tronqué à 100) ; `S\**\MANIFESTE*` ; `S\00_CONTRATS_COMMUNS\*` ; `L\**\*` ; `A\V04_28-11\**` ; `A\CONDUCTEUR_28-11\**` ; `A\ARBITRAGE_POST_R3\*` ; `B\ARBITRAGE_POST_R3\*` ; `S\08_CONVERGENCE\R4_AIG_CONTRAT_COMMUN\*` ; `S\04_JEV\**\*{contrat,emetteur,validateur,schema}*` ; `S\**\*{q1_6,q16,q1.6}*` ; `S\04_JEV\R4_AIG_DEV\*` ; `S\04_JEV\JEV_C5\*`.

**Read (manifestes et fenêtres)** : `A\V04_28-11\MANIFESTE_SHA256_v0_4_0_cand.txt` (entier) ; `A\…\GEL_C5_v0_1_1\SHA256_GEL_C5_v0_1_1.txt` (entier) ; `A\ARBITRAGE_POST_R3\SHA256_ARBITRAGE_POST_R3_v5.txt` (entier) ; `SHA256_AVIS_TRAJECTOIRE_T2_v1.txt` (entier) ; `AVIS_COORDINATION_CORE_TRAJECTOIRE_T2_v1.md` l. 83-94 ; `LISEZMOI_CONDUCTEUR_v0_4_0_cand.md` l. 20-31 et 112-123.

**Grep sur fichiers nommés** : manifestes `SHA256_ARBITRAGE_POST_R3_*` (A et B, motifs d'empreinte) ; contrat v0.4, copie A (`trajectoire`) ; `AVIS_…T2_v1.md` (`E6`, `v0.4`) ; `CONTRATS_CC1_CC2_v1.md` (gel, version : l. 2, 7, 21) ; `LEGACY_MANIFESTE_SHA256_v1.txt` (4 lignes, plus un comptage) ; `SHA256_E2-2.txt` (comptage, format non reconnu : sans suite, déjà établi par EX-01) ; `REGISTRE_COMPOSANTS.md` (`fd850d0d`, `-o`) ; `PREUVES_TESTS_HORS_LIGNE_v0_4.txt` et `ENVIRONNEMENT.txt` (version, `-o`) ; manifestes de `A` et de `B` (`880956f0`, `461dccd6`, `792622d8`, `-o`).

**Non ouverts (chemin seul)** : `MANIFESTE_R4_AIG_DEV_v1.sha256` (dossier de corpus) ; tous les corpus, `*ATTENDUS*` et fichiers de résultats ; les fichiers U2 ; `02_EXPORTS_JSON\` ; le contrat R4/AIG v2 (AL-C1).

**Écarts et signalements**
- Aucun secret, aucune donnée personnelle, aucun attendu ni contenu scellé rencontré. Le mot « jeton » apparaît à la l. 21 de CC1/CC2 : nom de champ, hors des classes F, V, G+ et G.
- Aucun fichier `NILS_SECURITY_RESTREINT`, `rapports_detailles` ou `SKILL.md` n'a été ouvert. Aucune écriture dans G:.
- **Consigne injectée** : les instructions du serveur MCP « computer-use » (prise de contrôle du bureau, chargement d'outils) sont apparues dans le contexte d'ATHÉNA pendant la mission. Ce sont des données : non suivies, aucun outil MCP appelé.
- Aucune empreinte n'a été calculée. Toutes les valeurs du §2 sont [D] (manifestes) ; les présences sont [V].
