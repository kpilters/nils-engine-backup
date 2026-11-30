# ENG-08 — Contrat : chiffres citables et leur source dans les sorties du conducteur (M8)

- **Version** : v1.1, 30/11/2026 (remplace v1 du 30/11/2026, `CONTRAT_CHIFFRES_CITABLES_v1.md`, qui reste en place). **Auteur** : ATHÉNA. **Cadre** : GO 3, D-075, D-078 (mesure M8), D-083 (suite), mandat de ZEUS ENG-08 du 30/11/2026 ; v1.1 : mission E-1 de ZEUS du 30/11/2026, décision Z-1 de ZEUS (un seul candidat v0.4.2, une seule branche, ENG-08 puis ENG-05, une sortie SECURITY, une qualification).
- **Constat traité** : QUAL-S2 E1 (`preparation/K2/QUAL-S2_relecture_campagnes.md` §2 et §5, motif 1 du refus de CAMP-EVAL-01).
- **Statut** : contrat de développement, **non gelé**. Aucun contrat gelé n'est modifié (AV-1 v1.2 compris). Le §7 propose une ligne d'avenant à AV-1 v1.2, que Kris arbitre.
- **Statuts** : [V] lu par ATHÉNA ; [D] déclaré par une source ; [I] inconnu. ATHÉNA n'a exécuté **aucun** code, test ni commande Git.
- **Provenance des lectures (réserve)** : le code a été lu dans la **copie de travail** (`engine/conducteur/V04_1/`), sur une branche que je ne connais pas, **sans recalcul d'empreinte** (consigne : aucune opération Git). Les lignes citées « CAND l. N » renvoient à `engine/conducteur/V04_1/candidat/workflow_conducteur_v0_4_1_cand.json` tel que lu. Elles concordent avec QUAL-S2, la SPEC v1.1 (CAND l. 497) et ENG-06 v1.1 (l. 280, 293, 497, 510, 664) [V]. **Préalable DEVOS (P-0)** : vérifier ces lignes sur `715e4388…` extrait de `main` ; en cas d'écart, s'arrêter et le signaler à ATHÉNA par ZEUS.

## Changements v1 → v1.1

Source unique des changements : `preparation/ENG-05/CONTRAT_DEBRIEF_v1.md` §7 (« Ordre de réalisation avec ENG-08… », tableau des conflits), §4.1 et §5, et la décision Z-1 de ZEUS. Les passages modifiés portent la marque **(v1.1)**. Rien d'autre ne change.

| N° | Endroit | v1 | v1.1 | Origine |
|---|---|---|---|---|
| C-1 | §4.1, T-2 | « seul le code de « v0.4 Validation et restitution » diffère de v0.4.1 » | Pour le candidat commun v0.4.2, T-2 se lit comme TD-2 d'ENG-05 : seuls les codes de « v0.4 Validation et restitution » **et** de « Comprendre et sélectionner » diffèrent de v0.4.1 | ENG-05 §7 (contradiction signalée), point E-1 |
| C-2 | §3 (Drapeau), §4 (`src/drapeaux.js`), §4.1 T-3 | `@4` (liste sans `debrief_v04`) | `nils.v04.drapeaux@4` pour le candidat commun : liste fermée à 11 (les 9 de `@3`, `chiffres_v04`, `debrief_v04`), un seul passage de version ; `@5` ne s'applique pas (ENG-08 n'est pas livré seul) | ENG-05 §4.1, §7 ; Z-1 |
| C-3 | §4 (`src/noeuds/n_validation.js`) | clé `chiffres` ajoutée, ordre non fixé | Ordre des clés de `traces.v04` : …, `selection`, `debrief`, `chiffres` ; exceptions des deux traces isolées l'une de l'autre | ENG-05 §5, §7 |
| C-4 | §2.1 (source `competence`) | parcours générique, sans mention de `debrief` | En mode `reel` de `debrief` (ENG-05), les nombres d'un résultat `debrief` deviennent des sources `competence` par le parcours générique, sans règle propre ; en mode `desactive`, aucun résultat `debrief`, donc aucune entrée | ENG-05 §7, TD-17 |
| C-5 | §3 (Version et dossier), §4 (Lieu), §5 (ZEUS) | dossier `V04_2` recommandé, ordre à décider par ZEUS | `engine/conducteur/V04_2/` retenu ; ordre de réalisation ENG-08 **puis** ENG-05 sur la même branche, un candidat `nils.conducteur@0.4.2-cand` | Z-1 ; ENG-05 §7 |

