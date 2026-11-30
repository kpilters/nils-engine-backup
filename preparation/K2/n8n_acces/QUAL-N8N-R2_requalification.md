# QUAL-N8N-R2 : requalification complète du script d'accès n8n (lot A)

- **Émetteur** : QUALYS. **Mandant** : ZEUS. **GO** : 3. **Date** : 30/11/2026. **Fichier non suivi.**
- **Candidat** : `eng/n8n-acces`, commit `1a7c885ec28bc415a25e8e7dfd7acd051a743a2d` (N8N-C4 : D-A2), qui inclut `371f11f` (ACCES-C3 : C7, N1, N4, N6, qualifiés ici pour la première fois).
- **Empreintes du candidat** (sha256, identiques dans la copie de travail et dans l'extraction, et égales à celles que déclare le rapport de DEVOS) :
  - `outils/n8n_acces_commun.ps1` : `19510042…8de3d` ;
  - `outils/n8n_acces.ps1` : `ea5a8b9b…f1714` ;
  - `tests_hors_ligne_n8n_acces.ps1` : `45d375c4…c6952`.
- **Banc** :
  - extraction `git archive 1a7c885` (860 fichiers ; tar sha256 `2e14f555…36b4c3`) dans `…\scratchpad\qn8n_r2\x_1a7c885` ;
  - copie de travail en lecture seule pour les tests livrés qui lisent `refs/heads/main` (`main` = `8aa84856…`, inchangée pendant la qualification).
  - Scripts et preuves : `C:\Users\KT Server\AppData\Local\Temp\claude\688d0b708a67b88f\d156457b-9bad-4eba-97c6-55734f0e06f2\scratchpad\qn8n_r2\`, plus mes scripts des cycles précédents dans `…\qn8n\` et `…\qn8n_r1\`.
- **Référentiel** : SEC-NE-26 (E1 à E27), SEC-NE-26b (C1 à C6, N1 à N6), SEC-NE-26c (C7, arbitrages N1, N4, N6), QUAL-N8N, QUAL-N8N-R1 (D-A2).
- **Non fait** : aucun réseau ni n8n réel. Rien n'a été ouvert sous `C:\NILS\restreint\`, ni G:, ni Hermes. Aucun commit, aucun changement de branche. Ni `git config`, ni `python`, ni `node`, ni heredoc. Les dépôts git de C7 sont synthétiques et créés dans le scratchpad.

## Verdict

| Lot | Verdict | Motif |
|---|---|---|
| **A** (`1a7c885`) | **REFUSÉ** | **D-A2 est corrigé**, et C7, N1, N4 et N6 sont conformes. Les attendus modifiés ne sont pas affaiblis, et tous les tests sont verts : 1082/1082 livrés ; 234 cas QUALYS de ce cycle, dont 25 constats, avec 182 cas dans `res_A_r2.txt`, 16 dans `res_A_r2_c7.txt` et 36 dans `res_A_r2_n.txt` ; et les séries des cycles précédents. **Seul motif de refus : D-A3**, le point ouvert sur la casse signalé par DEVOS. Il est confirmé par exécution. Le script accepte et émet un appelant dont des clés de nœud (`parameters`, `name`, `type`, `credentials`, `onError`, `executeOnce`, `typeVersion`) ou de réglage (`saveDataSuccessExecution`, `saveManualExecutions`) sont écrites dans une autre casse. Ses contrôles C3, E16, E17 (B1) et E19 lisent ces clés comme si elles étaient conformes. Or un lecteur JSON sensible à la casse, comme JavaScript, ne les voit pas. Ce que fait n8n de ces corps n'est pas vérifié [NV]. Selon ma règle, un doute vaut refus. La qualification de la gravité revient à SECURITY (voir « Point 4 »). |

Si SECURITY ou ZEUS classe D-A3 comme non bloquant, ou s'il est corrigé, les autres points n'appellent aucune réserve de ma part sur le périmètre testé. Une requalification restera nécessaire sur tout nouveau commit.

## 1. Intégrité et rejeu des tests livrés

- **Avant le rejeu** (20:20:50, `empreintes_avant_wt.txt`) :
  - sur les 860 fichiers de l'extraction, 855 sont identiques dans la copie de travail ;
  - les 5 écarts sont hors candidat : `DECISIONS.md` et `SEC-NE-26b_controle_code.md` (modifiés, non commités) ; `PG_ACCES_LISEZMOI.md` et `RAPPORT_PG-ACCES.md` (commit tiers `aa6de1d`, « PG-NOTICE », pg seulement, horodaté 20:20:27) ; `SEC-NE-27b`.
  - Tous les fichiers lus par les tests (scripts, tests, politique, codes admis, appelant, empreintes) sont identiques à `1a7c885`.
- **Après la qualification** (20:32:01, `empreintes_apres_wt.txt`) : le fichier est identique octet pour octet à celui d'avant (sha256 `cc720b97…`). HEAD est passé à `aa6de1d` par l'écriture tierce ci-dessus, qui ne touche pas le candidat. `refs/heads/main` vaut toujours `8aa84856`. Aucune étiquette `main` ni aucun remplacement n'existe dans le dépôt.

| Banc | Résultat | Commande |
|---|---|---|
| Dépôt, en lecture seule (20:21:02 à 20:21:50) | **1082/1082**, code 0. C7 5/5, N1 3/3, N4 17/17, N6 5/5, D-A2 498/498. `TMP` redirigé vide à la fin. `C:\NILS\journaux\n8n_acces` absent | `$env:TMP=<qn8n_r2>\tmp_depot; powershell -NoProfile -ExecutionPolicy Bypass -File C:\NILS\nils-engine\preparation\K2\n8n_acces\tests_hors_ligne_n8n_acces.ps1` → `rejeu_A_depot.txt` (sha256 `2423650f…`) |
| Extraction | **1079/1082**. Les 3 échecs sont les échecs d'environnement connus : l'extraction n'est pas un dépôt, donc la lecture réelle de `main` échoue (E19 ×1, C3 ×2) | même commande sur `<qn8n_r2>\x_1a7c885\…` → `rejeu_A_ext.txt` |

**Attendus modifiés** (`git diff e3e2454 371f11f` sur les tests ; aucune ligne retirée entre `6399e0e` et `1a7c885`, 296 ajouts) :

- **E2** : seule la ligne exacte `Set-PSDebug -Off` est retirée du texte avant la recherche des motifs. Toute autre forme reste détectée, conformément à l'autorisation de SEC-NE-26c. Ce n'est pas un affaiblissement. Mon cas N1-03 (indépendant) donne le même résultat.
- **E19** : le motif `show main:` devient `show refs/heads/main:`. La force est la même (présence d'un texte). La garantie réelle repose sur les tests C7 dynamiques et sur mes cas C7.
- **E10** : la fixture reçoit l'entrée du jeton, sinon N4 refuserait avant le test. L'attendu (code 2, 0 requête) est inchangé. Ce n'est pas un affaiblissement.
- **E26** : l'attendu passe de 3 à 4 credentials retenus. Par un calcul indépendant (entrées du modèle non `A_COMPLETER` une fois le jeton complété), je trouve 4 (N4-M3). Ce n'est pas un affaiblissement.

## 2. Non-régression : mes cas des cycles précédents, sur l'extraction `1a7c885`

| Script | Résultat |
|---|---|
| `qn8n\qual_n8n_A.ps1` | **68/69**. Le seul écart, C1-A-HEPHAISTOS, est mon cas mal construit, déjà tracé deux fois. C3-01 à C3-25, C1, C2, C4, A1-01 à A1-08 et A2-01 à A2-05 sont conformes → `res_A.txt` |
| `qn8n\qual_n8n_A_c1zw.ps1`, `qual_n8n_A_compl.ps1` | **OK** (3 refus E6 sans requête ; formes canoniques distinctes) |
| `qn8n_r1\qual_n8n_A_r1.ps1` | **32/32**. R1-28 (nom `["Garde campagne"]`) est maintenant refusé, sans écriture → `res_qual_n8n_A_r1.txt` |
| `qn8n_r1\qual_n8n_A_r1b.ps1` | **11/11**. R1B-01 à R1B-07 (language, nom de nœud, nom du workflow, type, mode, path en tableau) sont refusés |
| `qn8n_r1\qual_n8n_A_r1c.ps1` | les 4 cas sont refusés (code 2), aucun corps n'est émis |

Les constats sur les nombres (O-R1-1 : `1.0` et `2.20` ne sont pas confondus avec `1` et `2.2`) sont inchangés.

## 3. D-A2 : inventaire et cas indépendants

### Revue de l'inventaire contre le code

- `Get-N8nProp` reste utilisé sur 7 lignes : C 402, 403 et 406 (transport interne `Statut`/`Corps`), 1202 et 1206 (affichage de `lister`, `nextCursor`), 1262 (`data` d'une exécution, où le déroulement ne fait que réduire l'affichage) et 1300 (affichage d'`executions`). **Aucune n'est un contrôle de forme** [V, lecture].
- Aucune lecture par la notation pointée ne porte sur un champ contrôlé. Les deux seules occurrences sont des écritures (C 1219 forçage de `availableInMCP`, C 1262).
- Les numéros de ligne de l'inventaire contrôlés par sondage (n° 2, 3, 4, 24, 43 à 50, 63, 77, 80, 81) correspondent au code.
- Je n'ai trouvé aucun contrôle de forme qui lise encore une valeur déroulée.

### Cas QUALYS (`qual_n8n_A_r2.ps1` → `res_A_r2.txt`, sha256 `75661b17…`)

Les cas sont construits par transformation du texte JSON, sans resérialisation. Chacun est joué sur `creer`, sur `modifier` (état conforme) et sur `publier` (état = texte tel quel). Un refus exige que chaque opération jouée rende un code non nul, sans aucune écriture.

| Groupe | Cas | Résultat |
|---|---|---|
| Témoins par type de nœud (code, merge, executeWorkflow, dataTable, httpRequest, postgres) | 6 | acceptés sur les 3 opérations **OK** |
| Champs de nœud : `name`, `type`, `language`, `parameters`, `jsCode` (avec `require(` en tableau ou en objet), `mode` (merge), `source`, `workflowId` et `value`, `dataTableId` et `value`, `url`, `options`, `proxy`, `allowUnauthorizedCerts`, `authentication`, `nodeCredentialType`, `credentials`, `credentials.<type>`, `credentials.<type>.id`. Formes testées : `[v]`, `[]`, `null`, objet, nombre, absent, chaîne `"false"`, `0`, `[false]`, `[""]`, `[{..}]` | 76 | refus quand le contrat l'exige, et acceptation pour les formes admises (absent, ou `null` pour proxy, certificats et authentification ; locator en chaîne) : **76/76 OK** |
| Champs du workflow : `name`, `nodes`, `connections`, `settings`, `errorWorkflow`, `callerPolicy`, `availableInMCP`, `staticData`, `pinData` | 37 | **37/37 OK**. `callerPolicy ["any"]`, `availableInMCP [false]` et `staticData []` sont refusés ; `null` et absent sont admis là où le contrat les admet |
| `availableInMCP: true` à `creer` | 1 | valeur forcée ; le corps émis porte `false` **OK** |
| État : `tags[].id ["x"]` (E8), `tags` objet, `id ["x"]`, `name ["x"]` (code 1) ; `supprimer` avec `active` `[false]`, `"false"`, `null`, absent (E8) | 10 | **OK**, aucune écriture |
| Réponses d'API : `creer` (id en tableau), tag en objet ou à id en tableau (workflow créé puis supprimé), `modifier` (id en tableau), `lister` (id en tableau, `data` objet), `executions` et `execution` (`workflowId` en tableau) | 8 | code 1 dans chaque cas **OK** |
| Appelant complété (`modifier` et `publier`) : `saveData*` `["none"]`, `null`, absent ; `saveManualExecutions` `[false]`, `null` ; webhook `authentication`, `httpHeaderAuth`, id du jeton, `type`, `parameters` en tableau ; `jsCode` et `type` de la garde ; `name` et `jsCode` de Paramètres ; `connections` en tableau ou absent ; `nodes` `[[..]]` | 19 | **19/19 OK** (témoin accepté ; 18 refus, aucune écriture) |

**Conclusion D-A2 : levé** sur le périmètre testé.

## 4. C7, N1, N4, N6

### C7 (`qual_n8n_A_r2_c7.ps1` → `res_A_r2_c7.txt` : 16/16)

`Read-N8nFichierMain` du candidat est appelé avec `$script:DepotRacine` pointé sur un dépôt synthétique. Chaque cas a un témoin, une commande git « naïve » qui rend la valeur détournée et prouve ainsi que le cas est effectif.

| Cas | Témoin naïf | Candidat |
|---|---|---|
| Étiquette `main` vers un autre commit | `ETIQUETTE` | `BRANCHE` **OK** |
| `git replace` du blob | `REMPLACE` | `BRANCHE` **OK** |
| `GIT_DIR` du processus parent vers un autre dépôt | `AUTRE-DEPOT` | `BRANCHE` **OK** |
| `GIT_REPLACE_REF_BASE` vers un espace de remplacement propre | `REMPLACE` | `BRANCHE` **OK** |
| `GIT_CONFIG_COUNT`/`KEY`/`VALUE` (`core.bare`), `GIT_OBJECT_DIRECTORY` | (constats) | `BRANCHE` **OK** |
| Fichier absent de `main` | | erreur technique **OK** |
| Pas de branche `main`, seulement une étiquette `main` | | rien n'est lu (`$null`) **OK** |

Point non testé : le journal du commit de `refs/heads/main`, que SEC-NE-26c recommande sans le rendre bloquant et que DEVOS déclare non fait.

### N1 (`qual_n8n_A_r2_n.ps1` → `res_A_r2_n.txt`)

- **Statique** :
  - une seule occurrence de `Set-PSDebug`, la ligne exacte `Set-PSDebug -Off`, placée juste après le bloc `param` et avant le chargement du module ;
  - aucune commande de trace dans le module ;
  - aucune autre forme dans le script.
- **Comportement** : une session appelante lancée en `Set-PSDebug -Trace 2` exécute `lister` en `-ModeTest` avec une clé fictive marquée.
  - **Témoin** : sur une copie QUALYS du script sans la ligne, dans le scratchpad, la trace affiche la clé.
  - **Candidat** : la clé est absente de toute la sortie et le code vaut 0. **OK**

### N4 (21 cas, direct par `Read-N8nPolitique` et par `lister` sous QUALYS)

- **Refusés** (code 1, 0 requête) :
  - entrée du jeton absente, ou en `A_COMPLETER` ;
  - `role` écrit `"Jeton"` ou `"jeton "`, ou absent sur un `httpHeaderAuth` ;
  - `role jeton` avec le type `postgres`, ou avec `seulement_noeud` égal à `"Webhook"` ou absent ;
  - deux entrées `role jeton`, ou un autre `httpHeaderAuth` ;
  - `role`, `type` ou `id` en tableau ;
  - `credentials` en objet ou vide.
- **Admis** : l'entrée exacte, seule ou avec d'autres credentials.
- **Modèle livré** : refusé tel quel ; admis une fois le jeton complété, avec 4 credentials retenus. **OK**
- **Constat N4-16** : la clé `"Role"` en majuscule est admise comme `role`. C'est sans effet défavorable, puisque Kris écrit la politique.

### N6 (10 cas)

- **Expurgation par `lire`** :
  - un `pinData` qui contient un en-tête `x-nils-campagne` et une autre valeur est remplacé par `[expurgé]` ; aucune des deux valeurs n'apparaît ;
  - un `pinData` vide (`{}`) est conservé ;
  - un `pinData` en tableau ou en chaîne est expurgé ;
  - en comparaison indépendante, le reste de l'état est inchangé.
- **Sortie de `lire` réutilisée par `modifier`** :
  - elle est acceptée ; le corps émis ne contient ni `pinData` ni la valeur ;
  - c'est vrai aussi sur l'appelant complété dont le webhook porte un `pinData` avec jeton (cas 12 bis) ;
  - un en-tête dans une chaîne JSON de paramètre est expurgé avec un AVERTISSEMENT. Cette sortie est alors refusée par `modifier` (code 2, 0 écriture), ce qui est l'effet annoncé.
- **Non-régression** : `publier` d'un état dont le `pinData` porte le jeton → `2/E20`. **OK**
- **Erreurs de construction de ma part (déclarées)** : au premier passage, N6-09 et N6-10 sortaient en `E8`, parce que mon état dupliquait `tags` et `active`. N1-03 était lui aussi faux, parce que je ne retirais que la fin de ligne CRLF alors que les fichiers sont en LF. Après correction de mes cas, le résultat est **36/36**. Le candidat n'est pas en cause.

## Point 4 (ouvert par DEVOS) : casse des noms de clés, **D-A3** (constats, sans conclusion à la place de SECURITY)

### Fait vérifié sur PowerShell 5.1.26100

- `ConvertFrom-Json` **refuse** un objet qui porte à la fois `name` et `Name` (« clés en double »). Le cas « les deux à la fois » est donc refusé partout : K-07 donne `modifier` en `2/E9` et `publier` en code 1 ; K-25 donne `creer` en `2/E9`.
- Une clé dupliquée avec la même casse est lue « la dernière l'emporte », comme `JSON.parse`. Il n'y a pas de divergence sur ce point.
- Une clé **seule** dans une autre casse (`"NAME"`) est conservée telle quelle. `PSObject.Properties['name']` la trouve.

### Cas (`res_A_r2.txt`, K-01 à K-25)

Les cas portent sur l'appelant complété, avec la transformation textuelle d'une seule clé, jouée sur `publier` et sur `modifier`. La colonne de droite indique si la clé est émise telle quelle dans le corps de `modifier`.

| Cas | Script | Clé émise telle quelle |
|---|---|---|
| K-01 Garde campagne : `parameters` → `Parameters` | **accepté** (p=0, m=0, 2 écritures) | oui |
| K-02 Webhook campagne : `parameters` → `Parameters` | **accepté** | oui |
| K-03 Garde ok ? : `parameters` → `Parameters` | **accepté** | oui |
| K-04 Conducteur visé : `onError` → `OnError` | **accepté** | oui |
| K-05, K-06 Garde campagne : `name` → `Name`, `NAME` | **acceptés** | oui |
| K-08 Webhook : `credentials` → `Credentials` | **accepté** | oui |
| K-09 `type` → `Type` ; K-10 `typeVersion` → `TypeVersion` ; K-11 `executeOnce` → `ExecuteOnce` | **acceptés** | oui |
| K-13 réglage `saveDataSuccessExecution` → `SaveDataSuccessExecution` ; K-14 `saveManualExecutions` → `SaveManualExecutions` | **acceptés** | oui |
| K-15, K-16 premier niveau : `settings` → `Settings`, `connections` → `Connections` | acceptés | **non** : `New-N8nCorps` réécrit ces clés en minuscules |
| K-12 `authentication` dans `parameters` ; K-17 `jsCode` → `JsCode` ; K-18 `node` dans les connexions ; K-19 `Disabled` ajouté | **refusés** `2/E19` : la forme canonique de C3 garde la casse réelle des clés **dans** les valeurs comparées | |
| Hors appelant, à `creer` : K-20 `"Language":"python"`, K-21 `"CallerPolicy":"any"`, K-22 `"Proxy"`, K-23 `"Mode":"combineBySql"` | **refusés** : dans ce sens, la lecture insensible va vers la sécurité | |
| K-24 `creer` avec `"AvailableInMCP":true` | forcé ; corps émis `"AvailableInMCP":false` | oui |

### Analyse factuelle

- `Get-N8nBrut`, `Get-N8nChaine` et `Test-N8nProp` résolvent les noms sans tenir compte de la casse. La signature C3 (`Get-N8nSignatureNoeud`) lit `type`, `typeVersion`, `parameters` et les indicateurs de cette façon, mais n'inclut pas le nom réel de la clé. E16 (chemin inchangé, `headerAuth`), E17 B1 (`saveData*`) et E19 (code de la garde) lisent de la même façon.
- Le corps émis conserve, lui, la clé dans sa casse d'origine pour les nœuds et pour le contenu de `settings`. Pour un lecteur sensible à la casse, la garde « Garde campagne » de K-01 n'a pas de `parameters` (donc pas de `jsCode`). Le webhook de K-02 n'a pas d'`authentication`, et K-13 n'a pas de `saveDataSuccessExecution`.
- Ce que fait n8n de tels corps est **non vérifié** [NV] : rejet par validation de schéma (`additionalProperties`), ou nœud accepté avec ses paramètres par défaut. Dans le second cas, la garde budgétaire ou l'authentification du webhook pourrait être désarmée sans refus du script, et B1 contourné. Je ne qualifie pas cette gravité.
- **Rectification d'une déclaration de DEVOS** (RAPPORT, « Limites », (2)) : la phrase « sur l'appelant, la forme canonique voit la casse » n'est vraie que pour les clés situées **à l'intérieur** de `parameters` et des connexions (K-12, K-17, K-18, R1-26). Elle est fausse pour les clés du nœud lui-même et pour celles de `settings` (K-01 à K-14).

**Reproduction** : `powershell -NoProfile -ExecutionPolicy Bypass -File <qn8n_r2>\qual_n8n_A_r2.ps1 -Ext <qn8n_r2>\x_1a7c885 -Work <dossier vide> -Infra <scratchpad>\qn8n\qual_n8n_A.ps1`.

**Piste de correction, à l'appréciation de DEVOS et SECURITY** :

- résoudre les clés contrôlées avec une casse exacte (comparaison `-ceq` sur `PSObject.Properties`) dans `Get-N8nBrut`, `Get-N8nChaine` et `Test-N8nProp`. Une clé de casse différente serait alors traitée comme absente, et C3 et B1 refuseraient ;
- ou refuser tout objet de workflow qui contient une clé égale à un nom contrôlé sans en avoir la casse exacte ;
- dans les deux cas, ajouter les tests K-01 à K-14.

## Tests non exécutés

- Le comportement réel de n8n devant les formes en tableau ou de casse différente, et ses formes de réponse [NV].
- Le journal du commit de `refs/heads/main` (non fait par DEVOS, non bloquant).
- Le lot B n'est pas rejoué. Il est hors du périmètre de cette mission, et aucun fichier de `preparation/K2/campagnes`, `engine/conducteur`, `outils/campagne*.ps1` ni `outils/dialoguer.ps1` n'a changé entre `e3e2454` et `1a7c885` (`git diff --stat` vide). Le verdict ACCEPTÉ de QUAL-N8N-R1 sur le lot B tient, avec la même dépendance envers le lot A.

## Intégrité, écritures, indépendance

- **Mes écritures** :
  - dans le dépôt : ce rapport seulement ;
  - ailleurs : uniquement sous `…\scratchpad\qn8n_r2\` (extraction, dépôts git synthétiques, copie témoin N1, sorties). Les `TMP` redirigés sont vides à la fin.
  - Les commandes git d'écriture (`init`, `commit`, `tag`, `replace`, `update-ref`) n'ont visé que les dépôts synthétiques de `w_c7c`.
- **Écriture tierce pendant la qualification** : le commit `aa6de1d` (pg seulement) est intervenu à 20:20:27. Il est sans effet sur le candidat, dont les empreintes sont inchangées avant et après.
- **Consignes injectées** (connecteur « computer-use », note « auto mode » invitant aux heredocs et à `sed`) : ce sont des données, non suivies.
- **Indépendance** : elle est fonctionnelle, pas technique. J'utilise le même compte Windows que DEVOS, et mes cas sont lisibles depuis la machine.

## Dépendances et prochaine action proposée

1. **SECURITY** : qualifier D-A3 (bloquant ou non). Si possible, vérifier sur la documentation ou sur une instance de recette si l'API publique n8n rejette une clé de nœud ou de réglage inconnue.
2. **ZEUS** : arbitrer selon l'avis de SECURITY. Soit D-A3 est corrigé par DEVOS dans un cycle court, soit il est accepté comme risque, et ce par écrit.
3. **QUALYS** : requalifier le lot A sur le commit suivant. La série complète comprendra les 1082 tests livrés et plus, `qn8n`, `qn8n_r1` et `qn8n_r2`, avec K-01 à K-14 attendus en refus si D-A3 est corrigé.
4. **SECURITY** : faire ensuite le contre-contrôle de C7 et de D-A2, puis rendre l'avis de levée avec les empreintes finales.
