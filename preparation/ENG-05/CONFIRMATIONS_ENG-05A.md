# ENG-05A-CONF — Confirmations d'ATHÉNA sur la réalisation de la partie A (lecture du débrief)

- **Version** : v1, 30/11/2026. **Auteur** : ATHÉNA. **Mandant** : ZEUS (mission ENG-05A-CONF, GO 3).
- **Objet** : écarts E-1, E-2, E-5, E-6 du rapport de DEVOS, T-2 d'ENG-08 modifié, avis sur Z-2.
- **Candidat examiné** : `d726e5fcf54d2c7628e1467543849559b4e89d83fe0d8e7b2a097795c0863278` (v0.4.2-cand).
  - Code lu dans l'**extraction du commit `5a95d7d`** (branche `eng/v042`), pas dans la copie de travail.
  - Dans ce document, `X/` désigne `engine/conducteur/V04_2/` de cette extraction.
  - Rapport : `X/RAPPORT_ENG-05A.md` §7.
- **Contrats de référence** :
  - `preparation/ENG-05/CONTRAT_DEBRIEF_v1_1.md` (partie A), qui renvoie à `CONTRAT_DEBRIEF_v1.md` §2 à §5 ;
  - `preparation/ENG-08/CONTRAT_CHIFFRES_CITABLES_v1_1.md` ;
  - `preparation/ENG-06/CONTRAT_CORRECTION_SELECTION_v1_1.md`.
- **Statut** : confirmations d'architecture. Elles **précisent** des contrats non gelés et en sont la lecture de référence pour la qualification de v0.4.2. Elles seront reprises dans la v1.2 d'ENG-05. **Aucun contrat gelé n'est touché.**
- **Statuts des faits** :
  - [V] lu par ATHÉNA ;
  - [D] déclaré par DEVOS ;
  - [H] hypothèse.
  - ATHÉNA n'a exécuté **aucun** code, test ni commande. Les comptes de tests cités viennent du rapport de DEVOS [D].

---

## 0. Conclusion d'abord

**Aucune décision ne change le code. Aucun cycle de correction n'est nécessaire avant la qualification.** Le candidat `d726e5fc…` peut passer à QUALYS et SECURITY tel quel.

| Point | Décision | Action |
|---|---|---|
| E-1 `auj` | **Le code est conforme. Le contrat est précisé** : `auj` est dérivé de `t0`, sans horloge propre au nœud | Aucune pour DEVOS ; QUALYS : voir §1 |
| E-2 TD-11 T4 | **Le code est conforme. Le contrat est précisé** : le débrief suit la cible de « (base) ». La « date gardée » de §2.5 et de TD-11 était une erreur d'ATHÉNA. Nouvelle limite **L-7** | QUALYS : CONT-2 ; ZEUS : L-7 |
| E-5 « Complément ? » | **Le contrat est précisé** : sa description était inexacte. Le comportement (aucun appel `debrief.*` par complément) tient, assuré en amont par deux composants gelés | Aucune |
| E-6 lignes 3 à 6 | **Le code est conforme** (lecture littérale confirmée). **Le contrat est précisé** sur le sens du `motif` | QUALYS : Q-2 ; option pour la trace `@2` (v1.2) |
| T-2 d'ENG-08 modifié | **Conforme** à TD-2 d'ENG-05, lu selon son intention, et à E-3 d'ENG-08 (tranché ici : alignement accepté). Précision reportée à CA-10 (v0.4.3) | QUALYS : normaliser `0.4.2-cand` au banc CONT |
| Z-2 | **Avis : pas maintenant.** L'ajout est sans effet sur les appels en `desactive` et apporte peu de mesure aujourd'hui. À faire avec la mission qui prépare K-2 | ZEUS |

---

## 1. E-1 — `auj` (date du jour) dans « Comprendre et sélectionner »

**Contradiction (faute du contrat)** :
- `CONTRAT_DEBRIEF_v1.md` §5, ligne `n_selection.js` (l. 218), demande « `auj` calculé comme CS l. 152 ».
- CS l. 152 [V] : `new Date(new Date().toLocaleDateString('sv-SE', { timeZone: 'Europe/Paris' }) + 'T00:00:00Z')`, donc l'horloge du serveur.
- Le test ENG-06 T-15, hérité et qualifié, interdit `Date.now` et `new Date` dans le code assemblé du nœud [V `X/tests/run_tests_hors_ligne.js` l. 557-559].
- La même ligne du contrat exige un module `debrief_v04.js` « sans `Date` » (l. 217).
- Deux exigences de mon contrat se contredisaient. DEVOS a eu raison de **garder le test**.