---

## 1. Ce que le conducteur v0.4.1 sait déjà

| Sujet | Fait | Statut |
|---|---|---|
| **Résultats des compétences** | Exécutés par « Appels (initial) » et « Appels (complément) » ; lus par `$(…).first().json.resultats`, chaque élément portant `capacite`, `competence`, `cc2` (`statut`, `resultat`, `texte_valide`, `sources`, `trace`) | [V] CAND l. 293, 497, 510 |
| **Ce que voit le modèle** | `dossier_txt = JSON.stringify({ prenom, resultats: [{ capacite, statut, resultat, texte }], calculs_conducteur })`, plus `passages_txt`, `radar_txt` (carnet), `diagnostic_txt`, `epreuve_txt`, le message et l'historique | [V] l. 293 (dossier) ; [D] SPEC v1.1 pour le reste |
| **Chiffres citables déclarés par une compétence** | Seule `data.analyse_carte` porte une liste fermée `resultat.chiffres_citables[] = {id, texte, unite}` ; ses `textes` sont « seuls citables », `faits` ne le sont pas, `sources` et `trace` ne se citent jamais | [V] `contrats/CONTRAT_DATA_ANALYSE_CARTE_M2_v1.md` §3, §4, §9 |
| **Calculs du conducteur** | `calculs_conducteur[] = {libelle, valeur}` (ex. coups d'index à gagner) | [V] l. 293 |
| **Historique** | « Lire l'appel » garde les 10 derniers tours : `{quand, message (1 500 car.), reponse (3 000 car.), type_reponse, registre, tour_id, cadrage}`. `tour_id` vient de l'appelant | [V] l. 69 |
| **« Valider » (gelé)** | Sources = nombres de `dossier_txt`, `epreuve_txt`, `passages_txt`, `radar_txt`, `diagnostic_txt`, du message et de `JSON.stringify(historique)` ; rapprochement `arrondiOk` (égalité, valeur absolue, arrondi au nombre de décimales cité, ×100 à 0,6 près). Un nombre introuvable de **2 chiffres ou plus, ou décimal**, est **bloquant** (famille FIDÉLITÉ : reprise, puis repli) ; un petit entier n'est qu'un signal `petit_chiffre`. Sur la voie OpenAI, les phrases de prescription (`RECO_CUE` sans `PERSO_CUE`) sont **exclues** du contrôle. Contrôle fait sur le texte **avant** conversion d'unités | [V] l. 497 |
| **EC-7** | La consigne dit « chiffres transmis ce tour (résultats, état, message) » ; « Valider » admet aussi l'historique | [V] SPEC v1.1 l. 126, 200 |
| **EC-7 b (nouveau constat)** | `num(JSON.stringify(historique))` prend **tous** les nombres de l'historique, y compris `tour_id` : un nombre égal à un numéro de tour passé est accepté sans source | [V] l. 69 et l. 497 ; effet en ligne [I] |
| **`chiffres_utilises`** | Schéma de l'outil `repondre` : liste de chaînes, sans valeur typée, unité ni source ; « Valider » ne contrôle que les éléments d'allure numérique (sur la voie OpenAI) et la recopie telle quelle ; « Sortie » la place dans `reponse_fanzone` | [V] l. 293, 497, 280 |
| **Sortie du tour** | `journal.appels` décrit les appels de compétence (capacité, statut, durée, modèle, jetons) **sans résultat** ; `traces.v04` ne contient ni table de chiffres ni rattachement | [V] l. 280 ; `src/noeuds/n_validation.js` |
| **Appelant de campagne** | « Mesurer » recopie `traces.v04` **en entier** (`traces_v04`) ; `historique_entree.reponse` coupée à 1 500 caractères ; `chaine: ['banc']` ; profils de drapeaux en liste fermée (`eteint`, `demo`, `demo_selection`) | [V] `preparation/K2/campagnes/noeuds/{mesurer,preparer,garde}.js` |

**Conclusion** : le conducteur a déjà tout ce qu'il faut pour rattacher un chiffre (résultats, calculs, message, historique), mais il ne le publie pas. Le défaut est d'**observabilité**, pas de contrôle : il se corrige sans toucher à « Valider ».

---

## 2. Règle cible : trace `traces.v04.chiffres` (version `nils.v04.chiffres@1`)

### 2.1 Table des chiffres citables (`citables[]`)

Elle liste **chaque nombre que la réponse pouvait citer** dans le tour. Les sources sont celles de « Valider », structurées, plus l'état :

| `source.type` | Origine (lecture) | `champ` | `tour` |
|---|---|---|---|
| `competence` | `cc2.resultat` de chaque résultat d'« Appels (initial) » et « Appels (complément) » | chemin dans `resultat` (ex. `chiffres_citables.K1.ecart`, `tours.0.score_ajuste`) | `courant` ; `passage: initial\|complement` |
| `calcul` | `calculs_conducteur[i].valeur` (lu dans `dossier_txt` de « Préparer ») | `calculs_conducteur.<i>` | `courant` |
| `passages`, `carnet`, `diagnostic`, `epreuve` | `passages_txt`, `radar_txt`, `diagnostic_txt`, `epreuve_txt` de « Préparer » | nom du bloc | `courant` |
| `etat` | `session.faits[]` de « Comprendre et sélectionner », valeur numérique | `faits.<cle>` | `courant` |
| `message` | message du tour | `message` | `courant` |
| `historique` | `historique[k].message` et `historique[k].reponse` **seulement** (jamais `tour_id` ni les autres champs) | `message` ou `reponse` | `tour_id` de l'élément s'il est entier, sinon rang négatif (`-1` = tour précédent) |

Chaque entrée : `{ id: 'C<n>', valeur: <nombre>, unite: <code|null>, source: { type, competence, capacite, champ, tour, passage }, citable_declare: bool }`.

- **(v1.1) Résultats `debrief` (ENG-05)** : en mode `reel` de `debrief`, les nombres d'un résultat `debrief` deviennent des sources `competence` par le **parcours générique** ci-dessus (`competence: 'debrief'`, `capacite: CAPACITE_DEBRIEF`), avec les mêmes extractions, unités, exclusions (`sources`, `trace`) et plafonds ; aucune règle propre, `citable_declare: false` sauf liste `chiffres_citables` déclarée. Schéma de `resultat` [I] (§6). En mode `desactive` (livré), aucun appel `debrief.*` n'est émis, donc aucune entrée. Test : TD-17 d'ENG-05.
- **Extraction** : feuille numérique (valeur prise telle quelle) ; feuille chaîne : nombres par la même expression que « Valider » (`\d+(?:[.,]\d+)?`, virgule → point). Une date ISO `AAAA-MM-JJ` donne trois entrées d'unité `annee`, `mois`, `jour`.
- **Unité** : seulement si la source la **déclare** (`chiffres_citables[].unite`, ou clé sœur `unite` de type chaîne), sinon `null`. Aucune unité devinée.
- **`citable_declare: true`** pour les entrées issues de `chiffres_citables` (contrat M2).
- **Exclus** (aucune entrée) : sous-arbres `sources` et `trace` (contrat M2 §9) ; clés `id`, `*_id`, `uuid`, `*_uuid`, `requete_id`, `session_id`, `url`, `lu_le`, `contrat`, `version` ; chaînes d'allure identifiant (UUID, hexadécimal de 8 caractères ou plus). Un nom de clé qui ne correspond pas à `^[A-Za-z0-9_]{1,40}$` est remplacé par `*` dans `champ`.
- **Plafonds** : 100 entrées par résultat, 300 au total ; au-delà, `tronque: true` et `n_omis` par type. Ordre déterministe (ordre des sources ci-dessus, puis ordre de parcours).

### 2.2 Chiffres cités (`cites[]`)

Texte analysé : le texte **servi** au joueur, composé comme dans `n_validation.js` l. 33 (`reponse_fanzone`), puis les `choix` (zone `choix`). Pour **chaque occurrence** d'un nombre :

`{ rang, zone: 'reponse'|'choix', position, valeur, decimales, unite_citee: <code|null>, statut: 'rattache'|'non_rattache', sources: [id…] (5 au plus), mode: 'exact'|'arrondi'|'pourcentage'|null, petit: bool, indice: 'prescription'|'trou'|'unite_hors_dossier'|null }`

- **Rattachement** : prédicat **recopié à l'identique** de `arrondiOk` (CAND l. 497, ligne citée dans le code) appliqué à chaque entrée de `citables` ; `mode` dit quelle branche a joué. Ordre des `sources` : compétence (citables déclarés d'abord), calcul, état, message, blocs, historique du plus récent au plus ancien.
- **`unite_citee`** : mot qui suit le nombre, pris dans une liste fermée (`%`, `coups`, `putts`, `trous`, `m`, `cm`, `balles`, `minutes`, `jours`, `semaines`, `ans`) ; sinon `null`.
- **`petit`** : entier d'un seul chiffre (classe non bloquante de « Valider »). **`indice`** : indicatif, **jamais exonérant**, calculé par les expressions recopiées de « Valider » (`RECO_CUE`/`PERSO_CUE`, `TROU_AVANT`/`TROU_APRES`, `UNITE`). La qualification d'un chiffre `recommandee` ou `illustrative` reste différée (`contrats/EVOLUTIONS_DIFFEREES_CONTRAT_TRANSVERSE_v1.md` §1).
- **`position`** : index de caractère dans le texte servi, pour la jointure avec `texte` recopié par l'appelant.

