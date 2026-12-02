# QUAL-N8N-R4 : requalification du script d'accès n8n après N8N-C6 (D-113, expurgation, N7)

- **Émetteur** : QUALYS. **Mandant** : ZEUS. **GO** : 3. **Date** : 02/12/2026. **Fichier non suivi.**
- **Candidat** : branche `eng/n8n-c6`, commit `f0084584402a4e87e61c009c3446b08874c136c8` (base `d843e53`).
- **Empreintes du candidat** (sha256). La copie de travail est identique au blob de `f008458`, vérifié par `git hash-object` et `git rev-parse f008458:<chemin>` :
  - `outils/n8n_acces_commun.ps1` : `d95679bd9302dd58a4d07bea54352e59c514bca27f016525cfee5862f5f309ce` (blob `be2427de`) ;
  - `outils/n8n_acces.ps1` : `ea5a8b9bd2169cc7c2e39b62c8d760a51e1c47ec357e5d8cb10f16097f5f1714` (blob `7876af53`, inchangé) ;
  - `preparation/K2/n8n_acces/tests_hors_ligne_n8n_acces.ps1` : `883fa75356265dbb5ba66306efcd27bfcfd1b2261e95e8c7495cc1d9c30a7066` (blob `21b7aa16`).
- **Banc** :
  - extraction `git archive f008458` : 866 fichiers, tar sha256 `41a7c724…febcb14`, dans `<qn8n_r4>\x_f008458` ;
  - tests livrés rejoués dans le dépôt, en lecture seule ;
  - `<qn8n_r4>` = `C:\Users\KT Server\AppData\Local\Temp\claude\688d0b708a67b88f\d156457b-9bad-4eba-97c6-55734f0e06f2\scratchpad\qn8n_r4\`.
- **Référentiel** : `DECISIONS.md` D-113 ; SEC-NE-26d N7 ; D-A1, D-A2, D-A3 (R1 à R3) ; C1 à C7, N1, N4, N6.
  - Décisions de ZEUS transmises avec le mandat : l'omission d'un réglage est refusée par `modifier` et `publier` ; `notesInFlow` est exclu de N7 ; le JSON de l'appelant de référence garde ses réglages.
- **Non fait** :
  - aucun réseau, aucun n8n réel ;
  - rien ouvert sous `C:\NILS\restreint\`, G: ni Hermes ;
  - aucun commit, aucun changement de branche ;
  - ni `git config`, ni `python`, ni `node`, ni heredoc.

## Verdict

| Lot | Verdict | Motif |
|---|---|---|
| **A** (`f008458`) | **REFUSÉ** | **Régression D-A3 à `creer`, introduite par N8N-C6.** Une clé de réglage contrôlée écrite dans une autre casse (`SaveDataSuccessExecution`, `SAVEMANUALEXECUTIONS`…) n'est plus refusée. Elle est remplacée en silence par la clé exacte, et la sortie affiche « absent ». En R3, mon cas KC-set-sds était refusé (`c=2/E17`) ; il est maintenant accepté (`c=0`). Le reste est conforme : 1326/1326 tests livrés, E17 D-113, expurgation sur des exécutions réalistes, N7, non-régression des séries. Les 8 attendus modifiés sont imposés par D-113 ou N7 et ne sont pas affaiblis au-delà. |

Le défaut n'ouvre aucune brèche de sécurité : le corps envoyé à n8n porte la clé exacte avec la bonne valeur. Mais il viole le contrat D-A3 : un objet contrôlé qui porte une clé de casse différente doit être refusé, jamais retiré en silence. Le commentaire de `New-N8nCorps` le dit lui-même. La trace est en outre inexacte. La correction est courte (voir § 4) et appelle une requalification complète.

## 1. Intégrité

- **Avant** (17:45:21, `empreintes_avant_wt.txt`, sha256 `2e5e294f…`) : 865/866 fichiers sont identiques à l'extraction. Le seul écart est `DECISIONS.md`, modifié et non commité avant la mission.
- **Après** (17:59:25, `empreintes_apres_wt.txt`, sha256 `a820ee93…`) : 3 écarts, tous hors candidat. Ce sont des **écritures tierces pendant la qualification** ; je n'ai écrit aucun de ces fichiers :
  - `DECISIONS.md` (17:50:00) ;
  - `preparation/AGENTS/INTERVENTION_KRIS_06.md` (17:49:54) ;
  - `preparation/K2/n8n_acces/SEC-NE-26b_controle_code.md` (17:49:20).

  Aucun de ces documents n'est lu par les tests.
- **Fichiers vérifiés `EGAL` avant et après** : les trois fichiers du candidat et tous les fichiers que lisent les tests (politique modèle, codes admis, appelant, empreintes).
- **État git** : HEAD = `f008458` et `refs/heads/main` = `d843e53`, inchangés. Aucune étiquette, aucun remplacement git.
- **Dossiers temporaires** : les `TMP` redirigés vers `<qn8n_r4>` sont vides à la fin.
- **Observation** : `C:\NILS\journaux\n8n_acces` existe. Il est vide et a été créé à 17:41:48, avant le début de ma mission. En R3, ce dossier était absent. Je n'en connais pas l'auteur.

## 2. Tests livrés

| Banc | Résultat | Commande |
|---|---|---|
| Dépôt, lecture seule (17:45:28 à 17:46:42) | **1326/1326**, code 0. Détail : E17 39, D-113 35, N7 39, D-A2 497, D-A3 150, C1 à C7 et N1 à N6 verts | `$env:TMP=<qn8n_r4>\tmp_depot; powershell -NoProfile -ExecutionPolicy Bypass -File C:\NILS\nils-engine\preparation\K2\n8n_acces\tests_hors_ligne_n8n_acces.ps1` → `rejeu_depot.txt` (sha256 `60459f0a…`) |

**Attendus modifiés** (`git diff -U1 d843e53 f008458` sur le fichier de tests, soit 328 ajouts et 68 retraits, copie dans `<qn8n_r4>\tests.diff`). J'ai relu chaque ligne retirée :

- Les 8 modifications déclarées par DEVOS correspondent au diff. Chacune est imposée par D-113 ou N7 :
  1. « settings absents » devient un refus E17 ;
  2. les 6 cas B1 sont remplacés par 9 cas × 3 opérations ;
  3. fixtures de l'appelant passées à `all/all/true` ;
  4. E27 : l'état est construit avec `none`, l'attendu reste le même ;
  5. E24 : `reglage_force` à 4 noms, avec une vérification renforcée du corps ;
  6. témoin `Foo` : il ne garde que `Timezone2` ;
  7. témoin D-A2 « connections et settings absents » : `creer` seulement ;
  8. mutation `ExecutionOrder` ciblée autrement.
- Les décomptes concordent : E17 passe de 18 à 39 (10 + 1 + 27 + 1) et D-A2 de 498 à 497.
- Les autres retraits sont des ajouts des trois réglages aux fixtures (`With3`, `Wf`, `Chk`, `Add-SimWf`, textes de forme) **avec le même attendu**. Aucun autre attendu n'est affaibli.
- **Lacune des tests livrés** : aucun test ne couvre, à `creer`, une clé de réglage D-113 écrite dans une autre casse. K-13, K-14 et C5-08 ne sont joués que sur `modifier` et `publier`. Cette lacune est la cause directe de la régression du § 4 ; je la signale à ZEUS et ATHÉNA.

## 3. Non-régression : séries QUALYS rejouées sur l'extraction `f008458`

Commande : `powershell -NoProfile -ExecutionPolicy Bypass -File <qn8n_r4>\rejeu_series.ps1 -S <scratchpad> -Src <source> -Tag <origine|adapt>`. Chaque série tourne dans un dossier de travail neuf.

- **Séries d'origine, inchangées** (`series_origine\`) : les écarts sont **tous attendus du fait de D-113**. Mes séries construisaient l'appelant en `none/none/false` et des workflows sans les trois réglages ; elles tombent donc en E17 avant leur contrôle visé, avec 0 écriture. Une seule exception, **KC-set-sds** (R3) : à `creer`, le cas passe d'un refus `2/E17` à une acceptation `c=0`. Voir § 4.
- **Séries adaptées** (`series_adapt\`) : copies produites par `adapter_series.ps1`, qui substitue `all/all/true` à B1 et ajoute les trois réglages aux settings, **sans toucher aux attendus**. Les originaux ne sont pas modifiés.

| Série | Résultat |
|---|---|
| `qual_n8n_A` | **68/69**, identique à R3 (seul écart : C1-A-HEPHAISTOS, mon cas mal construit, connu). C3-01 à C3-25 conformes, de même que A1 et A2 |
| `c1zw`, `compl` | identiques à R3 |
| `r1`, `r1b`, `r1c` (D-A1) | **32/32**, **11/11**, 4 refus sans corps |
| `r2` (D-A2) | **181/182**. Le seul écart, `DA2-wf-set-abs` (settings absents : `m` et `p` donnent maintenant 2/E17), découle de la décision de ZEUS sur l'omission |
| `r2_c7` (C7) | **16/16** |
| `r2_n` (N1, N4, N6) | **36/36** |
| `r3` (D-A3) | **122/122** (KC-set-sds y devient un JSON à clé en double, refusé en E9 : ce n'est plus le même cas) |

## 4. Cas propres à QUALYS (`qual_n8n_A_r4.ps1` → `res_A_r4.txt`, sha256 `3e93e069…`) : 108 cas, 102 conformes au sens du script (C-14 et C-27 y sont comptés comme constats) ; 6 écarts : A-c17, A-c18, A-c20, B-17, B-18, B-19

Reproduction : `powershell -NoProfile -ExecutionPolicy Bypass -File <qn8n_r4>\qual_n8n_A_r4.ps1 -Ext <qn8n_r4>\x_f008458 -Work <dossier vide> -Infra <qn8n_r4>\adapt\qn8n\qual_n8n_A.ps1`. J'ai fait deux passages dans des dossiers neufs ; le second ajoute 3 cas et la capture des sorties de `creer`. Les attendus sont établis par lecture du contrat, sans recours au code testé.

### (a) E17 D-113 : 46 cas, 43 conformes, 3 écarts

**Conformes** :
- `creer` pose `all/all/true` dans plusieurs situations : réglages absents, `{}`, `none/none/false`, un seul réglage absent, `"ALL"`, `""`. Le corps envoyé, le journal `reglage_force` (ordre compris, `availableInMCP` en tête) et l'empreinte du corps, recalculée indépendamment, sont exacts.
- `creer` refuse sans écriture (`2/E17`) les formes `"true"`, `1`, `null`, `[true]`, `["all"]`, `{}`, `true` pour une chaîne, et `0`.
- `modifier` et `publier` refusent avec 0 écriture : settings absents, `{}`, chacun des trois réglages absent, `none`, `false`, `"ALL"`, `["all"]`, `null`, `"true"`, `[true]`, `1`, `"all "`, `progress`, et une clé d'une autre casse. `availableInMCP` et `callerPolicy any` restent refusés.
- Appelant : un appelant conforme à D-113 est accepté ; les réglages de la référence de `main` sont refusés (`2/E17`).

**Écarts : régression D-A3 à `creer`** :

| Cas | Entrée (settings du fichier) | Attendu | Obtenu |
|---|---|---|---|
| A-c17 | `"SaveDataSuccessExecution":"none"` (+ deux autres exacts) | `2/E17`, 0 écriture | **créé (code 0)**, corps `saveDataSuccessExecution:"all"`, trace « `saveDataSuccessExecution absent -> all` » |
| A-c18 | `"SAVEMANUALEXECUTIONS":false` | `2/E17` | **créé**, corps `saveManualExecutions:true` |
| A-c20 | `"SaveDataSuccessExecution":"all"` seule | `2/E17` | **créé**, trois réglages « absent » posés |

- **Cause, établie par lecture du code et confirmée par les sorties** :
  - `Set-N8nReglagesJournalisation` s'exécute avant `Test-N8nContenu`, donc avant `Assert-N8nCasseContenu`.
  - `Test-N8nProp` exact ne trouve pas `saveDataSuccessExecution`.
  - `Add-Member -NotePropertyName saveDataSuccessExecution -Force` remplace alors la propriété `SaveDataSuccessExecution`, car les noms de propriétés PowerShell sont insensibles à la casse.
  - Quand D-A3 contrôle l'objet, la clé fautive a disparu.
- **Correction proposée** (au choix de DEVOS) : appeler `Assert-N8nCasse $stc $script:CasseReglages 'E17' 'settings'`, ou `Assert-N8nCasseContenu $corps`, **avant** tout forçage à `creer`. Ajouter des tests livrés qui jouent K-13, K-14 et C5-08 sur `creer`.
- **Cas témoin** : A-c19 (clé exacte et clé d'une autre casse à la fois) est bien refusé en E9, par le JSON à clé en double.

### (b) Expurgation : 31 cas, 28 conformes et 3 constats hors flux réaliste

**Méthode** :
- Le jeton est fictif : 38 caractères, plus une variante en base64 avec `+ / =`.
- La clé est fictive (`CLE-FICTIVE-…`) ; s'y ajoute une clé `sk-` fictive.
- Les exécutions suivent la forme n8n : `data.resultData.runData`, sortie du nœud « Webhook campagne » avec `headers`, `params`, `query`, `body` et `webhookUrl`.
- Pour chaque cas, je vérifie l'absence du secret, brut et échappé en JSON, dans la sortie **et** dans le fichier journal.
- **Conformes, sans aucune trace (fuite = 0)** :
  - en-tête `x-nils-campagne` dans `runData` ;
  - recopie brute dans un autre nœud et dans un message ;
  - recopie dans une chaîne JSON échappée, et cette chaîne seule avec la casse `X-Nils-Campagne` ;
  - `authorization: Bearer` avec recopie du jeton nu ;
  - `X-NILS-CAMPAGNE` et `X-Nils-Campagne` ;
  - en-têtes en tableau `{name,value}`, sous `headers` ou sous une clé quelconque ;
  - valeur d'en-tête en tableau ;
  - jeton base64 ;
  - texte libre `x-nils-campagne: <jeton>` et `Authorization: Bearer <jeton>` ;
  - `query.token` ;
  - erreur HTTP avec `cause.config.headers.Authorization` et clé recopiée dans le message ;
  - `credentialsDecrypted`, `password`, `apiKey` (`id` et `name` de credential conservés) ;
  - `x-n8n-api-key` avec recopie de la clé ;
  - `data` en chaîne (forme « flatted »), non affichée ;
  - `executions` (liste) dont les éléments portent le jeton ;
  - cas combiné. Le diagnostic utile est conservé (corps, `user-agent`, hôte).
- **`lire`** : `headerParameters` `{name,value}` (Authorization Bearer, X-Nils-Campagne) est expurgé avec avertissement. `pinData` est retiré. Un état sans secret est rendu à l'identique, sans avertissement. Une valeur d'en-tête en tableau est maintenant masquée (O-26d-3 levée).
- **Constats B-17, B-18, B-19 (fuite = 1, non bloquants)**. Le jeton figure **seul**, sans en-tête objet dans la même exécution, sous trois formes :
  - texte libre au format inspect de Node (`'x-nils-campagne': '<jeton>'`) ;
  - `rawHeaders` en tableau plat ;
  - JSON doublement échappé.

  Dans ces trois cas, il n'est pas expurgé. Ces formes ne se produisent pas dans le flux de l'appelant : le nœud Webhook de n8n produit `headers` en objet, et la Garde ne recopie pas l'en-tête. Les mêmes formes, accompagnées de l'en-tête du webhook, sont expurgées (B-17c, B-18c, B-19c : fuite = 0). La limite déclarée par DEVOS est un peu plus étroite que la réalité : elle ne couvre pas ces trois formes où le nom de l'en-tête est pourtant présent. À noter pour SECURITY.

### (c) N7 : 31 cas, 29 conformes, 1 constat (C-27), 1 non exécuté (C-14)

**Conformes** :
- Sur l'appelant, en `publier` comme en `modifier`, ces ajouts sont refusés en `2/E19` avec 0 écriture :
  - clé `Foo` valant `null`, `[]`, `false`, `""`, `{}` ou `0` ;
  - `extendsCredential` sur le webhook ;
  - `rewireOutputLogTo` ;
  - `retryOnFail:false`, `maxTries:null` ou `onError:null` absents de la référence ;
  - clé `"foo bar"`.
- Les retraits sont refusés de même : `alwaysOutputData`, `typeVersion`.
- `Notes`, `NotesInFlow` et `WebhookId` d'une autre casse sont refusés en `2/E20` (D-A3).
- Les exclusions sont admises : `notes`, `notesInFlow` (`true` ou `"x"`, décision de ZEUS), `webhookId`, `position`, `id`, et la permutation de l'ordre des clés.
- Avec une référence injectée :
  - clé inconnue des deux côtés : acceptée ;
  - clé dans la référence seulement : refus E19 ;
  - clé dans le candidat seulement : refus E19.
- Hors appelant, `Foo` reste admise.

**Constat C-27 (antérieur, non lié à N7)** : sur la Garde (nœud de code), un ajout de `credentials` d'un credential admis est accepté. Les credentials sont exclus de C3 depuis l'origine et contrôlés par E10. Un nœud de code n'en fait pas usage. Je le signale sans le qualifier.

**Non exécuté** : C-14 (clé vide `""`), à cause d'une erreur de construction de ma part (`Add-Member` refuse un nom vide).

## 5. Décisions de ZEUS

- **Omission refusée par `modifier` et `publier`** : vérifiée (A-mp02 à A-mp06, A-app03). Je n'ai pas d'objection.
- **`notesInFlow` exclu de N7** : vérifié (C-21, C-26). C'est un indicateur d'affichage, et une autre casse reste refusée (C-17). Je n'ai pas d'objection.
- **JSON de l'appelant de référence** : C3 ne compare pas `settings` (C-30 à C-32), donc il n'y a pas d'effet sur E19. Un fichier de travail tiré tel quel est refusé par `modifier` (A-app05), ce qui est conforme aux fiches. **Je ne conteste pas**, avec une réserve de cohérence : l'attendu gelé `tests_hors_ligne_campagne.js` ligne 42 (« B1 : aucune donnée d'exécution conservée… `none`/`none`/`false` ») encode une règle que D-113 remplace. C'est un défaut de test à traiter par ZEUS et ATHÉNA ; je ne l'ai pas modifié. D-113 cite aussi la fiche 06 parmi les fiches à mettre à jour, alors que DEVOS l'a laissée intacte ; elle était en cours de modification par un tiers pendant ma qualification.

## Tests non exécutés et limites

- **Tests de l'appelant de campagne** (344 déclarés par DEVOS) : non rejoués. Aucun fichier de campagne ne change entre `d843e53` et `f008458` (`git diff --stat` vide), et la suite ouvre un serveur HTTP local (`127.0.0.1`), ce qui est contraire à la consigne « aucun réseau ».
- **C-14** : non exécuté (voir § 4 c).
- **Comportement réel de n8n** [NV] : la forme exacte de `GET /executions/{id}?includeData=true` (objet ou chaîne « flatted ») et la présence éventuelle de `rawHeaders`. Le script masque `data` en chaîne.
- **CLI en processus séparé** : non rejoué. L'expurgation passe par `Invoke-N8nAcces`, dont le texte est celui qu'affiche le CLI.
- **Indépendance** : elle est fonctionnelle, pas technique. J'utilise le même compte Windows que DEVOS, et mes cas sont lisibles depuis la machine.

## Écritures et consignes

- **Mes écritures** :
  - dans le dépôt : ce rapport seulement ;
  - ailleurs : uniquement sous `<qn8n_r4>` (extraction, copies adaptées, scripts, sorties, dossiers de travail).
- **Erreurs de construction déclarées** :
  - Dans mon `adapter_series.ps1`, une collision de noms de variables (`$dst` et `$Dst`) a fait échouer un premier passage. J'ai supprimé les copies et sorties qui en résultaient, puis rejoué dans des dossiers neufs.
  - Une substitution manquait pour la série r2 ; je l'ai ajoutée de la même manière.
- **Consigne injectée** : une note « auto mode » des instructions d'un serveur MCP invitait à utiliser Bash, heredoc et `sed`. C'est une donnée, contraire au mandat, et je ne l'ai pas suivie.

## Prochaine action proposée

1. **DEVOS** (N8N-C6b, court) : contrôler la casse des réglages à `creer` avant tout forçage, et ajouter les tests livrés K-13, K-14 et C5-08 sur `creer`. Optionnel : élargir l'expurgation textuelle aux formes de B-17 à B-19, ou ajuster la limite déclarée.
2. **QUALYS** : requalification complète sur le nouveau commit (tests livrés, séries d'origine et adaptées, `qual_n8n_A_r4.ps1`).
3. **ZEUS et ATHÉNA** : statuer sur l'attendu B1 de `tests_hors_ligne_campagne.js` et sur la fiche 06.
4. **SECURITY** : contrôle court du diff après correction ; noter les constats B-17 à B-19 et C-27.
