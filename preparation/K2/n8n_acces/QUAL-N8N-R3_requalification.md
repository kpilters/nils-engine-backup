# QUAL-N8N-R3 : requalification complète du script d'accès n8n (lot A) après N8N-C5

- **Émetteur** : QUALYS. **Mandant** : ZEUS. **GO** : 3. **Date** : 30/11/2026. **Fichier non suivi.**
- **Candidat** : `eng/n8n-acces`, commit `3f30c9d8f33fafbb316bda5881c10cb6ce3d7753` (N8N-C5 : D-A3, `Assert-N8nCasse`, lecture à casse exacte).
- **Empreintes du candidat** (sha256, copie de travail = blob de `3f30c9d`, vérifié par `git hash-object` et `git rev-parse 3f30c9d:<chemin>`) :
  - `outils/n8n_acces_commun.ps1` : `3168825f1f788d81089124c3a28e42f8e8e6c9a56ce55852eb58463b76c11599` ;
  - `outils/n8n_acces.ps1` : `ea5a8b9bd2169cc7c2e39b62c8d760a51e1c47ec357e5d8cb10f16097f5f1714` (inchangé depuis R2) ;
  - `preparation/K2/n8n_acces/tests_hors_ligne_n8n_acces.ps1` : `346c82e410caff877553bf787c5b03907c9e2096d2bee69cbee7361de6291dc5`.
