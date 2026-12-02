# ENG-09, étape 2 (L0) — Rapport de DEVOS : candidat v0.4.2-r (lots C et B, RV-1)

- **Mission** : L0. **Mandant** : ZEUS, GO 3, D-114, D-125, D-136. **Responsable** : DEVOS. **Statut** : livré, **non qualifié** (DEVOS ne prononce pas sa recette).
- **Branche** : `eng/v042r-e2`. Aucune fusion.
- **Node** : `C:\NILS\outils-externes\node-v22.22.3\node.exe` (v22.22.3), seul utilisé.
- **Notation** : [V] vérifié (preuve citée) ; [D] déclaré (source) ; [I] inconnu.
- **Référence étape 1** : copie à l'octet du candidat `0da0d185…` et de ses codes (`e8d152b3…`) dans `tests/reference_etape1/`, pour comparer sans dépendre de Git.

## 0. Avancement (pour reprise)

| Lot | État |
|---|---|
| Relevés D-1 à D-4 | faits (§1) |
| RV-1 (v1.3, lot P) | fait (`f3d3f50`) |
| Lot C | fait (`bf705e7`) |
| Lot B | fait (`b439270`) |
| Candidat, preuves, notice, manifeste | fait (commit de clôture) |
| Script de reproduction | fait, **commit séparé, à contrôler par SECURITY** |

## 1. Relevés D-1 à D-4

Les lignes « CAND » renvoient au code des nœuds du candidat de l'étape 1 (identique à l'export gelé pour les nœuds gelés).

### D-1 — forme de `session.questions[]` pour `q-<tour>` : établie, une réserve
- [V] « Sortie » (gelé), l. 69 de son code : `{ op: 'question', id: 'q-' + tour_id, texte, sujet_id }`, seulement si le statut est `ok`, si la réponse finit par « ? » et si le modèle n'a émis aucune opération `question`. Une question du modèle sans identifiant reçoit `q-<tour>-<rang>` (l. 64) ; avec identifiant, il est libre. `fiche` est ajouté si l'identité est autorisée (l. 97).
- [V] Fusion de référence de la session, `preparation/K2/campagnes/noeuds/mesurer.js` l. 9-26 : l'élément est l'opération sans `op`, remplacé par identifiant ; **aucun champ `reponse`** tant qu'une opération `repondre` ne l'a pas posé ; **aucun champ `tour_id`**.
- [D] SPEC_CONTINUITE v1.1 l. 55 : session tenue par l'appelant, question ouverte tant qu'aucun `repondre` ne la ferme.
- [I] La fusion en base (`nils_tour_valider`) n'est pas dans les dossiers que j'ai consultés.
- **Conséquence codée** : une question du modèle est rattachée au tour précédent si son identifiant est `q-<t>` ou `q-<t>-<n>`, `t` étant le `tour_id` du dernier élément d'historique (à défaut, `tour_id - 1`). Un identifiant libre choisi par le modèle ne peut pas être rattaché : limite LD-1.

### D-2 — « Préparer la rédaction » peut-il lire le résultat EOS du tour ? Oui
- [V] Le nœud v0.4 est placé après « Préparer la rédaction (carnet) », donc après « Appels (initial) » ; il lit déjà `$('Appels (initial)').first().json.memoire` à l'étape 1 (`src/noeuds/n_preparer_redaction.js` l. 16). « Appels (complément) » n'existe qu'au second passage. RK-7 (a) et (b) portent donc sur la question EOS **servie au tour**, sans la limite élargie prévue en v1.1.

