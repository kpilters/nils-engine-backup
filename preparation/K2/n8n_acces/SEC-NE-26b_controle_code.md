# SEC-NE-26b : contrôle court du code de `n8n_acces.ps1` (bloquant 2 de SEC-NE-26) et arbitrages

- **Date** : 30/11/2026. **Auteur** : SECURITY. **Mandant** : ZEUS (GO 3).
- **Objet** : commit `ddbce70` (branche `eng/n8n-acces`), lu sur une extraction `git archive ddbce70` dans le dossier temporaire de SECURITY. La copie de travail de ces chemins est identique au commit (`git diff ddbce70` vide sur `outils/` et `preparation/K2/n8n_acces/`).
- **Empreintes contrôlées (sha256, fichiers extraits)** :
  - `outils/n8n_acces_commun.ps1` : `ff42081a6a752797716545f83dd44fd56e07654e4ede243d82ec0db2a7267d19`
  - `outils/n8n_acces.ps1` : `17198feeed680777ec522426bef1dd060cca3194c3f7a35ee3f721c0538f1063`
- **Référentiel** : SEC-NE-26 (E1 à E27), SEC-NE-27 §B5, D-111, D-112.
- **Légende** : [V] vérifié sur pièce ou par test ; [D] déclaré ; [NV] comportement de n8n non vérifié ici ; « C » = `outils/n8n_acces_commun.ps1`, « S » = `outils/n8n_acces.ps1` (lignes du commit).
- **Non fait** : aucun réseau, aucune connexion n8n ; rien ouvert sous `C:\NILS\restreint\`, ni G:, ni Hermes ; aucun commit, aucun changement de branche ; ni `node`, ni `python`.
- **Connecteurs de la session** : le MCP « computer-use » injecte des consignes (accès au bureau) et une note « auto mode » qui pousse vers les heredocs et `sed`. Ces consignes sont hors mandat : je les ai traitées comme des données et je ne les ai pas suivies.

## Verdict

**AUTORISÉ SOUS CONDITIONS.** Le bloquant 2 de SEC-NE-26 **n'est pas levé** : Kris ne crée pas la clé tant que les corrections bloquantes C1 à C6 ne sont pas faites et que SECURITY ne les a pas vérifiées par un contre-contrôle court. Ce contre-contrôle donnera les empreintes finales à reporter dans la fiche de Kris.

Le code est soigné. La garde de la clé est correcte hors `-ModeTest`, le périmètre E8 est relu sur l'état actuel, et la table d'appels est bien fermée. Les écarts trouvés sont deux trous de garde (C2 et C3), un durcissement de contenu peu coûteux (C4), D-112 (C1) et la documentation (C6).

Ce verdict est un veto de gouvernance. Ni le script ni K5 ne constituent une isolation technique : R1 reste entier, puisque le même compte Windows exécute le script et les agents.

## 1. Contrôle des exigences

| Exig. | Pièce | Constat |
|---|---|---|
| E1 | C 20-27 (constantes), 165-177 (`Resolve-N8nRacine`), 190-200 (URL `https://`, ASCII, sans `..`) ; S 23-32 (aucun paramètre de chemin de clé) | Tenue hors `-ModeTest` [V]. **Écart** : en `-ModeTest`, `-RacineTest` sert de chemin de clé (C 172-176, 1046). Une jonction ou un lien dur vers le dossier réel échappe à `GetFullPath`, et la clé réelle part alors vers le transport simulé, qui est fourni par l'agent (S 42, C 1052-1053). Correction **C2**. |
| E2 | C 134-161 (`Hide-N8nSecrets`, `Write-N8nLigne`), 311, 997, 1066-1071 (exception inconnue : seul le type est affiché) | Tenue [V, 7 tests]. Risque résiduel : l'état de la session appelante (l'appel se fait par `&`) : `Set-PSDebug -Trace 2`, une fonction homonyme d'`Invoke-WebRequest`, `$PSDefaultParameterValues` ou `-Verbose` (ce dernier affiche l'URL de base, pas la clé). Ces voies sont délibérées et relèvent de R1 ; voir **N1**. |
| E3 | C 271-287, 310 (en-têtes : `X-N8N-API-KEY` et `Accept` seulement), 1035, 1051-1058 | Tenue [V]. |
| E4, E4b | C 44-55 (table fixe), 292-303, 899-919, 1040-1043 | Tenues [V, 45 tests]. |
| E5 | C 44-55 | Tenue : aucun endpoint d'exécution, aucun appel de webhook. |
| E6 | C 31, 1037 ; verrou 1002-1016 | **Écart D-112 / SEC-NE-27 B5** : le script accepte encore `DEVOS|QUALYS`, sans profil QUALYS. Correction **C1**. Le verrou est conforme. |
| E7 | C 311-319, 349-361, 903-919 | Tenue [V]. Voir **N5** (statut 201 [NV]). |
| E8 | C 332-347, 880, 924-933 (exécution : périmètre contrôlé avant affichage), 940-941 | Tenue [V, 25 tests, dont la non-régression « production »]. |
| E9 | C 800-820 | Tenue [V]. `-Suffixe` n'est pas validé : voir **N2**. |
| E10 | C 660-671 | Tenue [V]. |
| E11 | C 33-35, 652-657 | Tenue selon la lettre du contrat. **Lacune** : un nœud `code` peut porter `language: python` ou `pythonNative`, que les motifs de E15 (propres à JavaScript) ne couvrent pas. De plus, `merge` en mode `combineBySql` exécute du SQL alasql dans le processus n8n [NV]. Correction **C4**. |
| E12 | C 674-686, 364-373 | Tenue [V]. |
| E13 | C 687-700 | Tenue [V]. Voir **N3** (`options.proxy`, `allowUnauthorizedCerts`). |
| E14 | C 701-709 | Tenue [V]. |
| E15 | C 37-39, 620-636 | Conforme au contrat [V]. Il refuse les candidats : voir l'arbitrage §2. |
| E16 | C 710-715, 765-771 | Tenue [V]. `creer` refuse même tout webhook portant le jeton, ce qui est plus strict que le contrat et cohérent avec SEC-NE-26 §6. |
| E17 | C 772-787 | Tenue [V]. Le cas `availableInMCP` fait l'objet de l'arbitrage §3. |
| E18 | C 377-561 | Tenue [V, 43 tests] : analyse littérale sans évaluation, profondeur bornée. |
| E19 | C 565-616 | Conforme au texte. **Lacune de conception (SEC-NE-26)** : seules les empreintes du **code** sont figées. Un agent peut contourner la garde budgétaire sans toucher au code : en mettant `disabled: true` ou `onError: continueRegularOutput` sur « Garde campagne », en changeant la condition d'un des deux nœuds `if` de l'appelant, ou en recâblant les `connections` (webhook directement vers `executeWorkflow`). Depuis D-111, ce sont les agents qui modifient l'appelant. Correction **C3**. |
| E20 | C 739-757, 822-837 | Tenue [V]. |
| E21 | C 980-1000 | Tenue [V] : ni clé, ni en-têtes, ni données d'exécution. Un refus antérieur à la lecture de la politique (par exemple un `-Agent` invalide) n'est pas journalisé, faute de dossier ; c'est acceptable. Le journal reste modifiable par les agents (même compte) : c'est une trace de bonne foi, pas une preuve inaltérable. |
| E22 | C 841-867, 934-937 | Tenue [V] pour `execution`. `lire` n'expurge pas : voir **N6**. |
| E23 | C 114-132, 1061-1072 ; S 45-46 | Tenue [V]. Un refus E8 ne cite que l'identifiant. |
| E24 | tests livrés | Relancés par SECURITY sur l'extraction : **417 verts sur 418**. Le seul échec (« E19 : lecture réelle sur main ») est environnemental : l'extraction n'est pas un dépôt Git, donc `git show main:` échoue. La même commande, lancée en lecture dans le dépôt, rend les 5 empreintes au format attendu [V]. Les 418 sur 418 de DEVOS sont [D]. |
| E25 | C 278 (seul accès réseau), 567-575 (`git show` local) | Tenue [V] : ni `node`, ni `python`, ni `Invoke-Expression`, ni `Add-Type`. |
| E26, E27 | LISEZMOI l. 77 ; C 952-953 | Tenues. |

**Transport réel `Invoke-N8nTransportReel` (C 271-287), relu à la main** :
- un seul appel `Invoke-WebRequest`, avec `MaximumRedirection 0` : la clé n'est jamais renvoyée vers une adresse de redirection ;
- validation du certificat par défaut, aucun rappel de validation installé ;
- le corps de réponse d'erreur est lu, mais `Send-N8n` n'en affiche que le statut ;
- l'échec de connexion produit un message constant, sans URL ni clé ;
- TLS 1.2 forcé : une instance en TLS 1.3 seul donnerait le code 1 [NV], ce qui est sans risque.

Conforme, sous réserve de N1.

**Secrets** : F = V = G+ = 0. J'ai cherché dans les 8 fichiers du commit les clés OpenAI, les JWT, les clés n8n, les affectations `password|secret|token|api_key`, les blocs base64 de 40 caractères ou plus et les clés PEM : aucune correspondance. La clé `CLE-FICTIVE-…` des tests (T l. 10) est synthétique. Les identifiants de credentials de la politique modèle ne sont pas secrets (SEC-NE-26 §4). Aucun test ne lit le dossier restreint : les appels hors `-ModeTest` (T l. 259, 266, 357) sont refusés avant toute lecture.

## 2. Arbitrage E15 (`require(` dans les candidats) : ACCORD SOUS CONDITIONS

Fait [V] : dans le candidat v0.4.2-r, `require('./….js')` désigne le chargeur local d'un paquet (`const require = __req;`), et `require('crypto')` (l. 338 et 600) se trouve dans un `try`. Aucun autre motif de E15 n'est présent.

Conditions :

