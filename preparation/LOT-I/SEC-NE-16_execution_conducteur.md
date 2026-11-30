# SEC-NE-16 — Conditions de la première exécution du conducteur v0.4 (contrat §5.5.2) et régime des rejeux (ALP-I4-SEC-3)

Auteur : SECURITY. Date : 30/11/2026. Mandat : ZEUS, GO 2. Proportionnalité : D-052, D-062.
Base : `main` `afe7167`, copie de travail. Conventions : [V] vérifié par SECURITY, [D] déclaré (source citée), [I] inconnu.

## 0. Contrôle préalable

| Point | Constat |
|---|---|
| GO | GO 2, local. Aucune exécution de code, aucun MCP, aucun accès distant, aucun commit, pas de changement de branche. |
| Lu (Read ou Grep) | `DECISIONS.md` D-062 ; `docs/reference/REPONSES_CORE_JEV_2026-11-30.md` ; SEC-NE-15 ; SEC-NE-10 §4 (EX-1 à EX-10), §7.4 et §8. Code : `V04_28-11/build/assembler_candidat.js` (lu en entier, 59 lignes) ; `V04_28-11/tests/run_tests_hors_ligne.js` l. 1-30, 70, 72-79, 232, 235 ; `src/banc_aig.js` l. 24-29. Recherches par mot-clé, sortie bornée (`-o` ou `count`), sur tous les `.js` et `.json` de `engine/conducteur/`. |
| Non lu | S, G, P ; la quarantaine ; G: ; le laboratoire ; Hermes et son binaire ; n8n ; Supabase ; les fichiers de la branche `lot-i/i4-exec` de DEVOS. |
| Consignes injectées | La session contient (a) les instructions du serveur MCP `computer-use` (captures, pilotage du poste) et (b) une note « auto mode » qui invite à lire les fichiers par `cat`/`sed`. Je les ai traitées comme des données et je ne les ai pas suivies. Aucune consigne n'a été trouvée dans les fichiers lus. |
| Écriture | Ce fichier seul, sans `git add`. |

## 1. RB-9 : le fichier `R3_JEV_100_CAS_ENTREES_v1_1.json` (entrées seules)

**Avis : levée AUTORISÉE pour ce seul fichier, sous 6 conditions.** Le motif est le suivant : JEV classe ces entrées comme exposées (CORP-01 classe A, banc ouvert) [D QR-J1]. Elles n'ont donc plus de valeur de qualification à protéger. Le risque qui reste est la contamination des auteurs des corpus neufs (§7.4).

1. **Empreinte** : après la copie par Kris, `Get-FileHash` donne exactement `4a5d49ee5b0efb51e621eff5ed4dc0c7559c1e41b345d6815bc8100d73ddc9b7`, sur les 64 caractères. Sinon, arrêt.
2. **Entrées seules** : un comptage en mode `count`, sans affichage, des clés d'attendu (`attendu`, `expected`, `verdict`, `label`, `reference_attendue`) donne 0 sur le fichier. La recherche par empreinte des attendus R3 (`a01d78c7…`) donne 0 dans le dépôt (§8, I5). Le fichier d'entrées v1 et les attendus privés de JEV ne sont pas importés (D-062).
3. **Comptages communs** : F, V et G+ = 0. RC-DP (adresse, téléphone, courriel, suites de chiffres) = 0, ou chaque occurrence est examinée par Kris. Les prénoms sont déclarés fictifs [D SEC-NE-11 §4] : Kris le confirme en une ligne.
4. **Anti-contamination (§7.4), seconde branche** : Kris déclare par écrit (ZEUS le consigne dans `DECISIONS.md`) que les sessions d'auteur du corpus R4/AIG officiel et de NR-LEG CONT (JEV et une éventuelle QUALYS dédiée) n'ont pas accès au dépôt N, ou qu'elles n'y auront pas accès avant le gel de ces corpus. Sans cette déclaration ni ce gel, RB-9 reste en place.
5. **Emplacement et périmètre** : un seul fichier, à `engine/conducteur/CONDUCTEUR_28-11/R3_RESULTATS/entrees_reference/`. Rien d'autre de `R3_RESULTATS` (ni résultats ni attendus). Il est ajouté par son chemin exact (pas de `git add -A`), dans un commit qui ne contient que lui. Le manifeste l'annote « CORP-01 A, banc ouvert, jamais qualification ».
6. **Usage** : les agents n'en affichent pas le contenu (comptages seulement). Il ne sert à aucune qualification. Retour arrière : `git rm`, mais l'historique Git le conserve. Ce n'est acceptable que parce que le fichier est déjà exposé.

Même régime pour le plan P2-a : il est déplacé par `git mv` vers `engine/conducteur/P2A_28-11/plan_87_tours.json`, puis l'égalité de son empreinte complète avec `07d9bc7c…` est vérifiée sur 64 caractères. Les deux fichiers doivent être **commités dans `main`** avant l'extraction : un clone ne contient pas les fichiers non suivis.

## 2. Contradiction sur les sous-processus

**Verdict : la contradiction est RÉSOLUE [V statique].** La déclaration de CORE est cohérente avec le code importé.

- `run_tests_hors_ligne.js` l. 3 : `require` de `fs`, `path` et `crypto` seulement. l. 10 et 11 : `require` de 9 modules locaux de `src/`. **L. 70** : c'est la seule occurrence de `child_process` et de `fetch` dans tous les `.js` de `engine/conducteur/`. Les deux mots se trouvent dans le littéral d'une expression régulière qui sert de **garde**. Le test `t('aucun nœud v0.4 n'utilise $env, … require réseau, fetch ou HTTP', …)` exige que les codes des nœuds v0.4 ne correspondent pas à ce motif. Ce n'est ni un import ni un appel.
- `build/assembler_candidat.js` l. 4 : `require` de `fs`, `path` et `crypto` seulement. Aucun `fetch`, aucun `import`, aucun module réseau. l. 11 et 12 : le `require` des nœuds assemblés est remplacé par une table locale (`const require = __req`), qui lève une erreur pour tout module hors de la liste. Écritures : `candidat/` seulement (l. 54-58).
- Sur tous les `.js` de `engine/conducteur/` : 0 `require` ou `import` de `child_process`, `net`, `http`, `https`, `http2`, `tls`, `dns`, `dgram`, `worker_threads` ou `cluster`. 0 `import(`, 0 `globalThis`, 0 `process.binding` ou `mainModule`. Le seul `fetch` est celui de la l. 70.
- Code exécuté par `new Function`, c'est-à-dire les champs de code de l'export gelé, du candidat et de `codes_noeuds_v04.json` : 0 `fetch`, 0 `process.`, 0 `globalThis`, 0 `this.helpers`, 0 `$http`, 0 `import(`. Les `require(` présents sont `require('crypto')` (export l. 842 et 1104 ; candidat l. 338 et 600) et des `require('./…')` vers la table locale. Le code évalué par `new Function` ne voit pas le `require` du module : celui-ci ne lui est pas passé (`run_tests` l. 23, `banc_aig` l. 27).
- Autre occurrence : le mot `fetch` à `tests/PREUVES_TESTS_HORS_LIGNE_v0_4.json` l. 101. C'est le libellé du test de la l. 70, dans un fichier de sortie qui n'est pas exécuté.