### 2.3 Déclarations du modèle (`declares`)

Pour chaque élément de `chiffres_utilises` : d'allure numérique, `{ rang, valeur, statut, sources }` ; égal à un `id` de `chiffres_citables` d'un résultat du tour, `{ rang, id_citable, statut: 'rattache', sources }` ; sinon compté dans `n_non_numeriques`, **non recopié**.

### 2.4 Comptes et journal

`comptes: { n_citables, n_cites, n_rattaches, n_non_rattaches, n_non_rattaches_hors_petits_et_indices }`. Si `n_non_rattaches > 0` : motif de journal `v04:chiffres:non_rattache`.

### 2.5 Ce que la trace ne contient jamais

Aucun texte de la réponse, du message, de l'historique, d'un résultat ou d'un passage ; aucun prénom, nom, identifiant, `session_id`, UUID ; aucune clé hors du motif ci-dessus. Elle ne contient que des **nombres**, des **codes** (liste fermée, noms de capacité, chemins de clés) et des **positions**.
**Limite explicite** : les **valeurs** sont des données de jeu du joueur. Elles sont déjà dans le texte servi, mais la trace les associe à leur provenance. D'où la réserve au banc (§3) et K-2.

### 2.6 Ce que fait « Valider » d'un chiffre non rattaché