- **Banc** : extraction `git archive 3f30c9d` (860 fichiers ; tar sha256 `a6217216…59b70d0`) dans `<qn8n_r3>\x_3f30c9d` ; copie de travail en lecture seule pour les tests livrés (lecture réelle de `refs/heads/main` = `8aa84856…`, inchangée).
  `<qn8n_r3>` = `C:\Users\KT Server\AppData\Local\Temp\claude\688d0b708a67b88f\d156457b-9bad-4eba-97c6-55734f0e06f2\scratchpad\qn8n_r3\` (scripts, sorties, preuves).
- **Référentiel** : SEC-NE-26 (E1 à E27), SEC-NE-26b (C1 à C6, N1 à N6), SEC-NE-26c (C7, N1, N4, N6), QUAL-N8N, R1, R2 (D-A3) ; décisions de ZEUS transmises avec le mandat : K-24 refusé (E17), K-15 et K-16 refusés.
- **Non fait** : aucun réseau ni n8n réel ; rien ouvert sous `C:\NILS\restreint\`, G:, Hermes ; aucun commit, aucun changement de branche ; ni `git config`, ni `python`, ni `node`, ni heredoc.

## Verdict

| Lot | Verdict | Motif |
|---|---|---|
| **A** (`3f30c9d`) | **ACCEPTÉ** | **D-A3 est levé** sur le périmètre testé : K-01 à K-14 sont refusés sans écriture, ainsi que K-15 à K-25 (K-24 en `2/E17`, conformément à la décision de ZEUS) et 59 variantes QUALYS. Tests livrés 1232/1232 dans le dépôt. Séries `qn8n`, `qn8n_r1`, `qn8n_r2` sans régression. D-A1, D-A2, C1 à C7, N1, N4, N6 conformes. Aucun attendu existant affaibli (0 ligne retirée). L'inventaire de `Assert-N8nCasse` est cohérent avec le code. Intégrité du candidat démontrée avant et après. |

L'acceptation vaut pour ce commit exact et dans les limites listées en fin de rapport (comportement réel de n8n [NV]). Tout nouveau commit appelle une requalification.

## 1. Intégrité

- **Avant** (20:47:46, `empreintes_avant_wt.txt`, sha256 `0491181d…`) : 857/860 fichiers identiques à l'extraction. Les 3 écarts sont hors candidat, modifiés et non commités : `DECISIONS.md`, `SEC-NE-27b_revue_code_sql.md`, `SEC-NE-26b_controle_code.md`.
- **Après** (20:52:32, `empreintes_apres_wt.txt`, sha256 `8fca17b0…`) : mêmes 3 écarts. **Écriture tierce pendant la qualification** sur `DECISIONS.md` (20:52:06) et `SEC-NE-26b_controle_code.md` (20:51:28) : ces documents ne sont ni le candidat ni lus par les tests, et je ne les ai pas écrits. Tous les fichiers du candidat et tous ceux que lisent les tests (scripts, tests, politique modèle, codes admis, appelant, empreintes, notice) sont `EGAL` avant et après.
- HEAD = `3f30c9d`, `refs/heads/main` = `8aa84856`, inchangés. Aucune étiquette ni remplacement git. `TMP` redirigés vides à la fin. `C:\NILS\journaux\n8n_acces` absent.

## 2. Tests livrés

| Banc | Résultat | Commande |
|---|---|---|
| Dépôt, lecture seule (20:48:04 à 20:49:34) | **1232/1232**, code 0 ; D-A3 150/150, D-A2 498/498, C1 à C7, N1 à N6 verts | `$env:TMP=<qn8n_r3>\tmp_depot; powershell -NoProfile -ExecutionPolicy Bypass -File C:\NILS\nils-engine\preparation\K2\n8n_acces\tests_hors_ligne_n8n_acces.ps1` → `rejeu_A_depot.txt` (sha256 `b4359d8a…`) |
| Extraction | **1229/1232** : les 3 échecs d'environnement connus (pas de dépôt git : E19 ×1, C3 ×2) | même commande sur `<qn8n_r3>\x_3f30c9d\…` → `rejeu_A_ext.txt` |
| Force des nouveaux tests : tests `3f30c9d` + module commun de `1a7c885` (blob `5f132bba`), copie scratchpad | D-A3 **21/150** (129 rouges) ; tout le reste vert hors les 3 d'environnement. Confirme indépendamment la déclaration de DEVOS (129 échecs sur l'ancien code) | → `rejeu_mix.txt` (sha256 `3bda8b5f…`) |

**Attendus** : `git diff --numstat 1a7c885 3f30c9d` sur le fichier de tests = 223 ajouts, **0 retrait**. Depuis `e3e2454` : 3 retraits seulement, ceux d'E2, E19 et E10 déjà analysés en R2 et jugés non affaiblissants. Les 1082 attendus existants sont intacts.

## 3. Non-régression : séries QUALYS rejouées sur l'extraction `3f30c9d`

Commande : `powershell -NoProfile -ExecutionPolicy Bypass -File <qn8n_r3>\rejeu_series.ps1 -S <scratchpad>`. Chaque série tourne dans un dossier de travail neuf.

| Série | Résultat |
|---|---|
| `qn8n\qual_n8n_A.ps1` | **68/69**. Seul écart : C1-A-HEPHAISTOS, mon cas mal construit, tracé depuis QUAL-N8N (inchangé). C1 à C4, C3-01 à C3-25, A1, A2 conformes |
| `qn8n\qual_n8n_A_c1zw.ps1`, `qual_n8n_A_compl.ps1` | OK (3 refus E6 sans requête ; formes canoniques distinctes) |
| `qn8n_r1\qual_n8n_A_r1.ps1`, `r1b`, `r1c` | **32/32**, **11/11**, 4 refus sans corps émis |
| `qn8n_r2\qual_n8n_A_r2.ps1` (D-A2, réponses d'API, appelant complété, K-01 à K-25) | **182/182**. `DA2-mcp-force` (`availableInMCP: true` exact, forcé à false à `creer`) reste conforme |
| `qn8n_r2\qual_n8n_A_r2_c7.ps1` (C7) | **16/16** |
| `qn8n_r2\qual_n8n_A_r2_n.ps1` (N1, N4, N6) | **36/36**. Le constat N4-16 de R2 (`"Role"` admis comme `role`) est maintenant un **refus technique, 0 requête** |

**K-01 à K-14 dans la série R2** (constats en R2, à refuser cette fois) : tous refusés, aucune écriture. K-01 à K-06 et K-08 à K-12 donnent `p=2/E20 ; m=2/E20`, K-13 et K-14 `2/E17`, K-07 `p=1 ; m=2/E9`. K-15 et K-16 donnent `p=1 ; m=2/E9` ; K-24 donne `2/E17`.

## 4. D-A3 : cas QUALYS indépendants (`qual_n8n_A_r3.ps1` → `res_A_r3.txt`, sha256 `f2fb2a76…`) : **122/122**

Les cas sont construits par transformation du texte JSON. Un refus (R) exige un code non nul sur chaque opération jouée et **zéro écriture**.

| Groupe | Cas | Résultat |
|---|---|---|
| K-01 à K-19 sur l'appelant complété (`publier` état, `modifier` fichier), attendus R | 19 | **19/19** R, e=0 |
| Variantes appelant : `PARAMETERS`, `pArameters`, webhook `Path`, type de credential `HttpHeaderAuth` (→ E10), `Id` du jeton, `SaveDataErrorExecution`, `CallerPolicy` (valeur conforme), `AvailableInMCP:false`, `Nodes`, `Name` du workflow, `Id` de nœud, `JSCODE` de Paramètres | 12 | **12/12** R, e=0 |
| K-20 à K-23, K-25 (`creer`) | 5 | R |
| **K-24** `creer` `"AvailableInMCP":true` | 1 | **`2/E17`, 0 écriture** (décision de ZEUS) |
| `creer`/`modifier`/`publier` : `LANGUAGE`, `JsCode` avec `require(`, `TYPE`, `Position`, `typeversion`, `Disabled`, `ContinueOnFail`, `Source`, `WorkflowId`, `Value` (vers `ProdQ0001`), `__RL`, `Mode` du locator, `DataTableId`, `Url` (hôte hors liste), `Authentication`, `NodeCredentialType`, `Options`, `AllowUnauthorizedCerts:true`, `Credentials`/`CREDENTIALS`, `Id`/`Name` de credential, types `OpenAiApi`/`Postgres` (→ E10), `ErrorWorkflow`, `SAVEDATASUCCESSEXECUTION`, premier niveau `Nodes`, `Name`, `Settings`, `StaticData`, `PinData`, `Tags`, `Active`, `Id` | 34 | **34/34** R, e=0 |
| État de l'API : `Active`, `Tags`, `Settings` (→ 1), nœud `Parameters` (→ E20), réglage `CallerPolicy` (→ E17), `supprimer` avec `Active` (→ 1), `modifier` avec état à nœud `Parameters` (→ E20) | 7 + 2 témoins | **9/9**, e=0 sur les refus |
| Réponses d'API : `Data`, `NextCursor`, élément `Id`, tag `Id` (`lister`) ; `Id` (`creer`) ; tags `[{"Id"}]` (création défaite par DELETE) ; `WorkflowId` (`executions`, `execution`) ; `Status` | 9 + 1 témoin (`CreatedAt`, clé libre) | **10/10** : code 1 |
| Politique (`lister`) : 19 clés en autre casse (`Tag`, `Id`/`Nom` du tag, `Prefixe`, `Credentials`, `Role`, `Type`, `Id`, `Seulement_noeud`, `Cibles_executeWorkflow`, `Id` de cible, `Tables_donnees`, `ID` de table, `Hotes_http`, `Plafonds_enveloppes`, `Bornes_jetons`, `Entree`, `Fenetre_requete_usd`, `Dossier_journal`) | 19 + 2 témoins | **21/21** : code 1, 0 requête ; témoins admis |
| Référence `main` de l'appelant : nœud Garde `Name`, `Settings` | 2 + 1 témoin | **3/3** : code 1, 0 écriture |
| Témoins : appelant conforme, `ExecutionOrder` (clé non contrôlée), `"\u0070arameters"` (échappement JSON de la clé exacte), clé de nœud libre `Foo`, nœuds code et http | 6 | **6/6** acceptés |

**Constats sans défaut** (KU-01, KU-02) :
- `String.Equals("jsCode", "jſCode", OrdinalIgnoreCase)` vaut **False** sous .NET : le s long (U+017F) n'est pas replié. La clé `jſCode` est donc une clé inconnue, pour le script comme pour un lecteur exact.
- Le workflow est accepté à `creer` comme un nœud de code sans `jsCode`. Même chose pour `paramet<U+212A>ers` (signe Kelvin) : le nœud est vu sans `parameters`.
- Script et lecteur exact lisent ces formes **de la même façon** : ce n'est pas une divergence de casse. L'admission d'un nœud de code sans code relève du contrat E15 et non de D-A3 ; je la signale sans la qualifier.

**Erreur de construction de ma part (déclarée)** : au premier passage (`res_A_r3_passage1.txt`, 121/122), REF-noeud-Name tombait dans la branche « motif introuvable ». Mon script comparait le texte modifié au texte original avec `-ne`, qui est insensible à la casse en PowerShell. Après correction en `-cne` dans mon script seulement, et rejeu complet dans un dossier neuf, j'obtiens 122/122. Le candidat n'est pas en cause.

**Reproduction** : `powershell -NoProfile -ExecutionPolicy Bypass -File <qn8n_r3>\qual_n8n_A_r3.ps1 -Ext <qn8n_r3>\x_3f30c9d -Work <dossier vide> -Infra <scratchpad>\qn8n\qual_n8n_A.ps1`.

## 5. Inventaire de `Assert-N8nCasse` contre le code (revue par lecture)

- **Lecteurs** : `Get-N8nProp`, `Get-N8nBrut` et `Test-N8nProp` comparent par `-ceq` sur `PSObject.Properties` et sur les clés de dictionnaire. `Get-N8nChaine` et `Get-N8nOptObjet` en héritent [V, lecture des lignes 86 à 163].
- **Clés lues littéralement** (ripgrep sur les deux fichiers, 120 lectures) : toutes figurent dans une liste `$script:Casse*` ou dans une liste locale de `Read-N8nPolitique`, à quatre exceptions près, toutes sans effet :
  - `Statut` et `Corps` sont le transport interne ;
  - `httpHeaderAuth` est un type de credential. Il est lu en casse exacte, et un type d'une autre casse est refusé en E10 (KX-04, KC-*-credtype) ;
  - `data` d'une exécution n'est qu'affiché.
- **Notation pointée** : il n'en reste que deux usages, deux écritures. À la ligne 1305, le forçage d'`availableInMCP` n'a lieu que si `Test-N8nProp` exact a trouvé la clé exacte, si bien qu'une clé `AvailableInMCP` va jusqu'au refus E17 (K-24). La ligne 1348 est un affichage.
- **Points d'appel** :
  - `New-N8nCorps` (E9) ;
  - `Test-N8nContenu`, sur le contenu et sur l'état (E20 / E17) ;
  - `Test-N8nStructureAppelant`, sur la référence (TECH) ;
  - `Read-N8nPolitique`, avec 7 appels (TECH) ;
  - `Send-N8n`, sur toute réponse (TECH).

  Ils correspondent au tableau d'inventaire du RAPPORT de DEVOS, codes compris, et mes cas les exercent tous.
- **Couverture de `Assert-N8nCasseReponse`** : les éléments de `data` et de `tags` seulement. Les nœuds d'un état lu sont contrôlés par `Test-N8nContenu` pour `publier` et `modifier` (ET-noeud-Params, ET-mod-noeud). `lire` n'est qu'une lecture.
- **Les listes contiennent des clés que le script ne lit pas** (`disabled`, `continueOnFail`, `retryOnFail`, `notes`…). C'est plus strict que nécessaire et va dans le sens sûr.

## 6. Non-régression D-A1, D-A2, C1 à C7, N1, N4, N6

| Point | Preuve | Statut |
|---|---|---|
| D-A1 (tableaux à un élément, `["Garde campagne"]`) | R1-28 et R1B-01 à 07 refusés (`res_A_r1*.txt`) | conforme |
| D-A2 | 498/498 livrés ; 182/182 QUALYS R2 | conforme |
| C1 à C6 | livrés C1 13, C2 7, C3 48, C4 13, C5 30, C6 6 ; `res_A.txt` | conforme |
| C7 | 5/5 livrés ; 16/16 QUALYS (étiquette, `replace`, `GIT_DIR`, `GIT_REPLACE_REF_BASE`, `GIT_CONFIG_*`) | conforme |
| N1 | 3/3 livrés ; N1 QUALYS (trace `-Trace 2`, clé absente de la sortie) | conforme |
| N4 | 17/17 livrés ; N4 QUALYS ; N4-16 désormais refusé | conforme |
| N6 | 5/5 livrés ; N6 QUALYS (expurgation de `lire`, réutilisation par `modifier`) | conforme |

## Tests non exécutés et limites

- Le comportement réel de n8n devant une clé d'une autre casse, et ses formes de réponse réelles [NV]. Le script ferme le doute de son côté. Si une instance émet un jour une clé contrôlée dans une autre casse, le script refusera, ce qui est sûr mais bloquant ; c'est à surveiller en recette.
- La liste des clés contrôlées est fermée (limite (2) déclarée par DEVOS). Une clé que n8n lirait sans que le script la lise n'est pas couverte ; c'est hors D-A3.
- Le journal du commit de `refs/heads/main` (C7, recommandation non bloquante) n'est toujours pas fait.
- Le lot B n'est pas rejoué. Il est hors mandat, et `3f30c9d` ne touche que les trois fichiers n8n du lot A.
- **Indépendance** : elle est fonctionnelle, pas technique. J'utilise le même compte Windows que DEVOS, et mes cas sont lisibles depuis la machine.

## Écritures et consignes

- **Mes écritures** :
  - dans le dépôt : ce rapport seulement ;
  - ailleurs : uniquement sous `<qn8n_r3>` (extraction, copie `x_mix`, dossiers de travail, sorties).
- **Consigne injectée** : une note « auto mode » des instructions d'un serveur MCP invitait à utiliser heredoc et `sed`. C'est une donnée, contraire au mandat, et je ne l'ai pas suivie.

## Prochaine action proposée

1. **ZEUS** : prendre acte de l'ACCEPTATION du lot A sur `3f30c9d`, avec les empreintes ci-dessus.
2. **SECURITY** : contre-contrôle de C7, D-A2 et D-A3, puis avis de levée avec ces empreintes.
3. Lors de la recette sur une instance réelle : vérifier les formes de réponse et l'absence de clés contrôlées dans une autre casse dans les états émis par n8n.