### D-3 — RK-9 : voie V9-a impossible sans modification de topologie ; voie **V9-b « signale »**, limite LC-3
- [V] « Sortie » (gelé) lit les résultats **par le nom des nœuds** : `$('Appels (initial)').first().json.resultats` et `$('Appels (complément)')…` (l. 9-10). Elle écrit le fait `eos_exercice_<secteur>` dès `action === 'exercice'` et statut `ok` (l. 77-86), et ferme alors les questions EOS ouvertes du secteur (l. 87).
- [V] Ordre : « Appels (initial) » (gelé) → « Choisir la voie » → « Voie directe ? » → « Préparer la rédaction (base) » → « (carnet) » → « Préparer la rédaction » (v0.4) → … → « Sortie » → « Mémoire (delta et mesures) » → « v0.4 Validation et restitution » (`_connexions` du candidat).
- [V] Aucun nœud non gelé n'est sur le chemin de la donnée lue par « Sortie ». Un nœud de code ne change pas la sortie d'un autre nœud. V9-a n'existe qu'en renommant « Appels (initial) » et en insérant un nœud sous son nom : cinquième renommage et nœud supplémentaire, **hors de L-7** (4 renommages, 55 nœuds). Non fait.
- **V9-b codée** : l'exercice est retiré du message au modèle ; « Sortie » enregistre quand même `eos_exercice_<secteur>` (**LC-3**). La trace porte `rk9.voie: 'signale'`.
- **Autre voie possible, non codée, pour ATHÉNA** : retirer en aval, dans « v0.4 Validation et restitution », le fait `eos_exercice_<secteur>` (et les `repondre` associés) du `delta`. Le contrat ne la prévoit pas (V9-a est « avant Sortie » ; L-8 n'accorde qu'une opération ajoutée). Elle lèverait LC-3 sans toucher à « Sortie » ni à la topologie.

### D-4 — un résultat `exercice` d'`eos.consulter` porte-t-il toujours `cc2.prescriptions` ? Non établi
- [V] Le conducteur lit deux champs distincts : `cc2.resultat.exercice` (« Sortie » l. 84) et `cc2.prescriptions` (« Préparer la rédaction (base) » l. 92 et l. 150). Rien dans le candidat ne garantit que le second accompagne le premier.
- [I] Le sous-workflow « Appels » (`QsgMYbHgIoSNeYG2`) n'est pas dans `engine/`, `preparation/` ou `outils/` (recherche sans résultat utile). Aucune sortie réelle n'a été lue.
- **Conséquence codée** (v1.3 §1.1) : seul un `cc2.prescriptions` non vide compte ; le cas sans prescription est couvert par TP-08. **À constater au rejeu** (QUALYS ou HÉPHAÏSTOS) sur un résultat réel.

## 2. Empreintes [V]

| Objet | SHA-256 |
|---|---|
| **Candidat neuf** `candidat/workflow_conducteur_v0_4_2r_cand.json` (55 nœuds) | `4ec00b871a04a27e7968b2a207d57c073fea34c3ae3ad6b65287e79585f5873c` |
| `candidat/codes_noeuds_v04.json` | voir `MANIFESTE_SHA256_v0_4_2r_cand.txt` |
| Candidat de l'étape 1 (inchangé sur `main`, copie dans `tests/reference_etape1/`) | `0da0d185c0b2573e6812429757d54065e3733c8e5610d237ce847058362356e0` |
| Export gelé (inchangé) | `792622d81923b5b3cbc1b848db16ac2426ad6560925abd97ea11798906f86394` |
| `outils/reproduire_conducteur_v04.ps1` | avant `5dae9fa6…` ; après `8da08f26…` (§8) |

Blocs de rédaction inchangés (`1d608351…`, `9a04b402…`).

## 3. Tests [V]

