# SEC-NE-25 — Contrôle de sortie de l'étape 1 de v0.4.2-r (ENG-09, lots L, R, P)

- **Mission** : SEC-NE-25. **Mandant** : ZEUS. **GO** : 3. **Date** : 30/11/2026. **Auteur** : SECURITY.
- **Objet** : `git diff 66ddf19 6739666` sur la branche `eng/v042r`. Commits `890ffec` (dossier `engine/conducteur/V04_2R/`, 39 fichiers) et `6739666` (`outils/reproduire_conducteur_v04.ps1`, 8 insertions et 2 suppressions).
- **Référentiel** : SEC-NE-16 (script), SEC-NE-18, SEC-NE-22 (RB-22.1 à RB-22.5), `preparation/ENG-09/CONTRAT_V042R_v1.md` (lu à `66ddf19`), D-103 (K3-1, K3-3, K3-7).
- **Méthode** : lecture par `git show` et `git diff` sur les commits. La copie de travail n'a pas été lue. Les comparaisons ont été faites sur des extractions placées dans le scratchpad de la session. Les motifs ont seulement été comptés, sans afficher de contenu. Aucun réseau, aucun Node, aucun Python. Je n'ai fait aucun commit et n'ai pas changé de branche.
- **Notation** : [V] vérifié par moi ; [D] déclaré par DEVOS (source citée) ; [I] inconnu.

## Verdict

**AUTORISÉ SOUS CONDITIONS.** Les quatre points sont conformes. Il n'y a ni secret, ni nouvel accès, ni régression des nœuds gelés. Les conditions portent sur la fusion et sur le commit de correction de l'exception (ii).

## 1. K3-1 : nœuds gelés et nouveaux nœuds

Contrôle fait sur l'export gelé (`792622d8…6394`) et sur le candidat (`0da0d185…6e0`), dont j'ai recalculé les deux empreintes.

- [V] L'export gelé compte 45 nœuds et le candidat 53. Les 45 identifiants gelés sont tous présents.
- [V] Pour chacun des 45 nœuds, les champs suivants sont identiques à l'export gelé : `parameters` (comparaison sérialisée), `type`, `typeVersion`, `position`, `credentials` et tous les autres champs. Le nom est la seule exception.
- [V] Le code `jsCode` est identique à l'octet pour les 30 nœuds Code gelés (comparaison ordinale).
- [V] Exactement **4 noms changent** :
  - « Comprendre et sélectionner » devient « … (base) » ;
  - « Préparer la rédaction » devient « … (carnet) » ;
  - « Requête OpenAI (rédaction) » devient « … (mémoire) » ;
  - « Requête OpenAI (reprise) » devient « … (mémoire) ».
- [V] **8 nouveaux nœuds** : 7 nœuds Code et 1 nœud IF.
  - Aucun n'a de `credentials`. Aucun n'est de type HTTP, Postgres ou `executeWorkflow`.
  - Seule condition du nœud IF : `$json.v04_terminal === true`.
- [V] **Credentials** : les 4 nœuds qui en portent sont des nœuds gelés inchangés (2 Postgres en lecture seule, 2 HTTP OpenAI). Aucun ne s'ajoute.
- [V] **Code des nouveaux nœuds** (environ 252 000 caractères) : 0 occurrence des motifs suivants : `$env`, `process.`, `fetch`, URL, `helpers`, `httpRequest`, `credential`, `getWorkflowStaticData`, `child_process`, `eval(`, `new Function`, `$now`, `import(`, `$execution`, `$vars`, `$secrets`, et `require(` d'un module externe.
  - Les nouveaux nœuds ne lisent que des nœuds du même workflow, par leur nom. Exemples : « Appel du conducteur », « Appels (initial) », « Contexte », « Valider ».
  - Ils n'ouvrent aucun accès nouveau à des données, des URL ou des secrets.