**Réalisation** [V] :
- `X/src/noeuds/n_selection.js` l. 19 : `auj = DB.aujDepuis(sortie[0].json.t0)`.
- `X/src/debrief_v04.js` l. 53-56 : `Intl.DateTimeFormat('sv-SE', { timeZone: 'Europe/Paris' }).format(t0)`, qui rend une chaîne `AAAA-MM-JJ` ou `null`.
- `dateCarte` (l. 36-51) calcule sur les jours écoulés depuis 1970 ; aucun objet de date n'est créé.
- Provenance de `t0` [V] :
  - `t0 = Date.now()` posé par le nœud gelé « Lire l'appel » (CAND l. 69) ;
  - propagé par « (base) » (`{ ...x, … }`, CS l. 222) ;
  - déjà lu en aval sur la sortie de « Comprendre et sélectionner » par le nœud gelé « Complément ? » (`x.t0`, CAND l. 402).
- L'équivalence avec CS est testée [D] : 10 436 jours, et 808 comparaisons avec la recopie exécutée de CS l. 151-165 (`X/tests/run_tests_hors_ligne.js` l. 1122-1135).

**Décision : le code est conforme ; le contrat est précisé.** Nouvelle lecture de la v1 §5, ligne `n_selection.js` :

> `auj` est la date de Paris (`AAAA-MM-JJ`) de l'instant `t0` du flux, obtenue sans lire d'horloge (`Intl.DateTimeFormat` sur `t0`, fuseau `Europe/Paris`). Ni `Date`, ni `Date.now`, ni `$now` dans le nœud ni dans le module. Si `t0` manque ou n'est pas un nombre fini, `auj = null` : les dates relatives (« hier », « avant-hier ») et les dates sans année **ne sont pas résolues** et ne sont jamais devinées.

**Écarts acceptés**, à publier comme limites connues :
- **Minuit** : la date vient du début du tour (`t0`), et non de l'exécution de « (base) ». Il n'y a de divergence possible que si minuit (heure de Paris) tombe entre « Lire l'appel » et « Comprendre et sélectionner », soit quelques millisecondes.
  - Elle ne joue que pour la cible `message`, c'est-à-dire sans `data.analyse_carte` dans la sélection.
  - Avec la cible `carte_du_tour`, le débrief recopie la date calculée par « (base) ».
- **Sans `t0`** : cela ne se produit que hors chaîne (fixtures). Le message peut alors tomber dans la cible `etat` ou `derniere` au lieu de `message`. C'est conforme au principe « jamais deviné ».
- `Intl.DateTimeFormat` dépend des données de fuseau du moteur Node de n8n, **comme CS l. 152**. Ce n'est pas un risque nouveau.

**Pureté (TD-16)** : `Intl.DateTimeFormat` appliqué à un instant **fourni** ne lit pas l'horloge. La fonction est déterministe pour un `t0` donné. Elle satisfait l'intention de TD-16 (« sans horloge »). Le contrôle textuel de `X/tests/run_tests_hors_ligne.js` l. 1296 (`\bDate\b`) ne la vise pas, et c'est voulu.

**Actions** :
- DEVOS : aucune.
- QUALYS : dans les cas CONT qui reposent sur « hier », fournir `t0` (la chaîne le fait toujours). Une fixture sans `t0` attend la cible `etat` ou `derniere`, pas `message`.

---

## 2. E-2 — TD-11 tour 4, « Revenons au débrief de cette partie »

**Faits** [V] :
- CS l. 167 : `carteDemandee` reconnaît ` debrief\w* (du|de|d) `. « Revenons au **débrief de** cette partie » est donc une demande de carte, et `dateCarte` vaut `null` sur ce message.
- CS l. 171 : `carteDemandee` l'emporte sur `retourCarte`. « (base) » émet `data.analyse_carte {}` (dernière carte), **et non** `{ date: dateRappel }`.
- La table de cible de la v1 §2.3 place `carte_du_tour` en premier : « la sélection contient déjà `data.analyse_carte` → ses `parametres.date` s'ils existent, sinon aucune date ».
  - Le code l'applique (`X/src/debrief_v04.js` l. 155).
  - La v1 §2.4 impose « même cible » pour `data` et `debrief`.
- La v1 §2.5 (l. 108) et TD-11 T4 (l. 243) annonçaient « à la date gardée ». **C'était une erreur de lecture de CS par ATHÉNA** : j'avais supposé que `retourCarte` s'appliquait à cette phrase.
  - La règle (§2.3, §2.4) et l'exemple (§2.5) se contredisaient. **La règle prévaut.**