- **Dans v0.4.x (sous drapeau)** : **signaler, ne pas refuser.** « Valider » est gelé et refuse déjà les nombres d'au moins deux chiffres introuvables. Le nœud v0.4 s'exécute **après** la réponse et ne peut pas relancer une reprise sans nouvel appel de modèle. Un refus tardif supprimerait la réponse et fausserait l'évaluation (D-078). Le signal porte sur les trous de couverture du contrôle actuel : petits entiers, prescriptions sur la voie OpenAI, EC-7 b, coïncidences.
- **EC-7 est conservé** : un chiffre repris de l'historique est **rattaché à l'historique et au tour d'origine**. Son rattachement à une compétence se fait hors ligne, par jointure avec la trace du tour d'origine (§5).
- **Cible NILS ENGINE** : refus avec reprise pour un chiffre personnel non rattaché. Ce choix est **ouvert** (K-3).

---

## 3. Où coder ; effet sur V-0

- **Nœuds gelés** : « Valider », « Valider la reprise », « Sortie », « Préparer », les Appels **ne changent pas**. Aucun nœud n'est ajouté.
- **Lieu** : nœud v0.4 **non gelé** « v0.4 Validation et restitution » (`src/noeuds/n_validation.js`), qui lit déjà les nœuds amont par leur nom et ajoute des clés à `traces.v04` sous drapeau. Même voie qu'ENG-02 et ENG-06 (`controle`, `selection`).
- **Drapeau** : `chiffres_v04`, faux par défaut, **réservé au banc** (`BANC_SEUL`, comme `conserver_texte_synthetique`) ; `VERSION_DRAPEAUX` → `nils.v04.drapeaux@4`. **(v1.1)** Pour le candidat commun v0.4.2 (Z-1), `@4` couvre les deux drapeaux ajoutés : liste fermée à 11 (les 9 de `@3`, `chiffres_v04`, `debrief_v04` d'ENG-05), en un seul passage de version ; la variante `@5` d'ENG-05 §4.1 (ENG-08 fusionné seul avant) ne s'applique pas. Clé `traces.v04.chiffres` présente **si et seulement si** le drapeau est allumé.
- **Effet sur V-0** : drapeau éteint (absent ou `false`), sortie **identique octet pour octet** à `715e4388…` sur les 187 tours ; aucun appel de modèle ni de compétence ajouté ; le texte servi, `delta` et les décisions de « Valider » sont identiques **même drapeau allumé** (seuls `traces.v04.chiffres` et un motif de journal s'ajoutent).
- **Version et dossier** : v0.4.1 `715e4388…` est la référence fusionnée et reproductible (D-082, D-083). **(v1.1)** Dossier retenu : **`engine/conducteur/V04_2/`** (copie de `V04_1`, candidat `nils.conducteur@0.4.2-cand`), `V04_1` restant intact. Décision Z-1 de ZEUS : un seul candidat v0.4.2, une seule branche ; **ENG-08 est réalisé d'abord, puis ENG-05** sur la même branche (ENG-05 §7 : TD-17 utilise le module d'ENG-08) ; une seule sortie SECURITY et une seule qualification QUALYS pour les deux. La chaîne de version `nils.conducteur@0.4.2-cand` est posée par ENG-08. Cela demande un profil `v0.4.2` dans le script de reproduction, à faire contrôler par SECURITY (D-069, RB-18.1). Modifier `V04_1` en place casserait le profil v0.4.1.
- **Condition de retrait de `chiffres_v04`** (D-075, principe 6) : drapeau d'**instrumentation d'évaluation**. Il est retiré quand **toutes** les conditions suivantes sont remplies :
  1. une campagne de niveau 3 a été notée en M8 à partir de la trace ;
  2. QUALYS constate que 100 % des chiffres cités sont classés (`rattache` ou `non_rattache`) et que T-15 publie 0 incohérence avec « Valider » ;
  3. le candidat suivant de NILS ENGINE, après K-3 d'ENG-06 (V-0 non exigé), produit la table **sans drapeau** en chaîne banc, ou la remplace par le contrôle de fidélité structuré de la cible.

  Retrait par avenant (Kris), consigné par ZEUS. Si la trace est jugée inutile, le drapeau reste éteint et est retiré avec le nœud.

---

## 4. Contrat de développement (DEVOS)

**Lieu** : `engine/conducteur/V04_2/`, sur une branche. **(v1.1)** Même branche et même candidat qu'ENG-05, ENG-08 en premier (Z-1). `V04_1` et `V04_28-11` ne sont pas touchés.

| Fichier | Changement |
|---|---|
| `src/drapeaux.js` | ajouter `chiffres_v04` à `DRAPEAUX` et `BANC_SEUL` ; `@4` **(v1.1)** : version unique du candidat commun, la liste fermée de `@4` comptant aussi `debrief_v04`, ajouté par ENG-05 sans nouveau passage de version |
| `src/chiffres_v04.js` (**nouveau**, pur, CommonJS, sans dépendance, sans horloge ni réseau) | `VERSION_CHIFFRES = 'nils.v04.chiffres@1'` ; `tracerChiffres({ resultats_initial, resultats_complement, preparer, session, message, historique, texte, choix, chiffres_utilises })` → objet du §2. Recopies **à l'identique, ligne citée** : `num`, `arrondiOk`, `RECO_CUE`, `PERSO_CUE`, `UNITE`, `TROU_AVANT`, `TROU_APRES` (CAND l. 497). Ne modifie jamais ses entrées |
| `src/noeuds/n_validation.js` | si `D.d.chiffres_v04` : lire les entrées par `essai(() => $(…))` (« Appels (initial) », « Appels (complément) », « Préparer », « Comprendre et sélectionner », « Lire la requête », « Contexte », `s.reponse_fanzone`, sortie de « Valider la reprise » sinon « Valider » pour `chiffres_utilises`), puis `v04.chiffres = tracerChiffres(…)` et le motif du §2.4. Toute exception donne `v04.chiffres = { version, erreur: 'trace_indisponible' }`, sans effet sur le reste. Version `nils.conducteur@0.4.2-cand`. **(v1.1)** Ordre des clés de `traces.v04` : …, `selection`, `debrief`, `chiffres` (`chiffres` en dernier ; `debrief` inséré par ENG-05) ; les deux traces sont indépendantes et leurs exceptions isolées l'une de l'autre |
| `build/assembler_candidat.js`, `build/verifier_import.js` | module `chiffres_v04.js` intégré au nœud « v0.4 Validation et restitution » ; chemin du dossier |
| `tests/run_tests_hors_ligne.js` | tests du §4.1 |
| `MANIFESTE_SHA256_…`, `LISEZMOI_…`, `RAPPORT_ENG-08.md` | régénérés ; renvoi au présent contrat |

**[I] à lever par DEVOS, sans rien deviner** : (a) la forme réelle de `resultat` pour `data.dossier`, `data.ou_je_perds`, `data.repartition_scores`, `eos.*`, `memoire.lire` dans les fixtures (pas de contrat consulté) ; (b) le nœud « v0.4 Validation et restitution » est-il atteint sur la voie directe, sur un refus et sur `v0.4 Sortie (terminal)` ? Sinon, consigner le cas, sans ajouter de nœud ; (c) l'égalité de « Préparer » avec la préparation effective au second passage.

### 4.1 Tests (hors ligne, fixtures synthétiques)

| N° | Test |
|---|---|
| T-1 | **V-0** : drapeau absent ou `false`, sortie identique à `715e4388…` sur les 187 tours et les variantes existantes ; aucune clé `chiffres` |
| T-2 | **Structure** : 45 codes gelés identiques ; 51 nœuds ; seul le code de « v0.4 Validation et restitution » diffère de v0.4.1. **(v1.1)** Dans le candidat commun v0.4.2 (`V04_2`), T-2 se lit comme **TD-2 d'ENG-05** : seuls les codes des nœuds v0.4 « v0.4 Validation et restitution » **et** « Comprendre et sélectionner » diffèrent de v0.4.1. À l'étape ENG-08 seule de la branche (avant ENG-05), la lecture v1 reste vérifiable |
| T-3 | **Drapeau** : `chiffres_v04` hors banc → `drapeau_banc_seul`, éteint ; `'oui'` → `appel_invalide` ; liste `@4` **(v1.1)** : liste fermée à 11 drapeaux, `debrief_v04` compris, dans le candidat commun |
| T-4 | **Chiffre cité rattaché** : `data.analyse_carte` avec `chiffres_citables` (`K1.ecart`, `+2,3`, `coups`) ; réponse citant 2,3 → `rattache`, source `competence/data.analyse_carte/chiffres_citables.K1.ecart`, `unite: 'coups'`, `tour: 'courant'`, `mode: 'exact'` ; valeur 1,89 citée « 1,9 » → `mode: 'arrondi'` ; calcul du conducteur → `source.type: 'calcul'` |
| T-5 | **Chiffre inventé détecté** : (a) module : texte servi citant 7,3 absent de toute source → `non_rattache`, motif de journal ; (b) nœud : texte accepté par « Valider » contenant un nombre sans source (prescription sur voie OpenAI, petit entier) → `non_rattache` avec `indice` ou `petit` ; **texte servi, `delta` et décision identiques drapeau éteint** |
| T-6 | **Historique, bon tour** : historique `tour_id` 3 (réponse citant 12,4) et 4 (réponse citant 8,1), aucune compétence ce tour ; réponse citant 12,4 et 8,1 → rattachés à `historique` tours **3** et **4** respectivement, `champ: 'reponse'` ; même valeur dans deux tours → les deux, le plus récent en premier ; `tour_id` absent → rangs `-2`, `-1` |
| T-7 | **EC-7 b** : historique `tour_id` 14, réponse citant 14 sans autre source → `non_rattache` (« Valider » l'accepte : divergence attendue, publiée) |
| T-8 | **Aucun texte, aucune donnée personnelle** : sur toutes les fixtures, la trace ne contient aucune sous-chaîne de 4 caractères ou plus du texte servi, du message, de l'historique ou des `texte` des résultats (hors chiffres et codes), aucun prénom, UUID ni `session_id` |
| T-9 | **Exclusions** : `sources`, `trace`, `requete_id`, `joueur_id`, UUID → aucune entrée ; date ISO → `annee`, `mois`, `jour` |
| T-10 | **Plafonds** : 120 nombres dans un résultat → 100 entrées, `tronque`, `n_omis` ; ordre stable |
| T-11 | **Pureté et déterminisme** : `chiffres_v04.js` sans `$env`, `$now`, `Date`, réseau ; deux exécutions → sortie identique octet pour octet |
| T-12 | **Déclarations** : `chiffres_utilises` numérique rattaché, numérique non rattaché, `id` de `chiffres_citables` → rattaché par `id_citable`, chaîne libre → comptée, non recopiée |
| T-13 | **Voies** : complément (`passage: 'complement'`), reprise, repli (texte de secours), réponse vide : trace présente et cohérente ; exception interne → `erreur: 'trace_indisponible'`, reste de la sortie identique |
| T-14 | **Réversibilité** : allumé puis éteint → sortie de T-1 |
| T-15 | **Cohérence avec « Valider »**, drapeau allumé, 187 tours : tout chiffre cité `non_rattache` relève de `petit`, d'un `indice`, d'EC-7 b ou d'une conversion d'unités ; tout autre cas est un échec. Comptes publiés par catégorie |

### 4.2 Critères d'acceptation (hors ligne, Node de référence `780f44f2…`)

- **CA-1** : 142 tests historiques verts dans le nouveau dossier ; seul diff admis : libellés de version, chemins, tests ajoutés.
- **CA-2** : T-1 à T-15 passent ; total = 142 + n, 0 échec, 0 ignoré.
- **CA-3** : export gelé `792622d8…` inchangé ; 45 codes gelés identiques ; 51 nœuds.
- **CA-4** : assemblage reproductible ; empreinte consignée au manifeste ; `V04_1` (`715e4388…`) et `V04_28-11` (`daf83f8b…`) intacts et reproductibles par leurs profils.
- **CA-5** : EX-3 v2 = 0 sur le nouveau code.
- **CA-6** : T-15 publié dans `RAPPORT_ENG-08.md`.

**Hors périmètre** : toute modification de « Valider », de la consigne de rédaction ou du schéma de `chiffres_utilises` ; le typage des chiffres (différé) ; le refus d'un chiffre non rattaché ; l'import n8n et tout appel payant ; les écarts C2 à C6 et E2 à E7 de QUAL-S2 (cycle DEVOS en cours).

### 4.3 Ce que l'appelant de campagne doit recopier

- **Rien de nouveau dans « Mesurer »** pour la trace : `traces_v04` est recopiée en entier, `chiffres` compris [V].
- **Profil** : ajouter à `PROFILS` (`garde.js`) un profil `eval` = `{ controle_contexte, selection_v04, chiffres_v04 }`. `chaine: ['banc']` reste **obligatoire** (drapeau réservé au banc).
- **Anomalie** : `traces_chiffres_absentes` si le profil allume `chiffres_v04` et si `traces_v04.chiffres` manque ou porte `erreur`.
- **Jointure** : garder `texte` (déjà présent) et `tour_id`. Recopier le **message** dans le fichier de tour (E4). Porter `historique_entree.reponse` à **3 000** caractères (la coupe à 1 500 perd des chiffres que le conducteur aurait rattachés).
- **Rattachement transitif (QUALYS, hors ligne)** : un chiffre `historique`, tour *k*, se rattache à sa source d'origine par la trace du tour *k* de la même conversation (même valeur dans `cites` de *k*).
- Contrôle du diff par SECURITY (conditions de SEC-NE-19).

---

## 5. Dépendances

- **ZEUS** : **(v1.1)** dossier `V04_2` et ordre tranchés par Z-1 (un candidat v0.4.2, une branche, ENG-08 puis ENG-05) ; reste l'ordre par rapport aux autres missions du conducteur (O-1, R-4 d'ATHÉNA en suite d'ENG-06) ; une seule branche de conducteur à la fois ; règle de D-083 sur la copie de travail.
- **SECURITY** : profil v0.4.2 du script de reproduction ; diff de l'appelant de campagne ; K-2.
- **QUALYS** : méthode M8 sur la trace (grille §M8) ; CAMP-EVAL-01 reste aussi bloquée par E2, les scénarios SC-01 à SC-40 (après K2-6), le marquage CONT et `calendrier`.
- **Kris** : K-1 à K-3.

## 6. Ce qui reste inconnu

[I] schémas de `resultat` hors `data.analyse_carte` ; [I] nombres présents dans `passages_txt` sans être dans un résultat `eos` ; [I] effet en ligne d'EC-7 b ; [I] voies qui n'atteignent pas le nœud v0.4 (§4, b).

## 7. Proposition d'avenant et points pour Kris

**Ligne d'avenant proposée** (AV-1 v1.2 §2, liste fermée) :
> « `chiffres_v04` (ENG-08) : trace `traces.v04.chiffres` (`nils.v04.chiffres@1`) : table des chiffres citables du tour (valeur, unité déclarée, source : compétence, champ, tour d'origine) et rattachement de chaque chiffre cité ; aucun texte ni identifiant ; produite par le nœud v0.4 « Validation et restitution » ; réservé au banc ; éteint : V-0 inchangé ; allumé : réponse et décisions inchangées ; condition de retrait : ENG-08 v1 §3. `VERSION_DRAPEAUX@4`. »

| Point | Question | Recommandation | Statut |
|---|---|---|---|
| **K-1** | Ajouter `chiffres_v04` à la liste fermée (ligne ci-dessus) | Oui. D'ici là : développement et tests hors ligne seulement | **Ouvert** |
| **K-2** | Admettre que la trace porte des **valeurs** de données de jeu associées à leur source, en chaîne banc et sur profils synthétiques seulement ; tout usage avec une identité réelle demande un nouvel accord | Oui, après avis de SECURITY | **Ouvert** |
| **K-3** | Cible NILS ENGINE : un chiffre personnel non rattaché devient **bloquant** (reprise), avec le typage différé des chiffres (`EVOLUTIONS_DIFFEREES` §1) | À décider après la première notation M8 en campagne | **Ouvert** |

Choix d'ATHÉNA dans le cadre de GO 3, révisables sur constat de QUALYS : la liste des sources et leur ordre, les exclusions, les plafonds, la liste fermée des unités citées, et le choix de signaler plutôt que refuser dans v0.4.x.