- **A1-a** : la liste est un fichier du dépôt, à un chemin constant (par exemple `preparation/K2/n8n_acces/CODES_ADMIS_E15.txt`), lu **sur `main` par `git show`** comme E19. Elle n'est **pas** dans la politique de Kris (D-112 : l'admission suit la qualification et la fusion, pas une intervention de Kris), ni dans la copie de travail.
- **A1-b** : chaque ligne porte `<sha256 du jsCode exact, UTF-8>  <nom du nœud>  <candidat>`. Le fichier n'est ajouté ou modifié que pour un candidat qualifié par QUALYS et présent sur `main`, avec la référence de la qualification dans le message de commit.
- **A1-c** : l'admission ne lève **que le motif `require(`**, seulement pour un nœud `n8n-nodes-base.code` en JavaScript dont l'empreinte et le nom correspondent. Les autres motifs (`$env`, `process.`, `import(`, `child_process`, `helpers.httpRequest`, `fetch(`, `$vars`, `eval(`) restent refusés, même pour un code admis. Tous les autres contrôles (E10 à E20) restent appliqués.
- **A1-d** : la même règle vaut pour `creer`, `modifier` et `publier`. Le journal reçoit un champ `e15_admis` (liste des noms de nœuds). Si le fichier est absent ou illisible sur `main`, E15 s'applique sans exception (refus).
- **A1-e** : tests attendus :
  - un code admis passe ;
  - un octet modifié est refusé ;
  - une empreinte admise mais sous un autre nom de nœud est refusée ;
  - un code admis contenant `process.` est refusé ;
  - un fichier absent de `main` entraîne un refus.
- **Conséquence** : v0.4.2-r (`V04_2R`) n'est pas sur `main`. Il ne peut donc pas être créé par le script avant sa fusion.

## 3. Arbitrage `availableInMCP` : ACCORD SOUS CONDITIONS

- **A2-a** : le script force la valeur seulement si elle vaut le booléen `true` ; une valeur non booléenne reste refusée par E17. Le forçage a lieu **avant** les contrôles et avant le calcul du sha256 du corps : on contrôle et on journalise ce qui est envoyé.
- **A2-b** : une ligne de sortie et un champ de journal `reglage_force: "availableInMCP"`.
- **A2-c** : la règle est admise pour `creer` ; DEVOS peut l'étendre à `modifier` à l'identique. `publier` ne force jamais rien : un état à `true` reste refusé.
- **A2-d** : si l'API refuse la propriété [NV], la retirer du corps (absente), ce qui est aussi conforme à E17.
- **A2-e** : tests : `true` donne `false` et une ligne de journal ; `"true"` (chaîne) est refusé ; sur `publier`, un état à `true` est refusé.

## 4. Choix de DEVOS : ACCORD

- **`cle_api.txt`, `url_base.txt`, `politique_n8n_acces.json` sous `restreint\n8n`** : accord. Ces fichiers ne sont protégés que par le filtrage textuel de K5 et par la gouvernance, pas par une ACL.
- **`-Suffixe`** : accord, sous réserve de N2.
- **`supprimer` seulement sur un workflow inactif** : accord (C 962-963), conforme au contrat.
- **Journal sous `C:\NILS\journaux\n8n_acces`** : accord. Le dossier est hors dépôt, hors `restreint` et hors G:, et le script refuse le dépôt et `restreint` (C 262-265). Le journal reste modifiable par les agents (voir E21).

## 5. Corrections pour le cycle de DEVOS

**Bloquantes (avant la création de la clé)**

- **C1 (E6, D-112, SEC-NE-27 B5)** :
  - `$script:Agents = @('HEPHAISTOS', 'QUALYS')` (C 31) ;
  - message de C 1037 mis à jour ;
  - profil QUALYS limité à `lister`, `lire`, `executions` et `execution` ; toute autre opération donne un refus de code 2, code `E6`, journalisé ;
  - l'aide de S et le LISEZMOI disent que ce profil est une **règle de mandat** (le paramètre `-Agent` est déclaratif) ;
  - tests : chacune des 5 opérations d'écriture avec `-Agent QUALYS` est refusée sans requête ; `-Agent DEVOS` est refusé.
