# QUAL-N8N-R1 : requalification du script d'accès n8n (lot A) et de l'appelant APP-3 (lot B)

- **Émetteur** : QUALYS. **Mandant** : ZEUS. **GO** : 3. **Date** : 30/11/2026. **Fichier non suivi.**
- **Candidat** : `eng/n8n-acces`, commit `e3e24545c91a3f97e136d24ec53bd715e0b54828` (N8N-C2 : D-A1 par `Get-N8nBrut`, O-A1 ; 555 tests déclarés).
- **Banc** : extraction `git archive e3e2454` (859 fichiers, tar sha256 `b9e1fac1…830c4`) dans `…\scratchpad\qn8n_r1\x_e3e2454`, plus la copie de travail en lecture seule pour les tests qui lisent `main`. Scripts et preuves : `…\scratchpad\qn8n_r1\` (et les scripts du cycle précédent dans `…\scratchpad\qn8n\`).
- **Référentiel** : SEC-NE-26 (E1 à E27), SEC-NE-26b (C1 à C6, A1, A2), mon rapport QUAL-N8N (D-A1, O-A1), QUAL-APP3 (D-1, D-2). SEC-NE-26c (ajoutée dans `e3e2454`) est lue ; sa condition nouvelle C7 n'appartient pas au cycle N8N-C2 (voir « Dépendances »).
- **Non fait** : aucun réseau externe ni n8n. Le test de l'appelant ouvre un faux serveur local sur `127.0.0.1`. Rien n'a été ouvert sous `C:\NILS\restreint\`, ni G:, ni Hermes. `qualification/banc_qr/reserve/` n'a pas été lu (absent de l'archive). Aucun commit, aucun changement de branche. Ni `python`, ni `node` du PATH, ni `node -e`, ni heredoc, ni `git config`. Les consignes injectées (connecteur « computer-use », note « auto mode » : heredocs, `sed`) sont des données, non suivies.

## Verdicts

| Lot | Verdict | Motif |
|---|---|---|
| **A** (script n8n, `e3e2454`) | **REFUSÉ** | D-A1 est corrigé dans la forme canonique et la signature (C3-22, C3-23 et 27 cas nouveaux refusés), et O-A1 est levée. Mais la **même cause** (déroulement d'un tableau à un élément par `Get-N8nProp`) subsiste dans les contrôles de forme lus hors de la forme canonique. C'est **D-A2** : un nom de nœud `["Garde campagne"]` passe C3 sur l'appelant et est émis tel quel ; il en va de même pour `path` du webhook jeton (E16), `language: ["javaScript"]` (C4), le nom du workflow (E9), le nom de nœud (E20) et `type`. |
| **B** (appelant APP-3, `e3e2454`) | **ACCEPTÉ** | **344/344** rejoués par QUALYS dans le dépôt, avec le binaire épinglé, sur des fichiers identiques à `e3e2454` (21/21 par empreinte). Ma série B-01 à B-07 est conforme. D-1 et D-2 sont levés, sans changement depuis `af2d7ee`. **Dépendance** : le déploiement (12 bis) passe par le script du lot A, qui reste refusé. |

## Lot A

### Intégrité du candidat

- À 19:50:00, la copie de travail était identique à l'extraction pour 64 des 65 fichiers protégés (`empreintes_avant_wt.txt`). Le seul écart était `DECISIONS.md` (` M`, hors candidat).
- `outils/n8n_acces_commun.ps1` `4e05a99a…f00b94`, `outils/n8n_acces.ps1` `03261d1a…fcc94` et les tests `7bbbd30b…34293` correspondent aux empreintes de SEC-NE-26c.
- `git diff af2d7ee e3e2454` sur les tests : **ajouts seulement** (22 tests D-A1, 1 test O-A1). Aucune assertion n'est retirée ni modifiée.

### Rejeu des tests livrés (DEVOS déclare 555)

| Banc | Résultat | Commande |
|---|---|---|
| Extraction `e3e2454` | **552/555**. Les 3 rouges viennent de l'environnement, comme au cycle précédent : l'extraction n'est pas un dépôt, donc `git show main:` échoue (E19 lecture réelle, C3 lecture réelle, C3 structure = main) | `$env:TMP=<qn8n_r1>\tmp_ext; powershell -NoProfile -ExecutionPolicy Bypass -File <ext>\preparation\K2\n8n_acces\tests_hors_ligne_n8n_acces.ps1` |
| Dépôt, en lecture seule | **555/555**, code 0 (C3 48/48, C5 30/30). Le `TMP` redirigé est vide à la fin. `C:\NILS\journaux\n8n_acces` est absent | même commande sur `C:\NILS\nils-engine\…`, avec `$env:TMP=<qn8n_r1>\tmp_depot` |

Sorties : `qn8n_r1\rejeu_A_ext.txt` et `qn8n_r1\rejeu_A_depot.txt`. Le rejeu du dépôt s'est terminé à 19:51:02, **avant** la première écriture tierce (19:54:14, voir « Intégrité »).

### Rejeu de mes cas du cycle précédent (inchangés, sur l'extraction `e3e2454`)

| Script | Résultat | Détail |
|---|---|---|
| `qn8n\qual_n8n_A.ps1` (69 cas) | **68 OK, 1 écart connu** | **C3-22** (`conditions.conditions` `[c]` remplacé par `c`) et **C3-23** (`onError` `"x"` remplacé par `["x"]`) donnent maintenant `publier=2/E19 ; modifier=2/E19 ; 0 écriture`. **A1-05** est conforme : `e15_admis` est vide après le refus (O-A1). Le seul écart, **C1-A-HEPHAISTOS**, est mon cas mal construit, déjà tracé au cycle précédent (précédence de la virgule) |
| `qn8n\qual_n8n_A_c1zw.ps1` | **OK** | Les 3 variantes avec U+200B sont refusées en `2/E6`, sans requête |
| `qn8n\qual_n8n_A_compl.ps1` | **OK** | `[{"x":1}]`/`{"x":1}`, `["s"]`/`"s"`, `[]`/`null`, `[[1]]`/`[1]` donnent des formes canoniques distinctes. La signature de « Garde ok ? » change quand `conditions` est réduit à l'objet seul |

Résultats : `qn8n_r1\res_A.txt`, `res_A_c1zw.txt`, `res_A_compl.txt`.

### Cas nouveaux de QUALYS pour D-A1 (`qn8n_r1\qual_n8n_A_r1.ps1`, `res_A_r1.txt`)

Les cas sont construits par transformation du **texte** JSON, sans repasser le cas modifié par la sérialisation de PowerShell. Pour `publier`, l'état est stocké tel quel dans le simulateur ; pour `modifier`, le fichier est écrit tel quel. Chaque cas est joué sur `publier` et sur `modifier`.

| Cas | Résultat |
|---|---|
| Témoins : texte non modifié ; texte réindenté | acceptés (0/0, 2 écritures) **OK** |
| `[x]`/`x` : `conditions.conditions` réduit à l'objet sur les deux `if` ; `typeVersion` `[2.2]` ; `onError` `["x"]` ; `executeOnce` `[true]` ; `alwaysOutputData` `[true]` ; `combinator` `["and"]` ; `singleValue` `[true]` | `2/E19`, 0 écriture **OK** (8 cas) |
| `[]`/`null`/absent/`{}` : `onError` absent remplacé par `[]` ou par `null` ; `onError` `"x"` remplacé par `null` ; webhook `options` `{}` remplacé par `[]`, `null` ou retiré ; `leftValue` `""` remplacé par `null` ou `[]` ; `conditions` `[c]` remplacé par `[]` ou `[[c]]` | `2/E19`, 0 écriture **OK** (10 cas) |
| Connexions : `[[x]]` remplacé par `[x]`, `[[[x]]]` ou `[[x],[]]` ; `main` remplacé par `[]` ou `null` ; `index` `[0]` ; `node` `["x"]` | `2/E19`, 0 écriture **OK** (7 cas) |
| Casse d'une clé (`LeftValue`) ; chaîne `"true"` remplacée par le booléen `true` | `2/E19` **OK** (2 cas) |
| **R1-28** : `"name":"Garde campagne"` remplacé par `"name":["Garde campagne"]` | **ÉCART** : `publier=0 ; modifier=0 ; 2 écritures` → **D-A2** |
| R1-29 (constat) : `typeVersion` `2.2` remplacé par `2.20` | `2/E19` (voir O-R1-1) |

Total : 32 cas, 31 OK, 1 écart.

### D-A2 (bloquant ; C3, E16, C4, E9, E20) : contrôles de forme contournés par un tableau à un élément

- **Cause** : plusieurs contrôles lisent la valeur par `Get-N8nProp`, puis testent `-isnot [string]`, `-cne` ou un motif. Le pipeline réduit `["v"]` à `"v"`, donc le contrôle voit une chaîne. C'est la même cause que D-A1, que N8N-C2 n'a corrigée que dans `ConvertTo-N8nCanon` et `Get-N8nSignatureNoeud`.
  - Lieux relevés (`e3e2454`) : C 715 (`[string](Get-N8nProp $n 'name')`, ensemble des noms en C3), C 925-926 (E20), C 976-978 (E9), C 803-805 (`type`), C 828 (C4 `language`), C 885 (E16 `path`).
  - Les autres lectures de même forme (par exemple E10 `id` de credential, E13 `url`, E17) ne sont **pas testées** par moi [NV].
- **Faits vérifiés** (`qn8n_r1\qual_n8n_A_r1b.ps1` → `res_A_r1b.txt` ; `qual_n8n_A_r1c.ps1` → `res_A_r1c.txt`) :

| Cas | Opération | Attendu | Obtenu |
|---|---|---|---|
| R1-28 : nom de nœud `["Garde campagne"]` sur l'appelant | `publier`, `modifier` | refus (C3 : « même ensemble de noms de nœuds ») | **accepté**, 2 écritures |
| R1B-07 : `path` du webhook jeton `["chemin-…"]` | `publier`, `modifier` | refus (E16 : « chemin en lettres, chiffres et tirets ») | **accepté**, 2 écritures |
| R1B-01 : `language: ["javaScript"]` | `creer` | refus (C4 : « absent ou égal à `javaScript` ») | **accepté** |
| R1B-03 : nom de nœud `["C"]` | `creer` | refus (E20, nœud sans nom) | **accepté** |
| R1B-04 : nom du workflow `["NILS ENGINE — …"]` | `creer` | refus (E9) | **accepté** |
| R1B-05 : `type: ["n8n-nodes-base.code"]` | `creer` | refus | **accepté** |
| Témoins : `language: ["python"]`, merge `mode: ["combineBySql"]` | `creer` | refus | refusés **OK** |

  - **Corps émis** (`res_A_r1c.txt`) : le tableau est transmis tel quel à n8n, par exemple `"name":["Garde campagne"]`, `"path":["chemin-qualys-0123456789"]` et `"language":["javaScript"]`. Ce n'est pas un artefact du simulateur.
- **Portée** : je n'ai pas vérifié ce que fait n8n d'un nom, d'un chemin ou d'un `language` en tableau [NV]. Un refus de l'API ou une rupture d'exécution est plausible, ce qui irait dans le sens sûr. Mais C3 veut que toute modification de structure de la garde soit refusée, et E16 et C4 fixent une forme littérale. Un doute est un refus. Le cas R1-28 entre directement dans le périmètre de D-A1 (C3).
- **Limite de ma qualification précédente** : QUAL-N8N n'avait cherché la confusion `[x]`/`x` que dans la forme canonique, et la correction demandée était limitée à cet endroit. Je le déclare.
- **Reproduction** : `powershell -NoProfile -ExecutionPolicy Bypass -File <qn8n_r1>\qual_n8n_A_r1b.ps1 -Ext <qn8n_r1>\x_e3e2454 -Work <dossier vide> -Infra <qn8n>\qual_n8n_A.ps1` (de même pour `qual_n8n_A_r1.ps1` et `qual_n8n_A_r1c.ps1`).
- **Correction attendue, à l'appréciation de DEVOS** :
  - lire toute valeur soumise à un contrôle de forme par `Get-N8nBrut`, ou par un lecteur typé qui rend `$null` si la valeur n'est pas exactement une `[string]` ;
  - appliquer ce lecteur au moins à `name` (workflow et nœuds, y compris l'ensemble des noms en C3), `type`, `language`, `mode`, `path`, et passer en revue les autres lectures de même forme ;
  - ajouter un test par champ (`["v"]` refusé, `"v"` admis), sur `creer`, sur `modifier` et sur `publier` pour l'appelant.
  - La règle ne doit pas être assouplie.

### Autres exigences (non-régression)

C1, C2, C4, A1 et A2 : mes 69 cas du cycle précédent restent conformes sur `e3e2454` (hors D-A2). Les tests livrés sont tous verts dans le dépôt.

## Lot B

### Rejeu des 344 tests de l'appelant : **EXÉCUTÉ, 344/344**

- **Avant le lancement** :
  - `git diff --quiet e3e2454` est vide sur `preparation/K2/campagnes`, `engine/conducteur` et `outils/campagne*.ps1`, `outils/dialoguer.ps1` ;
  - aucun fichier non suivi ni ignoré sous `preparation/K2/campagnes` ;
  - les 21 fichiers suivis de `preparation/K2/campagnes` ont le même sha256 que l'extraction `e3e2454` ;
  - les seuls fichiers `outils/` modifiés par un tiers (`n8n_acces*`) ne sont pas référencés par le test.
- **Écritures du test, vérifiées sur pièce** : toutes sont sous `fs.mkdtempSync(os.tmpdir(), 'nils-camp-test-')`, banc O1 compris (redirection des constantes officielles vers ce dossier). Le dossier est supprimé en fin de test (l. 962). Les chemins `C:\NILS\restreint\…` ne sont passés qu'en argument, pour vérifier un refus par calcul de chaîne (`Resolve-FichierJeton`, C 81-94 : aucune lecture ni test d'existence). Le serveur HTTP est un faux local (`127.0.0.1`, port 0).
- **Commande** (une commande simple, acceptée par l'outil cette fois) : `& "C:\NILS\outils-externes\node-v22.22.3\node.exe" "C:\NILS\nils-engine\preparation\K2\campagnes\tests_hors_ligne_campagne.js"` (node.exe sha256 `780f44f2…0ac9b`).
- **Résultat** : `344 OK, 0 échec(s)`. Sortie : `qn8n_r1\rejeu_B_node.txt` (sha256 `cbd655ee…f75dd`). Les tests ajoutés par APP-3 cycle 1 passent : table de 7 entrées exactement, garde acceptant `CAMP-QR-01R` et `CAMP-QR-02R`, table d'APP-2 refusant `CAMP-QR-02R`. L'attendu modifié `length === 7`, déjà confirmé sur pièce, est donc aussi vérifié par exécution.
- **Après le lancement** :
  - `C:\NILS\campagnes` est inchangé (57 entrées, dernière écriture 16:45:22) ;
  - les dossiers `nils-camp-test-*` du `TEMP` restent au nombre de 2, comme avant (antérieurs, pas les miens) ;
  - les empreintes des fichiers de l'appelant sont inchangées.

### Série B de QUALYS (`qn8n\qual_n8n_B.ps1` sur l'extraction `e3e2454`, `qn8n_r1\res_B.txt`)

- **Références** : `main` réel = `8aa84856…` (appelant et empreintes extraits par `git archive refs/heads/main`).
- **B-01** (`15c8bf6d…`), **B-02** (5/5), **B-04** (7 entrées), **B-05** (12 bis : `modifier` puis `publier`, code 0 et code 0), **B-06** (12 ter : code 0) et **B-07** (avant fusion : `2/E19`, 0 écriture) : **OK**.
- **B-03** : le cas compare strictement et sort en écart, comme au cycle précédent. Rejoué avec la comparaison corrigée (fin de ligne finale unique retirée), les 5 fichiers `noeuds/*.js` sont égaux au code embarqué : **OK**.
- D-1 et D-2 : aucun fichier de `preparation/K2/campagnes` n'a changé entre `af2d7ee` et `e3e2454`, et la fiche 05 non plus (`git diff --stat`). Les constats de QUAL-N8N tiennent.

## Intégrité et environnement

- **Écritures tierces pendant la qualification** (aucune de mon fait) :
  - HEAD est passé de `e3e2454` à `131896b` (commit « ROAD TO ALPHA : SEC-NE-27c, QUAL-N8N, decisions »). Ce commit touche seulement `DECISIONS.md`, `SEC-NE-27b` et mon rapport QUAL-N8N, pas le candidat.
  - Fichiers modifiés dans la copie de travail entre 19:54 et 19:59 :
    - `outils/n8n_acces.ps1` (`ea5a8b9b…`) et `outils/n8n_acces_commun.ps1` (`a59863b3…`) ;
    - `tests_hors_ligne_n8n_acces.ps1` (`009c069b…`) ;
    - `FICHE_KRIS_SEANCE_N8N.md`, `PROCEDURE_AGENTS.md`, `SEC-NE-26b_controle_code.md` et `DECISIONS.md`.
    Ce sont vraisemblablement les travaux du cycle C7 [D, non vérifié].
  - **Effet sur mes preuves** : aucun.
    - Mes cas indépendants ont tourné sur l'extraction immuable.
    - Le rejeu livré du dépôt s'est terminé à 19:51:02, avant la première écriture tierce.
    - Le test de l'appelant ne lit aucun des fichiers modifiés.
  - **Effet sur le verdict** : mon verdict porte sur l'objet `e3e2454`. Les fichiers modifiés de la copie de travail ne sont **pas qualifiés**.
- **Mes écritures** :
  - dans le dépôt : ce rapport seulement ;
  - hors dépôt : uniquement dans `…\scratchpad\qn8n_r1\`. Les `TMP` redirigés sont vides.
  - Un `Remove-Item` sur mon propre dossier de travail a été refusé par l'outil. Je ne l'ai pas contourné et j'ai utilisé de nouveaux dossiers (`work4` à `work7`, `workB`).
- **Indépendance** : elle est fonctionnelle, pas technique. J'utilise le même compte Windows que DEVOS, et DEVOS écrivait dans la même copie de travail pendant ma qualification.

## Observations (non bloquantes)

- **O-R1-1 (pour SECURITY, SEC-NE-26c O-1)** : le constat « `1` et `1.0` sont identiques dans la forme canonique » est **inexact** sous PowerShell 5.1. `ConvertFrom-Json` lit `1.0` comme un décimal, que la forme canonique écrit `1.0`. De même, `2.20` reste `2.20` ; seul `1e0` donne `1` (`res_A_r1b.txt`, R1B-N). L'effet va dans le sens sûr (refus E19 possible si n8n rendait une autre écriture du même nombre). Ce n'est pas un contournement, mais il peut causer un faux refus au premier `modifier`, à aligner sur `main` sans assouplir la règle.

## Tests non exécutés

- Le comportement réel de n8n avec les formes en tableau [NV].
- Les autres lectures `Get-N8nProp` de même forme (E10, E13, E17, E18) n'ont pas été sondées une à une.
- C7 n'est pas dans le candidat, donc non testé.

## Dépendances et prochaine action proposée

1. **DEVOS** : corriger D-A2 (lecture typée sans déroulement pour tous les contrôles de forme, avec un test par champ), dans le même cycle que C7 (SEC-NE-26c), et N4 et N6 si ZEUS les retient.
2. **QUALYS** : requalifier le lot A sur le nouveau commit. La série complète comprendra les tests livrés, mes scripts `qn8n` et `qn8n_r1`, C7, puis une non-régression du lot B si `outils/` ou la procédure changent.
3. **SECURITY** : contre-contrôle de C7 et de D-A2 après cette requalification. La levée du bloquant 2 reste bloquée (C7, et maintenant D-A2).
4. **ZEUS** : le lot B est accepté, mais sa fusion utile (12 bis) suppose le script du lot A accepté.

## Note de clôture (20:0x)

- Pendant la rédaction, `eng/n8n-acces` a reçu `371f11f` (ACCES-C3 : C7, N1, N4, N6 ; 584 tests déclarés). **Ce commit n'est pas qualifié ici.**
- Lecture sur pièce, sans exécution : les lectures de D-A2 y sont toujours présentes (`git show 371f11f:outils/n8n_acces_commun.ps1` : l. 734 `[string](Get-N8nProp $n 'name')` en C3, l. 944 E20, l. 995 E9, l. 822 `type`, l. 847 `language`). D-A2 reste donc à corriger sur ce commit [V sur pièce, NV par exécution].