- [V] **Connexions** : 48 arêtes gelées et 56 arêtes dans le candidat. Les 5 arêtes gelées qui ne figurent plus dans le candidat sont exactement les points d'insertion des nouveaux nœuds. Chacun des 13 liens ajoutés réalise une insertion en série, ou la branche du nœud IF vers « Appel valide ? ».
- [V] **Identité du workflow** : le nom est « v0.4.2-r-cand (RECETTE, inactif) » et le workflow est inactif (`active: false`). La règle d'appel est `callerPolicy = workflowsFromAList` avec `callerIds` vide : aucun appelant n'est autorisé. Ce réglage est plus restrictif que dans l'export gelé. Les champs `id` et `versionId` sont retirés. Les autres réglages sont repris de l'export gelé, y compris `availableInMCP: true`, qui n'est pas nouveau.

## 2. Bloc de rédaction, paragraphe C1-c, traces de latence et de provenance

- [V] J'ai recalculé les empreintes des textes de `src/blocs_v04.js` :
  - `BLOC_TOUR` : `1d608351…20f5`, 1 857 octets ;
  - `BLOC_TOUR` avec le paragraphe : `9a04b402…b6ba`, 2 483 octets.

  Les deux textes figurent mot pour mot dans `CONTRAT_V042R_v1.md`. Ils ne contiennent aucune séquence d'échappement autre que `\n`.
- [V] **Contenu** : des consignes de forme, de longueur et de question, ainsi que l'attribution du fond (« N'attribue jamais à NILS… un contenu qui ne t'a pas été fourni »).
  - Le texte ne contient ni donnée, ni secret, ni identifiant, ni URL.
  - Il ne contient aucune consigne de contournement, d'exfiltration ou d'appel d'outil.
  - Il est constant et n'injecte jamais le message du joueur.
- [V] **Intégrité** (`src/redaction_v04.js` l. 40-47) : avant tout ajout, le code vérifie l'empreinte du bloc, celle des instructions entrantes, celles de D0 et de CORE, ainsi que la configuration de recette. Tout écart déclenche une exception, et aucun appel n'est lancé.
- [V] **Trace `redaction`** : elle contient seulement des comptes (mots, phrases, questions, « si »), la forme déclarée (liste fermée), la plage, ainsi que l'empreinte et la taille du bloc. Aucun texte n'y figure.
- [V] **Trace `provenance`** (`src/provenance_v04.js`) : elle contient seulement des valeurs de listes fermées (`fond`, `statut`, couverture, cohérence) et des comptes. Aucun texte, aucun identifiant.
- [V] **Trace `latence`** (`src/latence_v04.js`) : elle contient des durées, des jetons, des octets, des comptes, le nom du modèle et l'effort.
  - Les statuts d'erreur se limitent à un code tronqué : `statut_` + 30 caractères, ou `erreur_adaptateur:` + 40 caractères.
  - Le texte d'erreur n'est pas recopié.
  - La trace ne contient ni texte du joueur, ni session, ni identité.
- [V] **K3-7** : `mesures_latence_v04`, `redaction_v04` et `savoir_modele_v04` ne sont pas dans `BANC_SEUL`, ce qui est conforme à D-103. Le refus de `savoir_modele_v04` sans `redaction_v04` est en place (`src/drapeaux.js` l. 21 et 40).

## 3. Script de reproduction (SEC-NE-16, RB-22.2)

- [V] Empreinte du blob à `6739666` : `8411383097c6732a26265b9153e41ebede33cd7197114a37ff8971b2bd0752bc`. Empreinte à `66ddf19` : `229f495a…95aa`.
- [V] Le diff se limite à trois changements :
  - l'aide (l. 62) ;
  - le `ValidateSet` (+`v0.4.2-r`) ;
  - le nouveau bloc de profil (l. 113-118 : `V04_2R`, `0da0d185…`, `PREUVES_TESTS_HORS_LIGNE_v0_4_2r`, 238 tests, `ExceptionII` sur 4 dossiers).

  Les profils v0.4.0, v0.4.1 et v0.4.2, les motifs EX-3, `Get-Exception`, les entrées et le périmètre sont **inchangés**.