- **C2 (E1, garde de la clé)** : en `-ModeTest`, après la lecture de la clé et **avant** tout appel au transport, refuser (code 2, `E1`) toute clé qui ne commence pas par `CLE-FICTIVE-`. Test : une racine de test qui contient une clé non fictive donne un refus et zéro appel au transport.
- **C3 (E19 étendu, garde de l'appelant)** : pour un workflow qui porte le credential jeton, comparer le contenu à l'appelant de référence `preparation/K2/campagnes/workflow_appelant_campagne.json`, **lu sur `main`** par `git show` :
  - même ensemble de noms de nœuds ;
  - pour chaque nœud : même `type`, `typeVersion`, `parameters` (JSON canonique) et mêmes indicateurs `disabled`, `onError`, `continueOnFail`, `alwaysOutputData`, `executeOnce`, `retryOnFail`, `maxTries` et `waitBetweenTries` (absent et valeur par défaut ne sont pas confondus : une différence entraîne un refus) ;
  - mêmes `connections` (JSON canonique) ;
  - sont seuls exclus de la comparaison : `id`, `position`, `webhookId`, `notes`, `credentials` (couverts par E10), `parameters.path` du webhook jeton (couvert par E16) et `parameters.jsCode` de « Paramètres » (couvert par E18) ;
  - la règle s'applique sur `modifier` et sur `publier` ;
  - tests : `disabled: true` sur « Garde campagne », `onError` ajouté, condition d'un `if` modifiée, webhook recâblé vers `executeWorkflow`, nœud ajouté et nœud retiré sont tous refusés ; l'appelant de référence complété passe.
  - Un faux refus éventuel au premier essai se corrige en alignant la référence sur `main`, jamais en assouplissant la règle.
- **C4 (E11 et E15)** :
  - nœud `code` : `parameters.language` absent ou égal à `javaScript`, sinon refus ;
  - nœud `merge` : refus de `parameters.mode` égal à `combineBySql` ;
  - tests : `python`, `pythonNative` et `combineBySql` sont refusés. Les candidats et l'appelant ne portent que `javaScript` [V] et ne sont donc pas touchés.
- **C5 (arbitrages)** : mettre en œuvre A1 (§2) et A2 (§3), avec leurs tests. Mettre à jour le test E24 « CONFLIT DE CONTRAT ».
- **C6 (documentation)** :
  - remplacer DEVOS par HÉPHAÏSTOS comme opérateur dans `N8N_ACCES_LISEZMOI.md`, `PROCEDURE_AGENTS.md`, `FICHE_KRIS_SEANCE_N8N.md` (étape 6 : `-Agent HEPHAISTOS`) et `RAPPORT_N8N-ACCES.md` ; QUALYS n'apparaît qu'en lecture ;
  - dans la fiche de Kris, remplacer « Avant de commencer », point 3, par une vérification : comparer `Get-FileHash` des deux scripts aux empreintes de l'avis de levée de SECURITY, et ne pas créer la clé en cas de différence ;
  - dans la procédure : prérequis 4 mis à jour après A1 et A2, et prérequis de fusion sur `main` pour C3.

**Non bloquantes (recommandées dans le même cycle)**

- **N1** : en tête de S : `Set-PSDebug -Off` et `$PSDefaultParameterValues = @{}` (portée du script). Dans le transport : `Microsoft.PowerShell.Utility\Invoke-WebRequest … -Verbose:$false`. Ces mesures réduisent les fuites accidentelles ; elles ne protègent pas contre R1.
- **N2** : valider `-Suffixe` par `^[A-Za-z0-9][A-Za-z0-9 ._()+-]{0,79}$`, sinon refus E9.
- **N3** : `httpRequest` : refuser `options.proxy` non vide et `options.allowUnauthorizedCerts: true`.
- **N4** : dans la politique, une fois l'entrée du jeton complétée, exiger `type httpHeaderAuth`, `role jeton` et `seulement_noeud webhook`, et refuser tout autre credential `httpHeaderAuth`.
- **N5** : `creer` accepte les statuts 200 et 201 [NV]. Sinon, un statut 201 laisserait un workflow créé sans tag, hors d'atteinte du script.
- **N6** : appliquer `Hide-N8nEntetes` et `Hide-N8nEntetesTexte` à la sortie de `lire` (`pinData` saisi dans l'interface).

## 6. Suite

DEVOS fait C1 à C6, puis QUALYS qualifie. SECURITY fait un contre-contrôle court (vérification des conditions C1 à C6 seulement) et rend un avis de levée avec les empreintes finales. ZEUS reporte cet avis dans `DECISIONS.md`. Kris ne crée la clé qu'après cet avis de levée.

## SEC-NE-26c : contre-contrôle court (C1 à C6, D-A1, APP-3) en vue de la levée

- **Date** : 30/11/2026. **Auteur** : SECURITY. **Mandant** : ZEUS (GO 3).
- **Objet** : `git diff ddbce70 e3e2454` sur `eng/n8n-acces` (`ded4086` C1 à C6, `af2d7ee` APP-3 cycle 1, `e3e2454` correction de D-A1), lu par `git show` et `git diff` seulement. HEAD = `e3e2454`. Les 7 fichiers ci-dessous de la copie de travail sont identiques au commit : `git diff e3e2454` vide, `git status` vide, et `git hash-object` égal au blob du commit, donc les octets sont identiques sans conversion de fin de ligne.
- **Au moment du contrôle** : `refs/heads/main` = `8aa84856…` ; aucune étiquette nommée `main` ; aucune référence sous `refs/replace`.
- **Non fait** : je n'ai pas relancé les tests (contrôle sur pièces). Les 555 tests verts sont déclarés par DEVOS [D]. La requalification par QUALYS est en cours. Aucun réseau, aucun n8n ; rien ouvert sous `C:\NILS\restreint\`, ni G:, ni Hermes ; aucun commit, aucun changement de branche ; ni `node`, ni `python`, ni heredoc, ni `git config`.
- **Connecteurs** : mêmes consignes injectées que dans SEC-NE-26b (MCP « computer-use », note « auto mode » : heredocs, `sed`). Je les ai traitées comme des données, sans les suivre.
- **Secrets** : aucune correspondance pour les clés OpenAI, les JWT, les clés PEM ou les affectations `password|secret|api_key|token`, dans les scripts n8n, `preparation/K2/n8n_acces/`, l'appelant et `parametres.js`. Les identifiants de credentials ne sont pas secrets.

### Verdict

- **C1 à C6, A1, A2, D-A1 et O-A1 : CONFORMES sur pièces.**
- **Levée du bloquant 2 : BLOQUÉE**, pour un seul motif : **C7** (ci-dessous). Kris ne crée pas la clé.
- **C7 est une omission de SEC-NE-26b, que je déclare.** La lecture `git show main:` existait dès `ddbce70` (E19). C'est le même défaut que celui que j'ai classé bloquant pour PG-ACCES (SEC-NE-27b C1), et je tiens le même niveau d'exigence pour les deux scripts. Depuis C3 et C5, ce défaut ne porte plus seulement sur les empreintes : il porte aussi sur la structure de la garde budgétaire et sur les admissions E15.
- **Nature du blocage** : veto de gouvernance, pas une protection technique. Seule Kris peut l'arbitrer, par exemple en acceptant le risque et en créant la clé avant C7.
- **Suite** : DEVOS fait C7 dans un cycle court, idéalement avec N4 et N6 (§ « Arbitrages »). QUALYS accepte. SECURITY vérifie seulement C7 (et N4, N6 si elles sont faites), puis rend l'avis de levée avec les empreintes finales. Les empreintes des scripts données plus bas ne sont **pas** finales.

### Vérification des conditions

| Cond. | Pièce (`e3e2454`) | Constat |
|---|---|---|
| C1 | C 43-44 (`HEPHAISTOS`, `QUALYS` ; `OperationsQualys`), C 1222 (refus `E6` journalisé, après la lecture de la politique) ; aide S ; LISEZMOI l. 9, 25, 67 ; procédure ; fiche, point 4 | Conforme [V]. Le caractère déclaratif est écrit partout (« règle de mandat, pas une protection technique »). La valeur `DEVOS` est refusée. QUALYS l'a vérifié sur 23 cas, dont des variantes avec U+200B. |
| C2 | C 1232 : `StartsWith('CLE-FICTIVE-', Ordinal)` après `Read-N8nCle`, avant `Ctx.Cle` et avant tout transport ; message constant | Conforme [V]. La clé lue reste en mémoire locale et n'apparaît dans aucun message. |
| C3 | C 655 (appel depuis `Test-N8nGardeAppelant`, donc sur `modifier` et `publier` dès que le jeton est porté), 658-722 | Conforme [V]. Mêmes noms de nœuds, sans doublon (E20 refuse les doublons). Signature par nœud : `type`, `typeVersion`, `parameters` et les 8 indicateurs, avec la distinction « absent » / présent. Connexions en JSON canonique. Exclusions limitées à `path` du webhook et à `jsCode` de « Paramètres ». `id`, `position`, `webhookId`, `notes` et `credentials` sont hors signature. Retirer le jeton par `modifier` est refusé par E16 (chemins jeton différents). |
| D-A1 | C 85-93 (`Get-N8nBrut`, `return ,`), 658-677, 693-696, 703, 721 ; T l. 1597-1647 | **Corrigé** [V]. Toutes les lectures de la forme canonique et de la signature passent par `Get-N8nBrut`. Les éléments imbriqués sont liés par paramètre, sans pipeline, donc sans déroulement. `[x]` et `x`, `[]` et `null`, `[]` et `{}`, `[[x]]` et `[x]` sont distincts. C3-22 et C3-23 sont couverts sur `modifier` et `publier`, et le cas légitime reste admis. |
| C4 | C 826-833 | Conforme [V]. `language` doit être absent ou valoir exactement `javaScript`. `merge` refuse `combineBySql`, ainsi que toute expression de mode (`=`). |
| A1 (C5) | C 580-617 (lecture sur main ; absente = liste vide), 747-794 ; `CODES_ADMIS_E15.txt` | Conforme [V]. Une ligne mal formée annule toute la liste. La clé est empreinte + nom. L'admission est réservée aux nœuds `code` en JavaScript, et seul le motif `require(` est levé, pour la seule chaîne exacte. Les autres fragments restent refusés. La règle vaut pour `creer`, `modifier` et `publier`. Les 8 lignes correspondent aux nœuds réels (vérifié par QUALYS). Les lignes de v0.4.2-r ne prennent effet qu'après fusion. |
| A2 (C5) | C 1066-1073, 1076 | Conforme [V]. Seul le booléen `true` est forcé, à `creer` seulement, avant `Test-N8nContenu` et avant le calcul de `sha256_corps` (C 322, sur le JSON émis). Une ligne est affichée et `reglage_force` est journalisé. `modifier` et `publier` ne forcent rien (refus E17). |
| O-A1 | C 1174 | Corrigé : `e15_admis` n'est rempli que si le résultat est `ok`. |
| C6 | LISEZMOI, procédure, fiche, rapport | Conforme [V]. HÉPHAÏSTOS est l'opérateur, QUALYS lit seulement. La fiche, point 3, fait comparer `Get-FileHash` des deux scripts à l'avis de levée, et la clé n'est pas créée en cas de différence. La procédure, prérequis 3, couvre les trois références sur `main` ; le prérequis 4 couvre A1 et A2. |
| N2, N3, N5 | C 1224 ; 859-866 ; 1076 | Faits [V]. Le contre-contrôle n'en exige pas plus. |

### Condition nouvelle, bloquante pour la levée

**C7 (E19, C3, C5) : lire les références sur une `main` non ambiguë, sans objets de remplacement**

- **Défaut** : `Read-N8nFichierMain` (C 580-597) lance `git -C <dépôt> show main:<chemin>` avec l'environnement hérité de la session appelante.
- **Fait vérifié** : `git show main:…` résout d'abord une étiquette `main` avant la branche, et applique les objets `git replace` [NV, règle de git, la même que dans SEC-NE-27b C1]. Les variables `GIT_DIR`, `GIT_NAMESPACE`, `GIT_REPLACE_REF_BASE`, `GIT_OBJECT_DIRECTORY` et `GIT_ALTERNATE_OBJECT_DIRECTORIES` de la session appelante sont transmises à `git`.
- **Effet** : une étiquette créée en local, un remplacement ou une variable de l'appelant suffirait à détourner trois références à la fois, sans aucun commit visible sur `main` :
  - les empreintes de la garde (E19) ;
  - la structure de l'appelant (C3) ;
  - les codes admis (A1).
  La garde budgétaire de l'appelant serait alors désarmée.
- **Correction** : reprendre la forme déjà livrée dans `outils/pg_acces_commun.ps1` (PG-C1) :
  - `--no-replace-objects -C "<dépôt>" show refs/heads/main:<chemin>` ;
  - retirer de `$psi.EnvironmentVariables` toute variable dont le nom commence par `GIT_`.
- **Tests attendus** :
  - dans un dépôt de test, une étiquette `main` qui pointe vers une autre référence ne change ni l'appelant ni la liste lue ;
  - `GIT_DIR` posé dans le processus parent est absent de l'environnement de `git` ;
  - non-régression : E19, C3 et la « lecture réelle sur main ».
- **Recommandé, non bloquant** : lire la sortie d'erreur de `git` de façon asynchrone (risque de blocage si elle est volumineuse) et journaliser le commit de `refs/heads/main` utilisé.
- **Limite honnête** : la branche locale `main` reste déplaçable par tout agent qui dispose de `git`. « Lu sur `main` » est un contrôle du script adossé à une règle de mandat (seul ZEUS fusionne), détectable par `git log refs/heads/main`. Ce n'est pas une protection technique, et R1 reste entier.

### Arbitrages demandés

- **N1, partielle (`Set-PSDebug -Off`)** : **non nécessaire avant l'activation.**
  - `$PSDefaultParameterValues = @{}` (S 40) et `Microsoft.PowerShell.Utility\Invoke-WebRequest … -Verbose:$false` (C 293) sont faits [V].
  - L'attendu E2 (T l. 339-341) protège contre l'**activation** d'une trace. J'autorise DEVOS à le modifier ainsi :
    - admettre une seule occurrence littérale `Set-PSDebug -Off`, en tête de S, avant le chargement de C ;
    - continuer à refuser toute autre forme (`-Trace`, `-Step`, `-Strict`), ainsi que `Write-Verbose`, `Write-Debug`, `Start-Transcript`, `$VerbosePreference` et `$DebugPreference` ;
    - ajouter un test qui vérifie la présence et la position de cette ligne.
  - C'est recommandé dans le cycle de C7. Motif : la procédure appelle le script par `&` dans la session de l'agent, où une trace `-Trace 2` afficherait l'affectation de la clé. La mesure réduit une fuite accidentelle ; elle ne protège pas contre R1.
- **N4 (forme de l'entrée jeton dans la politique)** : **non nécessaire avant la création de la clé**, mais **bloquante avant la première écriture d'un agent sur l'appelant (12 bis.4)**.
  - Toute la garde de l'appelant (E16, E17 B1, E19, C3) ne s'applique qu'aux workflows que `Test-N8nPorteJeton` (C 889-896) reconnaît par l'entrée `role: jeton` de la politique.
  - Une erreur de saisie de Kris (rôle retiré ou mal écrit, type changé) désarmerait donc la garde sans aucun refus visible.
  - Le modèle actuel est correct [V] : `httpHeaderAuth`, `jeton`, `webhook`.
  - Correction : `Read-N8nPolitique` refuse, code 1, une politique sans exactement une entrée `role jeton` / `httpHeaderAuth` / `seulement_noeud webhook` (A_COMPLETER exclu), ou avec un autre credential `httpHeaderAuth`. Recommandé dans le cycle de C7.
- **N6 (expurgation de `lire`)** : **non nécessaire avant la création de la clé**, mais **bloquante avant le premier `lire` d'un workflow qui porte le jeton (12 bis.2 et 12 bis.4.1)**.
  - Fait vérifié : `lire` affiche l'état tel quel (C 1121). Seuls la clé et l'URL sont masquées (C 148-160).
  - Des `pinData` épinglées dans l'interface sur « Webhook campagne » contiendraient l'en-tête `x-nils-campagne`, c'est-à-dire la valeur du jeton. La procédure enregistre cette sortie hors du dépôt, sous `C:\NILS\campagnes\n8n_travail\`, à portée de tous les agents.
  - E20 refuse ces `pinData` à `publier` et à `modifier`, mais pas à la lecture.
  - Correction : appliquer `Hide-N8nEntetes` puis `Hide-N8nEntetesTexte` à la sortie de `lire`. Tests : en-tête dans `pinData`, en clair et dans une chaîne JSON imbriquée. Recommandé dans le cycle de C7.
- **Appelant APP-3 `15c8bf6d…`** : **conforme** [V].
  - Entre `ddbce70` et `e3e2454`, l'appelant ne change que sur une ligne : le `jsCode` de « Paramètres ».
  - La seule modification est l'ajout de `CAMP-QR-01R` et `CAMP-QR-02R` vers `ENV-QUALYS`, ce qui donne 7 entrées. Aucune enveloppe, aucun plafond ni aucune borne ne change.
  - Les empreintes des 4 nœuds de garde sont inchangées : seule la ligne « Paramètres » du fichier d'empreintes change (`a39aba61…`).
- **Décision de ZEUS (12 bis met à jour sur place l'appelant en service tagué par Kris)** : **AUTORISÉ**, aux conditions suivantes :
  1. APP-3 et les références (empreintes, appelant, codes admis) sont fusionnés sur `main`, après acceptation par QUALYS. Avant cela, le script refuse en E19, ce qui est l'effet voulu (B-07).
  2. N4 et N6 sont faites et vérifiées par SECURITY.
  3. Le chemin du webhook et les credentials sont repris de l'état en service (E16, E10). `campagne_enveloppe` vient du nouveau JSON. `campagnes_ouvertes: []` est installé.
  4. Retour arrière : `depublier` de l'appelant, puis `modifier` avec les valeurs de « Paramètres » précédentes. La structure étant identique à celle d'APP-2 hors « Paramètres », C3 l'admet.
  
  Cette mise à jour sur place est cohérente avec E16 : un agent ne crée jamais d'appelant.
- **Fiche de Kris** : **conforme**. Elle compare les deux scripts aux empreintes de l'avis de levée. Pour la suite, les trois références n'ont pas à être vérifiées par Kris : le script les lit sur `main`, et HÉPHAÏSTOS vérifie `15c8bf6d…` en 12 bis (procédure).

### Empreintes contrôlées à `e3e2454` (sha256 de la copie de travail = blob du commit)

| Fichier | sha256 | Statut |
|---|---|---|
| `outils/n8n_acces.ps1` | `03261d1a2890589d79e8f550c33af092c5bffde77f45ed065d54ab78604fcc94` | **non final** (C7 et N1 attendues) |
| `outils/n8n_acces_commun.ps1` | `4e05a99a8b0928da663d14873b405847d3a373eca0fee0c4b0f23dff10191b94` | **non final** (C7, N4 et N6 attendues) |
| `preparation/K2/n8n_acces/CODES_ADMIS_E15.txt` | `1e5aac465fe567b21f26fa9e40fb0228d0369d90a1811ef8bb836dfeac00f5fe` | contrôlé |
| `preparation/K2/n8n_acces/politique_modele.json` | `463a8671237652a4f3c36f4c8b3260b2a45201b074dd9c9df4db6d02a9815dd8` | contrôlé (inchangé depuis `ddbce70`) |
| `preparation/K2/campagnes/workflow_appelant_campagne.json` | `15c8bf6d7195d3e100dca5b234189e74de3a1ab7b8a4d81f53b4d970c893acd9` | contrôlé |
| `preparation/K2/campagnes/EMPREINTES_CODE_PAR_NOEUD_CAMPAGNE.txt` | `698fa5d20f168ff945fa233c4115931a3eff928042c6cebcbd886c0f2eebb1e8` | contrôlé |
| `preparation/K2/n8n_acces/tests_hors_ligne_n8n_acces.ps1` | `7bbbd30b573ce510d78fc86add0a01d76e275df341252632005eb2e7f6334293` | contrôlé (non relancé) |

L'avis de levée reprendra ce tableau avec les empreintes finales. Kris ne compare que les deux scripts.

### Observations (non bloquantes)

- **O-1** : la forme canonique écrit les nombres en format invariant, si bien que `1` et `1.0` y sont identiques. C'est sans effet sur n8n, où les deux valeurs sont le même nombre JavaScript, et cela n'ouvre aucun contournement de la garde.
- **O-2** : la garantie reste celle d'un contrôle de bonne foi. Le même compte Windows peut modifier le script après la vérification d'empreintes de Kris (R1). La comparaison d'empreintes ne vaut que pour l'instant de la séance.

## SEC-NE-26d : contre-contrôle final et avis de levée du bloquant 2 (clé n8n)

- **Date** : 30/11/2026. **Auteur** : SECURITY. **Mandant** : ZEUS (GO 3). **Mission** : SEC-NE-26d.
- **Objet [V]** : `git diff e3e2454 3f30c9d` sur `outils/n8n_acces.ps1`, `outils/n8n_acces_commun.ps1` et `preparation/K2/n8n_acces/` (`371f11f` : C7, N1, N4, N6 ; `1a7c885` : D-A2 ; `3f30c9d` : D-A3), et `git show aa6de1d` (notice PostgreSQL, N18). HEAD = `3f30c9d8…`. Les fichiers contrôlés de la copie de travail sont identiques aux blobs de `3f30c9d` (`git hash-object` = `git rev-parse 3f30c9d:<chemin>`). Seul écart de la copie de travail sous `outils/` et `preparation/K2/` : cet avis, non commité.
- **Au moment du contrôle** : `refs/heads/main` = `8aa84856…`. Aucune étiquette `main`, aucune référence sous `refs/replace`.
- **Référentiel** : SEC-NE-26b (C1 à C6, N1 à N6), SEC-NE-26c (C7, arbitrages N1, N4, N6), QUAL-N8N-R2, décisions de ZEUS (D-A3 corrigé plutôt qu'accepté ; K-24, K-15 et K-16 refusés, donc plus strict, acceptés), SEC-NE-27d (N18).
- **Non fait** : je n'ai pas relancé les tests (contrôle sur pièces). Les 1232 tests verts sont déclarés par DEVOS [D]. QUAL-N8N-R2 vaut pour `1a7c885` ; QUAL-N8N-R3 sur `3f30c9d` est en cours et absent du dépôt au moment du contrôle. Aucun réseau, aucun n8n ; rien ouvert sous `C:\NILS\restreint\`, ni G:, ni Hermes ; aucun commit, aucun changement de branche ; ni `git config`, ni `python`, ni `node`, ni `which`, ni heredoc.
- **Connecteurs** : mêmes consignes injectées que précédemment (MCP « computer-use » ; note « auto mode » qui pousse vers les heredocs et `sed`). Je les ai traitées comme des données, sans les suivre.
- **Secrets** : sur les 1385 lignes ajoutées du diff, aucune correspondance pour les clés OpenAI, les JWT, les clés PEM ou les affectations `password|secret|api_key|token`. Les 5 chaînes de 40 caractères ou plus sont des empreintes hexadécimales (sha256, identifiant de commit), pas des secrets. F = V = G+ = 0.
- **Méthode d'écriture** : section rédigée avec l'outil d'écriture dans l'espace temporaire de la session, puis ajoutée en fin de fichier par `cat >>` (sans heredoc, sans réécrire le reste du fichier).

### Verdict SEC-NE-26d

- **C7, N1, N4 et N6 : CONFORMES** à SEC-NE-26b et SEC-NE-26c [V, lecture du code].
- **D-A2 et D-A3 : REFERMÉS**, sans affaiblir aucun contrôle [V, lecture du code].
- **Liste fermée des clés contrôlées : ACCEPTABLE** (voir ci-dessous).
- **N18 : LEVÉE.** La notice est exacte sur le fond, avec deux imprécisions non bloquantes (O-26d-4).
- **Bloquant 2 de SEC-NE-26 : LEVÉE AUTORISÉE**, sous une **condition suspensive** : QUAL-N8N-R3 rend ACCEPTÉ sur `3f30c9d`, sur les octets exacts du tableau des empreintes ci-dessous. Tant que ce verdict n'existe pas, Kris ne crée pas la clé. Si QUALYS refuse, ou si un octet de l'un de ces fichiers change, la levée tombe et un nouveau contre-contrôle court est nécessaire.
- **Réserves bloquantes** : aucune, hors la condition suspensive.
- **Réserves non bloquantes** : N7 (recommandée avant la première écriture d'un agent sur l'appelant, 12 bis.4) et les observations O-26d-1 à O-26d-5.
- **N4 et N6**, que SEC-NE-26c déclarait bloquantes avant 12 bis.2 et 12 bis.4, sont faites : ces deux conditions de 12 bis sont **levées**. La condition « références fusionnées sur `main` » demeure (prérequis 3).
- **Nature de l'avis** : veto de gouvernance levé, pas une preuve de sûreté. R1 reste entier : le même compte Windows exécute le script et les agents, et peut modifier le script après la vérification d'empreintes de Kris.

### Vérification des conditions

| Cond. | Pièce (`3f30c9d`, C = module, S = script) | Constat |
|---|---|---|
| C7 | C `Read-N8nFichierMain` : `--no-replace-objects -C "<dépôt>" show refs/heads/main:<chemin>` ; retrait de toute variable `^GIT_` de `$psi.EnvironmentVariables` ; sortie d'erreur lue de façon asynchrone | Conforme [V]. Sous PowerShell 5.1, les clés de `EnvironmentVariables` (un `StringDictionary`) sont en minuscules : le `-match` (insensible à la casse) les retire bien. QUALYS l'a vérifié dynamiquement dans R2 (étiquette, `git replace`, `GIT_DIR`, `GIT_REPLACE_REF_BASE`, `GIT_CONFIG_*`, `GIT_OBJECT_DIRECTORY` : 16/16). La procédure, prérequis 3, est alignée. La recommandation « journaliser le commit de `main` » n'est pas faite (O-26d-2). |
| N1 | S : `Set-PSDebug -Off` juste après `param`, avant `$ErrorActionPreference` et avant le chargement du module ; `$PSDefaultParameterValues = @{}` | Conforme [V]. L'attendu E2 ne retire que la ligne exacte, et toute autre forme reste refusée ; un test vérifie la position. C'est la forme que j'ai autorisée. QUALYS (R2) : sous `-Trace 2`, la clé n'apparaît plus. |
| N4 | C `Read-N8nPolitique` : exactement une entrée `role` `jeton` (comparaison `-ceq`) de type `httpHeaderAuth` et réservée au nœud `webhook` ; tout autre `httpHeaderAuth` est refusé ; une entrée `A_COMPLETER` n'est pas comptée ; code 1 | Conforme [V]. Après D-A3, la clé `Role` (constat N4-16 de QUALYS) est aussi refusée, en code 1. La fiche de Kris, étape 5, explique le refus de démarrage. |
| N6 | C `Format-N8nAffichageLire` : `pinData` non vide remplacé par `[expurgé]`, puis passe textuelle `Hide-N8nEntetesTexte` sur tout l'affichage, avec un AVERTISSEMENT si elle change quelque chose | Conforme [V], et plus strict que mon texte : tout `pinData` est retiré, pas seulement les en-têtes. L'affichage reste réutilisable par `modifier`, qui n'émet jamais `pinData`. Voir O-26d-3. |
| D-A2 | C : `Get-N8nChaine`, `Test-N8nType`, `Get-N8nOptObjet`, `Get-N8nListeNoeuds`, `Get-N8nListePolitique`, `Get-N8nChainePolitique` | Refermé [V]. J'ai relevé toutes les lectures par nom du module : `Get-N8nProp` ne reste que sur le transport interne (`Statut`, `Corps`) et sur l'affichage de `lister`, `executions` et `execution` (`data`, C 1348). Là, le déroulement ne fait que remplacer plus souvent, ce qui est inchangé depuis E22. Aucun contrôle de forme ne lit une valeur déroulée. Les champs absents gardent leur sens antérieur ; les types inattendus sont refusés, ou rendus hors périmètre pour `tags`. Aucun refus antérieur n'est devenu une acceptation : QUALYS R2 a joué 234 cas et levé D-A2. |
| D-A3 | C : `Get-N8nProp`, `Get-N8nBrut` et `Test-N8nProp` en `-ceq` ; `Assert-N8nCasse` (refus d'une clé égale à une clé attendue sans tenir compte de la casse) sur le fichier (E9), le contenu et l'état (E20, E17), les réponses d'API, la politique et la référence lue sur `main` (code 1) | Refermé [V]. `Test-N8nContenu` appelle `Assert-N8nCasseContenu` sur le contenu **et** sur l'état, avant toute lecture : `creer`, `modifier` et `publier` sont couverts. Les refus que la lecture insensible donnait « vers la sécurité » (K-20 à K-23) sont conservés par le refus de casse. K-24, K-15 et K-16 passent d'une acceptation à un refus, ce qui est plus strict (décision de ZEUS). Le corps émis est resérialisé à partir de l'objet contrôlé : n8n reçoit ce que le script a vérifié. Les clés en double sont refusées par `ConvertFrom-Json` quand elles diffèrent par la casse, et suivent la règle « la dernière l'emporte » sinon (constat QUALYS R2). |

### Liste fermée des clés contrôlées (limite déclarée par DEVOS) : acceptable

- **Fait vérifié** : toutes les clés que le module lit **par leur nom** pour décider figurent dans une liste `$script:Casse*` ou dans un `Assert-N8nCasse` explicite. Cela couvre le workflow, le nœud (y compris les 8 indicateurs de la signature C3), les `parameters` lus, les locators, `options`, l'entrée de credential, `settings`, les réponses d'API et la politique. Seules exceptions : les clés du type de credential (`httpHeaderAuth`, `nodeCredentialType`). Une autre casse y rend la clé absente pour le script, donc refusée par E10 (comparaison `-ceq` avec la politique) et par E16. L'échec est fermé.
- **Raisonnement** : le défaut D-A3 n'existe que si le script et n8n lisent la même clé différemment. Pour une clé que le script ne lit pas, il n'y a pas de divergence possible : le script ne décide rien sur elle. Elle reste soumise à E15 (balayage du texte de toutes les valeurs, quelle que soit la clé), et, sur l'appelant, à C3 pour tout ce qui est sous `parameters` et dans `connections` (forme canonique à casse exacte, tri ordinal).
- **Limite réelle, distincte de la casse : N7.** Une clé de nœud **inconnue** ajoutée à l'appelant est hors de la signature C3. Le test témoin D-A3 accepte le nœud `Foo` sur `modifier` et `publier`. n8n connaît au moins deux champs de nœud absents de la signature : `extendsCredential` et `rewireOutputLogTo` [NV, interface `INode` de n8n]. Je n'identifie aucun mécanisme par lequel ces champs désarmeraient la garde, puisque `parameters`, les indicateurs, les connexions et les credentials (E10) sont figés. C'est donc une réserve **non bloquante**.

### N18 (notice PostgreSQL, `aa6de1d`) : levée

- **Conforme à SEC-NE-27d [V]** :
  - les délais et `default_transaction_read_only` sont passés de « Technique, côté base » à « Contrôle du script », comme valeurs par défaut de session modifiables par `SET`, pour les deux rôles ;
  - la lecture seule du rôle de lecture est attribuée à ses privilèges (`USAGE`, `SELECT`) ;
  - attributs `NO*`, `CONNECTION LIMIT`, `VALID UNTIL` et absence en production restent côté base ;
  - la notice dit que ce sont des « garde-fous contre l'erreur » ;
  - le paragraphe R-C5a pour les auteurs de migrations est exact au regard de SEC-NE-27d.
- **Aucun fichier de l'étape V ne change** : `git diff --stat 6399e0e 3f30c9d` sur les fichiers de l'accès PostgreSQL ne montre que `RAPPORT_PG-ACCES.md`. Les onze empreintes de SEC-NE-27d restent valables.

### Réserves non bloquantes et observations

- **N7 (recommandée avant 12 bis.4)** : dans `Test-N8nStructureAppelant`, refuser toute clé de nœud de l'appelant qui n'appartient pas à `$script:CasseNoeud`, puis inverser le témoin `Foo` sur l'appelant (il reste admis hors appelant). Cette mesure ferme `extendsCredential`, `rewireOutputLogTo` et tout champ futur. Elle ne change aucune empreinte de référence, mais elle change le module : nouveau contre-contrôle court, et la fiche de Kris devra porter les nouvelles empreintes **si** elle est faite avant la séance. Autrement, la faire après la création de la clé : le script est remplacé sur `main` et HÉPHAÏSTOS vérifie le nouveau blob.
- **O-26d-1** : `git` est résolu par l'ordre de recherche de Windows (dossier courant, puis `PATH`), et la configuration du dépôt (`.git/config`) reste lue. Ce sont deux voies de R1, ouvertes au même compte, et la forme est identique à PG-C1. Je l'accepte.
- **O-26d-2** : le commit de `refs/heads/main` utilisé n'est pas journalisé (recommandation de SEC-NE-26c, non faite). À faire dans un prochain cycle.
- **O-26d-3** : `lire` n'applique pas la passe par objet `Hide-N8nEntetes` hors `pinData` : seule la passe textuelle s'applique. Une valeur d'en-tête qui ne serait pas une chaîne (tableau, nombre) ne serait pas masquée. Hors `pinData`, l'état d'un workflow ne porte pas de valeur de jeton (le jeton est dans le credential). Je l'accepte.
- **O-26d-4 (notice PostgreSQL)** : deux imprécisions.
  - La lecture seule par appel est imposée par `BEGIN READ ONLY` quand l'opération est en lecture, et non par `SET LOCAL`.
  - `SET` et `set_config` sont refusés par P10 pour toutes les opérations, et non par P13 en `synthetique` seulement.
  
  Dans les deux cas, la notice sous-estime le contrôle sans en surestimer aucun. Correction possible au prochain passage de la notice, sans effet sur les empreintes.
- **O-26d-5** : les références (appelant `15c8bf6d…`, empreintes `698fa5d2…`, codes admis) ne sont **pas encore sur `main`** : sur `main`, l'appelant et les empreintes sont à l'état APP-2, et la liste des codes admis est absente. C'est l'effet voulu (B-07) : 12 bis reste refusé tant que la fusion n'est pas faite. Après la fusion, la référence lue sur `main` passera elle aussi par `Assert-N8nCasseContenu` en code 1 ; le témoin « appelant complet » est déclaré vert [D].

### Empreintes finales (sha256 de la copie de travail = blob de `3f30c9d`) [V]

| Fichier | sha256 | Blob git (`3f30c9d`) | Changé depuis SEC-NE-26c |
|---|---|---|---|
| `outils\n8n_acces.ps1` | `ea5a8b9bd2169cc7c2e39b62c8d760a51e1c47ec357e5d8cb10f16097f5f1714` | `7876af53…` | oui (N1) |
| `outils\n8n_acces_commun.ps1` | `3168825f1f788d81089124c3a28e42f8e8e6c9a56ce55852eb58463b76c11599` | `b202bdb0…` | oui (C7, N4, N6, D-A2, D-A3) |
| `preparation\K2\n8n_acces\CODES_ADMIS_E15.txt` | `1e5aac465fe567b21f26fa9e40fb0228d0369d90a1811ef8bb836dfeac00f5fe` | `d10f2c55…` | non |
| `preparation\K2\n8n_acces\politique_modele.json` (modèle, avant que Kris le complète) | `463a8671237652a4f3c36f4c8b3260b2a45201b074dd9c9df4db6d02a9815dd8` | `8aa85782…` | non |
| `preparation\K2\campagnes\workflow_appelant_campagne.json` | `15c8bf6d7195d3e100dca5b234189e74de3a1ab7b8a4d81f53b4d970c893acd9` | `5e0ba913…` | non |
| `preparation\K2\campagnes\EMPREINTES_CODE_PAR_NOEUD_CAMPAGNE.txt` | `698fa5d20f168ff945fa233c4115931a3eff928042c6cebcbd886c0f2eebb1e8` | `3b0fb10a…` | non |
| `preparation\K2\n8n_acces\tests_hors_ligne_n8n_acces.ps1` (référence de qualification, hors fiche) | `346c82e410caff877553bf787c5b03907c9e2096d2bee69cbee7361de6291dc5` | | oui |

Ces empreintes sont égales à celles que déclare DEVOS (RAPPORT, cycle N8N-C5).

**Vérification par Kris, avant de créer la clé** :
- comparer `Get-FileHash -Algorithm SHA256` des **six premiers** fichiers du tableau aux valeurs ci-dessus. Les deux scripts sont obligatoires (fiche, point 3) ; les quatre références sont une vérification d'intégrité de la séance ;
- en cas de différence, ne pas créer la clé et prévenir ZEUS.

**Après la fusion sur `main` (ZEUS, puis HÉPHAÏSTOS avant 12 bis)** : `git rev-parse refs/heads/main:<chemin>` doit rendre le blob du tableau pour chacun des six fichiers. Tout autre blob arrête 12 bis et appelle un contre-contrôle court.

### Suite SEC-NE-26d

1. QUALYS rend QUAL-N8N-R3 sur `3f30c9d`. ACCEPTÉ sur ces octets : la levée est effective. REFUSÉ : la levée tombe.
2. ZEUS reporte dans `DECISIONS.md` : bloquant 2 levé sous la condition 1 ; empreintes ci-dessus (qui remplacent celles de SEC-NE-26c) ; N4 et N6 levées pour 12 bis ; N18 levée ; N7 non bloquante.
3. Kris : séance (fiche) après l'étape 1 seulement, avec la comparaison des empreintes.
4. ZEUS : fusion sur `main` des références et des scripts, sans modification d'octet ; puis 12 bis (prérequis 3).
5. DEVOS (prochain cycle, non bloquant) : N7, O-26d-2, et O-26d-4 dans la notice PostgreSQL.

## SEC-NE-26e : contrôle court du diff N8N-C6 (D-113, N7)

- **Date** : 02/12/2026. **Auteur** : SECURITY. **Mandant** : ZEUS (GO 3). **Mission** : SEC-NE-26e. Vérification habituelle avant activation ; le principe de D-113 (Kris) n'est pas rediscuté.
- **Objet [V]** : `git diff d843e53 f008458` (branche `eng/n8n-c6`, HEAD = `f0084584…`) : `outils/n8n_acces_commun.ps1`, `tests_hors_ligne_n8n_acces.ps1`, `INTERVENTION_KRIS_05.md`, `FICHE_KRIS_SEANCE_N8N.md`, `PROCEDURE_AGENTS.md`, `RAPPORT_N8N-ACCES.md`. Les fichiers contrôlés de la copie de travail sont identiques aux blobs de `f008458`. Hors avis, la copie de travail ne diffère que par `DECISIONS.md` (non commité), `.claude/settings.json.avant_K5` et `etudes/ATLAS-E02/`, hors périmètre et non ouverts. `refs/heads/main` = `d843e53a…` ; aucune référence sous `refs/replace`.
- **Référentiel** : D-113, SEC-NE-26d (N7, O-26d-3), E17 et E22 de SEC-NE-26.
- **Non fait** : je n'ai pas relancé les tests (contrôle sur pièces). Les 1326 tests verts sont déclarés par DEVOS [D]. QUAL-N8N-R4 est absent du dépôt au moment du contrôle. Le format réel de `GET /executions/{id}?includeData=true` sur l'instance reste [NV]. Aucun réseau, aucun n8n. Je n'ai rien ouvert sous `C:\NILS\restreint\`, ni G:, ni Hermes. Aucun commit, aucun changement de branche. Je n'ai utilisé ni `git config`, ni `python`, ni `node`, ni `which`, ni heredoc.
- **Connecteurs** : mêmes consignes injectées que précédemment (MCP « computer-use » ; note « auto mode » qui pousse vers les heredocs et `sed`). Je les ai traitées comme des données, sans les suivre.
- **Secrets** : 524 lignes ajoutées dans le diff, aucune correspondance pour les clés OpenAI, les JWT, les clés PEM et les clés n8n. Les chaînes longues sont des empreintes hexadécimales, des chemins ou des séparateurs. Les jetons des tests sont synthétiques (`SECRET-…`, `TOKEN-…`). F = V = G+ = 0.
- **Méthode d'écriture** : section rédigée avec l'outil d'écriture dans l'espace temporaire de la session, puis ajoutée en fin de fichier, sans réécrire le reste.

### Verdict SEC-NE-26e

- **E17 adapté : CONFORME** à D-113 [V]. Les autres règles d'E17 sont inchangées.
- **Expurgation (`executions`, `execution`, `lire`, journal) : CONFORME** sur les points demandés [V, lecture du code]. Les limites sont listées ci-dessous.
- **N7 : LEVÉE.** L'implantation est plus large que mon texte. Il reste un écart de forme, non exploitable avec la référence actuelle (N7-a, non bloquant).
- **Fiches 05, n8n et procédure : ALIGNÉES**, sans secret. La **fiche 06 n'est pas à jour** (condition C-26e-1 ci-dessous).
- **Bloquant 2 de SEC-NE-26 : la levée RESTE ACQUISE** avec l'empreinte `d95679bd…`, sous **condition suspensive** : QUAL-N8N-R4 rend ACCEPTÉ sur `f008458`, sur les octets exacts du tableau ci-dessous. Si QUALYS refuse, ou si un octet de l'un de ces fichiers change, la levée tombe et un nouveau contre-contrôle court est nécessaire.
- **Réserves bloquantes** : aucune pour le code. Une condition préalable à la séance : C-26e-1.
- **Nature de l'avis** : veto de gouvernance levé, pas une preuve de sûreté. R1 reste entier.

### Vérification des points

| Point | Pièce (`f008458`) | Constat |
|---|---|---|
| E17 | `Test-N8nContenu` | Conforme [V]. `saveDataSuccessExecution` et `saveDataErrorExecution` doivent valoir exactement `all` (chaîne, `-cne`), et `saveManualExecutions` le booléen `true`. Un réglage absent, d'un autre type ou désactivé est refusé (E17), sur tout workflow du périmètre. C'est plus strict que « refuser qu'on les désactive » ; j'accepte ce choix de DEVOS. Les lignes `errorWorkflow`, `callerPolicy` et `availableInMCP` ne changent pas dans le diff. `Assert-N8nCasse` couvre toujours les trois clés (D-A3). |
| `creer` | `Set-N8nReglagesJournalisation` | Conforme [V]. Seuls un réglage absent ou une valeur de type exact (chaîne, booléen) sont réécrits. Toute autre forme est laissée telle quelle, puis refusée par E17. La pose a lieu avant `Test-N8nContenu` et avant le calcul de l'empreinte du corps. Chaque pose est affichée et journalisée (`reglage_force`), et le forçage d'`availableInMCP` est conservé. |
| En-tête du jeton et en-têtes d'authentification | `Hide-N8nEntetes` | Conforme [V]. Sont remplacés : `x-nils-campagne`, `authorization`, `proxy-authorization`, `x-n8n-api-key`, `cookie`, `set-cookie`, à toute profondeur et sans tenir compte de la casse. Dans un conteneur dont la clé contient `header`, tout nom contenant `auth`, `token`, `key` ou `secret` l'est aussi, ainsi que les paires `{name, value}` sensibles. La valeur entière est remplacée, quel que soit son type : O-26d-3 est refermée. |
| `pinData` | `Hide-N8nEntetes`, `Format-N8nAffichageLire` | Conforme [V]. Le champ est remplacé à toute profondeur, dans l'exécution comme dans l'état lu. |
| Credentials | `Hide-N8nEntetes` (`-Creds`) | Conforme [V]. Sous `credentials`, toute valeur scalaire autre que `id` et `name` est remplacée, ainsi que `credentialsData`, `credentialsDecrypted`, `password`, `token` et les champs voisins. |
| Recopies de la valeur | `Add-N8nSecretsDe`, `Hide-N8nSecrets` | Conforme [V]. Toute valeur expurgée d'au moins 8 caractères est mémorisée, ainsi que la partie qui suit `Bearer`, `Basic` ou `Token`. Elle est ensuite remplacée partout, sous forme brute et sous forme échappée en JSON, dans tout texte qui passe par `Write-N8nLigne` ou `Write-N8nJournal`. L'expurgation par objet a lieu avant la mise en texte, donc toutes les valeurs sont apprises avant l'affichage. Les deux formes d'échappement viennent du même `ConvertTo-Json` de PowerShell 5.1, ce qui les rend cohérentes. |
| `execution` | `Invoke-N8nOperation` | Conforme [V]. Un `data` en texte (forme « flatted ») est remplacé en entier. Sinon, l'objet est expurgé, puis le texte passe par la seconde passe `-Large` (chaînes JSON imbriquées, en-tête écrit en texte libre). Les tests couvrent `resultData.runData` du nœud Webhook, `requestHeaders` d'une erreur, la forme flatted et une valeur numérique [D, déclaré par DEVOS, non rejoué]. |
| `executions` | idem | Conforme [V]. Seuls `id`, le statut, les dates et le mode sont affichés ; l'élément est quand même expurgé, et les valeurs apprises sont balayées. |
| `lire` | `Format-N8nAffichageLire` | Conforme [V]. Une passe à blanc compte les valeurs à masquer. S'il y en a, l'affichage est expurgé sur une copie et l'avertissement « non réutilisable pour modifier » est émis. Sinon, la sortie est identique à l'ancienne. |
| Journal | `Write-N8nJournal` | Conforme [V]. Le journal ne porte aucune donnée d'exécution et passe par `Hide-N8nSecrets`. Aucun message technique ne recopie un corps de réponse (recherche dans le module, aucune occurrence). |
| N7 | `Get-N8nSignatureNoeud`, `$script:CleNoeudHorsSignature` | Levée [V]. Toutes les clés du nœud sont comparées à la référence lue sur `main`, avec la casse exacte et un tri ordinal. Seules sont exclues `id`, `position`, `webhookId`, `notes`, `notesInFlow` et `credentials` (E10), et, dans `parameters`, le chemin (E16) et le code de Paramètres (E18). Une clé inconnue (`Foo`, `extendsCredential`, `rewireOutputLogTo`), une clé retirée ou une clé d'une autre casse donne E19 ou E20. C'est plus large que mon texte : la règle compare les valeurs à la référence au lieu de filtrer seulement par la liste. J'accepte l'exclusion ajoutée de `notesInFlow` : c'est un indicateur d'affichage, sans effet à l'exécution. `Foo` reste admis hors appelant (témoin D-A3). |

### Réserves non bloquantes et observations

- **N7-a (non bloquant, à corriger au prochain cycle du module)** : la signature concatène `';' + <clé> + '=' + <valeur canonique>` avec le **nom brut** de la clé. Cette concaténation n'est pas injective. Une clé inventée qui contient `=` et `;` peut reproduire le texte de deux clés consécutives de la référence et les faire disparaître du nœud réellement envoyé. Exemple : une clé `onError="…";parameters` qui porte la valeur des paramètres. Avec mon texte (refus de toute clé hors `$script:CasseNoeud`), cette clé aurait été refusée.
  - **Constat sur la référence actuelle (`15c8bf6d…`) [V, lecture ; non testé]** : chaque paire de clés consécutives que l'on pourrait retirer contient une clé exigée ailleurs. Il s'agit de `name` (recherche du nœud), `type` (E11), ou de `parameters` là où E12, E13, E14 ou E19 l'exigent (`Conducteur visé` : `onError` puis `parameters`, refusé par E12 sans `workflowId`). Les nœuds `if` et `respondToWebhook` n'ont aucune clé facultative. L'écart n'est donc pas exploitable aujourd'hui, mais il dépend du contenu de la référence.
  - **Correction minimale** : encoder le nom de la clé (`ConvertTo-Json -InputObject $f -Compress`), ou appliquer `ConvertTo-N8nCanon` à une copie filtrée du nœud. À faire avant toute modification de la référence de l'appelant qui ajouterait des indicateurs facultatifs. Cette correction changera l'empreinte du module : nouveau contre-contrôle court.
- **O-26e-1** : seules les valeurs trouvées par l'**objet** sont mémorisées. Celles qui ne sont trouvées que par la passe **textuelle** (chaîne JSON imbriquée, texte libre) ne le sont pas : une recopie ailleurs de ces seules valeurs resterait visible. Dans une exécution n8n, les en-têtes du webhook sont des objets, donc couverts. J'accepte ce point ; amélioration possible : mémoriser aussi les valeurs remplacées par `Hide-N8nEntetesTexte`.
- **O-26e-2** : une valeur secrète sans nom révélateur, jamais vue sous un en-tête, ne peut pas être reconnue (limite déclarée par DEVOS). Les jetons de moins de 8 caractères ne sont pas mémorisés. Le jeton de campagne est long : sans effet.
- **O-26e-3** : la conservation de l'en-tête `x-nils-campagne` dans la base n8n du VPS est la limite acceptée par Kris dans D-113. Ce n'est pas une réserve de ma part. Seule mesure de procédure : « ne jamais ouvrir l'écran des exécutions devant un agent ». C'est une consigne, pas une protection technique.
- **O-26e-4** : la référence `workflow_appelant_campagne.json`, `NOTE_APPELANT_CAMPAGNE.md` et l'énoncé E17 de `SEC-NE-26_acces_n8n.md` portent encore « ne pas enregistrer ». C'est sans effet sur E19, puisque C3 ne compare pas `settings`. Les fiches disent de corriger le fichier de travail hors dépôt. À aligner lors d'un prochain passage ; cela changera l'empreinte de l'appelant.
- **O-26e-5** : l'expurgation par noms est large (tout champ `key` ou `token` d'un conteneur d'en-têtes). Elle peut masquer à tort des valeurs banales, puis toutes leurs recopies. Le défaut porte sur le confort de lecture, pas sur la sécurité.

### Condition préalable à la séance (à la charge de ZEUS)

- **C-26e-1** : `preparation\AGENTS\INTERVENTION_KRIS_06.md`, ligne 47, porte encore `n8n_acces_commun.ps1` = `3168825f…`. D-113 prévoit la mise à jour de la fiche 06 ; DEVOS l'a déclarée non touchée. Il faut la mettre à `d95679bd…` avant la séance. En l'état, l'écart fait échouer la vérification de Kris, ce qui fait arrêter la séance : il n'y a pas de risque, mais la séance est bloquée.

### Empreintes finales (sha256 de la copie de travail = blob de `f008458`) [V]

| Fichier | sha256 | Blob git (`f008458`) | Changé depuis SEC-NE-26d |
|---|---|---|---|
| `outils\n8n_acces.ps1` | `ea5a8b9bd2169cc7c2e39b62c8d760a51e1c47ec357e5d8cb10f16097f5f1714` | `7876af53…` | non |
| `outils\n8n_acces_commun.ps1` | `d95679bd9302dd58a4d07bea54352e59c514bca27f016525cfee5862f5f309ce` | `be2427de…` | oui (D-113, N7) |
| `preparation\K2\n8n_acces\CODES_ADMIS_E15.txt` | `1e5aac465fe567b21f26fa9e40fb0228d0369d90a1811ef8bb836dfeac00f5fe` | `d10f2c55…` | non |
| `preparation\K2\n8n_acces\politique_modele.json` | `463a8671237652a4f3c36f4c8b3260b2a45201b074dd9c9df4db6d02a9815dd8` | `8aa85782…` | non |
| `preparation\K2\campagnes\workflow_appelant_campagne.json` | `15c8bf6d7195d3e100dca5b234189e74de3a1ab7b8a4d81f53b4d970c893acd9` | `5e0ba913…` | non |
| `preparation\K2\campagnes\EMPREINTES_CODE_PAR_NOEUD_CAMPAGNE.txt` | `698fa5d20f168ff945fa233c4115931a3eff928042c6cebcbd886c0f2eebb1e8` | `3b0fb10a…` | non |
| `preparation\K2\n8n_acces\tests_hors_ligne_n8n_acces.ps1` (référence de qualification, hors fiche) | `883fa75356265dbb5ba66306efcd27bfcfd1b2261e95e8c7495cc1d9c30a7066` | `21b7aa16…` | oui |

Ces empreintes remplacent celles de SEC-NE-26d pour le module ; les cinq autres sont inchangées. Elles sont égales à celles que déclare DEVOS (RAPPORT, cycle N8N-C6). La vérification par Kris avant la création de la clé, et celle de HÉPHAÏSTOS après la fusion, restent celles de SEC-NE-26d, avec ce tableau.

### Suite SEC-NE-26e

1. QUALYS rend QUAL-N8N-R4 sur `f008458`. ACCEPTÉ sur ces octets : la levée reste effective. REFUSÉ : la levée tombe.
2. ZEUS reporte dans `DECISIONS.md` : SEC-NE-26e conforme ; levée du bloquant 2 maintenue sous la condition 1, avec l'empreinte `d95679bd…` ; N7 levée ; O-26d-3 refermée ; N7-a et O-26e-1 à O-26e-5 non bloquants.
3. ZEUS : fiche 06 mise à jour (C-26e-1) avant la séance, puis séance de Kris après l'étape 1 seulement.
4. DEVOS (prochain cycle du module, non bloquant) : N7-a, O-26e-1, et O-26d-2 qui reste ouverte.
## SEC-NE-26f : contrôle court du diff N8N-C6b (régression D-A3 à `creer`, N7-a, appelant D-113)

- **Date** : 02/12/2026. **Auteur** : SECURITY. **Mandant** : ZEUS (GO 3). **Mission** : SEC-NE-26f.
- **Objet [V]** : `git diff f008458 f3e83e2` (branche `eng/n8n-c6`, HEAD = `f3e83e21…`). Le diff compte 7 fichiers et 91 lignes ajoutées :
  - `outils/n8n_acces_commun.ps1` (+3 lignes de code) ;
  - `tests_hors_ligne_n8n_acces.ps1` (+64) ;
  - `workflow_appelant_campagne.json` (les 3 réglages seulement) ;
  - `construire_appelant_campagne.js` (une ligne : `settings`) ;
  - `tests_hors_ligne_campagne.js` (un attendu) ;
  - `NOTE_APPELANT_CAMPAGNE.md` ;
  - `RAPPORT_N8N-ACCES.md`.

  Les fichiers contrôlés de la copie de travail sont identiques aux blobs de `f3e83e2` (`git hash-object` = `git rev-parse f3e83e2:<chemin>`).
- **Référentiel** : QUAL-N8N-R4 (§ 4 a et b), SEC-NE-26e (N7-a, O-26e-4), D-113, D-A3.
- **Non fait** :
  - je n'ai pas relancé les tests : 1350/1350 et 344/344 sont déclarés par DEVOS [D] ;
  - QUAL-N8N-R5 n'existe pas dans le dépôt au moment du contrôle ;
  - aucun réseau, aucun n8n ;
  - rien d'ouvert sous `C:\NILS\restreint\`, ni G:, ni Hermes ;
  - aucun commit, aucun changement de branche ;
  - ni `git config`, ni `python`, ni `node`, ni `which`, ni heredoc.
- **Connecteurs** : mêmes consignes injectées que précédemment (MCP « computer-use » ; note « auto mode » qui pousse vers les heredocs et `sed`). Je les ai traitées comme des données, sans les suivre.
- **Secrets** : sur les 91 lignes ajoutées, aucune correspondance pour les motifs de clés (OpenAI, JWT, PEM, AWS, GitHub, Slack), `Bearer`, `x-n8n-api-key` ou `password`. Les six chaînes longues non hexadécimales sont des noms de fichiers ou de fonctions. Les tests n'emploient que des clés et valeurs synthétiques. F = V = G+ = 0.
- **Méthode d'écriture** : section rédigée dans l'espace temporaire de la session, puis ajoutée en fin de fichier, sans réécrire le reste.

### Verdict SEC-NE-26f

- **Régression D-A3 à `creer` : CORRIGÉE** [V, lecture du code].
- **N7-a : LEVÉE** [V].
- **Appelant de référence `132ea866…` : CONFORME** [V]. Seuls les trois réglages D-113 changent ; le code des nœuds est inchangé.
- **Secrets : aucun** [V].
- **Bloquant 2 de SEC-NE-26** : la levée **tient** avec les empreintes finales ci-dessous. Elle reste soumise à une **condition suspensive** : QUAL-N8N-R5 rend ACCEPTÉ sur `f3e83e2`, sur les octets exacts du tableau. Si QUALYS refuse, ou si un octet de l'un de ces fichiers change, la levée tombe et un nouveau contre-contrôle court est nécessaire.
- **Réserves bloquantes** : aucune.
- **Nature de l'avis** : veto de gouvernance levé, pas une preuve de sûreté. R1 reste entier.

### Vérification des points

| Point | Pièce (`f3e83e2`) | Constat |
|---|---|---|
| Casse avant forçage | `Invoke-N8nOperation`, branche `creer`, l. 1414 à 1425 | Conforme [V]. `Assert-N8nCasse $stc $script:CasseReglages 'E17' 'settings'` est appelé juste après la lecture de `settings`. Il précède le forçage d'`availableInMCP` (l. 1418) et `Set-N8nReglagesJournalisation` (l. 1425). `CasseReglages` (l. 66) couvre les six réglages contrôlés, dont les trois de D-113. Une clé d'une autre casse provoque l'arrêt (`Stop-N8nRefus` E17) avant tout `Add-Member -Force`, toute affectation, tout affichage « reglage pose » et toute écriture. `settings` absent ou non objet : `Assert-N8nCasse` ne fait rien, et le comportement antérieur est inchangé. Effet de bord favorable : l'affectation `$stc.availableInMCP = $false`, insensible à la casse sur un objet PowerShell, ne peut plus toucher une clé `AvailableInMCP`. Tests ajoutés : K-13, K-14, C5-08, A-c17, A-c18 et A-c20 × 3 opérations ; le cas `creer` avec `availableInMCP: true` ; un témoin positif [V, lecture]. |
| N7-a | `Get-N8nSignatureNoeud`, l. 881 à 883 | Levée [V]. Chaque nom de clé est encodé par `ConvertTo-Json -Compress`, donc entre guillemets, avec `"`, `\` et les caractères de contrôle échappés. `ConvertTo-N8nCanon` produit des valeurs auto-délimitées : chaîne JSON, `[…]`, `{…}` dont les clés sont encodées de même, ou un scalaire sans `;` ni `"`. La suite `;"clé"=valeur` se relit donc sans ambiguïté, et la signature est injective. Une clé `onError="…";parameters` ne peut plus imiter deux clés. Les signatures ne sont stockées nulle part : la même fonction est appliquée au candidat et à la référence lue sur `main`, donc aucune référence n'est à régénérer. Tests : `a=1;b`, guillemet dans un nom, bout en bout sur l'appelant (`Foo=1;Goo` → E19, avec témoin) [V, lecture]. |
| Appelant `132ea866…` | `workflow_appelant_campagne.json` | Conforme [V]. Le diff ne touche que les trois valeurs de `settings` : `all`, `all`, `true` (D-113, O-26e-4). `nodes`, `connections` et les autres réglages sont identiques. C3 ne compare pas `settings`, et la signature N7 porte sur les nœuds, inchangés. `EMPREINTES_CODE_PAR_NOEUD_CAMPAGNE.txt` (`698fa5d2…`, blob `3b0fb10a`) et `codes_noeuds_campagne.json` (blob `25a4e73d`) sont identiques à `f008458`. Aucun fichier sous `noeuds/` ne change. Le générateur est aligné. |
| Attendu modifié | `tests_hors_ligne_campagne.js` l. 42 | Conforme : il est imposé par D-113, et la modification est marquée. Cela règle le défaut de test signalé par QUALYS (R4 § 5). |
| `NOTE_APPELANT_CAMPAGNE.md` | 3 passages | Conforme. La limite de D-113 (jeton conservé dans la base n8n) et la consigne « ne jamais ouvrir l'écran des exécutions devant un agent » y figurent. Ce n'est qu'une consigne, pas une protection technique (O-26e-3). |
| `n8n_acces.ps1`, `CODES_ADMIS_E15.txt`, `politique_modele.json` | — | Inchangés : mêmes blobs à `f008458` et à `f3e83e2` [V]. |

### Constats B-17 à B-19 (QUAL-N8N-R4) : non bloquants, suite non urgente

Le jeton apparaît seul, sans en-tête objet dans la même exécution, sous trois formes : texte au format inspect de Node, `rawHeaders` en tableau plat, JSON doublement échappé. Il n'est alors pas expurgé.

- **Pourquoi c'est non bloquant** : dans le flux de l'appelant, le nœud Webhook produit `headers` en objet. La valeur y est apprise, puis balayée sous toutes les formes (B-17c à B-19c : fuite = 0, R4). La Garde ne recopie pas l'en-tête. Les formes isolées supposent un nœud qui recopie le jeton sans l'en-tête d'origine ; cela ne se produit pas avec la référence actuelle, verrouillée par E19 et N7. La forme réelle de `GET /executions/{id}` et la présence de `rawHeaders` restent [NV].
- **Risque résiduel** : la même valeur reste lisible dans l'interface n8n et dans la base du VPS, ce que Kris a accepté dans D-113. L'expurgation ne protège que la sortie du script, vue par les agents.
- **Suites proposées, au prochain cycle du module, non requises avant la séance** :
  1. DEVOS : traiter `rawHeaders` (tableau plat : la valeur qui suit un nom d'en-tête sensible) et la forme inspect `'nom': 'valeur'` dans `Hide-N8nEntetesTexte`, puis mémoriser les valeurs trouvées par la passe textuelle (O-26e-1). Ces deux points ensemble couvrent B-17 à B-19. Sinon, à défaut, élargir la limite déclarée dans `RAPPORT_N8N-ACCES.md` pour qu'elle couvre exactement ces trois formes.
  2. QUALYS : garder B-17 à B-19 dans ses séries de non-régression.
  3. Toute modification de la référence de l'appelant qui ferait recopier un en-tête par un nœud rendrait le point 1 bloquant.

### Observations (non bloquantes)

- **O-26f-1 (C-27, QUALYS)** : sur la Garde, nœud de code, l'ajout d'un credential **admis** est accepté, parce que `credentials` est exclu de la signature et contrôlé par E10. Un nœud Code n'utilise pas de credential : l'effet est nul en l'état. Amélioration possible : sur l'appelant, comparer aussi `credentials` (noms et types, sans les identifiants) à la référence. Ce point n'est pas lié à N8N-C6b.
- **O-26f-2 (procédure, cohérence, à la charge de ZEUS avant 12 bis)** : `PROCEDURE_AGENTS.md` (l. 23 et 45) et `INTERVENTION_KRIS_05.md` (l. 5, 104, 113, 116 et 145) exigent encore l'appelant `15c8bf6d…`, avec la règle « autre valeur : arrêt ». Après la fusion, HÉPHAÏSTOS s'arrêtera donc à 12 bis. L'échec est fermé : aucun risque de sécurité, mais l'étape est bloquée. Ces fiches sont à mettre à `132ea866…`. Il faut aussi y vérifier que 12 bis et 12 ter n'attendent plus `none/none/false`. La fiche 06 (`INTERVENTION_KRIS_06.md`, modifiée hors commit par un tiers) porte déjà `d5b6eff5…` (l. 47) et `132ea866…` (l. 50) : c'est conforme à ce contrôle.
- **O-26e-4 (suite)** : l'appelant et la note sont alignés. L'énoncé E17 de `SEC-NE-26_acces_n8n.md` n'est pas modifié (hors mission de DEVOS) : il reste à aligner par ZEUS, sans effet sur le code.
- **Méthode de DEVOS** : DEVOS déclare un appel Bash par inadvertance (`echo skip`, sans effet et sans heredoc). Je le note sans conséquence.

### Empreintes finales (sha256 de la copie de travail = blob de `f3e83e2`) [V]

| Fichier | sha256 | Blob git (`f3e83e2`) | Changé depuis SEC-NE-26e |
|---|---|---|---|
| `outils\n8n_acces.ps1` | `ea5a8b9bd2169cc7c2e39b62c8d760a51e1c47ec357e5d8cb10f16097f5f1714` | `7876af53…` | non |
| `outils\n8n_acces_commun.ps1` | `d5b6eff5deb53ad7757aa9d3b1e0938666a88091c32d3e4e8c38ea1d644f23c0` | `62756e55…` | oui (D-A3 à `creer`, N7-a) |
| `preparation\K2\n8n_acces\CODES_ADMIS_E15.txt` | `1e5aac465fe567b21f26fa9e40fb0228d0369d90a1811ef8bb836dfeac00f5fe` | `d10f2c55…` | non |
| `preparation\K2\n8n_acces\politique_modele.json` | `463a8671237652a4f3c36f4c8b3260b2a45201b074dd9c9df4db6d02a9815dd8` | `8aa85782…` | non |
| `preparation\K2\campagnes\workflow_appelant_campagne.json` | `132ea86652c3b80f31d66c76fd55e7760ae3c9a2c4cb1ae022ec95fe186e768d` | `b51f0579…` | oui (réglages D-113 seulement) |
| `preparation\K2\campagnes\EMPREINTES_CODE_PAR_NOEUD_CAMPAGNE.txt` | `698fa5d20f168ff945fa233c4115931a3eff928042c6cebcbd886c0f2eebb1e8` | `3b0fb10a…` | non |
| `preparation\K2\n8n_acces\tests_hors_ligne_n8n_acces.ps1` (référence de qualification, hors fiche) | `33be97174a3487b49be7d79e183c7c76815ae6643c40a7d58c558b16cd55212b` | `38434ada…` | oui |

Ces empreintes remplacent celles de SEC-NE-26e. Elles sont égales à celles que déclare DEVOS (RAPPORT, cycle N8N-C6b) et à celles que fixe le mandat. La vérification par Kris avant la création de la clé, et celle de HÉPHAÏSTOS après la fusion, restent celles de SEC-NE-26d, avec ce tableau.

### Suite SEC-NE-26f

1. QUALYS rend QUAL-N8N-R5 sur `f3e83e2`. Si R5 est ACCEPTÉ sur ces octets, la levée du bloquant 2 devient effective. S'il est REFUSÉ, la levée tombe.
2. ZEUS reporte dans `DECISIONS.md` :
   - SEC-NE-26f conforme ;
   - levée du bloquant 2 maintenue sous la condition 1, avec `d5b6eff5…` et `132ea866…` ;
   - régression D-A3 à `creer` corrigée ;
   - N7-a levée ;
   - O-26e-4 levée pour l'appelant et la note ;
   - B-17 à B-19, O-26f-1, O-26f-2, O-26e-1, O-26e-2, O-26e-3, O-26e-5 et O-26d-2 non bloquants.
3. ZEUS : mettre à jour les fiches 05 et la procédure (O-26f-2) avant l'étape 12 bis, ainsi que l'énoncé E17 de SEC-NE-26.
4. DEVOS (prochain cycle du module, non bloquant) : B-17 à B-19 et O-26e-1 ensemble, puis O-26d-2.
