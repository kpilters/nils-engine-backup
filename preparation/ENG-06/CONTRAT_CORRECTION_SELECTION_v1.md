# ENG-06 — Contrat de correction de la sélection (F-1 et `L.dispos`), candidat v0.4.1

- **Version** : v1, 30/11/2026. **Auteur** : ATHÉNA. **Cadre** : GO 3 (D-070), mandat de ZEUS du 30/11/2026, constats de D-073.
- **Statut** : contrat de développement, **non gelé**. Il ne modifie aucun contrat gelé. Le §6 propose une ligne d'avenant, que Kris arbitre.
- **Statuts** : [V] lu par ATHÉNA dans le dépôt (lignes citées) ; [D] déclaré par une source ; [I] inconnu. ATHÉNA n'a exécuté **aucun** code ni test.
- **Abréviations** : **CS** = extrait `docs/reference/patrimoine/integration_mnemo_e1/v2/E2_2/CONDUCTEUR_28-11/comprendre_et_selectionner_v0_1_8_extrait_du_workflow.js` ; **GEL** = `engine/conducteur/CONDUCTEUR_28-11/GEL_C5_v0_1_1/export_conducteur_crSYXfMwpLb9zhEN_ea0847e1.json` (`792622d8…`) ; **CAND** = `engine/conducteur/V04_28-11/candidat/workflow_conducteur_v0_4_0_cand.json` ; **V04_1** = `engine/conducteur/V04_1/`.

---

## 1. Les deux défauts sont confirmés sur le code [V]

Les deux lignes sont **identiques** dans CS, dans GEL (l. 625, `jsCode` du nœud) et dans CAND (l. 121).

**F-1 : la reprise d'exercice ignore le secteur nommé.**
- CS l. 133 : `exServis` contient les faits `eos_exercice_<secteur>`, où le secteur vaut `putting`, `petit_jeu` ou `autre` (posés par « Sortie », CAND l. 280).
- CS l. 134 : `surExercice` vaut vrai dès qu'on trouve « l'exercice », « cet exercice », « l'exo », « combien de fois », « répétitions », « séries », « le refaire » ou « je le fais ».
- CS l. 135 : `exServis.find(f => sect && f.cle === 'eos_exercice_' + sect[1]) || exServis[exServis.length - 1]`. Quand le message nomme un secteur dont aucun exercice n'a été servi, le code reprend **le dernier exercice servi**, quel que soit son secteur.
- CS l. 139 : l'appel est `eos.consulter` avec les paramètres de cet exercice et la justification `suite : exercice …`.
- CS l. 181 : comme `exSuivi` est vrai, la branche normale l. 182-183, qui aurait appelé `eos.consulter {symptome: 'PJ-11'}`, est sautée.
- SYNTH-CONT-08-04 en donne la trace : putting servi, puis « Montre moi l'exercice de bunker » (`sect` = `petit_jeu` / `PJ-11`), ce qui donne `eos.consulter {symptome: 'PUT-00'}`.
- **Variante du même défaut, non testée** : la clé est le **secteur**, pas le symptôme. Si un exercice `PJ-17` (chip gratté) a été servi, « l'exercice de bunker » (`PJ-11`, même secteur) reprend `PJ-17`.

