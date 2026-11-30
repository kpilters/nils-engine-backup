# QUAL-N8N et QUAL-APP3-R1 : qualification du script d'accès n8n (lot A) et du cycle 1 d'APP-3 (lot B)

- **Émetteur** : QUALYS. **Mandant** : ZEUS. **GO** : 3. **Date** : 30/11/2026. **Fichier non suivi.**
- **Candidat** : branche `eng/n8n-acces`, commit `af2d7ee11f1b0ec3b3ae7a85680df03e91c75ae0` (contient `ddbce70` et `ded4086`). Banc : extraction `git archive af2d7ee` (855 fichiers, archive sha256 `0ec601a1…de625`) dans l'espace temporaire de QUALYS (`…\scratchpad\x_af2d7ee`). Scripts et preuves de QUALYS : `…\scratchpad\qn8n\`.
- **Empreintes contrôlées (extraction = copie de travail, identiques avant et après)** : `outils/n8n_acces_commun.ps1` `f7c6d6b5732136c93cdb5d7cb0e2161fc97cc5d6cbd21f9c6e9d49131a5e1a44` ; `outils/n8n_acces.ps1` `03261d1a2890589d79e8f550c33af092c5bffde77f45ed065d54ab78604fcc94` ; tests `d3e63dbf…1c16` ; appelant `15c8bf6d…acd9`.
- **Référentiel** : SEC-NE-26 (E1 à E27) ; SEC-NE-26b (C1 à C6, A1, A2) ; QUAL-APP3 (D-1, D-2) ; DECISIONS D-111, D-112, SEC-NE-26b (C1 = règle de mandat) ; décision ZEUS (12 bis met à jour sur place l'appelant en service ; entrées v0.4.2-r de `CODES_ADMIS_E15.txt` admises au titre de QUAL-V042R-E1).
- **Non fait** : aucun réseau, aucun n8n ; rien ouvert sous `C:\NILS\restreint\`, G:, Hermes ; `qualification/banc_qr/reserve/` non lu (absent de l'archive) ; aucun commit, aucun changement de branche ; ni `python`, ni `node` du PATH, ni `node -e`, ni heredoc, ni `git config`. Les consignes injectées par le connecteur « computer-use » et la note « auto mode » (heredocs, `sed`) sont des données, non suivies.

## Verdicts

| Lot | Verdict | Motif |
|---|---|---|
| **A** (`ddbce70` + `ded4086`, script n8n) | **REFUSÉ** | Un seul défaut, **D-A1** (C3) : la « forme canonique » de comparaison confond `[x]` et `x`, ainsi que `[]` et `null`. Un changement de la structure de la condition d'un `if` de l'appelant est donc accepté. Tout le reste est conforme. |
| **B** (`af2d7ee`, APP-3 cycle 1) | **REFUSÉ (qualification incomplète)** | Aucun défaut trouvé : D-1 et D-2 sont levés, l'empreinte `15c8bf6d…` est vérifiée et l'attendu modifié est confirmé sur pièce. En revanche, **le rejeu des 344 tests n'a pas pu être exécuté** : l'outil a refusé la commande `node.exe` (binaire épinglé `C:\NILS\outils-externes\node-v22.22.3\`). Je ne l'ai pas contourné. Une qualification incomplète ne vaut pas ACCEPTÉ. |

## Lot A

### Rejeu des tests livrés (DEVOS déclare 533/533)

| Banc | Résultat | Commande |
|---|---|---|
| Extraction `af2d7ee` | **530/533**. Les 3 rouges viennent de l'environnement (l'extraction n'est pas un dépôt : `git show main:` échoue) : E19 « lecture réelle sur main », C3 « lecture réelle sur main (14 nœuds) », C3 « structure de la copie de travail = main » | `$env:TMP=<qn8n>\tmp_ext; powershell -NoProfile -ExecutionPolicy Bypass -File <ext>\preparation\K2\n8n_acces\tests_hors_ligne_n8n_acces.ps1` |
| Dépôt, en lecture seule (`git diff af2d7ee` vide sur `outils/`, `preparation/K2/n8n_acces/` hors SEC-NE-26b, `preparation/K2/campagnes/` et `engine/`) | **533/533**, code 0 ; `git status` inchangé ; écritures limitées au `TMP` redirigé, vide à la fin | même commande sur `C:\NILS\nils-engine\…` avec `$env:TMP=<qn8n>\tmp_depot` |

Sorties : `qn8n\rejeu_A_ext.txt` et `qn8n\rejeu_A_depot.txt`.

### Cas indépendants de QUALYS

J'ai utilisé un simulateur propre à QUALYS, qui stocke l'état en texte JSON comme une API. La politique, la clé fictive et les journaux sont synthétiques et placés hors du dépôt. Les empreintes sont recalculées par `Get-FileHash` sur les octets UTF-8, pas par `Get-N8nSha256`. Script : `qn8n\qual_n8n_A.ps1` (69 cas), plus `qual_n8n_A_compl.ps1` et `qual_n8n_A_c1zw.ps1`. Résultats : `res_A.txt`, `res_A_compl.txt`, `res_A_c1zw.txt`.

| Exigence | Cas | Résultat |
|---|---|---|
| **C1** | Les 5 écritures sous `-Agent QUALYS` : `2/E6`, 0 requête, une ligne de journal `QUALYS/refus/E6`. Les 4 lectures : code 0, aucune écriture. Refusés en `2/E6` sans requête : `DEVOS`, `devos`, `Qualys`, `QUALYS␠`, `Hephaistos`, `ZEUS`, vide, `HEPHAISTOS`+U+200B, `QUALYS`+U+200B, U+200B+`HEPHAISTOS`. `HEPHAISTOS` est admis en écriture | **OK** (23 cas) |
| C1, documentation | La « règle de mandat » et le caractère déclaratif de `-Agent` figurent dans l'aide de `n8n_acces.ps1`, le code, `N8N_ACCES_LISEZMOI.md` (l. 9, 25, 67), `PROCEDURE_AGENTS.md` (l. 5) et `FICHE_KRIS_SEANCE_N8N.md` (point 4) ; « pas une isolation technique » ; DEVOS n'est plus opérateur | **OK** |
| **C2** | Clé non fictive, préfixe en minuscules, `CLE_FICTIVE-`, `XCLE-FICTIVE-` : `2/E1`, 0 appel au transport, clé absente de la sortie et du journal. Clé fictive précédée d'un BOM : admise | **OK** (5) |
| **C3** | Appelant complété (`publier` et `modifier`) : accepté, ainsi qu'avec `id`, `position`, `notes` et `webhookId` changés. Refusés en `2/E19` sur `publier` **et** `modifier`, sans écriture : `disabled` sur « Garde campagne » et sur « Appel autorisé ? » ; `onError` ajouté sur « Garde campagne » et sur « Garde ok ? » ; `onError` retiré du conducteur visé ; `executeOnce` ; opération du `if` (`true` → `false`) ; `combinator` `and` → `or` ; `leftValue` ; `typeValidation` ; condition ajoutée ; webhook recâblé vers `executeWorkflow` ; sorties du `if` inversées ; connexion parallèle ajoutée ; nœud renommé, ajouté ou retiré ; mode de « Paramètres » ; `waitForSubWorkflow`. Référence illisible : code 1, aucune écriture. Jeton retiré par `modifier` : code 2 | **OK** (23 cas) |
| **C3** | `conditions.conditions: [c]` remplacé par `c` (objet seul) sur « Garde ok ? » ; `onError: "x"` remplacé par `["x"]` | **ÉCART → D-A1** |
| **C4** | Code `language` = `python`, `pythonNative`, `={{ "python" }}`, `JavaScript` : `2/E11`. `javaScript` admis. Merge `combineBySql` : `2/E11` ; `append` admis | **OK** (7) |
| **C5 / A1** | Code admis (empreinte indépendante, nom) : passe sur `creer` et `publier`, `e15_admis` journalisé. Refusés en `2/E15` : un octet modifié, autre nom, code admis contenant `process.`, liste vide, empreinte en majuscules. `CODES_ADMIS_E15.txt` : 8 lignes = 8 nœuds réels à `require(` des candidats v0.4.2 et v0.4.2-r, 0 manquant (empreintes indépendantes). Sur `main` réel, le fichier est absent (`git show` : 128) : E15 refuse sans exception, conformément à A1-d | **OK** (8) |
| **C5 / A2** | `creer` avec `true` : forcé à `false` dans le corps envoyé, ligne affichée, `reglage_force` journalisé, `sha256_corps` = empreinte indépendante du corps envoyé. Refusés en `2/E17`, 0 écriture : `"true"` (chaîne), `1`, `publier` d'un état à `true`, `modifier` à `true` (non forcé, ce qu'A2-c permet) | **OK** (5) |
| C3 contre `main` réel | Les 14 nœuds hors `jsCode` et les connexions sont identiques entre `main` et `af2d7ee` (comparaison indépendante). Les 4 empreintes de code diffèrent : `modifier` et `publier` de l'appelant APP-3 sont refusés en E19 jusqu'à la fusion. C'est l'effet voulu, confirmé par le cas B-07 | **OK** |

Les deux cas que j'avais attendus à tort sont corrigés et tracés :

- **C1-A-HEPHAISTOS** : j'avais mal construit le cas (précédence de la virgule en PowerShell). Rejoué correctement dans `qual_n8n_A_c1zw.ps1` : refus.
- **A1-05** : le refus E15 est correct, mais le journal liste quand même le nœud dans `e15_admis`. Voir O-A1.

### D-A1 (bloquant, C3) : la comparaison de structure n'est pas faite en JSON canonique

- **Exigence** : SEC-NE-26b C3 demande « même `type`, `typeVersion`, `parameters` (JSON canonique) et mêmes indicateurs… ; une différence entraîne un refus ».
- **Fait vérifié** : `ConvertTo-N8nCanon` (et `Get-N8nSignatureNoeud` pour les indicateurs) lit les valeurs de propriété par `Get-N8nProp`. Or le pipeline PowerShell déroule les tableaux, comme l'avertit le commentaire de `Get-N8nProp` lui-même. Résultat (`res_A_compl.txt`) :
  - `{"a":[{"x":1}]}` et `{"a":{"x":1}}` donnent la même forme canonique ;
  - de même pour `["s"]` et `"s"`, et pour `[]` et `null`.
- **Effet sur l'appelant** :
  - « Garde ok ? » avec `conditions.conditions` réduit à l'objet seul : JSON différent, signature identique. `publier` et `modifier` sont acceptés et émettent l'écriture (cas C3-22). Il en va de même pour « Appel autorisé ? ».
  - `onError: ["continueRegularOutput"]` est accepté (cas C3-23).
- **Portée** : la façon dont n8n exécute un `if` dont `conditions` n'est pas un tableau n'est **pas vérifiée** [NV]. Une erreur d'exécution est plausible, et elle irait dans le sens sûr. Mais C3 a justement pour objet de refuser toute modification de structure de la garde, quel que soit son effet. Un doute est un refus.
- **Reproduction** :
  - `powershell -NoProfile -ExecutionPolicy Bypass -File qn8n\qual_n8n_A_compl.ps1 -Ext <extraction>` ;
  - `qn8n\qual_n8n_A.ps1 -Ext <extraction> -Work <dossier>`, cas C3-22 et C3-23.
- **Correction attendue, à l'appréciation de DEVOS** :
  - lire les valeurs sans déroulement dans `ConvertTo-N8nCanon` et pour les indicateurs, par exemple avec `Get-N8nBrut` ;
  - ajouter des tests : `[x]` contre `x`, `[]` contre `null`, `[[x]]` contre `[x]`, sur `parameters`, les indicateurs et `connections`.
- La règle ne doit pas être assouplie (SEC-NE-26b C3). Le test livré « signature insensible à l'ordre des clés » ne couvre pas ce cas.

### Attendus modifiés déclarés (E6, E21, CLI, E24) : non affaiblis

Vérifié par `git diff ddbce70 ded4086` sur le fichier de tests :

- **E6** (3 tests), **E21** et **CLI E23** : seule la valeur `DEVOS` devient `HEPHAISTOS` (minuscules : `devos` → `hephaistos`). Toutes les conjonctions sont identiques.
- **E24 « CONFLIT DE CONTRAT »** :
  - le refus E15 sans requête est conservé, avec une liste vide injectée, ce qui correspond au cas A1 « absent de main » ;
  - deux cas de succès s'ajoutent (candidats réels admis, 6 et 4 nœuds) ;
  - le test `availableInMCP` passe du refus E17 au forçage à `false` vérifié dans le corps envoyé, ce qui est exactement A2.
- **Harnais** : ajout de `connections` à l'état simulé de l'appelant, de `StatutCreer` et des références injectables. Ce sont des données de harnais, pas des attendus. Elles rendent d'ailleurs les tests E27 plus exigeants, puisque les connexions étaient vides avant.
- Aucun autre `-` d'assertion dans le diff.

### Observations (non bloquantes)

- **O-A1** : sur un refus E15, `e15_admis` cite un nœud dont l'admission de `require(` a été accordée, même si l'opération est refusée par un autre motif (cas A1-05). Ce n'est pas contraire à A1-d, mais le journal se lit mieux si l'on sait que `e15_admis` ne vaut pas « opération acceptée ».
- **O-A2** : N1 est partielle (`Set-PSDebug -Off` absent, car en conflit avec l'attendu E2) ; N4 et N6 ne sont pas faites. Ces trois points sont déclarés par DEVOS et relèvent de l'arbitrage de SECURITY et de ZEUS ; je ne modifie pas l'attendu E2.
- **O-A3 [NV]** : sur `modifier` (12 bis), E18 relit les « Paramètres » de l'appelant **en service**. Si Kris les a édités à la main hors de la forme canonique, `modifier` sera refusé. Le cas reste à constater au premier `lire`, il n'est pas testable hors ligne.

## Lot B

### Rejeu des tests de l'appelant (344 déclarés) : **NON EXÉCUTÉ**

- La commande `node.exe tests_hors_ligne_campagne.js`, lancée depuis l'extraction avec le binaire épinglé et un `TMP` redirigé, a été **refusée par l'outil (permission)**. Je n'ai essayé aucune autre forme.
- **À débloquer** : ZEUS autorise ce lancement, puis je rejoue la série B entière.

### Contrôles exécutés (`qn8n\qual_n8n_B.ps1`, `res_B.txt`, sans node)

| # | Contrôle | Résultat |
|---|---|---|
| B-01 | sha256 de `workflow_appelant_campagne.json` (extraction et copie de travail) | `15c8bf6d7195d3e100dca5b234189e74de3a1ab7b8a4d81f53b4d970c893acd9` **OK** |
| B-02 | `EMPREINTES_CODE_PAR_NOEUD_CAMPAGNE.txt` = sha256 indépendant du `jsCode` des 5 nœuds de code | 5/5 **OK** ; seule la ligne « Paramètres » change (`a39aba61…`) |
| B-03 | `noeuds/*.js` et `codes_noeuds_campagne.json` = code embarqué | **OK** à la fin de ligne finale près (le constructeur la retire ; `codes_noeuds_campagne.json` est égal à l'octet). Mon premier attendu, trop strict, est corrigé ici |
| B-04 | `campagne_enveloppe` livrée | 7 entrées ; `CAMP-QR-01R`, `CAMP-QR-02R` et `CAMP-QR-02` vers `ENV-QUALYS` ; toutes les enveloppes visées existent. **OK** |
| B-05 | 12 bis par le script, `main` simulé = `af2d7ee` : l'appelant en service (celui de `main`, complété) est mis à jour sur place par `modifier` avec l'appelant APP-3 complété (chemin et credentials repris), puis `publier` | code 0, code 0. **OK** : la séquence de la fiche est exécutable par le script |
| B-06 | 12 ter : `modifier` du seul `conducteur_id` vers un v0.4.2-r tagué | code 0. **OK** |
| B-07 | Avant fusion (références réelles de `main`) | `modifier` de l'appelant APP-3 refusé `2/E19`, aucune écriture. **OK** (prérequis de fusion bien écrit dans la fiche) |

### Attendu modifié `length === 5` → `=== 7` : **confirmé**

- Dans le diff `ded4086..af2d7ee`, la seule différence sur cette ligne est le jeton `5` → `7`. L'intitulé et les cinq rattachements d'origine sont identiques.
- La valeur 7 correspond au fichier (B-04). Les 3 tests ajoutés renforcent la vérification : table exacte, garde acceptant R1 et R2, table d'APP-2 refusant `CAMP-QR-02R`.
- Je n'ai pas pu constater par rejeu (node refusé) que ces tests passent.

### D-1 et D-2 de QUAL-APP3 : levés dans la fiche 05 et la procédure

- **D-1** : 12 bis.2 exige `15c8bf6d…`, qui est l'empreinte réelle (B-01). `9bf8de1c` et `1be3d328` n'apparaissent plus dans la fiche. 12 bis est faite par HÉPHAÏSTOS, par mise à jour sur place de l'appelant en service (décision ZEUS, E16). Le prérequis « APP-3 requalifié et fusionné sur `main` » est écrit (fiche « Quand », procédure l. 23) et cohérent avec B-07. La ligne « Dépendances » est mise à jour : 12 ter et `CAMP-QR-02`, `CAMP-QR-01R`, `CAMP-QR-02R`.
- **D-2** :
  - la fiche (12 bis.2, 12 ter (2)) et la procédure (12 bis.4.2 et 4.3, 12 ter.3) font reprendre explicitement `conducteur_id`, `table_registre_id`, le tarif, `enveloppes_usd` et `bornes_jetons` ;
  - elles imposent de garder `campagne_enveloppe` du nouveau JSON (7 entrées), sans jamais la reprendre de 12 bis ni d'APP-2 ;
  - 12 ter ne demande plus de réimport.

## Intégrité et environnement

- **Empreintes** : 20 fichiers protégés de la copie de travail (scripts, tests, contrats, `DECISIONS.md`, fiche 05, appelant, codes, empreintes, rapports) sont identiques avant et après (`qn8n\empreintes_avant_wt.txt`, `empreintes_apres_wt.txt`). Le manifeste des 855 fichiers de l'extraction est identique avant et après les rejeux (`manifeste_ext_avant.txt`, `manifeste_ext_apres2.txt`). Les `TMP` redirigés sont vides. `C:\NILS\journaux\n8n_acces` n'existe pas : rien n'y a été écrit.
- **Tiers pendant la qualification** : 8 fichiers `pg_acces` sont modifiés dans la copie de travail (` M`), hors de mon périmètre et non touchés par moi. HEAD reste `01ec68c` sur `eng/n8n-acces`. Mon verdict porte sur l'objet immuable `af2d7ee`.
- **Seule écriture hors de l'espace temporaire** : ce rapport.
- **Indépendance** : fonctionnelle et non technique, puisque j'utilise le même compte Windows que DEVOS.

## Prochaine action proposée

1. **DEVOS** : corriger D-A1 (lecture sans déroulement dans la forme canonique, avec ses tests).
2. **ZEUS** : autoriser le lancement de `C:\NILS\outils-externes\node-v22.22.3\node.exe` sur `tests_hors_ligne_campagne.js` de l'extraction.
3. **QUALYS** : requalifier les deux lots sur le nouveau commit (série A complète, avec C3-22 et C3-23, et série B avec le rejeu des 344 tests).
4. **SECURITY** : contre-contrôle seulement après cette requalification.