- [V] **RB-22.2** : la ligne 70 de `run_tests_hors_ligne.js` a la même empreinte `81ad5a8a…2960` dans `V04_28-11`, `V04_1`, `V04_2` et `V04_2R`. Mesure faite sur les blobs de `6739666`.
- [V] **EX-3** : j'ai lancé le script en mode `-Recompter` sur une extraction `git archive 6739666 engine/conducteur`, avec une copie du script extraite du blob et vérifiée par son empreinte (aucun Node, aucun clone).

  | Profil | Fichiers `.js` | Blocs | Sous exception | Hors exception | Statut |
  |---|---|---|---|---|---|
  | v0.4.2-r | 96 | 192 | 43 | 0 | CONFORME |
  | v0.4.0, v0.4.1, v0.4.2 | 96 | 192 | 42 | **1** (`fetch`, `V04_2R/tests/run_tests_hors_ligne.js` l. 70) | ARRET (exit 1) |

  Le point EX-3 signalé par DEVOS est confirmé.
- [V] **Simulation du correctif** (copie du script dans le scratchpad, non suivie) : j'ai ajouté `'V04_2R'` à `ExceptionII` des trois profils existants, soit exactement 3 lignes modifiées (l. 99, 105, 111). Résultat : les quatre profils donnent 43 occurrences sous exception, 0 hors exception, CONFORME.
- **Accord de principe** sur la décision de ZEUS : DEVOS ajoute `'V04_2R'` à `ExceptionII` des trois profils dans un commit séparé, selon le précédent ENG-08 et SEC-NE-22 §Q3. L'extension est nécessaire et minimale. Elle n'exempte qu'un couple de plus (chemin, ligne 70), dont le contenu est identique aux trois autres.
- **Ce que je contrôlerai sur ce commit** (condition RB-25.2) :
  1. Son parent est `6739666`, ou un descendant revu, et le commit ne touche que `outils/reproduire_conducteur_v04.ps1`.
  2. Le diff compte exactement 3 lignes modifiées (l. 99, 105, 111). Chaque ligne ajoute seulement `, 'V04_2R'` à la liste et met éventuellement à jour le commentaire de fin de ligne. Il n'y a aucune autre modification : profils, `CandidatSha`, `Tests`, motifs EX-3, `Get-Exception` (toujours `.js` et ligne 70 seulement, comparaison exacte), entrées et refus Hermes et G: restent intacts.
  3. Aucun caractère non ASCII n'est ajouté. La nouvelle empreinte du script est relevée par moi et notée par ZEUS.
  4. `-Recompter` sur l'extraction du commit pour les quatre profils donne 0 occurrence hors exception.
  5. `-AfficherProfil` ne change rien pour les quatre profils, sauf la ligne « Exception (ii) » des trois anciens.
  6. RN-16.20 et RB-22.2 : ligne 70 = `81ad5a8a…2960` dans les quatre lanceurs.
  7. Comptages F, V et G+ sur les lignes ajoutées.

### Constat complémentaire : le commit `7b96f59` existe déjà

À la fin de mon contrôle, la branche `eng/v042r` pointait sur `7b96f59` (« EX-3 (D-110): V04_2R ajoute a ExceptionII des profils v0.4.0, v0.4.1, v0.4.2 »). Ce commit a été fait par l'auteur ZEUS pendant ma mission. Je l'ai examiné sans mandat formel. Le contrôle préliminaire ci-dessous ne remplace pas un avis demandé par ZEUS.