**Pourquoi ne pas imposer la date gardée au débrief** :
- `data` porterait sur la dernière carte et `debrief` sur la carte gardée : deux parties différentes dans une même réponse. Cela viole §2.4 et l'unicité de la cible (§2.3, « une seule partie »).
- Aligner aussi `data` voudrait dire modifier les paramètres d'un appel de « (base) ». C'est hors du §4.2 (le mode `reel` **ajoute** des appels) et cela relève de la correction de sélection (ENG-06), pas d'ENG-05.

**Décision : le code est conforme ; le contrat est précisé.** Nouvelle lecture :
- **v1 §2.5, 2e puce** : « `eos` puis « revenons au débrief de cette partie » : `fermer_sujet`, puis nouveau sujet `data+debrief`. Le débrief suit **la cible de « (base) »** : la date gardée si « (base) » rappelle la carte (`retourCarte`, par exemple « Revenons à cette partie, débriefe-la »), sinon la dernière carte sans date (« débrief de… » lu comme demande de carte, CS l. 167). »
- **TD-11 T4** : « `data.analyse_carte` et `debrief` **sur la même cible que « (base) »** ; `fermer_sujet` ; nouveau sujet `data+debrief`. Variante avec rappel de la carte : date gardée sur les deux appels. »
  - C'est ce que teste DEVOS [V `X/tests/run_tests_hors_ligne.js` l. 1197-1202].
- **v1 §6, CONT-2 (mode `desactive`)** : au retour, `cible` vaut `carte_du_tour` dès que « (base) » a sélectionné `data.analyse_carte`. Elle ne vaut `etat` que si la sélection n'en contient pas (par exemple « On la débriefe ? »).

**Nouvelle limite L-7, à publier** :
- Si la carte gardée n'est **pas** la dernière (par exemple « analyse ma partie du 12 mars », puis `eos`, puis « revenons au débrief de cette partie »), « (base) » analyse la dernière carte et le débrief la suit.
- C'est un défaut de priorité de « (base) » (CS l. 167 avant l. 169), voisin de F-3 d'ENG-06. Il n'est pas créé par ENG-05.
- Correction possible : une règle d'ENG-06 (« une désignation de retour, `cette partie`, avec `revenons`/`reviens`, prend `dateRappel` »). **Ouvert**, à programmer par ZEUS ; hors v0.4.2.

**Actions** :
- DEVOS : aucune.
- QUALYS : attendus de CONT-2 selon la lecture ci-dessus.
- ZEUS : consigner L-7.

---

## 3. E-5 — « Complément ? » et `debrief.*`

**Faits** [V] :
- Le code gelé de « Complément ? » (CAND l. 402) annonce en commentaire qu'il vérifie qu'une capacité est « au catalogue ». En réalité, il ne vérifie que :
  - `deja_appelee` ;
  - `contraire_a_un_refus` ;
  - `identite_non_prouvee` (pour `data` seulement) ;
  - `justification_non_retrouvee` ;
  - les paramètres d'`eos.*` ;
  - le budget.
- Une capacité `debrief.*` est écartée **en amont**, par deux composants gelés :
  - l'énumération `besoin_complementaire.capacite` du schéma de « Préparer la rédaction (base) » : 7 capacités, aucune `debrief` ;
  - « Adapter la réponse OpenAI (rédaction) », qui rejette une valeur « hors énumération ».
- TD-18 exécute ces deux composants [V `X/tests/run_tests_hors_ligne.js` l. 1324-1335].

**Décision : le contrat est précisé** (sa description était inexacte ; le comportement est conforme).
- Les passages suivants sont remplacés par : « aucune demande de complément `debrief.*` n'aboutit à un appel. Elle est exclue par l'énumération gelée du schéma de rédaction et rejetée par l'adaptateur gelé ; « Complément ? » ne filtre pas lui-même la capacité. »
  - v1 §1, ligne « Complément » ;
  - v1 §3.3, dernière ligne ;
  - v1 §5 [I] (b) ;
  - v1.1 §B6, dernière ligne.
- **TD-18 tel que réalisé est accepté** comme preuve de l'invariant.
- **Conséquence pour v0.4.3** (à reporter en v1.2) : l'invariant tient **tant que** l'énumération gelée ne contient aucune capacité `debrief`. Toute extension de ce catalogue rouvre la question au niveau de « Complément ? ».
- **Constat sur un nœud gelé**, pour information de ZEUS, sans action : le commentaire de « Complément ? » ne décrit pas son code (aucun contrôle de catalogue). C'est sans effet aujourd'hui pour la même raison.