| Ensemble | Résultat |
|---|---|
| `V04_2R` (`node tests/run_tests_hors_ligne.js`) | **313 / 313** : 186 hérités, 52 de l'étape 1, 75 de l'étape 2 |
| Idem sous `node --permission`, sur une copie hors dépôt (lecture : copie ; écriture : `candidat/` puis les deux fichiers de preuves) | 313 / 313 ; candidat réassemblé identique (`4ec00b87…`) |
| `V04_2`, `V04_1`, `V04_28-11` (sur une copie hors dépôt de `engine/conducteur/`) | 188 / 188, 142 / 142, 97 / 97 |
| EX-3 (`-Recompter`, copie hors dépôt), quatre profils | 100 `.js`, 233 blocs, 43 sous exception nommée, **0 hors exception** |
| Ligne 70 de `V04_2R/tests/run_tests_hors_ligne.js` | inchangée (`81ad5a8a…2960`, RB-22.2) |

**Non exécuté** : mode `Execution` du script de reproduction (commit sur `main` exigé) ; banc CONT (`qualification/` hors de mes chemins pour cette mission) ; aucun appel de modèle, réseau, base ou n8n.

### 3.1 Exigence et test
| Contrat | Test (`tests/tests_etape2.js`) |
|---|---|
| v1.3 : TP-06 à TP-09, TP-11 à TP-14 ; TP-10 (dépend de RK-9) | sous leurs numéros |
| v1 §9 : TC-01 à TC-11, TC-13 à TC-20 | sous leurs numéros |
| v1.1 : TC-12a à TC-12f, TC-21 à TC-28 ; S-6 | sous leurs numéros ; « S-6 » |
| v1.2 : TC-31 à TC-42 ; LC-3 ; RK-9 au complément ; fail-closed | sous leurs numéros |
| v1.4 : TC-43 à TC-46 (CL-1) | sous leurs numéros |
| v1 §9 : TB-01 à TB-04 ; topologie G1 ; V-0 des nœuds d'effort | sous leurs numéros |
| Recopies de CS à l'identique (lignes citées) | « recopies de CS » |
| TC-29, TC-30 | annoncés par la table C-8 de la v1.1, **définis nulle part** : non écrits |
| TR-07 | sans objet (voie R-M non développée) |

Mutations : non jouées par moi (QUALYS).