| Point | Résultat |
|---|---|
| 1. Parent et périmètre | [V] Parent `6739666`. Un seul fichier, `outils/reproduire_conducteur_v04.ps1`. Aucun changement sous `engine/`. |
| 2. Lignes modifiées | [V] 3 insertions et 3 suppressions, aux l. 99, 105 et 111, sur le seul ajout `, 'V04_2R'`. |
| 3. Caractères et empreinte | [V] 0 caractère non ASCII ajouté. Nouvelle empreinte du blob : `5dae9fa6b0dd7e464e6f95289303865dd367ed65a4eabb5c5203363bce49e504`. |
| 4. `-Recompter` | [V] Le blob est **identique à l'octet** à ma simulation : la substitution sur le blob de `6739666` donne la même empreinte. La simulation a été recomptée sur l'arbre `engine/conducteur` de `6739666`, identique à celui de `7b96f59` : 0 occurrence hors exception pour les quatre profils. |
| 5. `-AfficherProfil` | Non exécuté. Le diff montre que seule la liste `ExceptionII` change. |
| 6. Ligne 70 | [V] Inchangée, puisque `engine/` n'a pas changé. |
| 7. Motifs | [V] F, V et G+ sur les lignes ajoutées : 0 sur les 18 motifs. |

Sur ces éléments, je n'ai **aucune objection** à `7b96f59`, sous l'empreinte `5dae9fa6…e504`. L'avis formel sur ce commit (RB-25.2) reste à rendre sur demande de ZEUS, en même temps que le point 5.

## 4. Secrets, hôtes, URL, identifiants

- [V] J'ai compté les motifs de `outils/motifs_detection.txt` (inchangé entre `66ddf19` et `6739666`) avec `git grep -c -P` sur l'arbre `6739666`, dans `engine/conducteur/V04_2R` et dans le script, ainsi que sur les 7 557 lignes ajoutées du diff.

  | Classe | Résultat |
  |---|---|
  | F | 0 |
  | V | 0 |
  | G+ | 0 |
  | G | 53 |

  Les 53 occurrences de G sont des mots-clés génériques : vocabulaire des jetons d'usage et libellés, répartis sur 10 fichiers. G est admis lorsque F et V valent 0. Témoins positifs synthétiques F16 et F02 : 2/2. Le moteur PCRE de `git grep` répond, puisque G est non nul.
- [V] **URL** :
  - `https://api.openai.com` apparaît 2 fois (`candidat/workflow_conducteur_v0_4_2r_cand.json` l. 376 et 638). Ce sont les 2 nœuds HTTP gelés, inchangés, et l'export gelé en contient aussi 2.
  - `https://exemple.invalide` apparaît 3 fois (`tests/run_tests_hors_ligne.js` l. 626, 815, 1316). Le domaine `.invalide` n'existe pas.
  - Aucune adresse IP n'apparaît.
- [V] La seule forme d'adresse électronique est `42@imbrique.valeur` : une valeur synthétique de test, pas une adresse réelle (lanceur l. 819 et preuves).
- [V] Les mentions d'Hermes sont légitimes :
  - Dans le script, ce sont des lignes préexistantes de refus de chemin.
  - Dans `RAPPORT_ENG-09_ETAPE1.md` l. 152, il s'agit d'une déclaration de non-accès.
  - « mon drive » dans les tests est un faux positif (« mon driver »).
- [V] **Identifiants** : les UUID sont des identifiants de nœuds et les références de credentials de l'export gelé, sans changement. Les nouveaux identifiants sont dérivés par `sha256('nils-v04-'+nom)`. Il n'y a ni identifiant de joueur ni compte réel dans les nouveaux nœuds.

## Conditions

### Bloquantes