**Actions** : aucune pour DEVOS ni pour QUALYS.

---

## 4. E-6 — Lignes 3 à 6 de la table lues à la lettre

**Faits** [V] :
- La v1 §2.2 (l. 80) dit : « Les lignes 1 à 6 sont évaluées sur `n` entier ».
- `X/src/debrief_v04.js` l. 127-133 applique cette règle, sans exiger `MOT` ni `POINT` pour les lignes 4 (`TIERS`), 5 (`PLURIEL`) et 6 (refus).
- Les lignes 1 à 3 portent déjà le mot (`ECRITURE` exige `MOT` ou « dans … débrief » ; `NEGATION` et `GENERAL` contiennent `debrief\w*`).
- Conséquence : « mes cinq dernières parties » donne `motif: hors_portee_pluriel` au lieu de `aucun_motif`. Un refus actif de `debrief` donne `refus_du_joueur` sur tout message.
- Dans tous ces cas, `decision: 'aucune'` et la décision ne change aucun appel.

**Décision : le code est conforme (lecture littérale confirmée) ; le contrat est précisé** sur le sens du `motif` :

> Le `motif` d'une décision `aucune` désigne **la première ligne de la table qui s'applique**. Il n'affirme pas que le message demandait un débrief. Seuls `ecriture_non_disponible`, `negation`, `question_generale`, `autocorrection` et `sans_cible` impliquent la présence du mot « débrief ». `tiers`, `hors_portee_pluriel` et `refus_du_joueur` peuvent s'afficher sans lui.

- **Pourquoi pas de changement de code maintenant** :
  - aucun appel, aucun texte et aucune condition de retrait n'en dépendent. La condition de retrait 3 (v1 §4.3) compte les tours `decision = 'debrief'` ;
  - un changement relancerait un cycle complet (empreinte, SECURITY, QUALYS) pour un effet limité à la trace.
- **Option pour la trace `@2` (v1.2, v0.4.3)**, décision d'ATHÉNA, **ouverte** : conditionner les lignes 4 à 6 à `MOT` ou `POINT` dans `n`. Les messages sans lien avec le débrief tomberaient alors dans `aucun_motif`. Elle sera tranchée avec la v1.2, au vu des constats de QUALYS.

**Actions** :
- DEVOS : aucune.
- QUALYS (Q-2) :
  - dans les mesures et les cas CONT, ne pas lire `tiers`, `hors_portee_pluriel` ou `refus_du_joueur` comme « débrief demandé » ;
  - pour compter les demandes de débrief non servies, s'appuyer sur la décision et sur le message du cas.

---

## 5. T-2 d'ENG-08 modifié par DEVOS (et E-3 d'ENG-08)

**Faits** [V `X/tests/run_tests_hors_ligne.js` l. 670-694] :
- Le test exige :
  - 51 nœuds, mêmes noms, mêmes connexions et mêmes réglages ;
  - 45 codes gelés identiques ;
  - **exactement quatre** codes v0.4 différents de v0.4.1.
- Différences admises, nœud par nœud :
  - « Préparer la rédaction » : seulement `drapeaux.js` ;
  - « v0.4 Aiguillage » : `drapeaux.js`, plus les deux libellés `nils.conducteur@0.4.2-cand` et la ligne d'en-tête (E-3) ;
  - « Comprendre et sélectionner » : `drapeaux.js`, `selection_v04.js` identique à V04_1, `debrief_v04.js` et le corps du nœud ;
  - « v0.4 Validation et restitution » : logique d'ENG-08 et d'ENG-05.
- « v0.4 Sortie (terminal) » reste identique.
- `X/src/noeuds/n_aiguillage.js` l. 15-16 : deux libellés `0.4.2-cand`, rien d'autre.

**Décision : conforme.** TD-2 d'ENG-05 (« seuls les codes de « Comprendre et sélectionner » et de « v0.4 Validation et restitution » diffèrent ») et T-2 d'ENG-08 v1.1 étaient **trop littéraux**. Ils ignoraient que `drapeaux.js` est embarqué dans chaque nœud qui lit les drapeaux : le passage à `@4` à 11 drapeaux (K-1) les modifie forcément. Écart déjà relevé en E-1 d'ENG-08 (D-092).

Lecture de référence pour v0.4.2 :

> **TD-2 / T-2** : 45 codes gelés identiques, 51 nœuds, connexions et réglages identiques. La **logique** ne change que dans « Comprendre et sélectionner » et « v0.4 Validation et restitution ». Les autres codes v0.4 qui diffèrent ne diffèrent que par le module `drapeaux.js` embarqué et, pour « v0.4 Aiguillage », par les libellés de version du mode terminal (et leur en-tête). Tout autre code est identique à v0.4.1.

