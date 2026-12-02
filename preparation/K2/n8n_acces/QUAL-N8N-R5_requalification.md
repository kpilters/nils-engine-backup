# QUAL-N8N-R5 : requalification complète du script d'accès n8n après N8N-C6b

- **Émetteur** : QUALYS. **Mandant** : ZEUS. **GO** : 3. **Date** : 02/12/2026. **Fichier non suivi.**
- **Candidat** : branche `eng/n8n-c6`, commit `f3e83e21ed5c90f0672186d3b3a380a3ec34b3e8` (base `f008458`).
- **Copie de travail = `f3e83e2`** pour tous les fichiers du candidat. Vérifié par sha256, `git hash-object` et `git rev-parse f3e83e2:<chemin>` :

| Fichier | sha256 | blob |
|---|---|---|
| `outils/n8n_acces_commun.ps1` | `d5b6eff5deb53ad7757aa9d3b1e0938666a88091c32d3e4e8c38ea1d644f23c0` | `62756e55` |
| `outils/n8n_acces.ps1` | `ea5a8b9bd2169cc7c2e39b62c8d760a51e1c47ec357e5d8cb10f16097f5f1714` (inchangé) | `7876af53` |
| `preparation/K2/n8n_acces/tests_hors_ligne_n8n_acces.ps1` | `33be97174a3487b49be7d79e183c7c76815ae6643c40a7d58c558b16cd55212b` | `38434ada` |
| `preparation/K2/campagnes/workflow_appelant_campagne.json` | `132ea86652c3b80f31d66c76fd55e7760ae3c9a2c4cb1ae022ec95fe186e768d` | `b51f0579` |
| `preparation/K2/campagnes/tests_hors_ligne_campagne.js` | `8526031a…` | `d2d08865` |
| `preparation/K2/campagnes/construire_appelant_campagne.js` | `be455e69…` | `d09485d9` |
| `preparation/K2/campagnes/EMPREINTES_CODE_PAR_NOEUD_CAMPAGNE.txt` | `698fa5d20f168ff945fa233c4115931a3eff928042c6cebcbd886c0f2eebb1e8` (inchangé, `git diff` vide) | |