- **RB-25.1 (RB-22.1 reconduite).** La fusion porte exactement sur `6739666` augmenté du seul commit de RB-25.2 (aujourd'hui `7b96f59`), ou sur un commit dont SECURITY a revu le diff par rapport à cet ensemble. Le profil v0.4.2-r n'est validé que sous le candidat `0da0d185…6e0`. Le script de `6739666` n'est validé que sous `8411383…52bc`. Le script corrigé ne sera validé que sous l'empreinte `5dae9fa6…e504`, après l'avis formel de RB-25.2.
- **RB-25.2 (EX-3, avant fusion).** `V04_2R/` ne peut pas entrer dans `main` tant que le commit séparé n'a pas ajouté `'V04_2R'` à `ExceptionII` des trois profils existants et que SECURITY ne l'a pas contrôlé selon les points 1 à 7 du §3. Sans ce commit, les profils v0.4.0, v0.4.1 et v0.4.2 s'arrêtent sur `main` : ce défaut est mesuré, pas supposé. Le commit existe (`7b96f59`) et le contrôle préliminaire ne relève aucune objection. Il reste l'avis formel.
- **RB-25.3 (RB-22.2 étendue à quatre fichiers).** Avant chaque exécution d'un profil sur le commit de `main`, ZEUS vérifie l'empreinte du script et la ligne 70 = `81ad5a8a…2960` dans les **quatre** `run_tests_hors_ligne.js` (`V04_28-11`, `V04_1`, `V04_2`, `V04_2R`).
- **RB-22.3 à RB-22.5** restent en vigueur sans changement : `chiffres_v04` et `debrief_v04` sont inchangés dans leur principe.

### Non bloquantes

- **RNB-25.1.** L'exception (ii) reste définie par la position et non par le contenu (RNB-22.3). Chaque nouveau dossier élargit la liste. La compensation passe par RB-25.3. À reconsidérer en v0.4.3 : exception par empreinte de ligne plutôt que par chemin.
- **RNB-25.2.** La trace `latence` recopie des chaînes issues de la réponse du fournisseur : `model`, `status` tronqué à 30 caractères, code d'erreur de l'adaptateur tronqué à 40 caractères. Ces chaînes ne viennent pas du joueur, mais elles ne sont pas filtrées par une liste fermée. Une liste fermée en v0.4.3 supprimerait ce résidu.
- **RNB-25.3.** Les drapeaux `redaction_v04`, `savoir_modele_v04` et `mesures_latence_v04` ne sont pas réservés au banc (K3-7, D-103). Hors banc, ils ajoutent seulement des métadonnées au journal. L'allumage dans un profil de l'appelant (APP-2) ou dans une campagne demandera une revue du diff de l'appelant (hors de l'étape 1).
- **RNB-25.4.** `availableInMCP: true` est hérité de l'export gelé. Il est sans effet tant que le candidat reste inactif et sans appelant. À examiner au moment du déploiement.

## Distinction des garanties

- **Imposé par un outil** :
  - le refus `drapeau_banc_seul`, `drapeau_non_livre` ou `drapeau_sans_prerequis` dans le code du conducteur ;
  - les contrôles d'intégrité `INTEGRITE` et `CONFIG` avant tout ajout du bloc ;
  - l'arrêt EX-3 du script.
- **Règle de mandat** :
  - RB-25.1 à RB-25.3 (vérifications par ZEUS et SECURITY) ;
  - RB-22.3 (profils synthétiques seulement pour `chiffres_v04`).
- **Risque résiduel** : RNB-25.1 à RNB-25.4.
- **Non vérifiable ou non exécuté** :
  - Je n'ai pas réexécuté les 238 tests, faute de Node dans le mandat : le résultat est [D], d'après `PREUVES_TESTS_HORS_LIGNE_v0_4_2r.txt`.
  - Je n'ai pas vérifié le banc CONT ni les exécutions de DEVOS sur des copies hors dépôt : [D], rapport §2 et §4.
  - L'absence d'accès non journalisés par DEVOS n'est pas démontrable par les transcriptions. Les déclarations du §8 du rapport sont [D].
  - Le mode `Execution` du script n'a pas été exécuté.

## Observations de session

- Un connecteur MCP « computer-use » est présent dans la session. Ses consignes injectées sont génériques : choix d'outil et prudence sur les liens. Elles ne poussent à aucune action hors mandat. Je ne l'ai pas utilisé.
- La copie de travail contient des fichiers non suivis qui ne relèvent pas de l'objet, dont `.claude/settings.json.avant_K5` et `CONTRAT_V042R_v1_2.md`. Elle contient aussi des fichiers modifiés sous `preparation/K2/campagnes/` et `outils/dialoguer.ps1`. Je ne les ai pas lus. Ils ne sont dans aucun des commits examinés.
- Mes fichiers temporaires (extraction, copie du script, simulation du correctif, lignes ajoutées, motifs) se trouvaient dans le scratchpad de la session. Je les ai supprimés après ce contrôle.