- **E-3 d'ENG-08 est tranché** : l'alignement des libellés de version du mode terminal sur la version du candidat est **accepté et requis**. Une trace `traces.v04.version` doit nommer le candidat qui l'a produite.
- **Précision pour la v1.2** : **CA-10** (v1.1 §B10.2, v0.4.3) se lit de la même façon. « v0.4 Aiguillage » peut différer de v0.4.2 par ses seuls libellés `0.4.3-cand`, sans compter comme nœud modifié.

**Actions** :
- DEVOS : aucune.
- QUALYS (déjà demandé par DEVOS, §5 du rapport) :
  - profil `v0.4.2` du banc CONT (empreinte `d726e5fc…`, `drapeaux@4`) ;
  - **normalisation** du libellé `0.4.2-cand`. Sans elle, les empreintes `sortie_vn` de la série P6 en mode terminal diffèrent par ce seul libellé.

---

## 6. Z-2 — `debrief_v04` dans le profil `eval` de l'appelant de campagne (avis)

**Faits** :
- [V copie de travail, branche du moment] `preparation/K2/campagnes/noeuds/garde.js` l. 7 : `PROFILS = { eteint, demo, demo_selection }`. Le profil `eval` proposé par ENG-08 n'y figure pas encore.
- [D] TD-4 : en `desactive`, le drapeau allumé ne change ni les appels ni la requête de rédaction. Il ajoute `traces.v04.debrief` et, sur une décision `debrief`, le motif de journal `v04:debrief:non_emis`.
- [D] TD-13 : le corpus gelé ne contient **aucune** demande de débrief (0 décision sur 187 tours).

**Avis : pas maintenant.**
- **Apport actuel faible** : en `desactive`, la campagne ne mesurerait que des décisions tracées. Les scénarios actuels n'en produisent presque pas. Cette mesure ne sert aucune condition de retrait tant que le mode `reel` n'est pas livré : la condition 3 exige des appels émis.
- **Coût réel** :
  - modifier l'outillage de campagne, avec revue SECURITY ;
  - un drapeau de plus dans un profil Alpha ;
  - une sortie de campagne qui change (motif de journal), ce qui touche les comparaisons entre campagnes.
- **Moment juste** : la mission qui prépare **K-2** (passage en `reel`). Le profil `eval` y recevra `debrief_v04`, avec des scénarios synthétiques de débrief (D-1, D-2, CONT-7), sous une seule revue SECURITY.
  - Si ZEUS veut mesurer plus tôt le taux de décision `debrief` sur des messages réels de campagne (faux positifs de D-1 et D-2), l'ajout est **sans risque sur les appels** et peut se faire dans la prochaine mission d'outillage déjà prévue. C'est une option de ZEUS, pas une recommandation.

---

## 7. Récapitulatif des précisions de contrat (à intégrer dans `CONTRAT_DEBRIEF_v1_2.md`)

| N° | Endroit | Précision | Origine |
|---|---|---|---|
| P-A1 | v1 §5, ligne `n_selection.js` | `auj` dérivé de `t0` sans horloge ; `null` sans `t0` | E-1 |
| P-A2 | v1 §2.5, TD-11 T4, §6 CONT-2 | Le débrief suit la cible de « (base) » ; « date gardée » seulement si « (base) » rappelle la carte | E-2 |
| P-A3 | v1 §8 | Nouvelle limite **L-7** (carte gardée non dernière + « débrief de ») ; correction ENG-06 **ouverte** | E-2 |
| P-A4 | v1 §1, §3.3, §5 [I] (b) ; v1.1 §B6 | Rejet de `debrief.*` en complément : schéma et adaptateur gelés, pas « Complément ? » | E-5 |
| P-A5 | v1 §3.4 | Sens du `motif` (première ligne applicable) ; option `@2` **ouverte** | E-6 |
| P-A6 | v1 TD-2, ENG-08 T-2, v1.1 CA-10 | Lecture « logique dans 2 nœuds ; `drapeaux.js` et libellés de version admis ailleurs » ; E-3 accepté | T-2, E-3 |
| P-A7 | v1 CA-6 | Le nom `RAPPORT_ENG-05A.md` est accepté pour `RAPPORT_ENG-05.md` (partie A) | constat |

**Aucun arbitrage de Kris n'est requis par ces confirmations.** Les points de Kris restent ceux de la v1.1 (K-2, K-4, K-5, K-6).