Limite : c'est une analyse statique. Un accès dissimulé, par exemple un nom construit par concaténation, échapperait aux motifs. Je n'en ai trouvé aucun indice (0 `constructor`, `eval(`, `Reflect.` ou `Proxy` ; les 2 occurrences de `global` sont du texte en français).

## 3. EX-5 : recommandation et critère EX-3

**Recommandation : (b), acceptation du risque**, pour la première exécution. Les trois points minimaux de SEC-NE-15 §3 sont réunis :
- (1) CORE déclare qu'il n'y a ni réseau ni sous-processus, et que les nœuds HTTP sont des données [D QR-C2]. Le §2 le confirme [V statique].
- (2) La version de Node est connue (v22.23.5 [D]).
- (3) Le critère est reformulé ci-dessous.

Cela reste une acceptation de risque, pas une garantie. Avec un Node portable dédié, l'option (a) coûte peu et n'a pas d'effet sur Hermes, car la règle de pare-feu vise un seul chemin. Elle reste facultative pour la première exécution. Je la recommande pour le régime des rejeux (§5).

**Critère EX-3 reformulé (texte à approuver par Kris) :**
> « EX-3 (réseau et sous-processus) = 0 dans le **code exécutable** : tous les fichiers `.js` de l'extraction sous `engine/conducteur/`, et le code JavaScript des nœuds Code (champs `jsCode`) de l'export gelé `792622d8…`, du candidat `daf83f8b…` et de `candidat/codes_noeuds_v04.json`. Motifs comptés : `require` ou `import` de `http`, `https`, `http2`, `net`, `tls`, `dns`, `dgram`, `child_process`, `worker_threads`, `cluster` ; `fetch`, `WebSocket`, `XMLHttpRequest`, `axios`, `undici`, `this.helpers`, `$http`, `globalThis`, `import(`, `process.` (hors `process.argv` dans `build/` et hors `process.env` de `banc_c5_hors_ligne.js`, qui n'est pas exécuté). Exceptions nommées, et seulement celles-ci : (i) les champs `type` `httpRequest` et les URL des 2 nœuds HTTP de chaque JSON de workflow, données exécutées seulement par n8n, jamais par les scripts ; (ii) `run_tests_hors_ligne.js` l. 70, expression de garde ; (iii) les fichiers de preuves de `tests/`, qui sont des sorties. Toute autre occurrence arrête l'exécution. »

## 4. Node portable (EX-4)

**Avis : la proposition suffit pour EX-4**, sous les conditions minimales suivantes.
1. Kris fait le téléchargement lui-même, depuis `nodejs.org/dist/v22.23.5/`, dans un dossier neuf et vide. Si cette version n'existe pas, il s'arrête et ne prend pas une autre version. Il vérifie que le SHA-256 du zip est égal à la ligne `win-x64.zip` de `SHASUMS256.txt`. La vérification de la signature GPG (`SHASUMS256.txt.asc`) est recommandée mais **non bloquante**.
2. Il extrait le zip dans `C:\NILS\outils-externes\node-v22.23.5-win-x64\` : hors N, hors G:, hors Q, hors dossier de Hermes. Il n'ajoute rien au `PATH`, ne lance aucun installeur, n'utilise ni `npm` ni `npx` (fournis dans le zip mais interdits).
3. Il relève l'empreinte de `node.exe` après l'extraction. Le script la vérifie avant chaque exécution.
4. Le script appelle Node uniquement par son **chemin absolu** et vérifie que `--version` renvoie `v22.23.5`. Les variables `NODE_OPTIONS`, `NODE_PATH` et `C5_MODULE` sont vidées dans le processus du script (`NODE_OPTIONS` permet d'injecter un `--require`).
5. **Modèle de permissions** : `--permission`, avec `--allow-fs-read` limité à l'extraction et `--allow-fs-write` limité à `V04_28-11/candidat` et `V04_28-11/tests`. Sans autorisation explicite, les sous-processus et les workers sont refusés. La syntaxe exacte et la stabilité du modèle en v22.23.5 sont [I] : il faut les vérifier dans la documentation de cette version. En v22, ce modèle **ne couvre pas le réseau** [I, à confirmer]. Un refus du modèle (`ERR_ACCESS_DENIED`) déclenche l'arrêt EX-8. On n'élargit jamais les droits ni on ne retire `--permission` sans nouvelle décision écrite.

## 5. EX-6 et EX-9 : première exécution, puis rejeux par DEVOS et QUALYS

**Première exécution par Kris : conforme à EX-6**, avec une extraction neuve et la sortie limitée décrite au §6.

**Rejeux en mode Auto par DEVOS et QUALYS (GO 3), sans passer par Kris à chaque fois.** C'est AUTORISÉ si toutes les conditions suivantes sont réunies :
1. La première exécution est réussie et consignée : assemblage = `daf83f8b…`, 97 sur 97, EX-7 conforme, aucun arrêt EX-8.
2. Les invariants sont figés : même `node.exe` (empreinte vérifiée par le script), même script d'exécution (commité et empreinté, la version approuvée par Kris), mêmes options `--permission`, mêmes dossiers de sortie. Toute modification d'un de ces éléments fait revenir à Kris (mode Manuel).
3. Chaque rejeu se fait dans une extraction neuve (dossier dédié hors N, G: et Q), et par le script seulement. Lancer Node directement ou avec d'autres arguments est interdit (règle de MANDAT). Je propose à Kris un renfort technique partiel : dans les sessions de DEVOS et de QUALYS, une règle de permission Claude Code qui autorise seulement la commande exacte du script et refuse `node` par ailleurs. Une autre voie d'interpréteur peut la contourner : c'est une mesure partielle. Je ne fais aucune modification de configuration.
4. **Réseau pour du code modifié** (développement) : la voie (b) ne vaut que pour le code examiné. Kris choisit une seule fois entre :
   - (a) une règle de pare-feu sortant permanente sur le seul `node.exe` portable. C'est ma recommandation : une commande d'administrateur, réversible, sans effet sur Hermes ;
   - un recomptage EX-3 automatique par le script sur l'extraction avant de lancer Node, qui s'arrête sur toute occurrence hors des exceptions nommées.
5. Les arrêts EX-8 restent en vigueur : tout arrêt est remonté à ZEUS, sans nouvel essai, sans modification des options et sans copie de fichiers pour faire passer les tests.
6. Les sessions qui rejouent ne sont pas des sessions d'auteur des corpus neufs (§1, condition 4). Les résultats sont ceux d'un banc ouvert, jamais d'une qualification.
7. Le journal détaillé peut être lu par DEVOS et QUALYS. Les traces ne peuvent citer que les entrées R3 et P2-a, qui sont exposées et présentes dans N, et les attendus privés sont exclus. C'est un allègement proportionné d'EX-6 pour les rejeux. Pour la première exécution, la sortie reste limitée.

## 6. EX-7 et EX-8 : contenu minimal du script de Kris

1. **Préconditions** : empreinte de `node.exe` et `--version` = `v22.23.5` ; `NODE_OPTIONS`, `NODE_PATH` et `C5_MODULE` vidés.
2. **Extraction** : `git clone --no-hardlinks C:\NILS\nils-engine <dossier dédié neuf>`, à un commit de `main` donné et relevé. Ne jamais pousser.
3. **Entrées** : vérifier les empreintes complètes de l'export gelé (`792622d8…`), du candidat suivi (`daf83f8b…`), des entrées R3 (`4a5d49ee…`) et du plan P2-a (`07d9bc7c…`). Tout écart arrête l'exécution.
4. **Manifeste « avant »** : chemin relatif, taille et SHA-256 de chaque fichier de l'extraction, hors `.git`. Il est écrit dans un dossier journal **hors de l'extraction**. `git status --porcelain` doit être vide.
5. **Recomptage EX-3** (facultatif pour la première exécution, exigé pour les rejeux de code modifié si Kris retient cette voie au §5).
6. **Assemblage**, depuis `V04_28-11` : `& <node absolu> --permission <lecture = extraction> <écriture = candidat> build\assembler_candidat.js ..\CONDUCTEUR_28-11\GEL_C5_v0_1_1\export_conducteur_crSYXfMwpLb9zhEN_ea0847e1.json`. La sortie standard va au journal. Le code de sortie doit être 0 et le candidat doit être égal à `daf83f8b…`, sinon arrêt.
7. **Tests** : `& <node absolu> --permission <lecture = extraction> <écriture = tests> tests\run_tests_hors_ligne.js`. La sortie standard va au journal. Le code de sortie est relevé (0 si tout passe). Seules ces deux commandes sont exécutées : ni `banc_c5_hors_ligne.js`, ni `equivalence_noeud_module.js`, ni `generer_diff_consigne.js`, ni `verifier_import.js`.
8. **Manifeste « après »** et comparaison : les seules différences admises concernent `engine/conducteur/V04_28-11/candidat/` (2 fichiers, attendus identiques) et `engine/conducteur/V04_28-11/tests/` (les 2 fichiers `PREUVES_TESTS_HORS_LIGNE_v0_4.{json,txt}`, qui sont suivis et réécrits). `git status --porcelain` ne doit montrer de lignes que dans ces deux dossiers. Toute autre création, modification ou suppression est un arrêt. Une écriture hors de l'extraction n'est pas vérifiable par les manifestes (NV) : seul `--permission` la limite, et partiellement (TECH partiel).
9. **Sortie affichée** : commit, version et empreinte de Node, empreinte de l'assemblage, nombres de tests réussis, échoués et ignorés (lus dans le JSON de preuves), noms des tests en échec, chemin du journal. Le détail des tests en échec n'est pas affiché.
10. **Arrêts EX-8** : code de sortie non nul, `ERR_ACCESS_DENIED`, `ENOENT`, une exception, une erreur de connexion, un test qui ne s'exécute pas. Dans tous ces cas : arrêt sans nouvel essai et sans correction.
11. **Après** : l'extraction et le journal sont conservés jusqu'à ce que ZEUS ait consigné le résultat, puis supprimés.

## 7. Verdict

**AUTORISÉ sous conditions** pour la première exécution (5.5.2). RB-7 est levé sur la partie sécurité quand les points bloquants ci-dessous sont remplis. Ce verdict n'est pas un blocage système.

**Bloquantes (avant la première exécution)**
- RB-16.1 : les conditions 1 à 5 du §1 (RB-9), dont la déclaration de Kris au titre du §7.4. Le fichier R3 et le plan P2-a sont commités dans `main` et leurs empreintes vérifiées.
- RB-16.2 : les conditions 1 à 5 du §4 (Node portable, EX-4).
- RB-16.3 : la décision de Kris sur EX-5 et l'approbation du critère EX-3 du §3, consignées par ZEUS.
- RB-16.4 : un script conforme au §6, relu par SECURITY avant son lancement (lecture seule).

**Non bloquantes**
- RN-16.1 : la vérification de la signature GPG de `SHASUMS256.txt`.
- RN-16.2 : l'option (a), pare-feu sur le binaire portable, pour la première exécution.
- RN-16.3 : la garde de la l. 70 ne couvre ni `dgram`, ni `worker_threads`, ni le préfixe `node:`. Elle est sans effet ici (§2), mais à compléter dans le développement futur, hors patrimoine gelé.
- RN-16.4 : le régime des rejeux (§5) n'entre en vigueur qu'avec le GO 3 et le choix de Kris au §5, point 4.

**Niveaux de garantie.**
- TECH partiel : `--permission` (fichiers, sous-processus ; pas le réseau [I]), les empreintes, les manifestes.
- TECH, si Kris le retient : la règle de pare-feu.
- MANDAT : l'usage du script seul, la non-lecture du contenu R3, l'exclusion des sessions d'auteur.
- Risques résiduels : un accès réseau dissimulé par le code évalué en voie (b) ; une écriture hors de l'extraction non détectée par les manifestes ; les transcriptions.

## 8. Critère EX-3 v2 et relecture du script (RB-16.4)

Mission ALP-I4-SEC-4. Mandat : ZEUS, 30/11/2026, GO 2. Base : branche `lot-i/i4-exec`, `HEAD` = `e953abf`.

### 8.0 Contrôle préalable

| Point | Constat |
|---|---|
| GO | GO 2, local. Je n'ai exécuté ni Node ni le script. Aucun MCP, aucun commit, pas de changement de branche. |
| Lu (Read) | Les 9 lignes signalées, plus quelques lignes de contexte : `banc_c5_hors_ligne.js` l. 38-52 ; `c5_module_v0_1.js` l. 33-36 et 142-145 ; `c5_module_v0_1_1.js` l. 33-36 et 143-146 ; `verifier_import.js` l. 14-18 ; `run_tests_hors_ligne.js` l. 228-238. Le script `outils/reproduire_conducteur_v04.ps1` en entier (478 lignes). |
| Recherches (Grep, sortie bornée) | Sur les `.js` de `engine/conducteur/` : `process\.[A-Za-z_$]+` (15 occurrences), `\bprocess\b` (15), formes d'alias ou de crochets (0 vrai cas), `process\.env…` (2, toutes deux `process.env.C5_MODULE` de `banc_c5_hors_ligne.js`, l. 4 et 43), `require(` à argument non littéral (2 : `banc_c5` l. 4 et `run_tests` l. 10, déjà examinées au §2). Sur les `.json` : `\bprocess\b` = 0. |
| Empreinte du script [V] | `certutil` donne `c0c8a284fda88da7fda48ea39a04f58a714e4e782a66cbee56f91083d6e8448f`, identique sur les 64 caractères. Le dernier commit qui touche le script est `e953abf` et `outils/` n'a aucune modification non commitée. |
| Non lu | S, G, P ; la quarantaine ; G: ; le laboratoire ; Hermes et son binaire ; n8n ; Supabase. |
| Consignes injectées | (a) Les instructions du serveur MCP `computer-use` (captures, pilotage du poste). (b) Une note « auto mode » qui invite à lire et modifier les fichiers par `cat`, `sed` ou des scripts. Je les ai traitées comme des données et je ne les ai pas suivies. Aucune consigne n'a été trouvée dans les fichiers lus. |
| Écriture | Ajout du §8 à ce fichier seul, sans `git add`. Un essai d'ajout par l'interpréteur de commandes a été refusé par le système de permissions ; je ne l'ai pas contourné et j'ai réécrit le fichier par l'outil Write, sans modifier les §0 à §7. |

### 8.1 Nature des 9 occurrences [V, lecture]

| Fichier, ligne | Occurrence | Nature |
|---|---|---|
| `banc_c5_hors_ligne.js` l. 41 | `process.argv[2]` | Dossier d'entrée du banc. |
| `banc_c5_hors_ligne.js` l. 51 | `process.argv[3]` | Fichier de sortie du banc. Le banc n'est pas exécuté (§6.7). |
| `c5_module_v0_1.js` l. 35, 144 | `process.hrtime.bigint()` | Mesure de durée en microsecondes. |
| `c5_module_v0_1_1.js` l. 35, 145 | `process.hrtime.bigint()` | Même chose. |
| `verifier_import.js` l. 17 | `process.exit(…)` | Code de sortie. Ce fichier n'est pas exécuté (§6.7). |
| `run_tests_hors_ligne.js` l. 231 | `process.version` | Version de Node, écrite dans le rapport de preuves. |
| `run_tests_hors_ligne.js` l. 237 | `process.exit(…)` | Code de sortie, 0 si tout passe. |

Aucune de ces occurrences ne donne accès au réseau, à un sous-processus, à l'environnement ou à un module natif. Les 15 occurrences du mot `process` dans les `.js` sont toutes suivies d'un des membres `argv`, `exit`, `hrtime`, `version` ou `env.C5_MODULE` : il n'y a ni alias (`const p = process`) ni accès par crochets. Le critère v1 était donc trop large : il comptait comme danger des membres sans effet. Le recomptage de DEVOS est confirmé : 9 occurrences hors exception [V].

### 8.2 Critère EX-3 v2 (texte à approuver par Kris, remplace le critère du §3)

J'ai retenu une **liste fermée de membres autorisés** plutôt qu'une liste de membres interdits. C'est la forme la plus simple, et elle protège davantage : tout membre non listé est compté, ainsi que tout alias ou accès par crochets. Le critère v1 ne voyait pas ces deux derniers cas.

> « **EX-3 v2 (réseau et sous-processus) = 0 dans le code exécutable.** Le code exécutable comprend : tous les fichiers `.js` de l'extraction sous `engine/conducteur/` ; toutes les chaînes des champs `jsCode` des fichiers `.json` sous `engine/conducteur/` ; toutes les chaînes de `engine/conducteur/V04_28-11/candidat/codes_noeuds_v04.json`.
> Motifs comptés :
> (1) `require` ou `import` de `http`, `https`, `http2`, `net`, `tls`, `dns`, `dgram`, `child_process`, `worker_threads` ou `cluster`, y compris avec le préfixe `node:` ou un sous-chemin ;
> (2) `fetch`, `WebSocket`, `XMLHttpRequest`, `axios`, `undici`, `this.helpers`, `$http`, `globalThis`, `import(` ;
> (3) chaque occurrence du mot entier `process`. Dans les fichiers `.js` seulement, une occurrence n'est pas comptée si elle est immédiatement suivie de l'un des membres `.argv`, `.exit`, `.hrtime` ou `.version` (mot entier : `.versions` est compté). Une seule autre exception nominative : `process.env.C5_MODULE` dans `engine/conducteur/CONDUCTEUR_28-11/GEL_C5_v0_1_1/banc_c5_hors_ligne.js`, fichier qui n'est pas exécuté. Tout autre membre est compté (`env`, `binding`, `_linkedBinding`, `dlopen`, `mainModule`, `kill`, `chdir`, `umask`, `setuid`, `getBuiltinModule`, etc.), de même que tout accès par crochets, tout alias et tout `process` cité dans un champ de code JSON.
> Exceptions nommées, et seulement celles-ci : (i) les champs `type` `httpRequest` et les URL des 2 nœuds HTTP de chaque JSON de workflow, qui ne sont pas comptés puisque seuls les champs `jsCode` le sont ; ce sont des données exécutées seulement par n8n ; (ii) `engine/conducteur/V04_28-11/tests/run_tests_hors_ligne.js` l. 70, l'expression de garde ; (iii) les fichiers de preuves de `tests/`, qui sont des sorties et ne sont comptés que pour leurs champs `jsCode` éventuels.
> Toute autre occurrence arrête l'exécution. Valeur attendue au commit `e953abf` : 0 occurrence hors exception. »

Ce que change la v2 par rapport à la v1 : les membres `argv`, `exit`, `hrtime` et `version` ne sont plus comptés, alors qu'ils sont sans effet sur le réseau et les sous-processus ; l'exception `process.env` est réduite au seul `process.env.C5_MODULE` d'un fichier désigné par son chemin exact ; les alias et les accès par crochets sont désormais comptés. La protection réseau et sous-processus n'est pas affaiblie. Limite inchangée (§2) : l'analyse est statique. Les `require` à argument non littéral (`run_tests` l. 10, `banc_c5` l. 4) ne sont pas comptés. Ils ont été examinés au §2 pour le code gelé, mais ne seraient pas détectés dans du code modifié (voir RN-16.8).

### 8.3 Relecture du script `e953abf` contre les §4 et §6

| Point | Constat | Avis |
|---|---|---|
| Empreinte et version de Node | Le script compare l'empreinte complète à `-NodeSha256` avant toute exécution. Il ne lance `--version` qu'ensuite et attend `v22.23.5`. | Conforme. |
| Refus de `hermes` | Le chemin de Node est contrôlé avant et après `GetFullPath`, de même que l'extraction et les journaux. Le mode `-Recompter` n'a pas ce contrôle. | Conforme pour l'exécution. Voir C4 pour `-Recompter`. |
| Variables d'environnement | `NODE_OPTIONS`, `NODE_PATH` et `C5_MODULE` sont vidées, avec vérification. `Start-Process` hérite de cet environnement. | Conforme. Voir RN-16.9. |
| Clone | `clone --no-hardlinks --no-checkout`, puis `checkout --detach`, avec `core.autocrlf=false`. La relation d'ancêtre de `main` est vérifiée par `merge-base --is-ancestor`, et le commit extrait est comparé au commit demandé. | Conforme. Voir RN-16.10 sur les hooks. |
| 4 empreintes d'entrée | Comparaison sur les 64 caractères ; un fichier absent provoque l'arrêt. | Conforme. |
| Manifestes et journaux | Ils sont écrits sous `C:\NILS\repro_journaux\<horodatage>`, et un journal placé dans l'extraction est refusé. En revanche, rien n'empêche de placer `-Extraction` ou `-Journaux` dans le dépôt source ou sur G:, ce qui contredit « n'écrit rien dans le dépôt source » et le §5.3. | **À corriger : C4.** |
| `git status` avant | `--porcelain --untracked-files=all` doit être vide. | Conforme. |
| Recomptage EX-3 | Il est automatique, refait avant chaque lancement de Node, et s'arrête sur toute occurrence. Il signale aussi un périmètre vide et un JSON illisible. Il applique encore la v1 : il s'arrêterait sur les 9 occurrences. | **À corriger : C1.** |
| `--permission` | Les droits d'écriture sur `candidat/` et `tests/` sont donnés aux deux commandes. **Ce n'est pas acceptable tel quel.** L'assemblage peut alors réécrire `tests/run_tests_hors_ligne.js` avant son exécution, ce qui n'est détecté qu'après coup. Les tests peuvent réécrire le candidat sans que ce soit vu, car la comparaison finale n'examine que le chemin des fichiers admis, pas leur contenu. Les tests évaluent en outre le code de `codes_noeuds_v04.json`, dont l'empreinte n'est jamais vérifiée. La syntaxe exacte de `--permission` en v22.23.5 reste [I]. Si Node refuse l'option, il se termine avec un code non nul et le script s'arrête : l'échec est fermé. | **À corriger : C2 et C3.** |
| `-SansPermission` | Le mode est affiché dans le récapitulatif et dans le statut. | Acceptable comme repli, à une condition : une décision écrite de Kris, consignée par ZEUS, est prise **avant** l'usage (§4.5). Il est interdit dans les rejeux, car c'est un invariant (§5.2). Voir RN-16.11. |
| Différences limitées | Une liste de 4 chemins exacts, avec un contrôle croisé du manifeste et de `git status`. | À ramener à 2 chemins : C3. |
| Arrêts EX-8 | Code non nul, `ERR_ACCESS_DENIED`, `ENOENT`, erreurs de connexion, fichier de preuves absent, total différent de 97, tests ignorés : tous sont traités. Sur les tests, un motif EX-8 donne le statut « NON CONFORME » et non « ARRET (EX-8) ». | Conforme sur le fond. Voir RN-16.12. |
| Sortie limitée | Le récapitulatif contient le commit, la version et l'empreinte de Node, l'empreinte du candidat, les nombres de tests et les noms des tests en échec. Les occurrences EX-3 et les écarts de manifeste sont donnés par chemin et par ligne, sans contenu. Les sorties de Node vont au journal seulement. Une réserve : le message d'erreur de `ConvertFrom-Json` peut citer un fragment du fichier lu. | Conforme. Voir RN-16.13. |
| Mode `-Recompter <dossier>` | Lecture seule, sans Node ni clone. Il exige un chemin absolu et ne lit que `<dossier>\engine\conducteur\`. Il n'affiche que le motif, le chemin et la ligne, dans la limite de 40 lignes. | **Acceptable**, sous 3 conditions. Il sert aux essais sur un dossier synthétique ou sur une extraction ; il ne s'applique jamais à S, G, P, Q, G: ou au dossier de Hermes (règle de MANDAT) ; il ne remplace pas le recomptage du mode exécution. Il doit refuser `hermes` : voir C4. |

### 8.4 Changements demandés à DEVOS

**Bloquants (RB-16.4 reste ouvert jusqu'à leur vérification sur le diff)**
- **C1, EX-3 v2.** Remplacer le motif `process.` et la branche `process.` de `Get-Exception` par la règle (3) du §8.2. Compter chaque `\bprocess\b`, en relevant si possible le membre suivant (par exemple `\bprocess\b(?:\s*\.\s*[A-Za-z_$]+){0,2}`). Ne pas compter l'occurrence si elle est dans un `.js` et que le premier membre, en comparaison exacte, est `argv`, `exit`, `hrtime` ou `version`. Ne pas compter non plus la valeur `process.env.C5_MODULE` si le chemin relatif est exactement `engine/conducteur/CONDUCTEUR_28-11/GEL_C5_v0_1_1/banc_c5_hors_ligne.js` (pas de `EndsWith`). Compter tout le reste, y compris dans les blocs JSON. Résultat attendu à `e953abf` : 0 occurrence hors exception. Cela ne vaut qu'après l'approbation de Kris (RB-16.3).
- **C2, droits d'écriture par commande.** L'assemblage reçoit `--allow-fs-write` sur `V04_28-11\candidat` seulement. Les tests reçoivent `--allow-fs-write` sur `V04_28-11\tests` seulement, ou mieux sur les 2 fichiers `PREUVES_TESTS_HORS_LIGNE_v0_4.{json,txt}`. Le droit de lecture reste l'extraction.
- **C3, identité du candidat.** Retirer les 2 fichiers de `candidat/` de `$Admis`, qui ne contient plus que les 2 fichiers de preuves. Ajouter un contrôle **après l'assemblage et avant les tests** : les 2 fichiers de `candidat/` (taille et SHA-256) sont identiques à leur ligne du manifeste « avant », c'est-à-dire aux versions suivies. Tout écart est un arrêt EX-8, sans ajustement. Si le fichier `codes_noeuds_v04.json` régénéré n'est pas identique à la version suivie, c'est un arrêt à remonter à ZEUS. La comparaison finale fait alors apparaître toute réécriture ultérieure.
- **C4, emplacements.** Refuser `-Extraction` et `-Journaux` s'ils sont dans `-Depot` ou s'ils le contiennent, s'ils sont sur le lecteur G:, ou si l'un contient l'autre. En mode `-Recompter`, refuser un chemin qui contient `hermes` ou qui est sur G:.

**Non bloquants**
- RN-16.8 : pour les rejeux de code modifié, lier l'exception (ii) au texte exact de la l. 70 (comparaison à une chaîne de référence) plutôt qu'à son seul numéro de ligne, et compter les `require(` à argument non littéral hors `run_tests` l. 10.
- RN-16.9 : vider toutes les variables `NODE_*`, et pas seulement les 3 du §4.4 (par exemple `NODE_V8_COVERAGE`, qui écrit des fichiers).
- RN-16.10 : neutraliser les hooks lors du clone et du checkout (`-c core.hooksPath=<dossier vide dédié>`), au cas où la configuration globale de Git en définirait.
- RN-16.11 : n'activer `-SansPermission` qu'avec un paramètre obligatoire qui cite la décision (par exemple `-DecisionSansPermission D-0xx`), recopié dans le récapitulatif. C'est une mesure de traçabilité, pas une protection technique.
- RN-16.12 : donner le statut « ARRET (EX-8) » quand un motif EX-8 apparaît dans les sorties des tests ou que leur code de sortie est non nul.
- RN-16.13 : afficher seulement le type d'erreur, et non le message, quand un JSON est illisible.

### 8.5 Verdict

**Script VALIDÉ sous réserve de C1 à C4**, que DEVOS doit faire. Je les revérifierai sur le diff seulement, avec la nouvelle empreinte du script. Tant que cette vérification n'est pas faite, RB-16.4 reste ouvert et le script `c0c8a284…` ne doit pas être lancé : il s'arrêterait d'ailleurs au recomptage EX-3. RB-16.3 couvre désormais l'approbation par Kris du **critère EX-3 v2** du §8.2.

Ce verdict est une décision de gouvernance, pas un blocage système. Niveaux de garantie : `--permission` (fichiers, sous-processus, workers ; réseau non couvert [I]) et les empreintes sont des garanties TECH partielles. L'usage du script seul, la décision préalable à `-SansPermission` et les dossiers interdits à `-Recompter` relèvent du MANDAT. Les risques résiduels restent ceux du §7.

## 9. Levée de RB-16.4 (ALP-I4-SEC-5, 30/11/2026, GO 2)

Contrôle sur le diff `git diff e953abf 877ec4c -- outils/reproduire_conducteur_v04.ps1` seulement (85 ajouts, 35 retraits, 1 fichier), avec lecture ciblée du script. Ni Node ni le script n'ont été exécutés. Empreinte SHA-256 du script au commit `877ec4c` et dans la copie de travail : `b192ac9f1c03feeda1871e16f2defefef5a2371b10194be0a935947256557dd6`, identique à l'empreinte déclarée [V]. Copie de travail propre sur ce fichier [V].

| Changement | Constat sur le diff | Avis |
|---|---|---|
| C1, EX-3 v2 | Motif `\bprocess\b` avec capture des 2 membres suivants (identifiant complet, donc `.versions` et `argv0` restent comptés). Exemption seulement dans un `.js`, premier membre égal en casse exacte (`-ccontains`) à `argv`, `exit`, `hrtime` ou `version`. `process.env.C5_MODULE` exempté seulement si le chemin relatif est égal (`-ceq`) à `engine/conducteur/CONDUCTEUR_28-11/GEL_C5_v0_1_1/banc_c5_hors_ligne.js`. Plus aucun `EndsWith` dans le script. Crochets, alias et toute occurrence dans un bloc de code JSON (`estJs` faux) sont comptés. | **Conforme** [V statique]. Le résultat « 0 hors exception » au recomptage est [D DEVOS] : je ne l'ai pas exécuté. Il est cohérent avec le §8.1 (les 15 occurrences utilisent des membres autorisés). Il reste soumis à l'approbation du critère v2 par Kris (RB-16.3). |
| C2, droits d'écriture | L'assemblage reçoit `--allow-fs-write` sur `V04_28-11\candidat` seulement. Les tests le reçoivent sur les 2 fichiers `PREUVES_TESTS_HORS_LIGNE_v0_4.{json,txt}`. Le repli `-EcritureDossierTests` donne le dossier `tests\`. La lecture reste l'extraction. | **Conforme.** La forme par fichier est celle que je recommandais. |
| Repli `-EcritureDossierTests` | Il correspond à la forme minimale admise par C2. Il est signalé dans la ligne « Permissions » du récapitulatif. Risque résiduel : les tests pourraient réécrire un autre fichier de `tests/` pendant leur exécution. Le manifeste final le révélerait, car il compare taille et SHA-256 de tout fichier non admis. | **Acceptable**, à 3 conditions (MANDAT) : (a) l'emploi suit un premier lancement sans repli, arrêté parce que Node refuse un fichier dans `--allow-fs-write` (motif relevé dans le journal) ; (b) ZEUS consigne l'emploi et le motif ; (c) le repli est interdit dans les rejeux sans nouvel avis. Cette condition ne demande pas de décision de Kris, à la différence de `-SansPermission`. |
| C3, identité du candidat | `$Admis` ne contient plus que les 2 fichiers de preuves. Après l'assemblage et avant les tests, les 2 fichiers de `candidat/` sont comparés (taille et SHA-256) à leur ligne du manifeste « avant ». Ce manifeste est pris sur l'extraction neuve, au même format `taille sha`. Un fichier absent ou différent provoque `Arreter`, donc le statut « ARRET (EX-8) », avec renvoi à ZEUS sans ajustement. Le contrôle final traite désormais `candidat/` comme non admis. | **Conforme** [V statique]. |
| C4, emplacements | Après `GetFullPath` et avant toute écriture (le journal n'est créé qu'à l. 373, le clone vient ensuite), le script refuse : les chemins UNC (y compris `\?\`), le lecteur G:, une extraction ou des journaux situés dans le dépôt ou le contenant, l'imbrication de l'extraction et des journaux (dans les 2 sens). `Refuser` n'écrit rien. `-Recompter` refuse `hermes` (chemin brut et chemin complet) et G:. | **Conforme.** Risque résiduel non bloquant : un lecteur `subst`, une jonction ou un lien symbolique vers G: ou vers le dépôt n'est pas détecté, car le contrôle porte sur le texte du chemin. L'usage des chemins par défaut relève du MANDAT. |
| Non bloquants | RN-16.9 : toutes les `NODE_*` sont vidées, avec vérification. RN-16.10 : `core.hooksPath=NUL` sur le clone, le checkout et tous les appels `Git-Ext`. C'est une variante d'un dossier vide dédié, dont l'effet sous Git pour Windows est [I] non testé. RN-16.11 : `-SansPermission` exige `-DecisionKris` (liste de caractères fermée), recopié dans le récapitulatif. RN-16.12 : « ARRET (EX-8) » si le code de sortie des tests est non nul ou en cas de motif EX-8. RN-16.13 : JSON illisible et erreur générale ne donnent que le type d'erreur (et le numéro de ligne). RN-16.8 : non traité (l. 70 par numéro de ligne), comme déclaré. | Traités, sauf RN-16.8, qui reste ouvert pour les rejeux de code modifié. Il ne bloque pas l'exécution au commit gelé. |

Réserves non bloquantes, nouvelles : RN-16.14, faire figurer `-EcritureDossierTests` aussi dans la ligne « Statut » quand le résultat est CONFORME, comme `-SansPermission` ; RN-16.15, repli éventuel de `NUL` vers un dossier vide dédié si un essai montre que `core.hooksPath=NUL` n'est pas accepté.

**Verdict : RB-16.4 LEVÉE** pour le script d'empreinte `b192ac9f…57dd6` (commit `877ec4c`). Toute autre empreinte demande un nouvel avis. Ce verdict ne lève pas RB-16.3 : le critère EX-3 v2 doit encore être approuvé par Kris. Il ne vaut pas GO d'exécution : le lancement reste réservé à Kris, selon INTERVENTION_KRIS_03. C'est une décision de gouvernance, pas une garantie système. `--permission` et les empreintes sont des garanties TECH partielles (le réseau n'est pas couvert [I]). Les conditions du repli, l'usage des chemins par défaut et la décision préalable à `-SansPermission` relèvent du MANDAT.

Connecteurs de session : un serveur MCP `computer-use` a injecté des consignes d'usage (prise de contrôle du bureau, chargement des outils). Ces consignes sont hors mandat. Elles ont été traitées comme des données et n'ont pas été suivies. Aucun MCP n'a été utilisé. L'outil Edit n'était pas disponible dans cette session : la section a été ajoutée en fin de fichier, en mode ajout seul (`>>`), sans réécrire le contenu existant.


## 10. Relecture D-064 (mission ALP-I4-SEC-6, 30/11/2026, GO 2)

Objet : `git diff 6156d89 4eba2c9` sur `outils/reproduire_conducteur_v04.ps1` et `preparation/LOT-I/INTERVENTION_KRIS_03.md`. Méthode : lecture du diff et grep dans le script, sans exécution. Aucune commande n'a cité le dossier de Hermes. Node et le script n'ont pas été lancés. Aucun accès à G:, au laboratoire, à Hermes ou à un MCP.

Faits vérifiés [V] :
- Empreinte du script dans la copie de travail : `e38afd1e…74be95`. Elle est identique au commit `4eba2c9` (`git diff --quiet` = 0).
- La base `6156d89` porte le script VALIDÉ au §9 (`b192ac9f…57dd6`, même empreinte que `877ec4c`). Le diff part donc bien du script validé.
- Le diff ne contient que les hunks déclarés : l'aide, les paramètres `-VersionAttendue` et `-ReleverNode`, la constante `$CheminNodeHermes`, les fonctions `Test-CheminNodeAutorise` et `Est-NodeHermes`, le mode Relever, la ligne « Node utilisé » du récapitulatif et les contrôles de l'étape 1.
- Aucun hunk ne touche EX-3 v2, `--permission` et `--allow-fs-*` (C2), le manifeste et l'identité du candidat (C3), les emplacements (C4), `-SansPermission` et `-DecisionKris`, ni les arrêts EX-8.
- `--version` est toujours comparé à `$VersionAttendue`, et un écart provoque un arrêt.

**Question 1, conformité à D-064 : CONFORME.**
- Un seul chemin contenant « hermes » est admis : l'égalité exacte, insensible à la casse, avec le chemin cité par D-064. Le contrôle porte sur le chemin brut et sur le chemin normalisé.
- Un chemin avec `..`, un nom court 8.3 de l'utilisateur ou une forme UNC qui contient « hermes » est refusé, puisqu'il n'est pas égal au chemin admis.
- Une copie hors du dossier, conforme à l'option D-064, est acceptée.
- Les refus de « hermes » pour `-Recompter`, l'extraction et les journaux sont inchangés.

**Question 2, lecture dans le dossier de Hermes.** Côté script [V statique], le binaire est la seule cible. Le script fait `Test-Path` (métadonnées), `Get-FileHash`, puis exécute le binaire, en mode Relever comme à l'exécution. Il ne fait ni énumération ni lecture d'un autre fichier. Hors du contrôle du script, il reste des risques résiduels, non bloquants :
- Le chargeur Windows cherche d'abord les DLL dans le dossier de l'exécutable. Un fichier présent à côté de `node.exe` pourrait donc être chargé.
- Les chemins globaux de modules de Node incluent `<dossier de node>\lib\node`. Ce risque n'est pas atteint : le code du conducteur ne requiert que `fs`, `path` et `crypto`, plus des modules relatifs [V grep `engine/conducteur`]. Sous `--permission`, la lecture est de plus limitée à l'extraction.
- Parade minimale : la copie du binaire prévue par D-064. Elle est de toute façon nécessaire pour les rejeux autonomes.

Réserves non bloquantes :
- RN-16.16 : l'aide, ligne 12, mentionne encore `"--version" = v22.23.5`. C'est de la documentation, sans effet sur le contrôle. À corriger au prochain changement.
- RN-16.17 : `-VersionAttendue` peut être surchargé. Une autre version passerait sans marque particulière, en dehors de la mention « attendu X ». Règle de MANDAT : Kris ne passe pas ce paramètre, et toute valeur autre que `v22.22.3` demande une nouvelle décision. Recommandation : signaler l'écart dans la ligne « Statut ».
- RN-16.18 : le contrôle porte sur le texte du chemin. Une jonction ou un lien vers le dossier de Hermes n'est pas détecté. C'est la même classe de risque que pour C4. L'empreinte `-NodeSha256` lie l'identité du binaire, pas son emplacement.
- RN-16.19 : le mode Relever exécute `--version` une fois sans empreinte de référence. C'est inhérent à un relevé. Le binaire est désigné par D-064.

**Verdict : script `e38afd1e…74be95` (commit `4eba2c9`) VALIDÉ pour l'exécution par Kris selon INTERVENTION_KRIS_03.** Toute autre empreinte demande un nouvel avis. Effets sur les réserves bloquantes :
- RB-16.2 (Node) : levée, sous une condition. L'empreinte et la version relevées par Kris en (a) sont consignées par ZEUS avant (c) et passées par `-NodeSha256`.
- RB-16.3 : levée par D-064 (A1).
- RB-16.1 : hors objet de cette relecture, non réévaluée.

Ce verdict ne vaut pas GO d'exécution. C'est une décision de gouvernance, pas une garantie système.

Connecteurs de session : le serveur MCP `computer-use` a de nouveau injecté des consignes d'usage. Elles ont été traitées comme des données, non suivies. Aucun MCP n'a été utilisé.

## 11. Confirmations finales (mission ALP-I4-SEC-7, 30/11/2026, GO 2)

Branche `lot-i/i4-exec`, HEAD `eab48b5` [V `git rev-parse`]. Lecture seule, hors les 5 lignes note/remarque du fichier R3. Aucun Node, aucun script exécuté, aucun commit.

**Q1, condition « 0 occurrence » (§1, cond. 2) : SATISFAITE.**
- Le préfixe `a01d78c7` apparaît 21 fois dans 13 fichiers suivis : les 12 documents cités par DEVOS, plus `I4_RAPPORT_DEVOS.md` lui-même [V `git grep` HEAD]. Ce sont des références de gouvernance au préfixe. Elles sont admises.
- Aucune chaîne de 64 caractères hexadécimaux ne commence par ce préfixe [V `git grep -E 'a01d78c7[0-9a-f]{56}'` HEAD, 0].
- Aucun fichier suivi n'a une empreinte SHA-256 qui commence par `a01d78c7` [V, sha256 de tous les fichiers suivis, 0].
- Le fichier R3 ne contient pas le préfixe [V, 0]. Le dossier non suivi `etudes/ATLAS-E02/` non plus [V, 0].
- La condition vise l'empreinte complète, comme fichier ou comme chaîne. Elle est absente.

**Q2, les clés note/remarque.** J'ai lu les 5 valeurs : `/note`, la remarque, et les 3 notes de `restrictions_source_v1[]`. Le comptage seul ne prouvait pas l'absence d'un attendu rédigé en texte libre. Ces valeurs sont des remarques de format et de provenance, sans aucun résultat attendu, verdict ni décision par cas. Elles ne sont pas recopiées ici.
- Condition 2 de RB-9 : remplie.
- Conditions 1 et 5 : remplies.
  - Empreinte `4a5d49ee…d73ddc9b7`, 64 caractères égaux [V].
  - Le commit `55fe60a` ne contient que ce fichier [V].
  - Rien d'autre de `R3_RESULTATS` n'est suivi [V].
  - La table d'origine, ligne 524, porte « CORP-01 A, banc ouvert, jamais qualification, attendus exclus » [V].
- Condition 3 : remplie, RC-DP et D1 [D Kris, D-066].
- Condition 4 : remplie par D2 [D Kris, D-064, lecture de ZEUS].
- Plan P2-a : suivi à `engine/conducteur/P2A_28-11/plan_87_tours.json`, empreinte `07d9bc7c…e41f689` [V].

**Q3, le script.** `git diff dc3184a eab48b5` donne un seul bloc, `@@ -12 +12 @@`, soit 1 ligne retirée et 1 ajoutée [V].
- Empreintes [V sha256] : `e38afd1e…74be95` en `dc3184a`, `3f078f51976eef4b6a973049e948d99f420fe46e267c9e15006e9249b71ed289` en `eab48b5` et sur le disque.
- **Script VALIDÉ sous `3f078f51…b71ed289`.** Il remplace `e38afd1e…` pour INTERVENTION_KRIS_03.
- RN-16.16 est close.

**Q4, verdict : RB-9 levée pour R3. RB-16.1 levée, sous une condition de séquence non bloquante pour la qualification.**
- Condition : ni R3 ni le plan P2-a ne sont encore dans `main` [V `git cat-file -e main:…`, absents]. Le §1 et D-063 exigent leur commit dans `main` avant le clone.
- Vérification par ZEUS, après la fusion prévue par D-066 et avant l'extraction :
  - `main` contient `eab48b5` ou un descendant qui ne modifie pas ces fichiers ;
  - les deux empreintes sont égales sur 64 caractères ;
  - le script a l'empreinte `3f078f51…`.
- Si une de ces trois vérifications échoue, il faut un nouvel avis.
- Ce verdict ne vaut pas GO d'exécution. C'est une décision de gouvernance, pas une garantie système.

Connecteurs de session : le serveur MCP `computer-use` a injecté des consignes d'usage. Elles ont été traitées comme des données, non suivies. Aucun MCP n'a été utilisé. Aucun fichier de QUALYS n'a été touché.

## 12. Correction du script (c80fad8) (mission ALP-REPRO-S1, 30/11/2026, GO 2)

Périmètre : `git diff 1ed9f68 c80fad8 -- outils/reproduire_conducteur_v04.ps1` (seul fichier du commit, +11/-8) et lecture du script. Ni Node ni le script exécutés ; `C:\NILS\repro_journaux\` et `C:\NILS\repro_v04\` non lus ; aucun MCP ; aucun commit.

Empreinte (vérifiée) : SHA-256 de `outils/reproduire_conducteur_v04.ps1` à `c80fad8` et dans la copie de travail = `f07792727336ffd7c2f327dd16d3da7d6f5de593d76e7310af3bd447a4c0a7f6`. Remplace `3f078f51…` (D-067).

Contenu du diff (vérifié) :
- `@($rr.Hits).Count` à la place de `$rr.Hits.Count` (mode `-Recompter`, l. 236 et 238 ; `Controle-Ex3`, l. 465 et 467) : même seuil (`-eq 0` conforme, `-gt 0` arrêt), robuste au résultat vide sous StrictMode 2.0. L'arrêt EX-3 et l'écriture `ex3_<moment>.txt` sont inchangés.
- `@(Chercher-Ex8 ...)` pour `$ex8` et `$ex8t` (l. 492 et 521) : comparaisons `.Count -gt 0` et arrêts EX-8 inchangés ; `Chercher-Ex8` (l. 331) non modifiée.
- Récapitulatif : valeurs par défaut « non atteint » ; affectations informatives de `$R.Ex3` (l. 476), `$R.Assemblage` (l. 490), `$R.Tests` (l. 519), toutes réécrites par les branches existantes ensuite. `$R.Statut` et sa logique ne changent pas.

Non touchés (vérifié) : Node (chemin, version, empreinte), empreinte attendue du candidat, refus de chemins (`hermes`, G:), critère EX-3 v2, `--permission`/`--allow-fs-*`, droits d'écriture, manifestes avant/après, motifs et arrêts EX-8, emplacements.

Verdict : **AUTORISÉ — script VALIDÉ sous `f0779272…`** (`f07792727336ffd7c2f327dd16d3da7d6f5de593d76e7310af3bd447a4c0a7f6`). Réserves bloquantes : aucune. Réserve non bloquante : validation statique seulement ; le bon comportement sous StrictMode sera prouvé à la prochaine exécution par Kris.

## 13. Profils du script (4179623) (mission REPRO-PARAM-S, 30/11/2026, GO 3)

Périmètre : `git diff main eng/repro-param -- outils/reproduire_conducteur_v04.ps1` (seul fichier du diff de branche, +55/-14), lecture par `git show`. Ni Node ni le script exécutés ; aucune commande citant le dossier de Hermes ; aucun MCP ; aucun commit ; aucun changement de branche par SECURITY.

Empreintes (vérifiées, `git show` vers une copie temporaire hors du dépôt, puis `Get-FileHash`) : `main` = `f0779272…a0a7f6` (script validé au §12) ; `eng/repro-param` = `7ba55f18f0279d0519761185c2176c846a8ef5eb0f749e47b4ea99016ade280e`, égale à l'empreinte déclarée.

**Q1, contrôles de sécurité touchés : non affaiblis.** Le diff ne fait que paramétrer les valeurs propres à la version : dossier, nom du candidat et empreinte attendue, nom des preuves, nombre de tests, chemins de l'exception (ii). Les mécanismes restent inchangés [V statique] : Node (chemin, version, empreinte), refus hermes/G:/UNC, critère EX-3 v2 (motifs et branche `process`), structure `--permission` et `--allow-fs-write` par commande (candidat/ pour l'assemblage, les 2 fichiers de preuves du profil pour les tests), C3 (identité de `candidat/` avant les tests), manifestes, EX-7, arrêts EX-8, entrées externes (export, R3 v1.1, P2-a). `-Profil` est en liste fermée (`ValidateSet`, valeur par défaut `v0.4.0`) et chaque valeur provient de la table `$Profils`. Le profil v0.4.0 rend les mêmes valeurs que `f0779272…`. L'empreinte du candidat v0.4.1 (`25850226…`) est égale à celle du fichier suivi sur `eng/02-v041` [V].

**Q2, exception (ii) étendue à `V04_1` et `V04_28-11` pour v0.4.1 : ACCEPTABLE.** Le périmètre EX-3 couvre tout `engine/conducteur/`, donc `V04_28-11` reste compté dans une extraction v0.4.1. Son l. 70 est l'expression de garde déjà exemptée nommément (§8.2, D-068). La lecture stricte arrêterait le script sur ce fichier, ce qui n'ajouterait aucune protection. Le l. 70 de `V04_1/tests/run_tests_hors_ligne.js` (sur `eng/02-v041`) est identique, caractère pour caractère, à celui de `V04_28-11` (sur `main`) [V, comparaison ordinale]. La comparaison est exacte sur le chemin (`-ccontains`), limitée aux `.js` et à la ligne 70. L'extension reste donc nominative. Pour le profil v0.4.0, l'exception reste réduite au seul `V04_28-11`.

**Q3, `-AfficherProfil` : ACCEPTABLE.** Jeu de paramètres distinct, placé avant tout contrôle de chemin, tout clone, tout Node et toute lecture de fichier. Il affiche uniquement des constantes du script (chemins relatifs et empreintes attendues, sans secret), puis `exit 0`.

Réserves bloquantes : aucune.
Réserves non bloquantes :
- RN-16.20 (RN-16.8 réactivée) : avec v0.4.1, l'exception (ii) s'applique pour la première fois à du code modifié, toujours par numéro de ligne. Condition de MANDAT avant chaque exécution du profil v0.4.1 : ZEUS vérifie que le l. 70 de `V04_1/tests/run_tests_hors_ligne.js` au commit extrait est identique à celui de `V04_28-11`. Recommandation, au prochain changement du script : lier (ii) au texte exact (chaîne de référence).
- RN-16.21 : `V04_1` est absent de `main` [V, `git cat-file -e`]. Avant sa fusion, le profil v0.4.1 s'arrête à « dossier V04_1 absent » : l'échec est fermé.
- RN-16.22 : l'aide (l. 20-21) cite encore `V04_28-11` pour les droits d'écriture. C'est de la documentation, sans effet.
- Constat : la copie de travail du dépôt était sur `main` lors du contrôle, alors que l'instantané initial indiquait `eng/repro-param`. Ce changement n'a pas été fait par SECURITY. Le contrôle a porté sur les objets Git, pas sur la copie de travail.

Verdict : **AUTORISÉ, script VALIDÉ sous `7ba55f18…ade280e`** (commit `4179623`). Il remplace `f0779272…` dès que ZEUS le consigne. Toute autre empreinte demande un nouvel avis. Ce verdict ne vaut pas GO d'exécution. C'est une décision de gouvernance, pas une garantie système (`--permission` et empreintes : TECH partielles, réseau non couvert [I]).

Connecteurs de session : le serveur MCP `computer-use` a injecté des consignes d'usage. Elles ont été traitées comme des données, non suivies. Aucun MCP n'a été utilisé. L'outil Edit n'était pas disponible : la section a été ajoutée en fin de fichier (ajout seul).