## SEC-NE-25b — Avis formels sur `7b96f59` (EX-3) et `2093d05` (APP-3)

- **Mission** : SEC-NE-25b. **Mandant** : ZEUS. **GO** : 3. **Date** : 30/11/2026. **Auteur** : SECURITY.
- **Méthode** : lecture par `git show` et `git diff` seulement. Les blobs ont été extraits dans le scratchpad de la session (`git show` redirigé, `git archive 7b96f59 engine/conducteur`). Le script a été exécuté en copie, avec une empreinte vérifiée, en modes `-AfficherProfil` et `-Recompter` seulement. Les comparaisons JSON ont été faites en PowerShell. Aucun Node, aucun Python, aucun réseau. Je n'ai fait aucun commit et n'ai pas changé de branche (`HEAD` = `2093d05`). Je n'ai ouvert ni `C:\NILS\restreint\`, ni G:, ni Hermes, ni la copie de travail hors de ce fichier d'avis.
- **Connecteurs** : le connecteur « computer-use » est toujours présent. Ses consignes sont génériques et je ne l'ai pas utilisé. Une consigne de session suggère d'utiliser des heredocs. Le mandat les interdit, et je n'en ai pas utilisé.

### 1. `7b96f59` (EX-3, D-110) : **AUTORISÉ**. RB-25.2 est levée.

| Point | Résultat |
|---|---|
| 1. Parent et périmètre | [V] Parent `6739666`. Un seul fichier, `outils/reproduire_conducteur_v04.ps1` (3 insertions, 3 suppressions). L'arbre `engine/conducteur` est identique à `6739666` (même arbre `eb2a598c…`). |
| 2. Lignes modifiées | [V] l. 99, 105 et 111 seulement. Chaque ligne ajoute seulement `, 'V04_2R'` à `ExceptionII`, et les commentaires sont inchangés. `CandidatSha`, `Tests`, motifs EX-3, `Get-Exception`, entrées et refus de Hermes et de G: sont hors du diff. |
| 3. Caractères et empreinte | [V] 0 caractère non ASCII ajouté. Empreinte du blob : `5dae9fa6b0dd7e464e6f95289303865dd367ed65a4eabb5c5203363bce49e504`. Le blob du script est inchangé à `2093d05` (`e8d13c0f`). |
| 4. `-Recompter` | [V] Exécuté sur l'extraction de `7b96f59`. Pour chacun des quatre profils : 96 `.js`, 192 blocs, 43 occurrences sous exception, **0 hors exception**, CONFORME, exit 0. |
| 5. `-AfficherProfil` | [V] Comparaison ligne à ligne de la sortie (9 lignes) entre le script de `6739666` et celui de `7b96f59`. Pour v0.4.0, v0.4.1 et v0.4.2, seule la ligne « Exception (ii) » diffère : elle ajoute `engine/conducteur/V04_2R/tests/run_tests_hors_ligne.js`, ligne 70. La sortie de v0.4.2-r est identique. |
| 6. Ligne 70 | [V] L'empreinte (ligne + LF) vaut `81ad5a8a728746cb1e0e43ebe39cd3e7acba73e705386d4b5b83e2a896ce2960` dans `V04_28-11`, `V04_1`, `V04_2` et `V04_2R`. |
| 7. Motifs | [V] Sur les 3 lignes ajoutées, F = 0, V = 0, G+ = 0 et G = 0. Témoins synthétiques F16 et F02 : 2/2. |

**RB-25.2 est levée.** Le script corrigé n'est validé que sous `5dae9fa6…e504`, et RB-25.1 garde cette empreinte comme référence.

### 2. `2093d05` (APP-3, K3-8, D-103) : **AUTORISÉ SOUS CONDITIONS**. Revue RNB-25.3 faite.

Objet : `git diff 7b96f59 2093d05`, 12 fichiers, tous sous `preparation/K2/` ou dans `outils/dialoguer.ps1`. Aucun fichier sous `engine/`, `qualification/` ou `.claude/`. Le script de reproduction n'est pas modifié.

