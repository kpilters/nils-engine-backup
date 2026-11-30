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