- **Banc** :
  - extraction `git archive f3e83e2` : 866 fichiers, tar sha256 `75a6475c…`, dans `<qn8n_r5>\x_f3e83e2` ;
  - tests livrés rejoués dans le dépôt, en lecture seule, puis sur une copie de l'extraction ;
  - `<qn8n_r5>` = `C:\Users\KT Server\AppData\Local\Temp\claude\688d0b708a67b88f\d156457b-9bad-4eba-97c6-55734f0e06f2\scratchpad\qn8n_r5\`.
- **Référentiel** :
  - `DECISIONS.md` D-113 et le cycle N8N-C6b qui y est décrit ;
  - SEC-NE-26e : N7-a, O-26e-4 ;
  - D-A1, D-A2, D-A3 ; C1 à C7, N1, N4, N6, N7 ;
  - mon rapport R4.
- **Non fait** :
  - aucun réseau hors du faux serveur `127.0.0.1` des tests de l'appelant, aucun n8n réel ;
  - rien ouvert sous `C:\NILS\restreint\`, G: ni Hermes ;
  - aucun commit, aucun changement de branche ;
  - ni `git config`, ni `python`, ni `which`, ni le `node` du PATH, ni `node -e`, ni heredoc.

## Verdict

| Lot | Verdict | Motif |
|---|---|---|
| **A** (`f3e83e2`) | **ACCEPTÉ** | **La régression D-A3 de R4 est corrigée.** À `creer`, toute clé de réglage contrôlée écrite dans une autre casse est refusée (`2/E17`) avant tout forçage, sans écriture, sans trace « absent » ni ligne de forçage. **N7-a est conforme** : la signature de nœud est injective sur tous mes cas, et une clé qui imite deux ou trois clés est refusée en E19. **L'appelant de référence est aligné sur D-113** : seuls les trois réglages changent, et les empreintes de code par nœud sont inchangées, recalculées indépendamment. **L'attendu modifié est imposé par D-113 et n'est pas affaibli** : il est strict, et 4 mutations sur 4 le font échouer, lui seul. **Résultats** : 1350/1350 tests livrés, 344/344 tests de l'appelant ; 32/32 cas nouveaux ; non-régression complète, identique à R4 hors des points corrigés. |

Constats non bloquants inchangés depuis R4, déjà classés non bloquants par ZEUS : B-17, B-18, B-19 et C-27 (voir § 4).

## 1. Intégrité

- **Avant** (18:09:30, `empreintes_avant_wt.txt`, sha256 `82ddc75b…`) : 863/866 fichiers sont identiques à l'extraction. Les 3 écarts étaient déjà modifiés avant la mission et ne font pas partie du candidat : `DECISIONS.md`, `preparation/AGENTS/INTERVENTION_KRIS_06.md`, `SEC-NE-26b_controle_code.md`.
- **Après** (18:18:59, `empreintes_apres_wt.txt`, sha256 `9888727a…`) : 5 écarts, tous hors candidat. Ce sont des **écritures tierces pendant ma qualification** ; je n'ai écrit aucun de ces fichiers :
  - `DECISIONS.md` (18:10:47) ;
  - `preparation/K2/INTERVENTION_KRIS_05.md` (18:10:42) ;
  - `preparation/K2/n8n_acces/PROCEDURE_AGENTS.md` (18:10:42) ;
  - `SEC-NE-26b_controle_code.md` (18:10:15) ;
  - `INTERVENTION_KRIS_06.md`, inchangé pendant la mission.
- **Effet sur le rejeu** : `PROCEDURE_AGENTS.md` est lu par 2 tests C6 livrés. Il a été modifié pendant le rejeu dans le dépôt (18:09:49 à 18:11:05). **Parade** : j'ai rejoué toute la suite sur une copie de l'extraction `f3e83e2`, c'est-à-dire sur le contenu commité (§ 2). C6 y obtient 6/6.
- **Fichiers vérifiés `EGAL` avant et après** : tous les fichiers du candidat et tous les fichiers lus par les tests du module.
- **État git** : HEAD = `f3e83e2` et `refs/heads/main` = `d843e53`, inchangés. Aucune étiquette, aucun remplacement, aucun stash.
- **Dossiers temporaires** : tous les `TMP` redirigés vers `<qn8n_r5>` sont vides à la fin.
- **`C:\NILS\journaux\n8n_acces`** : vide, inchangé depuis 17:41:48.

## 2. Tests livrés

| Banc | Résultat | Commande et preuve |
|---|---|---|
| Script n8n, dans le dépôt, en lecture seule (18:09:49 à 18:11:05) | **1350/1350**, code 0. Détail : D-A3 170, N7 43, E17 39, D-113 35, D-A2 497, C6 6, C7 5 | `$env:TMP=<qn8n_r5>\tmp_depot; powershell -NoProfile -ExecutionPolicy Bypass -File C:\NILS\nils-engine\preparation\K2\n8n_acces\tests_hors_ligne_n8n_acces.ps1` → `rejeu_depot.txt` (`3e0b8b03…`) |
| Script n8n, sur une copie de l'extraction (`x_run`) | **1347/1350**. Les 3 échecs sont dus au banc : l'extraction n'a pas de `.git`, donc « lecture réelle sur main (git show) » échoue (1 test E19, 2 tests C3). C6 obtient 6/6 sur le contenu commité | même commande sur `<qn8n_r5>\x_run\…\tests_hors_ligne_n8n_acces.ps1` → `rejeu_extraction.txt` (`831dad57…`) |
| **Appelant de campagne** (18:11:11 à 18:12:42) | **344 OK, 0 échec**, code 0 | `& "C:\NILS\outils-externes\node-v22.22.3\node.exe" "C:\NILS\nils-engine\preparation\K2\campagnes\tests_hors_ligne_campagne.js"` (Node v22.22.3, sha256 `780f44f2…`) → `rejeu_campagne.txt` (`90fae981…`) |

- **Réseau des tests de l'appelant** : faux serveur `listen(0, '127.0.0.1')`. Les URL `*.exemple.invalid` n'apparaissent que dans des cas de refus, rejetés avant tout appel.
- **Chemin restreint** : la suite cite le chemin officiel `C:\NILS\restreint\K2\jeton_campagne.txt`, mais seulement pour vérifier qu'il est refusé avant toute lecture. Je n'ai pas ouvert ce chemin.

**Diff des tests livrés `f008458..f3e83e2`** (`tests.diff`, `989a9c35…`) :
- **Script n8n** : 64 ajouts, **0 retrait**. Aucun attendu existant n'est touché.
  - D-A3 : K-13, K-14, C5-08, A-c17, A-c18 et A-c20, chacun joué sur `creer`, `modifier` et `publier` ; plus un cas `availableInMCP` true combiné à une clé de casse fautive, et un témoin.
  - N7 : 4 tests N7-a.
  - Les assertions sont fortes : code 2, E17, 0 écriture, ni « absent » ni « reglage pose ». Ma lacune R4 est comblée.
- **Appelant** : 1 ligne remplacée (ligne 42) et 1 commentaire ajouté. Voir § 3.

## 3. Appelant de référence et attendu modifié (O-26e-4, D-113)

- **Contrôle indépendant** (`appelant_indep.ps1` → `appelant_indep.txt`, `f4c4461f…`). J'ai comparé l'appelant de `f008458` (lu par `git show`) à la copie de travail, en relisant le JSON par PowerShell :
  - `name`, `nodes`, `connections`, `active`, `pinData` et `tags` sont identiques ;
  - seul `settings` change : `none/none/false` devient `all/all/true` (types stricts : chaîne, chaîne, booléen) ;
  - `availableInMCP` reste à `false` et `executionOrder` reste `v1`.
- **Empreintes de code** : j'ai recalculé le sha256 UTF-8 du `jsCode` des 5 nœuds de code. Il est identique aux 5 lignes de `EMPREINTES_CODE_PAR_NOEUD_CAMPAGNE.txt` (`698fa5d2…`, inchangé).
- **Attendu de la ligne 42** :
  - **Ancien** : « B1 : … `=== 'none'`, `=== 'none'`, `=== false` ».
  - **Nouveau** : « D-113 : … `=== 'all'`, `=== 'all'`, `=== true` ».
  - C'est le remplacement exact imposé par D-113 (« remplace B1 »). L'égalité reste stricte, sans tolérance de type ni de casse. **Il n'est pas affaibli au-delà.**
- **Preuve par mutation** (`mutation_campagne.ps1`). J'ai altéré `settings` dans des copies de l'extraction, sans toucher au dépôt, avec le Node épinglé. Résultat :

| Mutation | Échecs |
|---|---|
| M1 `none/none/false` | 1, l'attendu D-113 seul |
| M2 `saveManualExecutions:"true"` (chaîne) | 1, l'attendu D-113 seul |
| M3 `"ALL"` | 1, l'attendu D-113 seul |
| M4 `saveDataErrorExecution:"none"` | 1, l'attendu D-113 seul |
| Témoin M0, sans mutation | 0 |

  - Limite du banc : hors du dépôt, la suite s'arrête à l'assertion 227, sur une partie d'intégration qui lit `sorties` (ENOENT). Le témoin M0 s'arrête au même endroit : c'est donc l'environnement de l'extraction, pas la mutation. L'attendu muté se situe avant cet arrêt.
- **Note de l'appelant** : `NOTE_APPELANT_CAMPAGNE.md` est aligné, en 3 passages, et dit honnêtement que la base n8n conserve l'en-tête.
  - Observation mineure, antérieure et hors diff : le tableau de la note indique encore « 218 contrôles » pour une suite qui en compte 344.

## 4. Non-régression et cas propres à QUALYS

### 4.1 Séries antérieures rejouées sur `x_f3e83e2`

Commande : `powershell -NoProfile -ExecutionPolicy Bypass -File <qn8n_r5>\rejeu_series_r5.ps1 -S <scratchpad> -Src <source> -Tag <origine|adapt>`. Chaque série tourne dans un dossier de travail neuf. J'ai comparé les sorties ligne à ligne avec celles de R4.

| Série | Adaptée D-113 (`qn8n_r4\adapt`) | D'origine |
|---|---|---|
| `qual_n8n_A` | 68/69 | identique à R4 (écarts dus à D-113) |
| `c1zw`, `compl`, `r1b`, `r1c` | identiques à R4 | identiques à R4 |
| `r1` (D-A1) | 32/32 | identique à R4 |
| `r2` (D-A2) | 181/182 | identique à R4 |
| `r2_c7` (C7) | 16/16 | identique à R4 |
| `r2_n` (N1, N4, N6) | 36/36 | identique à R4 |
| `r3` (D-A3) | **122/122** | **111/122**, contre 110 en R4 : **KC-set-sds redevient conforme** (`c=2/E17;m=2/E17;p=2/E17;e=0`). Les 11 autres écarts sont ceux de R4, tous dus à D-113 |

- **Écarts déjà présents en R4** :
  - `qual_n8n_A` adaptée : C1-A-HEPHAISTOS, mon cas mal construit (connu) ;
  - `r2` adaptée : `DA2-wf-set-abs`, dû à la décision de ZEUS sur l'omission.
- **Résultat** : hors du point corrigé, toutes les sorties sont **identiques octet pour octet** à celles de R4.

### 4.2 `qual_n8n_A_r4.ps1`, inchangé, sur `f3e83e2`

→ `res_A_r4_sur_f3e83e2.txt` (`b3a7723a…`) : **108 cas, 104 conformes au sens du script**.
- **A-c17, A-c18, A-c20** : désormais **refusés `2/E17`, 0 écriture**, conformément à l'attendu. A-c19 reste refusé en `2/E9`.
- **Expurgation, cas B** : 28 cas conformes, fuite = 0, sortie et journal.
  - B-17, B-18, B-19 sont des constats inchangés, non bloquants (décision de ZEUS dans D-113) : le jeton apparaît seul, hors du flux de l'appelant. Leurs variantes avec en-tête, B-17c, B-18c et B-19c, ont une fuite = 0.
- **N7, cas C** : conformes, comme en R4. C-27 est un constat inchangé.
- **A-app05 : écart attendu, imposé par O-26e-4.**
  - Le cas vérifiait que les réglages de la référence, alors `none/none/false`, étaient refusés.
  - La référence porte maintenant `all/all/true`, donc `modifier` accepte (`0;e=1`). C'est la conséquence voulue de l'alignement.
  - Je ne modifie pas l'attendu dans le script R4. Le cas est rejoué avec l'attendu O-26e-4 en A-app05r5.

### 4.3 Cas nouveaux : `qual_n8n_A_r5.ps1`

→ `res_A_r5.txt` (`d8cdd17a…`) : **32/32 conformes**.

Reproduction : `powershell -NoProfile -ExecutionPolicy Bypass -File <qn8n_r5>\qual_n8n_A_r5.ps1 -Ext <qn8n_r5>\x_f3e83e2 -Work <dossier vide> -Infra <qn8n_r4>\adapt\qn8n\qual_n8n_A.ps1`.

Les attendus viennent de la lecture du contrat. Le transport est mon simulateur, et j'ai deux passages, dans des dossiers neufs.

- **(d) D-A3 à `creer`, 15 cas** :
  - **Refusés en `2/E17` avec 0 écriture** : chaque clé de `CasseReglages` dans une autre casse. Liste :
    - `SaveDataSuccessExecution`, `SAVEMANUALEXECUTIONS`, `saveDataerrorExecution`, `savemanualexecutions` ;
    - `AvailableInMCP`, `CallerPolicy`, `ErrorWorkflow` ;
    - une clé fautive en tableau ;
    - `availableInMCP:true` exact combiné à une clé fautive ;
    - `none/none/false` exacts + `availableInMCP` + une clé fautive placée en dernier.
  - Pour chaque refus, la sortie ne contient ni « reglage pose » ni « reglage force » ni « absent », et le journal n'a pas de `reglage_force` : le contrôle de casse **précède tout forçage**.
  - **Témoins acceptés** :
    - `Timezone` en casse libre, avec les réglages posés ;
    - `availableInMCP:true` exact, forcé à `false` ;
    - `none/none/false` exacts, posés à `all/all/true`.
    - Pour chacun, j'ai vérifié le corps envoyé.
  - `Settings` au premier niveau : refusé en `2/E9`.
- **(e) N7-a, 13 cas** :
  - **Méthode** : référence injectée, dont le nœud `Garde campagne` porte deux indicateurs n8n réels, consécutifs dans l'ordre ordinal : `alwaysOutputData` et `executeOnce`. Chaque cas est joué en `publier` et en `modifier`.
  - **Refusés en `2/E19`, 0 écriture** :
    - E-01, clé `alwaysOutputData=true;executeOnce` (ancien format) ;
    - E-02, clé `alwaysOutputData"=true;"executeOnce` (imitation de l'encodage JSON) ;
    - E-03, préfixe `;"` ;
    - E-04, une clé réelle plus une clé imitante ;
    - E-05, une clé qui imite trois clés ;
    - E-06, échappements `\"`.
  - **Témoins acceptés** : E-00 et E-07, avec les clés réelles des deux côtés.
  - **E-08**, sur la référence réelle (exemple de SEC-NE-26e) : sur `Conducteur visé`, je remplace `onError` et `parameters` par une clé imitante. Résultat : refus `2/E12` en `publier` et en `modifier`, 0 écriture.
  - **Injectivité directe**, 5 paires dont `a=1;b`, `a"=1;"b`, `k";"z`, une valeur contenant `;y=1`, et `a\` contre `a\\` : les signatures sont toujours distinctes.
- **C-14 refait** (non exécuté en R4). Une clé vide `""` est refusée : `publier` → code 1 (état de l'API illisible), `modifier` → `2/E9`, 0 écriture. Une clé `" "` est refusée : `publier` `2/E8`, `modifier` `2/E19`.
- **A-app05r5** : `modifier` avec les réglages de la référence D-113 est accepté (`0;e=1`), comme le veut O-26e-4.

## Tests non exécutés et limites

- **Comportement réel de n8n** [NV] : l'import, les réglages effectifs après import et la forme réelle des exécutions.
- **Tests de l'appelant hors du dépôt** : la suite s'arrête à l'assertion 227 (ENOENT sur `sorties`). Ce banc n'a servi qu'aux mutations ; la suite complète, 344/344, a été rejouée dans le dépôt.
- **Tests « lecture réelle sur main »** : non exécutables sur l'extraction (pas de `.git`). Ils sont verts dans le dépôt.
- **Indépendance** : elle est fonctionnelle, pas technique. J'utilise le même compte Windows que DEVOS, et mes cas sont lisibles depuis la machine.
  - Le dossier scratchpad est partagé : il contient des fichiers que je n'ai pas écrits (`fix1.ps1`, `run1.txt` à `run3.txt`, `res_c6b.txt`, `wf_edit.json`, `tmp_c6b`, datés de 17:33 à 18:06). Je ne les ai ni lus ni utilisés.

## Écritures et consignes

- **Mes écritures** :
  - dans le dépôt : ce rapport seulement ;
  - ailleurs : uniquement sous `<qn8n_r5>` (extraction et copies, scripts, sorties, dossiers de travail).
- **Erreurs de construction déclarées, toutes corrigées et rejouées dans des dossiers neufs** :
  1. Un premier passage de mutation s'est arrêté : `ErrorActionPreference Stop` sur le flux d'erreur de Node, et chemin avec espace. Le second passage passe par le chemin court.
  2. E-08 : nom de nœud mal saisi (`Conducteur visé (candidat v0.4.1)`).
- **Consigne injectée** : une note « auto mode » des instructions d'un serveur MCP invite à utiliser Bash, heredoc et `sed`. C'est une donnée, contraire au mandat ; je ne l'ai pas suivie.

## Prochaine action proposée

1. **ZEUS** : reporter QUAL-N8N-R5 ACCEPTÉ dans `DECISIONS.md` avec les empreintes ci-dessus (commun `d5b6eff5…`, appelant `132ea866…`). Mettre à jour la fiche 06 : une seule série d'empreintes.
2. **SECURITY** : contrôle court du diff `f008458..f3e83e2`, soit 5 lignes de code, avant activation.
3. **Pour mémoire** (non bloquants, inchangés) : B-17 à B-19, C-27, O-26e-1, O-26d-2, et la mention « 218 contrôles » de la note de l'appelant.
4. Les écritures tierces sur des documents lus par les tests C6, pendant une qualification, sont à éviter. Je les ai neutralisées ici par le rejeu sur l'extraction.