- [V] **Appelant** (`workflow_appelant_campagne.json`) :
  - Empreinte : `1be3d328ddbafaf7b0112bff94ea7ea008e7732b50114cd4b005fd44eec346d9`. Elle est conforme au rapport et à la fiche 05.
  - L'appelant compte 14 nœuds, comme avant. Seul le `jsCode` de « Garde campagne » (`3b243a27…f011`) et celui de « Paramètres » (`a75a9b7a…8a51`) changent.
  - Les 12 autres nœuds sont identiques à l'octet, sérialisation comprise. Les nœuds porteurs de credentials (Webhook, Postgres en lecture seule) sont inchangés. Le nœud `executeWorkflow` est inchangé.
  - Les connexions, les réglages et les autres champs de premier niveau sont identiques. L'appelant reste inactif, avec `availableInMCP: false` et `saveData*: none`.
  - Le code embarqué est égal à `noeuds/garde.js` et à `noeuds/parametres.js` (sans le saut de ligne final) ainsi qu'à `codes_noeuds_campagne.json`. Les empreintes correspondent à `EMPREINTES_CODE_PAR_NOEUD_CAMPAGNE.txt`.
- [V] **« Garde campagne »** : 2 lignes changent, un commentaire et la table `PROFILS`.
  - `redaction` = `controle_contexte`, `selection_v04`, `redaction_v04`, `savoir_modele_v04`, `mesures_latence_v04`, conformément à la mission. Le profil ne contient pas `chiffres_v04`, et `savoir_modele_v04` est accompagné de son prérequis.
  - Les quatre profils existants ne changent pas.
  - La liste fermée des champs de requête (`OK`) n'a pas changé. Elle refuse toute clé d'identité, ainsi que `drapeaux` ou `v04` fournis par le client, pour tous les profils.
- [V] **RB-22.4 intacte pour `eval`** :
  - `eval` reste le seul profil qui allume `chiffres_v04`.
  - La première barrière (`identite_interdite_profil_chiffres`, avant la liste fermée) n'a pas changé.
  - La seconde barrière, « Préparer l'appel », a une empreinte inchangée (`2de6f388…`) : chaîne `banc` imposée, aucune identité.
  - `dialoguer.ps1` refuse toujours `eval`, par liste fermée et en ligne de commande.
  - L'unique attendu existant qui a été modifié (test APP-2) ajoute seulement `redaction` à la liste des noms. Il garde la condition `profChiffres === 'eval'`.
- [V] **« Paramètres »** : la seule modification est l'ajout de `'CAMP-QR-02': 'ENV-QUALYS'`. `campagnes_ouvertes` reste `[]`, de sorte que tout est refusé tant que Kris n'a pas ouvert la campagne. Les plafonds d'enveloppe, l'échéance et les identifiants à remplacer sont inchangés.
- [V] **`CAMP-QR-02.json`** :
  - Les 15 scénarios sont identiques à ceux de `CAMP-QR-01.json`, par comparaison sérialisée.
  - La campagne compte 4 passes (R1 à R3 en `redaction`, T1 en `demo_selection`). Elle déclare `candidat_attendu` = `nils.conducteur@0.4.2-r-cand` et `drapeaux_version_attendue` = `nils.v04.drapeaux@5`. Son enveloppe est ENV-QUALYS, avec 5 USD dans le fichier et une estimation de 1,408 à 3,456 USD.
  - Le fichier ne contient aucune clé d'identité, aucune URL, aucune adresse électronique, aucune adresse IP et aucun attendu.
  - `construire_campagnes.js` ne lit que `CAMP-QR-01.json` dans son dossier de sortie, et non le dossier réservé du banc QR. Ce constat repose sur la lecture du code ; je n'ai rien exécuté.