**`L.dispos` : deux alternatives sont mortes.**
- CS l. 9 : le texte normalisé `n` n'a jamais deux espaces de suite (`replace(/\s+/g, ' ')`).
- CS l. 31 : `/ (je peux|dispo|disponible|libre|je joue|j ai le|le |les ) /`. Les alternatives `le ` et `les `, suivies de l'espace du motif, exigent un double espace. Elles ne correspondent donc **jamais**.
- CS l. 54 : la préférence `disponibilites` n'est posée que si `L.dispos` est vrai. « je travaille le putting le mardi » ne la pose donc pas.
- **Effet de bord à ne pas reproduire** : à la lettre, l'intention d'origine (« le » n'importe où dans le message, avec un jour) poserait des disponibilités sur presque tout message qui contient un jour, par exemple « ma compète est le samedi ». L'intention exacte des auteurs est [I].

---

## 2. Règles attendues (complètent R-8 et R-5 de `preparation/ENG-03/SPEC_CONTINUITE_v0_4.md`)

Elles s'appliquent **seulement** si le drapeau `selection_v04` est allumé (§3). Drapeau éteint, R-8 et R-5 restent ceux de la v0.3.2.

### R-8.1 (correction S-1). Reprise d'un exercice servi quand le message nomme un secteur ou un exercice

**Champ d'application.** La règle vaut seulement si la reprise de CS l. 135 a eu lieu. Elle n'a pas lieu dans deux cas :
- un diagnostic EOS ouvert a été poursuivi ou relancé (`suiteEos` ou `relanceEos`). R-8 s'applique alors inchangé, et la priorité du diagnostic est conservée ;
- le message est une suite, une clôture ou un refus.

**Notation** :
- `sec` et `sym` désignent le secteur et le symptôme lus dans **le message du tour** (`lecture_code.secteur` et `lecture_code.symptome`, CS l. 223) ;
- `gen(sec)` désigne le code générique du secteur : `PUT-00` pour putting, `PJ-00` pour petit jeu (CS l. 80, 84).

| # | Message | État | Décision |
|---|---|---|---|
| a | ne nomme aucun secteur (`sec = null`) | au moins un exercice servi | **reprise du dernier exercice servi**, mêmes paramètres (inchangé) |
| b | nomme `sec` | `eos_exercice_<sec>` existe, et son `parametres.symptome` est nul, ou égal à `sym`, ou `sym = gen(sec)` | **reprise de l'exercice de ce secteur** (inchangé) |
| c | nomme `sec` | aucun `eos_exercice_<sec>` (**F-1**) | **pas de reprise**. Nouvelle demande : `eos.consulter { intention: 'sentrainer', symptome: sym, index }` |
| d | nomme un exercice précis `sym ≠ gen(sec)` | `eos_exercice_<sec>` existe avec un autre symptôme non nul (variante de F-1) | **pas de reprise**. Même nouvelle demande qu'en c |

**Précisions** :
- En c et d, `index` reprend la valeur de l'appel remplacé (`fait('index') ?? null`, CS l. 139). La justification vaut `'message : exercice ' + sec`, comme en CS l. 183.
- L'appel remplacé et le nouvel appel occupent **la même position** dans `appels`. Aucun autre appel, refus ou opération ne change. Le thème (`eos`), le sujet et le registre sont donc inchangés.
- **Hors règle (limite assumée)** : un domaine nommé hors des secteurs EOS (driver, fers, CS l. 87) n'a pas de `sec`, et le cas a s'applique. Rien n'est changé là-dessus.

### R-5.1 (correction S-2). Disponibilités introduites par un article

**Conditions.** Si `L.dispos` (CS l. 31) est **faux**, la préférence `disponibilites` est **aussi** posée quand les quatre conditions suivantes sont réunies sur `n` :
- (i) le message contient un jour : `/ (lundi|mardi|mercredi|jeudi|vendredi|samedi|dimanche)s? /` ;
- (ii) ce jour est introduit par un article : `/ (le|les|tous les|chaque) (lundi|…|dimanche)s? /` ;
- (iii) le message ne parle pas d'une épreuve : il ne contient ni `/ (compet|compete|competition|tournoi|grand prix| gp |epreuve|calendrier|inscri\w*) /` ni un jour suivi d'un nombre (`/ (lundi|…|dimanche)s? \d/`) ;
- (iv) aucune négation ne porte sur un jour : pas de `/ (pas|sauf|jamais|plus) (le|les) (lundi|…|dimanche)/`.

**Valeur posée.** Les jours retenus sont ceux de CS l. 54 (`n.includes(' ' + jour)`). L'opération ajoutée en fin de `ops_code` est `{ op: 'preference', cle: 'disponibilites', valeur: [jours] }`. Elle n'est jamais ajoutée en double si une telle opération existe déjà dans le tour.

**Portée volontairement limitée.** S-2 corrige l'**extraction de la préférence** (R-5). Elle ne modifie ni `lecture_code.L.dispos`, ni le registre (CS l. 201), ni la branche EOS du secteur prioritaire (CS l. 187). Élargir ces effets changerait la sélection et la rédaction bien au-delà du défaut constaté.

---

## 3. Où corriger : voie retenue

**Rejeté : modifier « Comprendre et sélectionner ».** Le nœud est gelé, avec un code identique exigé par V-0 (contrat v0.4 l. 222, tests V04 l. 43-55). Le modifier romprait V-0 et l'empreinte `792622d8…` du code source du candidat.

**Rejeté : corriger dans « v0.4 Aiguillage »** ou dans tout nœud placé en aval. Les nœuds gelés en aval relisent la sélection **par son nom** : `$('Comprendre et sélectionner').first().json` apparaît dans CAND l. 198, 235, 280, 293, 402, 447, 484, 497, 510, 664, 749, 801, 814 et 899 [V]. Une correction faite plus loin ne serait jamais vue.

**Retenu : renommage, puis nœud v0.4 qui prend le nom, derrière le drapeau `selection_v04`, éteint par défaut.** C'est le procédé déjà employé pour « Préparer la rédaction » (notice V04 §1 ; tests V04 l. 36, 57-67).
1. Le nœud gelé est renommé **« Comprendre et sélectionner (base) »**. Son code, son `id` et ses paramètres restent identiques.
2. Un nouveau nœud Code, nommé **« Comprendre et sélectionner »**, est inséré entre « (base) » et « v0.4 Aiguillage ». Tous les lecteurs en aval voient ainsi la sélection corrigée, sans qu'une ligne de leur code change.
3. Le nouveau nœud rend `items` **tel quel** dans les cas suivants : `v04` absent, `v04.v ≠ 2`, drapeaux en erreur (le refus reste décidé par « v0.4 Aiguillage »), ou `selection_v04` différent de `true`. Sinon, il applique S-1 et S-2.

**Effet sur V-0.**
- **Hors ligne**, drapeau éteint : code gelé identique (45 empreintes) et nouveau nœud transparent, avec une sortie identique à l'entrée sur les 187 tours. V-0 est **tenu**.
- **En ligne** : le nœud ajouté ne fait aucun appel de modèle. Les jetons et le nombre d'appels sont inchangés.
- Le nombre de nœuds passe de 50 à **51**. Deux renommages au lieu d'un.

**Effet sur l'empreinte.**
- Le candidat v0.4.1 a une **nouvelle** empreinte, inconnue à ce jour, à consigner au manifeste.
- `V04_28-11` et `daf83f8b…` restent intacts.
- La variante du script de reproduction est la même que pour ENG-02 : un seul avis SECURITY (D-069).

**Compatibilité avec ENG-02.** Les deux missions partagent le même dossier `V04_1`, la même version `nils.conducteur@0.4.1-cand` et le même fichier `workflow_conducteur_v0_4_1_cand.json`. Les nœuds et drapeaux touchés sont distincts (`controle_contexte` touche « Préparer la rédaction », `selection_v04` touche « Comprendre et sélectionner ») ; seuls `drapeaux.js`, `n_validation.js`, l'assembleur et les tests sont partagés. Ordre proposé : ENG-02 d'abord, puis ENG-06 sur la même branche. ENG-06 ne dépend pas d'AV-1 E-2 : si Kris retient l'option A de P-3, ENG-06 seul produit v0.4.1.

**Conséquences pour ENG-02.**
- Son CA-3, « 5 nœuds ajoutés », devient **6**.
- La liste fermée des drapeaux compte les deux ajouts.
- `VERSION_DRAPEAUX` passe à `@2` une seule fois si les deux missions sont livrées ensemble, sinon au numéro suivant.

---

## 4. Contrat de développement (DEVOS)

**Lieu** : `engine/conducteur/V04_1/`, sur une branche. `V04_28-11` n'est pas touché.

| Fichier | Changement |
|---|---|
| `src/drapeaux.js` | ajouter `selection_v04` à `DRAPEAUX` (non réservé au banc) |
| `src/selection_v04.js` (**nouveau**, pur, CommonJS, sans dépendance) | `VERSION_SELECTION = 'nils.v04.selection@1'`. `corrigerSelection(x)` prend la sortie de « (base) » et rend `{ json, corrections }`, avec `corrections` = `[{ regle: 'S-1', avant: { capacite, symptome }, apres: { capacite, symptome } } \| { regle: 'S-2', op: 'preference', cle: 'disponibilites' }]`. Normalisation de `n` recopiée **à l'identique** de CS l. 9, et citée. L'appel repris est identifié par `capacite === 'eos.consulter'` et une justification qui commence par `'suite : exercice '`, produite seulement par CS l. 139. `x.lecture_code.erreur` ou `x.valide === false` : rien n'est fait. Ne modifie jamais `x` en place |
| `src/noeuds/n_selection.js` (**nouveau**) | lit `$('Appel du conducteur')` et `lireDrapeaux`. Rend `$input.all()` tel quel dans les cas du §3, point 3. Sinon, rend `[{ json: corrigerSelection(x).json }]`. **N'ajoute aucune clé** au json (pas de trace dans le flux) |
| `src/noeuds/n_validation.js` | si `selection_v04` est actif, ajouter `traces.v04.selection = { version, corrections }`, recalculé sur `$('Comprendre et sélectionner (base)')`. **Aucun texte de message, aucun jour, aucune valeur.** Absent sinon |
| `build/assembler_candidat.js` | renommer le nœud gelé en « (base) » ; insérer « Comprendre et sélectionner » (module `selection_v04.js`) entre « (base) » et « v0.4 Aiguillage » ; nom et fichier v0.4.1 (communs avec ENG-02) |
| `tests/run_tests_hors_ligne.js` | `AJOUTS` reçoit le nouveau nœud ; `RENOMME` reçoit « Comprendre et sélectionner » → « (base) » ; le court-circuit des connexions et les tests du §4.1 |
| `MANIFESTE_SHA256_v0_4_1_cand.txt`, `LISEZMOI` | régénérés ; le LISEZMOI renvoie au présent contrat |

**[I] à lever par DEVOS, sans rien deviner** :
- aucun code gelé ne lit « Comprendre et sélectionner » **avant** le nouveau nœud. Liste à établir sur CAND ;
- `banc_aig.js` et les tests V-0 exécutent la chaîne **du GEL**, où le nom n'a pas changé. Vérifier qu'aucun test ne lit la chaîne du candidat par l'ancien nom.

En cas de divergence, DEVOS s'arrête et le signale à ATHÉNA par ZEUS.

### 4.1 Tests à ajouter (hors ligne, fixtures synthétiques, sortie réelle du code de « (base) » exécuté par `banc_aig`)

**V-0 et structure**

| N° | Test |
|---|---|
| T-1 | **V-0** : le nouveau nœud rend sa sortie égale à son entrée sur les 187 tours gelés, pour les 4 variantes existantes et pour `selection_v04: false` explicite |
| T-2 | **Structure** : 45 codes gelés identiques, renommage compris ; exactement les nœuds ajoutés attendus ; connexions gelées retrouvées après court-circuit et annulation des 2 renommages |

**S-1 et R-8.1**

| N° | Test |
|---|---|
| T-3 | **Non-régression SYNTH-CONT-08-04**. État : `faits = [{ cle: 'eos_exercice_putting', valeur: { id, nom, parametres: { intention: 'sentrainer', symptome: 'PUT-00', causes: null, questions_posees: [] } } }]`. Message : « Montre moi l'exercice de bunker ». Drapeau **éteint** : l'appel reste `PUT-00` (défaut reproduit, preuve de V-0). Drapeau **allumé** : un seul `eos.consulter`, `{ intention: 'sentrainer', symptome: 'PJ-11', index: null }`, et aucun `PUT-00` |
| T-4 | **R-8.1 b** : putting servi, « Montre moi l'exercice de putting ». Sortie allumée = sortie de « (base) » |
| T-5 | **R-8.1 a** : putting servi, « Combien de répétitions pour l'exercice ? ». Sortie identique à « (base) » |
| T-6 | **R-8.1 d et b** : `PJ-17` servi, puis « l'exercice de bunker » donne `PJ-11`. `PJ-11` servi, puis « l'exercice de bunker » donne une reprise. `PJ-17` servi, puis « l'exercice de chip » (`PJ-00`) donne une reprise |
| T-7 | **Priorité du diagnostic** : question `eos_diagnostic` ouverte et exercice servi, réponse appariée, puis relance. Sortie allumée = « (base) » |
| T-8 | **Refus** : « pas d'exercice de bunker » ; refus global `refus-exercice` actif avec un exercice servi. Sortie allumée = « (base) » |

**S-2 et R-5.1**

| N° | Test |
|---|---|
| T-9 | **Positifs** : « je travaille le putting le mardi » donne `['mardi']` ; « les samedis je m'entraîne au practice » donne `['samedi']` |
| T-10 | **Négatifs** : « ma compète est le samedi » ; « pas le mardi » ; « le samedi 12 » ; message sans jour. Aucune opération ajoutée. « je suis dispo le mardi » (déjà vrai en v0.3.2) : **une seule** opération `disponibilites` |

**Non-régression, drapeaux et traces**

| N° | Test |
|---|---|
| T-11 | **Non-régression, drapeau allumé, sur les 187 tours** : toute différence avec « (base) » est expliquée par une correction S-1 ou S-2 rapportée, et ne porte que sur `appels` (S-1) ou `ops_code` (S-2). `lecture_code`, `refuses`, `sujet_id` et les autres opérations sont identiques. Le nombre de tours modifiés est **publié** par règle |
| T-12 | **Drapeaux** : `selection_v04: 'oui'` donne `appel_invalide`. Drapeau inconnu avec `selection_v04: true` : aucune correction, refus terminal inchangé |
| T-13 | **Trace** : `traces.v04.selection` présente si et seulement si le drapeau est allumé ; aucun extrait du message ni nom de jour (recherche sur la fixture) |
| T-14 | **Réversibilité** : allumé puis éteint, on retrouve la sortie de « (base) » |
| T-15 | `selection_v04.js` et `n_selection.js` n'utilisent ni `$env`, ni `$now`, ni données statiques, ni réseau (test V04 l. 70 étendu) |

### 4.2 Critères d'acceptation (hors ligne, Node de référence `780f44f2…`)

- **CA-1** : les tests historiques passent dans `V04_1` (97, plus ceux d'ENG-02 s'il est livré). Le seul diff admis sur les tests existants porte sur les libellés de version, `AJOUTS`, `RENOMME` et le court-circuit des connexions. Le diff est fourni.
- **CA-2** : T-1 à T-15 passent. Total = historique + n, 0 échec, 0 ignoré.
- **CA-3** : l'export gelé `792622d8…` est inchangé. Les 45 codes gelés sont identiques. Le candidat contient 51 nœuds.
- **CA-4** : l'assemblage est reproductible. Deux assemblages donnent la même empreinte v0.4.1, consignée au manifeste.
- **CA-5** : `V04_28-11` n'est pas modifié. Le script en vigueur rend toujours 97/97 et `daf83f8b…`.
- **CA-6** : EX-3 v2 vaut 0 sur le nouveau code.
- **CA-7** : T-11 est publié, avec la liste des identifiants de tours modifiés et la règle de chacun.

**Acceptation fonctionnelle (QUALYS, hors CA de DEVOS)** : rejeu **complet** de la couche ouverte CONT sur v0.4.1 avec `selection_v04` allumé. SYNTH-CONT-08-04 doit passer et les 48 cas déjà passés ne doivent pas régresser. Le rejeu se fait aussi drapeau éteint (résultat v0.4.0 attendu). Prérequis : `qualification/nrleg_cont/harnais_cont.js` est figé sur `V04_28-11` et sur le nom « Comprendre et sélectionner » (l. 32-33, 53, 157). QUALYS doit l'adapter au chemin v0.4.1, au renommage et au passage des drapeaux. La manière dont il transmet `v04` est [I].

**Hors périmètre** :
- toute modification d'un nœud gelé ou de l'export gelé ;
- l'élargissement de `L.dispos` au registre et à EOS ;
- les domaines hors EOS (driver, fers) ;
- EC-3 (`debrief`) et EC-4 (`date_ref`) ;
- l'import n8n et tout appel payant ;
- la mise à jour du fichier SPEC (R-8.1 et R-5.1 y seront reportées à sa prochaine version).

---

## 5. Dépendances

- **ENG-02** : même candidat. Ordre et fusion décidés par ZEUS (§3).
- **SECURITY** : variante du script de reproduction pour v0.4.1, commune avec ENG-02 (D-069).
- **QUALYS** : adaptation du harnais CONT, puis rejeu complet.
- **Kris** : gel de la ligne d'avenant du §6 avant tout usage de `selection_v04` hors banc.

---

## 6. Proposition d'avenant et points à trancher par Kris

**Ligne d'avenant proposée**, à joindre à AV-1, R1, ligne `drapeaux` (contrat v0.4 §2 l. 45) : ajouter **`selection_v04`** à la liste fermée, avec cet effet :

> « corrections de sélection S-1 (R-8.1) et S-2 (R-5.1), réalisées par un nœud v0.4 qui prend le nom de « Comprendre et sélectionner », le nœud gelé étant renommé « (base) » avec un code identique ; éteint : V-0 inchangé ».

**Points à trancher** :
- **K-1** : adopter `selection_v04` dans la liste fermée des drapeaux, avec la ligne ci-dessus (contrat gelé, liste fermée). *Recommandé : oui.* Tant que ce point n'est pas tranché, il reste **ouvert** : le développement et le banc hors ligne sont possibles sous GO 3, mais l'usage hors banc ne l'est pas.
- **K-2** : allumer `selection_v04` par défaut dans les appels de l'Alpha en recette, une fois le rejeu QUALYS conforme. *Recommandé : oui*, car F-1 est un défaut visible par un joueur. **Ouvert.**

Les choix de R-8.1 (granularité par symptôme, code générique) et de R-5.1 (motifs, exclusions) sont des choix d'ATHÉNA dans le cadre de GO 3. Ils sont révisables sans arbitrage, sur constat de QUALYS.