### 3.2 Attendus de l'étape 1 ou hérités modifiés (déclarés ; tous imposés par le contrat)
`tests/DIFF_TESTS_ETAPE1_par_etape2.txt` et `tests/DIFF_TESTS_HERITES.txt`.
1. TP-05, forme de la trace : `provenance@2` et `eos.prescriptions_servies` (C-24).
2. Nœuds : 53 → **55**, 8 → 10 nœuds v0.4 (L-7) : un test de l'étape 1, deux tests de connexions, trois tests hérités.
3. Relation à `V04_2` de « Comprendre et sélectionner » et « v0.4 Aiguillage » : « identiques au module des drapeaux près » devient « toutes les lignes de v0.4.2 conservées sauf la condition d'entrée » (lot C).
4. Refus `drapeau_non_livre` : sans objet, les lots C et B étant livrés (E-1 de l'étape 1).
Pendant la mise au point, un attendu de l'un de mes tests neufs reposait sur une fixture contraire à la condition 5 de RK-9 (question du modèle au tour précédent) : fixture corrigée avant le commit.

## 4. Ce qui change à drapeaux d'étape 1 seuls (comparabilité) [V]

Test « drapeaux de l'étape 1 seuls » : 8 combinaisons × 8 tours, nœuds de l'étape 1 contre ceux du candidat neuf.
- « Comprendre et sélectionner », « v0.4 Aiguillage », « Préparer la rédaction » : sorties identiques. Nœuds « effort (banc) » : entrée rendue.
- « v0.4 Validation » : **seul écart**, `traces.v04.provenance` et le motif `v04:provenance:eos_sans_passage` (RV-1) : version `@2` ; champ `eos.prescriptions_servies` ; `eos_sans_passage` devient `ok` quand une prescription a été servie ; un `ok` sans contenu utile passe de `couvert` à `non_couvert` (TP-14).
- Pour `noter_qr` : exclusion (b) de Q-13 aux seules traces `@1` (v1.3 §1.2).
- Les empreintes de code des nœuds v0.4 changent (§7, E15).

Cinq nouveaux drapeaux éteints : V-0 contre v0.4.2 inchangé (8 192 comparaisons, tests de l'étape 1 verts). 45 nœuds gelés identiques à l'octet.

## 5. Écarts et constats à arbitrer

| Id | Constat | Effet | Pour |
|---|---|---|---|
| **A-1** (majeur) | S-5, condition 2 : « aucun appel `eos.*` ». Or « (base) » (CS l. 184) choisit `eos.rechercher`, fermé en recette (F-9), dès qu'un mot de putting ou de petit jeu accompagne « comment », « corriger », « conseil », « aide », « pourquoi ». S-5 ne s'applique alors pas. Paradoxe : la même phrase **avec une faute** (« corrriger ») obtient `eos.consulter`, la phrase correcte non | Met en cause Q-9 (≥ 90 %), Q-11 (même sélection avec faute) et la priorité B-2. Codé à la lettre ; test « S-5 et la base ». Piste, non codée : S-5 ignore (ou remplace) un `eos.rechercher` de « (base) » | ATHÉNA, ZEUS |
| **A-2** (D-3) | V9-b : LC-3. Après une retenue RK-9, la session croit l'exercice servi ; S-5 est bloquée sur le même symptôme. Un « donne-moi un exercice » sans secteur ni « l'exercice » peut alors ne rien appeler. TC-37 ne vaut que sans ce fait | Q-22. Voie possible au §1, D-3 | ATHÉNA |
| A-3 | La question EOS ouverte n'est pas une source du fil (v1 §5.1 ne cite que `q-<tour>`). Après une réponse à une question EOS, sans fait `fil_technique`, il n'y a pas de fil : messages précédents non lus (RK-4 a′, RK-6, RK-7) | à préciser | ATHÉNA |
| A-4 | Libellés : AV-1 v1.3 L-4 cite `comprehension@1` (v1.2 impose `@3`) ; L-3 cite `provenance@1` (K13-1, ouvert) ; L-4 ne reprend pas S-6 ni `aiguillage` au-delà de `@2` | avant gel | ZEUS, Kris |
| A-5 | TX-6 (aucun secteur en dur hors table et condition 4) et RK-4 (b), RK-6 (règles propres au putting) : j'applique les secondes, plus précises | revue | QUALYS |
| A-6 | RK-9 « question tracée comme candidate pour EOS et GI » : la trace `@3` ne définit aucun champ ; rien d'ajouté au-delà de `rk9` | à préciser | ATHÉNA |
| A-7 | S-5 ne liste pas l'incompréhension parmi ses exclusions : « explique autrement » sur un fil putting appelle EOS | à confirmer | ATHÉNA |

### Choix de DEVOS (à confirmer)
- **Fil** : « message précédent du même fil » = segment depuis la dernière rupture (marqueur fort, autre secteur, clôture, émotion sans demande). Question du tour précédent : `q-<t>` ou `q-<t>-<n>` ; un identifiant libre du modèle n'est pas rattaché (LD-1).
- **Secteur du message** : table CS d'abord (donc « green » classe au putting, même avec « driver ») ; `PJ-11` donne le secteur `bunker`, rangé dans la famille petit jeu pour S-5 ; grand jeu : driver, fers, bois, hybrides (« dans le bois » serait lu comme un secteur).
- **Lexiques** (`nils.v04.lexique_comprehension@1`) : listes fermées écrites par moi à partir des exemples du contrat, avec mots protégés. Ce sont des mots de langue, pas des règles golfiques. Aucun cas du banc n'a servi à les ajuster.
- **Distance** : lue dans le message du tour seulement (RK-4 a′ n'étend que les mots).
- **V9-b** : sont retirés l'exercice, la « lecture EOS » (qui porte la cause), l'hypothèse prudente, les conclusions autorisées, la prescription des champs de contrôle. **Les passages numérotés restent.** Bloc introuvable : exception, aucun appel.
- **S-6** après S-5 (plafond de 3), avec la garde complète de CS (clôture, incompréhension, synthèse) ; paramètres : message d'origine.
- **`aiguillage@2`** : ne remplace que le domaine `libre` (un domaine `mental` est conservé).
- **`fil_technique`** : le nœud retire du `delta` toute opération de ce nom émise par le modèle (au plus une, L-8) ; fermeture : `{ secteur: 'aucun', domaine: 'autre' }`. Le fait figure ensuite dans « ÉTAT DE LA CONVERSATION » (codes seulement), construit par le nœud gelé.
- **Hors traitement** : la trace `chiffres_v04` (banc) lit les résultats bruts, exercice retenu compris ; « Sortie » trace `medium` même quand l'appel part en `low`.

## 6. Priorités produit du comparatif : ce que ce candidat fait, et les leviers non codés
- **B-2 (appui EOS)** : S-5 ouvre `eos.consulter` ; portée réduite par A-1. Contenu et comportement réel d'`eos.consulter` (question ou exercice sur `PUT-00`, `PJ-00`, `PUT-08`) : [I].
- **B-1 (côté avant l'exercice)** : RK-9 ne couvre que les entrées S-5 génériques ou par distance. Sur « putts courts » (`PUT-03`), l'arbre EOS décide seul (RK-3). La question documentée de `PUT-03` porte sur le côté [D D-108], non vérifiée dans la base servie. Aucune règle golfique ajoutée.
- **B-4, B-5 (question redondante, deux questions sans aide)** : RK-7 n'agit que si une question EOS est servie ; sans EOS, seul le bloc (inchangé) joue. Levier : texte du bloc ou D0-v2 (K3-2), ENG-05 « répondre par défaut ». Non codé.
- **B-3 (attente), hors mission** : S-5 ajoute un appel de compétence (coût et latence à mesurer, Q-16). Leviers vus dans le retour de QUALYS, non codés : relecture du cache sur 4 tours sur 51 de rang 2 ou plus alors que le préfixe est stable (C4-c) ; part du raisonnement 0,128, donc gain probablement limité du seul effort bas [H] ; requête en flux (v0.4.3).

## 7. E15 : lignes nouvelles à prévoir (**non ajoutées**)
`preparation/K2/n8n_acces/CODES_ADMIS_E15.txt` n'est pas modifié. Après qualification et fusion, candidat `v0.4.2-r:4ec00b871a04a27e7968b2a207d57c073fea34c3ae3ad6b65287e79585f5873c` :
```
16990512e3894f05b8a7b3f790e35c1aaa4bb88dc9829991807a2b7140026158  Préparer la rédaction
edb40ee3a673ea47a481a8d97538e16052c78fb1837ef2e3a07096e0e47df92d  v0.4 Validation et restitution
f0377b152aaa6d7f72029237a3fd6caa9b06ac7eaa7c36f9c19f16ea20ca1eec  Requête OpenAI (rédaction)
636f2bbed20d50e506c2bbbb95bd7965c9cfc903aa48ec88e5a89f8bddaf1eb3  Requête OpenAI (reprise)
```
Les deux nœuds « (base) » restent couverts par les mêmes empreintes (lignes à répéter pour ce candidat, selon le format du fichier). Les nœuds « effort (banc) », « Comprendre et sélectionner » et « v0.4 Aiguillage » n'emploient pas `require(`. Contrôle statique hors ligne : aucun autre fragment interdit par E15.

## 8. Script de reproduction (SECURITY)
Profil `v0.4.2-r` **mis à jour** (4 lignes : aide, `CandidatSha`, `Tests = 313`, commentaire). Autres profils inchangés, 0 octet non ASCII. Empreinte après : `8da08f262f8caf141979092e14822010dc156510b67acb871c807f366576ff69` (avant : `5dae9fa6b0dd7e464e6f95289303865dd367ed65a4eabb5c5203363bce49e504`). **Sur `main`, ce profil ne reproduit plus le candidat `0da0d185…`** : la fusion de ce commit doit accompagner celle du candidat neuf, après la campagne CAMP-QR-02R (D-136).

## 9. Dépendances et prochaine action
- **QUALYS** : qualification (TC, TB, TP, CL-1, mutations, dont « et » rétabli dans la liste pour TC-43) ; `noter_qr` pour `@2` ; banc CONT avec le candidat neuf ; Q-9, Q-11, Q-22 au regard de A-1 et A-2.
- **ATHÉNA** : A-1, A-2, A-3, A-6, A-7. **ZEUS / Kris** : A-4, K13-1.
- **SECURITY** : commit du script ; lot B (écart à I-4, K3-6) ; contenu de session `fil_technique` (K3-4) ; S-6 (nouveaux appels de `data`) ; E15.
- **Appelant et HÉPHAÏSTOS** (hors périmètre) : aucun profil n'allume `comprehension_v04` ni `effort_bas_banc` ; campagne `ENV-BENCH` non rattachée ; garde « identité absente ou synthétique » du lot B côté appelant (avenant §3) ; le candidat neuf porte le **même nom** de workflow que celui de l'étape 1 déjà importé.
- **Au rejeu** : D-4 ; actions réellement rendues par `eos.consulter`.

## 10. Accès, outils, refus
- Aucun outil `mcp__` ne m'est proposé (seules des notices de serveurs MCP figurent dans le contexte).
- Aucune commande sur `qualification/banc_qr` ni lecture sous `qualification/` ; aucun message de la réserve. Lu hors contrats : `preparation/OPS/RETOUR_QUALYS_vers_developpement.md` (cas publics cités, non ouverts), `preparation/K2/campagnes/noeuds/mesurer.js` (D-1), parties E15 des outils n8n.
- La lecture du script de reproduction montre une constante de chemin visant un binaire Node d'un autre outil : ni utilisée ni modifiée.
- Aucun refus d'outil. Aucun accès réel, aucun appel de modèle.

## 11. Fichiers touchés (`engine/conducteur/V04_2R/`)
Neufs : `src/comprehension_v04.js`, `src/effort_v04.js`, `src/noeuds/n_effort.js`, `tests/tests_etape2.js`, `tests/DIFF_TESTS_ETAPE1_par_etape2.txt`, `tests/reference_etape1/workflow_conducteur_v0_4_2r_cand_etape1.json`, `tests/reference_etape1/codes_noeuds_v04_etape1.json`, `RAPPORT_ENG-09_ETAPE2.md`.
Modifiés : `build/assembler_candidat.js`, `candidat/workflow_conducteur_v0_4_2r_cand.json`, `candidat/codes_noeuds_v04.json`, `src/aiguillage.js`, `src/drapeaux.js`, `src/provenance_v04.js`, `src/latence_v04.js`, `src/noeuds/n_selection.js`, `src/noeuds/n_aiguillage.js`, `src/noeuds/n_preparer_redaction.js`, `src/noeuds/n_validation.js`, `tests/run_tests_hors_ligne.js`, `tests/tests_etape1.js`, `tests/DIFF_TESTS_HERITES.txt`, `tests/PREUVES_TESTS_HORS_LIGNE_v0_4_2r.json`, `.txt`, `LISEZMOI_CONDUCTEUR_v0_4_2r_cand.md`, `MANIFESTE_SHA256_v0_4_2r_cand.txt`.
Hors dossier : `outils/reproduire_conducteur_v04.ps1` (commit séparé).
Non modifiés : `build/verifier_import.js`, `build/generer_blocs.js`, `build/generer_diff_bloc.js` (ce dernier non rejoué), `diff/`.