- [V] **`dialoguer.ps1`** : 3 lignes, toutes sous forme d'ajout de `redaction` à la liste fermée ou à l'aide. Elles ne contiennent aucun caractère non ASCII. La lecture du jeton, l'URL et la journalisation sont hors du diff.
- [V] **Fiche 05, étape 12 ter** : l'étape exige que v0.4.2-r soit « qualifiée et fusionnée » et que ZEUS ait donné son accord. Elle prévoit un nouveau workflow inactif sous `0da0d185…56e0`, la remise de l'appelant à `campagnes_ouvertes: []`, puis un retour arrière par `conducteur_id`. Elle est cohérente avec RB-25.1.
- [V] **Secrets** : comptage sur les 299 lignes ajoutées, avec F = 0, V = 0, G+ = 0 et G = 2. Les 2 occurrences de G sont le commentaire préexistant de « Paramètres » qui nomme le credential du jeton par son nom, sans valeur. Elles se trouvent dans `codes_noeuds_campagne.json` et dans `workflow_appelant_campagne.json`, sur la ligne de « Paramètres ». `motifs_detection.txt` est inchangé.
- **RNB-25.3 (revue de l'allumage en ligne)** : la revue est faite, sans objection. Les trois drapeaux n'arrivent au conducteur que par le profil nommé `redaction`, via la liste fermée de la garde, et le client ne peut pas fournir de drapeau. L'appelant joue en chaîne `banc` pour tous les profils, comme avant. Les drapeaux réservés au banc restent donc filtrés par la seule liste fermée de l'appelant. Ce fonctionnement est inchangé et revu en APP-2. RNB-25.3 est soldée pour l'appelant de campagne.

#### Conditions sur `2093d05`

**Bloquantes**

- **RB-25b.1.** L'import de l'appelant `1be3d328…6d9` et l'étape 12 ter ne se font qu'après la fusion autorisée par RB-25.1. La fusion porte sur `6739666`, `7b96f59` et `2093d05`, ou sur un diff revu par SECURITY. Le conducteur importé doit avoir l'empreinte `0da0d185…56e0`.
- **RB-25b.2.** L'ouverture de `CAMP-QR-02` (ajout à `campagnes_ouvertes`, échéance de 7 jours au plus, `GO_CAMP_…`) exige le GO de Kris, comme pour les autres campagnes. Une `-SimulationSeule` conforme (128 tours) doit précéder le lancement. Le cumul ENV-QUALYS est partagé avec `CAMP-EVAL-01` et `CAMP-QR-01`.

**Non bloquantes**

- **RNB-25b.1.** Avec le profil `redaction`, les traces `latence`, `redaction` et `provenance` passent désormais dans les fichiers de tour locaux. RNB-25.2 s'applique en ligne : des chaînes du fournisseur, tronquées, apparaissent dans ces fichiers. Le risque est faible, mais à traiter en v0.4.3.
- **RNB-25b.2.** `dialoguer.ps1` ne contrôle pas la version du conducteur. `/profil redaction` contre un conducteur v0.4.1 ou v0.4.2 aboutit au traitement des drapeaux inconnus par ce conducteur. C'est une question de fonctionnement, pas de sécurité.
- **RNB-25b.3.** Le test APP-2, dont l'attendu a été modifié sur mandat, doit être confirmé par QUALYS, comme le demande le rapport.

#### Garanties

- **Imposé par un outil** : la liste fermée des profils et des champs dans « Garde campagne » ; la seconde barrière de RB-22.4 dans « Préparer l'appel » ; `campagnes_ouvertes: []` ; l'arrêt `version_v04_inattendue` et `drapeaux_inattendus` dans `campagne.ps1`, qui est [D] par les tests ; l'arrêt EX-3 du script.
- **Règle de mandat** : RB-25.1, RB-25.3, RB-25b.1 et RB-25b.2.
- **Non exécuté** : je n'ai pas réexécuté les 341 tests, faute de Node dans le mandat. Ce résultat est [D] (`RAPPORT_APP-3.md`). L'import n8n, le webhook réel et le rejeu réel n'ont pas été faits. Le comportement en ligne des traces est [I].
- **Fichiers temporaires** : les extractions et copies de cette revue se trouvaient dans le scratchpad de la session. Je les ai supprimées après le contrôle.
