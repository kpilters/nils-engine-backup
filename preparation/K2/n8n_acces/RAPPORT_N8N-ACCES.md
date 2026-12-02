# RAPPORT N8N-ACCES : script d'accès encadré à l'API n8n (contrat SEC-NE-26, E1 à E27) et cycle de corrections N8N-C1 (SEC-NE-26b, C1 à C6)

- **Mission** : N8N-ACCES (livrée à `ddbce70`), puis N8N-C1 (cycle de corrections après SEC-NE-26b). **Mandant** : ZEUS, GO 3. **Date** : 30/11/2026. **Responsable** : DEVOS. **Branche** : `eng/n8n-acces`. Aucune fusion.
- **Opérateur du script** : HÉPHAÏSTOS (D-112) ; QUALYS en lecture seulement. Le paramètre `-Agent` est **déclaratif** : le script ne peut pas identifier l'agent qui l'appelle ; le profil QUALYS est une **règle de mandat**, pas une protection technique (C1, précision de Kris, D-112). Le risque R1 (même compte Windows) reste entier.
- **Statut** : livré par DEVOS ; **non recetté** (DEVOS ne se prononce pas). Bloquant 2 de SEC-NE-26 : **non levé**. Kris ne crée pas la clé avant le contre-contrôle de SECURITY (conditions C1 à C6) et son avis de levée, qui donnera les empreintes finales des deux scripts.
- **Légende** : [V] vérifié par un test hors ligne ; [D] déclaré dans le contrat ; [NV] non vérifié (aucune instance n8n atteinte, aucun réseau).

## Livrables

| Fichier | Rôle |
|---|---|
| `outils/n8n_acces.ps1` | script unique (ligne de commande, codes de sortie) |
| `outils/n8n_acces_commun.ps1` | fonctions (politique, transport, périmètre, contrôles E8 à E20, journal) |
| `outils/N8N_ACCES_LISEZMOI.md` | opérations autorisées, refus, journal, arrêt d'urgence |
| `preparation/K2/n8n_acces/CODES_ADMIS_E15.txt` | **nouveau** : codes de nœuds admis pour `require(` (arbitrage A1), lu sur `main` |
| `preparation/K2/n8n_acces/politique_modele.json` | listes blanches à compléter par Kris (inchangé) |
| `preparation/K2/n8n_acces/tests_hors_ligne_n8n_acces.ps1` | 1232 tests hors ligne, transport simulé (533 au cycle 1, 22 au cycle 2, 29 au cycle ACCES-C3, 498 au cycle N8N-C4, 150 au cycle N8N-C5) |
| `preparation/K2/n8n_acces/RAPPORT_N8N-ACCES.md` | ce rapport |
| `preparation/K2/n8n_acces/FICHE_KRIS_SEANCE_N8N.md` | séance unique de Kris |
| `preparation/K2/n8n_acces/PROCEDURE_AGENTS.md` | étapes 12 bis, 12 ter, fenêtre de campagne, `campagne.ps1` |

Aucun fichier de `engine/`, `contrats/`, `.claude/`, `qualification/`, `etudes/ATLAS-E02/`, des scripts `pg_acces*` ni de l'outillage de campagne n'est modifié par le lot A. Les fichiers non suivis ou modifiés sans rapport avec cette mission, présents dans la copie de travail à mon arrivée, ne sont pas dans les commits.

## Reproduction

`powershell -NoProfile -ExecutionPolicy Bypass -File C:\NILS\nils-engine\preparation\K2\n8n_acces\tests_hors_ligne_n8n_acces.ps1`
Sortie : une ligne par échec, puis le décompte par exigence ; code 0 si tout est vert. Aucune requête réseau (le seul appel réseau du code est l'appel qualifié `Microsoft.PowerShell.Utility\Invoke-WebRequest` de `Invoke-N8nTransportReel`, jamais appelé en test), aucune clé réelle (clé fictive `CLE-FICTIVE-...`, et c'est désormais exigé par le script en `-ModeTest`), aucun fichier du dossier restreint (dossier temporaire, supprimé en fin d'essai). Seule commande externe : `git show main:<chemin>` (lecture locale) pour les références E19, C3 et C5.

**Résultat obtenu (dernier passage, cycle 2)** : 555 tests, 555 verts, 0 rouge (533 du cycle 1 plus 22 du cycle 2, voir « Cycle N8N-C2 »). Cycle 1 : 533 tests, 533 verts, 0 rouge (418 d'origine, soit 420 après le remplacement de 2 attendus d'E24 par les arbitrages, plus 113 nouveaux ; voir « Attendus modifiés »).

## Corrections du cycle N8N-C1 (SEC-NE-26b)

| Exigence | Réalisation (fonction ou section de `outils/n8n_acces_commun.ps1`) | Tests (groupe de T) | Tests | Verts |
|---|---|---|---|---|
| **C1** `-Agent HEPHAISTOS|QUALYS`, profil QUALYS en lecture | `$script:Agents`, `$script:OperationsQualys`, contrôle dans `Invoke-N8nAcces` (refus code 2, `E6`, journalisé) ; aide de `n8n_acces.ps1`, LISEZMOI, procédure, fiche : **règle de mandat** | C1 : DEVOS refusé ; les 5 écritures sous QUALYS refusées sans requête ; les 4 lectures admises ; documentation | 13 | 13 |
| **C2** clé fictive en `-ModeTest` | `Invoke-N8nAcces` : après `Read-N8nCle`, avant tout transport, refus `E1` si la clé ne commence pas par `CLE-FICTIVE-` | C2 : clé réelle simulée (zéro appel, clé absente de la sortie et du journal), variantes de casse et de préfixe | 7 | 7 |
| **C3** structure de l'appelant figée sur `main` | `Read-N8nAppelantMain`, `ConvertTo-N8nCanon`, `Get-N8nSignatureNoeud`, `Test-N8nStructureAppelant` (appelée par `Test-N8nGardeAppelant`, donc sur `modifier` et `publier`) | C3 : `disabled`, `onError`, `continueOnFail`, `alwaysOutputData`, `executeOnce`, `retryOnFail`, `maxTries`, `waitBetweenTries`, conditions des deux `if`, webhook recâblé, connexion supprimée, nœud ajouté, nœud retiré, paramètre, `typeVersion`, type ; appelant complété accepté ; de bout en bout (`publier`, `modifier`) ; lecture réelle sur `main` | 27 | 27 |
| **C4** JavaScript seulement, pas de `combineBySql` | `Test-N8nNoeud` (code : `language` absent ou `javaScript` ; merge : `combineBySql` et mode en expression refusés) | C4 | 13 | 13 |
| **C5 / A1** E15 et codes admis | `Read-N8nCodesAdmisMain`, `ConvertFrom-N8nCodesAdmis`, `Get-N8nCodesAdmis`, `Get-N8nCodeAdmisDuNoeud`, `Test-N8nTexteInterdit -CodeAdmis` ; journal `e15_admis` ; `CODES_ADMIS_E15.txt` | C5 (A1) : code admis passe ; un octet modifié, autre nom, `process.` et les six autres motifs, fichier absent, ligne mal formée, nœud `set`, autre paramètre, Python : refus ; `creer`, `modifier`, `publier` ; fichier du dépôt cohérent avec les candidats réels | 24 | 24 |
| **C5 / A2** `availableInMCP` | `Invoke-N8nOperation` (creer), avant les contrôles et le sha256 du corps ; journal `reglage_force` | C5 (A2) : `true` forcé, `"true"` refusé, rien forcé sinon, `modifier` et `publier` ne forcent pas | 5 | 5 |
| **C6** documentation | LISEZMOI, procédure, fiche de Kris, ce rapport | C6 : HÉPHAÏSTOS opérateur, QUALYS en lecture, règle de mandat, `Get-FileHash`, prérequis de fusion | 6 | 6 |
| **N1** (partielle) | `$PSDefaultParameterValues = @{}` en tête de `n8n_acces.ps1` ; appel qualifié `Microsoft.PowerShell.Utility\Invoke-WebRequest ... -Verbose:$false` | N1 | 1 | 1 |
| **N2** `-Suffixe` | `$script:MotifSuffixe`, refus `E9` | N2 | 11 | 11 |
| **N3** `httpRequest` | `Test-N8nNoeud` : `options.proxy` non vide et `allowUnauthorizedCerts` autre que `false` refusés (`E13`) | N3 | 4 | 4 |
| **N5** statut 201 | `creer` accepte 200 et 201 | N5 | 2 | 2 |

Le groupe `C5` compte 29 tests : 24 pour A1 et 5 pour A2.

**Candidats réels** : avec la liste du dépôt, `creer` accepte v0.4.2-r (6 nœuds admis, `availableInMCP` forcé à `false`, tag posé) et v0.4.2 (4 nœuds admis) sur le simulateur [V]. `CODES_ADMIS_E15.txt` : 8 entrées (v0.4.2 : 4 ; v0.4.2-r : 6 ; 2 nœuds communs aux deux). Tous les nœuds de code à `require(` des deux candidats y figurent (test de complétude). Les empreintes de fichier citées sont `d726e5fc…` (v0.4.2) et `0da0d185…` (v0.4.2-r).

## Attendus modifiés (à signaler)

- E6 : les trois tests qui nommaient `DEVOS` nomment désormais `HEPHAISTOS` (C1 : la valeur `DEVOS` du paramètre d'agent est refusée). Idem pour l'agent par défaut de l'aide (`Run`), les appels du CLI et le test de journal (E21). Conséquence directe de C1, aucune autre conjonction n'est changée.
- E24 « CONFLIT DE CONTRAT » (demandé par l'avis, C5) : remplacé par le cas « liste absente de `main` : E15 refuse, aucune requête » et deux cas de succès (candidats réels admis). Le test « availableInMCP true hérité → E17 » (E24) est remplacé par « forcé à `false` par `creer` » (A2).
- Aucun autre attendu n'a été touché. Le test E2 « aucun mode verbeux, débogage ni transcription » est resté tel quel : c'est pourquoi `Set-PSDebug -Off` (N1) n'a pas été ajouté.

## Réserves non bloquantes de l'avis

- **Faites** : N1 (en partie), N2, N3, N5.
- **N1, partie `Set-PSDebug -Off`** : **non faite**. Le test E2 interdit toute occurrence de `Set-PSDebug` dans le code ; je ne modifie pas un attendu de test. À arbitrer par ZEUS et SECURITY (changer l'attendu d'E2, ou renoncer à cette mesure). Les deux autres mesures de N1 sont en place.
- **N4** (politique : type `httpHeaderAuth`, rôle `jeton`, nœud `webhook`, refus de tout autre credential `httpHeaderAuth`) : **non faite**, elle modifie le format validé de la politique de Kris et le modèle ; à décider avec SECURITY.
- **N6** (expurgation de la sortie de `lire`) : **non faite**. `lire` sert de source au fichier de travail de `modifier` : expurger la sortie risque d'altérer du code ou des paramètres qui contiennent ces noms d'en-têtes, et de faire refuser ensuite `modifier` (E19). À arbitrer.

## Écarts et points à trancher (pour ZEUS)

1. **E15 et candidats : résolu par l'arbitrage A1** (liste lue sur `main`). **Dépendance** : `CODES_ADMIS_E15.txt` n'est lu que s'il est sur `main` ; les lignes de v0.4.2-r n'ont d'effet qu'après sa qualification par QUALYS et sa fusion (le fichier est livré avec elles à la demande de ZEUS ; ne le fusionner qu'avec cette condition, A1-b).
2. **`availableInMCP`** : résolu par A2 (forcé à `false` à `creer`). Hypothèse [NV] : si l'API refuse la propriété, la retirer du corps (A2-d) ; non implémenté, à décider au premier essai.
3. **E19 et C3 lisent `main`** : les empreintes de « Garde campagne », « Préparer l'appel » et « Mesurer » et la structure de l'appelant diffèrent de la branche tant qu'APP-2 et APP-3 ne sont pas fusionnés : `modifier` et `publier` de l'appelant sont refusés jusque-là (voulu). **Risque [NV] de faux refus de C3** : si n8n normalise des champs de nœuds ou de paramètres (valeurs par défaut ajoutées) au stockage, la comparaison d'un état relu peut différer de la référence ; la correction attendue est d'aligner la référence sur `main`, jamais d'assouplir la règle (avis, C3). Le cycle `creer`/`modifier`/`publier` n'a jamais été exercé sur une instance réelle.
4. **C3 compare exactement la liste de l'avis** : `type`, `typeVersion`, `parameters`, huit indicateurs, `connections`. Les autres propriétés d'un nœud (par exemple `notesInFlow`, `color`) ne sont pas comparées.
5. **Clé et URL : deux fichiers** (choix de DEVOS accepté par l'avis, §4). **Dossier du journal** : `C:\NILS\journaux\n8n_acces` (accepté, §4).

## Cycle N8N-C2 (QUAL-N8N, défaut D-A1 de C3, observation O-A1)

- **Cause de D-A1** : `ConvertTo-N8nCanon` lisait chaque valeur par `Get-N8nProp`, dont le retour est déroulé par le pipeline PowerShell : un tableau à un élément devenait l'élément, un tableau vide devenait `null`. `Get-N8nSignatureNoeud` (indicateurs, `parameters`, `typeVersion`) et la comparaison des connexions passaient par le même chemin.
- **Correction** (`outils/n8n_acces_commun.ps1` seul ; `n8n_acces.ps1` inchangé) :
  - `ConvertTo-N8nCanon` lit les propriétés d'objet par `Get-N8nBrut` (sans déroulement) ;
  - `Get-N8nSignatureNoeud` lit `type`, `typeVersion`, `parameters` et les indicateurs par `Get-N8nBrut`, et distingue l'absent de `null` pour `typeVersion` et `parameters` comme pour les indicateurs ;
  - la comparaison des connexions (`Test-N8nStructureAppelant`) lit `connections` par `Get-N8nBrut`.
  La règle n'est pas assouplie : tableau, objet, scalaire, `null` et absent sont distincts.
- **O-A1** : `Write-N8nJournal` n'écrit `e15_admis` que si le résultat est `ok` ; après un refus ou une erreur, la liste est vide. Aucun attendu existant n'a changé.
- **Tests ajoutés (22, aucun attendu existant modifié)** :
  - forme canonique : `[x]` contre `x`, `["s"]` contre `"s"`, `[]` contre `null`, `[]` contre `{}` et absent, `[[x]]` contre `[x]`, `[[]]` contre `[]`, forme exacte (8 tests) ;
  - signature : indicateurs `[valeur]` ou `[]` contre valeur seule ou `null` ; `parameters` et `typeVersion` (2 tests) ;
  - cas C3-22 (conditions des deux `if` réduites à l'objet seul) et C3-23 (`onError` en tableau), `onError: []`, connexions aplaties, chacun sur `publier` et `modifier` (10 tests) ;
  - `modifier` de bout en bout, `conditions.conditions` réduit à l'objet seul : refus E19, aucune écriture (1) ;
  - le cas légitime reste accepté sur `publier` et `modifier` (1) ;
  - O-A1 : journal sans `e15_admis` après refus (1).
  Répartition : C3 +21, C5 +1.
- **Non exécuté** : les cas `qual_n8n_A_compl.ps1` et `qual_n8n_A.ps1` de QUALYS (scripts hors du dépôt, non lus) ; les cas équivalents sont couverts par les tests ci-dessus. Je n'ai pas rejoué les nouveaux tests contre l'ancien code pour constater leur échec (déclaré, non vérifié).
- **Empreintes SHA-256** (copie de travail livrée) : `outils/n8n_acces_commun.ps1` `4e05a99a8b0928da663d14873b405847d3a373eca0fee0c4b0f23dff10191b94` ; `outils/n8n_acces.ps1` `03261d1a2890589d79e8f550c33af092c5bffde77f45ed065d54ab78604fcc94` (inchangée) ; tests `7bbbd30b573ce510d78fc86add0a01d76e275df341252632005eb2e7f6334293`.
- Statut : livré par DEVOS ; non recetté. Qualification à refaire par QUALYS sur le nouveau commit.

## Cycle ACCES-C3 (SEC-NE-26c : C7, N1, N4, N6)

- **C7** : `Read-N8nFichierMain` lit par `git --no-replace-objects -C <dépôt> show refs/heads/main:<chemin>`, toutes les variables `GIT_*` retirées de `$psi.EnvironmentVariables`, sortie d'erreur lue de façon asynchrone (forme de `pg_acces_commun.ps1`). Non fait (recommandé, non bloquant) : journaliser le commit de `refs/heads/main`.
- **N1** : une seule ligne littérale `Set-PSDebug -Off` en tête de `n8n_acces.ps1` (après le bloc `param`, seul emplacement possible, avant le chargement du module). L'attendu E2 est ajusté exactement comme SECURITY l'autorise : cette ligne exacte est retirée du texte avant la recherche des motifs interdits ; toute autre forme reste refusée. Test N1 : une occurrence, position, absence dans le module.
- **N4** : `Read-N8nPolitique` refuse (code 1, `Stop-N8nTech`, aucune requête, y compris pour QUALYS) toute politique sans exactement une entrée complétée `role jeton` + `type httpHeaderAuth` + `seulement_noeud webhook`, ou avec un autre credential `httpHeaderAuth`. Conséquence : le modèle livré (entrée du jeton en `A_COMPLETER`) est refusé tel quel ; Kris doit compléter cette entrée (fiche, étape 5, mise à jour).
- **N6** : voie retenue, la plus simple et sûre : `lire` affiche l'état avec `pinData` **remplacé par `[expurgé]`** (`Format-N8nAffichageLire`). `modifier` n'émet jamais `pinData` (`New-N8nCorps`) : l'affichage reste réutilisable tel quel (testé : la sortie de `lire` est acceptée par `modifier`), sans second fichier. Le reste de l'état n'est pas altéré. Garde supplémentaire : si l'expurgation des en-têtes (`Hide-N8nEntetesTexte`) change quelque chose hors `pinData`, une ligne AVERTISSEMENT précise que l'affichage n'est plus réutilisable pour `modifier`. L'API n8n ne renvoie pas la valeur des credentials (id et nom seulement) ; `staticData` n'est pas expurgé (il est émis par `modifier`).
- **Attendus modifiés (à signaler)** : (1) E19 « la référence est lue sur main par git show » : le motif cherche désormais `show refs/heads/main:` au lieu de `show main:` (conséquence directe de C7) ; (2) E2 « aucun mode verbeux » : exception N1 autorisée par SECURITY ; (3) fixtures E10 (entrée A_COMPLETER) et E26 (modèle livré, complété) : l'entrée du jeton est ajoutée ou complétée parce que N4 refuse désormais toute politique sans elle ; l'attendu d'E10 (code 2, 0 requête) est inchangé ; celui d'E26 passe de 3 à 4 credentials retenus (le jeton complété compte).
- **Tests** : 584 tests, 584 verts, 0 rouge (555 + 29 : C7 5, N1 2, N4 17, N6 5). Lancement : `powershell -NoProfile -ExecutionPolicy Bypass -File preparation\K2\n8n_acces\tests_hors_ligne_n8n_acces.ps1`.
- Statut : livré par DEVOS ; non recetté. Empreintes : voir le message de livraison à ZEUS.

## Cycle N8N-C4 (QUAL-N8N-R1, défaut D-A2 : contrôles de forme contournés par un tableau à un élément)

- **Cause** (la même que D-A1, deuxième cycle) : des contrôles lisaient la valeur par `Get-N8nProp`, dont le retour est déroulé par le pipeline (`["v"]` devient `"v"`, `[]` devient `null`), puis testaient `-isnot [string]`, `-cne` ou un motif. N8N-C2 n'avait corrigé que `ConvertTo-N8nCanon` et `Get-N8nSignatureNoeud`.
- **Correction globale** (`outils/n8n_acces_commun.ps1` seul ; `n8n_acces.ps1` inchangé, il ne lit aucun champ) : trois lecteurs typés sans déroulement, tous fondés sur `Get-N8nBrut` :
  - `Get-N8nChaine` : rend la valeur seulement si elle est exactement une `[string]`, sinon `$null` (tableau, objet, nombre, booléen, null, absent) ;
  - `Test-N8nType` (chaîne, nombre, booléen, objet, tableau) sur une valeur brute ; `Get-N8nOptObjet` (objet facultatif : absent admis, tout autre type refusé) ; `Get-N8nListeNoeuds` (`nodes` : tableau exigé) ;
  - pour la politique : `Get-N8nListePolitique`, `Get-N8nChainePolitique`.
  Aucun contrôle de forme ne passe plus par `Get-N8nProp`. Les 7 lignes qui l'utilisent encore ne sont pas des contrôles de forme (valeurs internes du transport `Statut`/`Corps`, texte d'affichage de `lister`, `nextCursor`, `executions`, et `data` d'une exécution, où le déroulement ne peut que réduire la fuite) ; un test statique en fixe le nombre.
- **Règle** : le type attendu de chaque champ contrôlé est explicite ; tout autre type est refusé. Un champ **facultatif** (absent admis) présent avec un autre type est refusé, y compris `null`. Exceptions conservées, car le code existant les traitait déjà comme « aucune valeur » : `options.proxy` null ou chaîne vide, `options.allowUnauthorizedCerts` null ou `false`, `authentication` (httpRequest) null ou `none`, `settings.errorWorkflow` null, `settings.availableInMCP` null ou `false`, `staticData` null. Le test de l'appelant (`creer`) force `availableInMCP` à `false` seulement pour le booléen `true` exact (`[true]` n'est plus forcé : il est refusé).
- **Trous constatés en plus de ceux de QUALYS** (tous refermés, un test chacun) : `credentials` en `[ {..} ]` (E10, `Test-N8nPorteJeton`), `parameters` en `[ {..} ]` (E11), `options`/`source`/`mode` en `[]` (lus comme absents), `settings` ou `connections` en `[ {..} ]` (New-N8nCorps les émettait réduits à l'objet), `availableInMCP: [true]` forcé à `false` à la création, `callerPolicy`/`errorWorkflow`/`saveData*` en tableau, `jsCode` en tableau sur un nœud de garde, identifiant ou tag de réponse en tableau.
- **Comportements devenus plus stricts (à signaler)** : `null` refusé pour `parameters`, `credentials`, `options`, `source`, `mode` (merge), `settings`, `connections` ; `settings`/`connections` doivent être des objets sur `publier` aussi ; la politique refuse `plafonds_enveloppes`, `bornes_jetons`, `fenetre_requete_usd` absents ou mal typés (code 1). Aucun test existant n'a changé : les 584 restent verts sans modification d'attendu.
- **pinData** : lu sans déroulement et balayé en entier (jeton, en-tête de campagne), mais **aucun type n'est exigé** : le champ n'est jamais émis, et la sortie de `lire` (N6) le remplace par la chaîne `[expurgé]` que `modifier` doit pouvoir relire (test N6 existant).

### Inventaire des lectures de champs (81 champs contrôlés ; lignes de `outils/n8n_acces_commun.ps1` à la livraison)

Test : « T-x » renvoie au groupe de cas de la section D-A2 du fichier de tests (chaque cas est joué sur `creer`, `modifier`, `publier` quand il s'applique ; refus, code vérifié, aucune écriture). `app` = tests de l'appelant complété (`modifier` et `publier`). `pol` = tests de politique. `rep` = tests de réponse d'API.

| N° | Champ | Ligne | Type attendu | Test |
|---|---|---|---|---|
| 1 | élément de `nodes` | 1037 | objet | nodes `[[..]]` (T-nodes) |
| 2 | `name` du nœud | 1038 | chaîne non vide, unique | T-nom de noeud (5 formes), app (R1-28) |
| 3 | `type` du nœud | 901 | chaîne `n8n-nodes-base.*` | T-type (5 formes), app |
| 4 | `parameters` | 909 | objet (absent admis) | T-parameters (7 formes), app |
| 5 | `credentials` | 911 | objet (absent admis) | T-credentials (4), app |
| 6 | `credentials.<type>` | 915-916 | objet | T-credential (4), app |
| 7 | `credentials.<type>.id` | 917 | chaîne non vide | T-id de credential (4), app |
| 8 | `parameters.language` (code) | 927 | chaîne `javaScript` (absent admis) | T-language (6), app |
| 9 | `parameters.mode` (merge) | 931 | chaîne hors `combineBySql` et `=` (absent admis) | T-mode (6) |
| 10 | `parameters.source` (executeWorkflow) | 938 | chaîne `database` (absent admis) | T-source (4) |
| 11 | `parameters.workflowId` | 940, 891-894 | chaîne, ou objet dont `value` est une chaîne | T-workflowId (7) |
| 12 | `workflowId.value` | 894 | chaîne | T-workflowId (3 des 7) |
| 13 | `parameters.dataTableId` | 975, 891-894 | chaîne, ou objet dont `value` est une chaîne | T-dataTableId (6) |
| 14 | `dataTableId.value` | 894 | chaîne | T-dataTableId (2 des 6) |
| 15 | `parameters.url` (httpRequest) | 951 | chaîne | T-url (4) |
| 16 | `parameters.options` | 959 | objet (absent admis) | T-options (4) |
| 17 | `options.proxy` | 961 | chaîne vide ou null | T-proxy (3), témoin null |
| 18 | `options.allowUnauthorizedCerts` | 963 | booléen `false` ou null | T-allowUnauthorizedCerts (4), témoin null |
| 19 | `parameters.authentication` (httpRequest) | 967 | chaîne `none` ou `predefinedCredentialType` (null admis) | T-authentication (4), témoins |
| 20 | `parameters.nodeCredentialType` | 970 | chaîne | T-nodeCredentialType (3) |
| 21 | `credentials.<nodeCredentialType>` | 971 | objet | T-credential (4) |
| 22 | `parameters.authentication` (webhook) | 984 | chaîne `headerAuth` | app |
| 23 | `credentials.httpHeaderAuth` (webhook) | 985 | objet | app |
| 24 | `parameters.path` (webhook) | 986 | chaîne `^[A-Za-z0-9-]+$` | app (R1B-07), `[]` |
| 25 | `nodes` | 135-139, 1033 | tableau | T-nodes (5 formes) |
| 26 | `name` du workflow (fichier) | 1095 | chaîne préfixée | T-nom du workflow (5 formes) |
| 27 | `name` du workflow (périmètre) | 428, 438 | chaîne préfixée | T-nom (état), app |
| 28 | `connections` | 1043, 1101 | objet (absent admis) | T-connections (8 : fichier E9, état E20), app |
| 29 | `settings` | 1060, 1104 | objet (absent admis) | T-settings (8), app |
| 30 | `settings.errorWorkflow` | 1061 | chaîne conforme E8 (null admis) | T-errorWorkflow (4), témoins |
| 31 | `settings.callerPolicy` | 1066 | chaîne, jamais `any` (null admis) | T-callerPolicy (5), app |
| 32 | `settings.availableInMCP` | 1069, 1217 | booléen `false` (null admis) ; `true` forcé à `false` à `creer` | T-availableInMCP (6), app, témoin de forçage |
| 33 | `settings.saveDataSuccessExecution` | 1072 | chaîne `none` (nœud jeton) | app |
| 34 | `settings.saveDataErrorExecution` | 1073 | chaîne `none` (nœud jeton) | app |
| 35 | `settings.saveManualExecutions` | 1074 | booléen `false` (nœud jeton) | app |
| 36 | `staticData` | 1107 | objet ou null (absent admis) | T-staticData (5), témoins |
| 37 | `pinData` | 1024, 1044, 1094 | balayé en entier, aucun type exigé (jamais émis) | T-pinData `[{..jeton..}]`, témoin `{}` |
| 38 | `tags` (état) | 419-420, 454 | tableau | T-tags (6) |
| 39 | `tags[].id` | 421 | chaîne | T-tags (3 des 6) |
| 40 | `id` (état) | 451 | chaîne | T-id (état) |
| 41 | `name` (état) | 452 | chaîne | T-nom (état) |
| 42 | `active` (supprimer) | 1290 | booléen `false` | supprimer `[false]` |
| 43 | noms de nœuds de l'appelant (C3) | 801, 809 | chaîne | app (R1-28) |
| 44 | `type` (signature C3) | 776 | chaîne | app |
| 45 | `name` (signature C3) | 777 | chaîne | app |
| 46 | garde E19 : `type` | 730 | chaîne | app |
| 47 | garde E19 : `name` | 731 | chaîne | app |
| 48 | garde E19 : `parameters` | 734-736 | objet | app |
| 49 | garde E19 : `jsCode` | 736 | chaîne | app |
| 50 | nœud Paramètres : `name` | 609 | chaîne | app |
| 51 | nœud Paramètres : `type` | 618 | chaîne | app |
| 52 | nœud Paramètres : `parameters` | 619-620 | objet | app |
| 53 | nœud Paramètres : `jsCode` | 621 | chaîne | app |
| 54 | porte-jeton : `credentials` | 994-995 | objet | app |
| 55 | porte-jeton : `credentials.<type>.id` | 997 | chaîne | app |
| 56 | chemins du jeton : `type` | 1010 | chaîne | app |
| 57 | chemins du jeton : `parameters` | 1011-1013 | objet | app |
| 58 | chemins du jeton : `path` | 1013 | chaîne | app |
| 59 | code admis (C5) : `jsCode` | 875 | chaîne | tests C5 existants, T-jsCode |
| 60 | code admis (C5) : `language` | 878 | chaîne `javaScript` | tests C5 existants |
| 61 | code admis (C5) : `name` | 881 | chaîne | tests C5 existants |
| 62 | E15 : valeurs enfants balayées | 839 | tableaux conservés et balayés | tests E15 existants |
| 63 | politique `tag` | 285-287 | objet | pol (2) |
| 64 | politique `tag.id` | 287 | chaîne | pol |
| 65 | politique `tag.nom` | 289 | chaîne | pol |
| 66 | politique `prefixe` | 290 | chaîne | pol |
| 67 | politique `credentials` | 292 | tableau d'objets | pol (2) |
| 68 | `credentials[].id` et `type` | 295 | chaînes | pol (2) |
| 69 | `credentials[].nom`, `role`, `seulement_noeud` | 298 | chaînes (null ou absent : vide) | pol (3) |
| 70 | `cibles_executeWorkflow` (liste, `id`) | 314-317 | tableau d'objets, `id` chaîne | pol (2) |
| 71 | `tables_donnees` (liste, `id`) | 323-326 | tableau d'objets, `id` chaîne | pol |
| 72 | `hotes_http` | 332 | tableau de chaînes | pol (2) |
| 73 | `plafonds_enveloppes` et valeurs | 338-342 | objet de nombres | pol (2) |
| 74 | `bornes_jetons`, `entree`, `sortie` | 345-347 | objet de nombres | pol (2) |
| 75 | `fenetre_requete_usd` | 348-349 | nombre | pol |
| 76 | `dossier_journal` | 350 | chaîne | pol |
| 77 | `lister` : `data` et `id` | 1195, 1200 | tableau ; chaîne | rep (2) |
| 78 | `creer` : `id` de la réponse | 1227 | chaîne | rep |
| 79 | `creer` : tag de la réponse | 1235 | tableau d'objets à `id` chaîne | rep |
| 80 | `modifier`, `publier`, `depublier` : `id` de la réponse | 1278, 1283, 1287 | chaîne | rep (2) |
| 81 | `execution` et `executions` : `workflowId`, `data` | 1256, 1296, 1299 | chaîne ; tableau | rep (2) |

- **Tests ajoutés** : 498 (584 + 498 = **1082**, 1082 verts, 0 rouge), tous dans le groupe `D-A2`. Répartition : 363 refus de forme sur contenu (80 variantes de champ sur 3 opérations, plus les champs du workflow et des réglages), 56 témoins acceptés (formes exactes, valeurs absentes ou null admises, texte réindenté, `availableInMCP: true` forcé, `supprimer`), 48 sur l'appelant complété (23 refus sur `modifier` et `publier`, 2 témoins), 22 sur la politique, 8 sur les réponses d'API, 1 garde statique. Aucun attendu existant n'est modifié ni retiré (le diff du fichier de tests n'a aucune ligne supprimée).
- **Les nouveaux tests échouent sur l'ancien code** : rejoués contre `outils/n8n_acces_commun.ps1` de `6399e0e`, 257 des 498 échouent (les autres sont les témoins et les formes déjà refusées, dont les tableaux à plusieurs éléments) ; le fichier a été restauré ensuite (empreinte contrôlée).
- **Reproduction** : `powershell -NoProfile -ExecutionPolicy Bypass -File preparation/K2/n8n_acces/tests_hors_ligne_n8n_acces.ps1` (environ 2 minutes ; aucun réseau, cases construites par transformation du texte JSON, GET rendu tel quel par le simulateur pour `publier`).
- **Empreintes SHA-256** : `outils/n8n_acces_commun.ps1` `19510042d5e003305c5e64f1ce0286149e0079859803a976ca1355838be8de3d` ; `outils/n8n_acces.ps1` `ea5a8b9bd2169cc7c2e39b62c8d760a51e1c47ec357e5d8cb10f16097f5f1714` (inchangée) ; `preparation/K2/n8n_acces/tests_hors_ligne_n8n_acces.ps1` `45d375c4d27f6a9dd88fc012e5a3680db239854fc82c1ed3e542c34491ec6952`.
- **Limites** : (1) le comportement réel de n8n avec ces formes reste [NV] (aucune instance). (2) Les noms de clés sont lus sans respect de la casse par `PSObject.Properties` (`Name` est lu comme `name`) : cause distincte de D-A2, non traitée ici et non testée en dehors de l'appelant (où la forme canonique la voit, constat de QUALYS) ; à arbitrer par ZEUS. (3) `staticData` en chaîne est refusé : si n8n en émet réellement, [NV], l'attendu serait à revoir. (4) Je n'ai pas rejoué les scripts de QUALYS (`qn8n`, `qn8n_r1`), hors dépôt et non lus.
- **Méthode** : un appel `ls` a été lancé par erreur avec l'outil Bash au début de la mission (lecture seule d'un dossier du dépôt, sans effet) ; tout le reste par Write/Edit/PowerShell. Aucune fusion.
- Statut : livré par DEVOS ; non recetté. Qualification à refaire par QUALYS sur le nouveau commit.

## Cycle N8N-C5 (QUAL-N8N-R2, défaut D-A3 : casse des noms de clés)

- **Mission** : N8N-C5, mandant ZEUS, GO 3, 30/11/2026, branche `eng/n8n-acces` (départ `aa6de1d`). **Décision de ZEUS** : D-A3 est corrigé, pas accepté ; le doute vaut refus.
- **Cause** : `Get-N8nProp`, `Get-N8nBrut` et `Test-N8nProp` cherchaient la clé par `PSObject.Properties[nom]`, qui ignore la casse. Une clé `Parameters`, `Name`, `OnError`, `SaveDataSuccessExecution`... était lue comme la clé attendue, alors qu'elle est émise telle quelle vers n8n, qui pourrait l'ignorer (garde ou authentification du webhook désarmées sans refus du script).
- **Règle** :
  1. **Lecture à casse exacte** : `Get-N8nProp`, `Get-N8nBrut` et `Test-N8nProp` comparent les noms par `-ceq` (objets JSON et tables). `Get-N8nChaine`, `Get-N8nOptObjet`, `Get-N8nListeNoeuds`, `Get-N8nListePolitique`, `Get-N8nChainePolitique` et tous les contrôles de forme en héritent. Une clé d'une autre casse est une clé absente.
  2. **Refus de l'objet** : `Assert-N8nCasse` refuse tout objet contrôlé qui porte une clé égale sans tenir compte de la casse (comparaison ordinale) à une clé attendue, mais de casse différente. Message : « casse des cles : <contexte> : la cle <nom attendu> doit etre ecrite avec cette casse exacte. » Le nom lu n'est pas répété. Code de refus selon l'objet (voir l'inventaire) ; `TECH` (code 1) pour la politique, les réponses d'API et la référence lue sur `main`.
  3. Une clé non contrôlée (hors des listes ci-dessous) n'est pas concernée : `Foo`, `Autre`, `ExecutionOrder` restent acceptés (témoins).
- **Inventaire des objets contrôlés** (listes `$script:Casse*` en tête de `outils/n8n_acces_commun.ps1`) :

| Objet | Clés dont la casse est imposée | Où | Code |
|---|---|---|---|
| workflow, fichier (`creer`, `modifier`) | `id name active tags nodes connections settings staticData pinData` | `New-N8nCorps` | E9 |
| workflow soumis, corps émis et état actuel | idem | `Test-N8nContenu` (`Assert-N8nCasseContenu`, sur le contenu et sur l'état) | E20 |
| nœud | `name type typeVersion parameters credentials disabled onError continueOnFail alwaysOutputData executeOnce retryOnFail maxTries waitBetweenTries id webhookId position notes notesInFlow` | `Assert-N8nCasseNoeud` | E20 |
| `parameters` du nœud | `language jsCode mode source workflowId url options authentication nodeCredentialType dataTableId path` | idem | E20 |
| locators `workflowId`, `dataTableId` | `__rl mode value` | idem | E20 |
| `options` du nœud HTTP | `proxy allowUnauthorizedCerts` | idem | E20 |
| entrée de `credentials` du nœud | `id name` (le type de credential est comparé à la politique en casse exacte, E10) | idem | E20 |
| `settings` | `errorWorkflow callerPolicy availableInMCP saveDataSuccessExecution saveDataErrorExecution saveManualExecutions` | `Assert-N8nCasseContenu` | E17 |
| référence de l'appelant (main) | workflow, nœuds, réglages comme ci-dessus | `Test-N8nStructureAppelant` | erreur technique |
| politique | `tag prefixe credentials cibles_executeWorkflow tables_donnees hotes_http plafonds_enveloppes bornes_jetons fenetre_requete_usd dossier_journal` ; `tag` : `id nom` ; credential : `id type nom role seulement_noeud` ; cible et table : `id` ; bornes : `entree sortie` | `Read-N8nPolitique` | erreur technique |
| réponses d'API (objet, éléments de `data`, de `tags`, tableau de tags) | `id name active tags nodes connections settings staticData pinData data nextCursor updatedAt workflowId status startedAt stoppedAt mode` | `Send-N8n` (`Assert-N8nCasseReponse`), donc `lire`, `lister`, `creer`, `modifier`, `publier`, `depublier`, `supprimer`, `execution`, `executions` | erreur technique |

  Non contrôlés par cette règle (le contenu comparé garde déjà la casse exacte) : le contenu de `connections` (comparé à la référence en forme canonique, E19), `pinData` et `staticData` (contenu), les noms d'enveloppes de `plafonds_enveloppes`, les clés du texte de `Parametres` (expression `[a-z_]+` seulement).
- **Tests** : groupe `D-A3`, 150 tests (1082 + 150 = **1232**, 1232 verts, 0 rouge). Contenu : 2 tests des lecteurs et de `Assert-N8nCasse` ; K-01 à K-06, K-08 à K-11, K-13 à K-16 et 13 cas voisins (`jsCode`, `authentication`, `path`, type de credential, `id` de credential, `workflowId`, réglages d'erreur, `callerPolicy`, `availableInMCP`, premier niveau) sur l'appelant complété, en `modifier` et `publier` (refus, code, aucune écriture) ; K-20 à K-25 et K-07 et 11 cas de forme (`url`, `source`, locator, `position`...) sur `creer`, `modifier`, `publier` ; état de l'API (cinq clés de premier niveau en `publier`, deux états en `modifier`) ; 19 clés de politique ; 8 réponses d'API ; témoins (appelant complet, workflow de base, clés non contrôlées d'une autre casse, politique). Aucun attendu existant n'est modifié ni retiré (aucune ligne supprimée dans le fichier de tests).
- **Les nouveaux tests échouent sur l'ancien code** : rejoués contre `outils/n8n_acces_commun.ps1` de `aa6de1d` (copie hors dépôt), 129 des 150 échouent ; les 21 autres sont les témoins et les cas déjà refusés (K-25).
- **Écart signalé (K-24)** : `creer` avec `"AvailableInMCP":true` était accepté en R2 (clé lue comme `availableInMCP`, forcée à false, corps émis `"AvailableInMCP":false`). Avec la règle de ZEUS, la clé d'une autre casse dans `settings` est refusée (E17) : K-24 devient un **refus**. C'est le seul des cas K-20 à K-25 dont le résultat change ; K-20 à K-23 et K-25 restent refusés (E20, E17, E20, E20, E9). K-15 et K-16 (`Settings`, `Connections` au premier niveau, acceptés en R2) sont désormais refusés (E9 ; code 1 à `publier`, état de l'API). K-07 : `publier` code 1 (JSON à clé en double dans la réponse), `modifier` E9.
- **Reproduction** : `powershell -NoProfile -ExecutionPolicy Bypass -File preparation/K2/n8n_acces/tests_hors_ligne_n8n_acces.ps1` (environ 1 minute à 1 min 30).
- **Empreintes SHA-256** : `outils/n8n_acces_commun.ps1` `3168825f1f788d81089124c3a28e42f8e8e6c9a56ce55852eb58463b76c11599` ; `outils/n8n_acces.ps1` `ea5a8b9bd2169cc7c2e39b62c8d760a51e1c47ec357e5d8cb10f16097f5f1714` (inchangée) ; `preparation/K2/n8n_acces/tests_hors_ligne_n8n_acces.ps1` `346c82e410caff877553bf787c5b03907c9e2096d2bee69cbee7361de6291dc5`.
- **Limites** : (1) ce que n8n fait d'une clé d'une autre casse reste [NV] ; la règle ferme le doute côté script. (2) La liste des clés contrôlées est fermée : une clé que n8n lirait et que le script ne lit pas n'est pas couverte. (3) Un workflow réel ne doit contenir aucune de ces clés dans une autre casse ; si une instance en émettait, le script refuserait (à signaler à ZEUS). (4) Je n'ai pas rejoué `qn8n`, `qn8n_r1`, `qn8n_r2` (hors dépôt). (5) Le point 2 des limites du cycle N8N-C4 (casse des clés) est levé par ce cycle.
- Statut : livré par DEVOS ; non recetté. Requalification à faire par QUALYS sur le nouveau commit.

## Cycle N8N-C6 (D-113 : journalisation des exécutions activée ; N7 : comparaison de toutes les clés de nœud)

- **Mission** : N8N-C6, mandant ZEUS, GO 3, 02/12/2026, branche `eng/n8n-c6` (départ `d843e53`, qui contient K5). Contrats : `DECISIONS.md` D-113 ; SEC-NE-26d N7. Un seul cycle, pour ne changer qu'une fois les empreintes de la séance 06.
- **1. E17 adapté (D-113)** : `saveDataSuccessExecution` = `all`, `saveDataErrorExecution` = `all`, `saveManualExecutions` = `true` sont **exigés sur tout workflow du périmètre** (plus seulement sur le nœud jeton ; l'exigence B1 « ne pas enregistrer » est remplacée).
  - `creer` les **pose** (`Set-N8nReglagesJournalisation`, avant les contrôles et le sha256 du corps) : réglage absent, ou de type exact chaîne (deux premiers) / booléen (troisième) et différent, est réécrit ; une ligne est affichée par réglage (`reglage pose a la creation (D-113) : <nom> <ancien|absent> -> <valeur>.`) et le journal `reglage_force` liste les noms posés, séparés par des virgules, après `availableInMCP` s'il a aussi été forcé. Une autre forme (tableau, objet, nombre, chaîne pour le booléen) n'est pas réécrite : E17 la refuse, sans requête (même principe que `availableInMCP`, D-A2).
  - `modifier` et `publier` **refusent** (E17, aucune écriture) un workflow qui les désactive **ou qui les omet** : choix de DEVOS, car la valeur par défaut de l'instance n'est pas une garantie ; à confirmer par ZEUS si une omission doit être tolérée. Les autres règles d'E17 sont inchangées (`availableInMCP` false, `callerPolicy` ≠ `any`, `errorWorkflow`).
- **2. Aucun secret dans les traces vues par les agents** (`executions`, `execution`, `lire`) : `Hide-N8nEntetes` (réécrit), `Hide-N8nEntetesTexte` (étendu), `Hide-N8nSecrets` (étendu), `Format-N8nAffichageLire` (étendu). Le script expurge (valeur remplacée par `[expurgé]`) :
  - en-têtes `x-nils-campagne`, `authorization`, `proxy-authorization`, `x-n8n-api-key`, `cookie`, `set-cookie`, à toute profondeur, casse indifférente ;
  - dans tout conteneur dont la clé contient `header` (`headers`, `requestHeaders`, `headerParameters`...), tout en-tête dont le nom contient `auth`, `token`, `key` ou `secret` (casse indifférente) ;
  - toute paire `{ name, value }` dont le nom contient `auth`, `token`, `key` ou `secret` (ou est un des en-têtes ci-dessus), c'est-à-dire les en-têtes déclarés dans un nœud HTTP ;
  - les champs `pinData`, `credentialsData`, `credentialsDecrypted`, `password`, `passwd`, `secret`, `client_secret`, `apiKey`, `access_token`, `refresh_token`, `id_token`, `token` à toute profondeur ; sous `credentials`, tout ce qui n'est ni `id` ni `name` (valeurs de credentials) ;
  - **toute autre occurrence** d'une valeur expurgée (au moins 8 caractères ; la partie après `Bearer`, `Basic`, `Token` aussi), dans tout texte affiché ou journalisé, sous forme brute ou échappée JSON : c'est ce qui couvre « toute chaîne égale au jeton » (le script ne connaît pas le jeton, il l'apprend de l'en-tête qu'il vient d'expurger) ; la clé de l'API (connue) reste remplacée par `<cle>` ;
  - dans les chaînes JSON imbriquées d'`execution` : les mêmes noms d'en-têtes, plus tout nom contenant `auth`, `token`, `key`, `secret`, et un en-tête écrit en texte libre (`x-nils-campagne: valeur`).
  - `executions` n'affiche que `id`, statut, dates et mode ; l'élément est quand même passé par l'expurgation et la valeur apprise est balayée du journal.
  - `lire` : en cas de valeur à expurger dans l'état (hors `pinData`, déjà retiré), l'affichage est expurgé et l'avertissement existant (affichage non réutilisable pour `modifier`) est émis ; sans rien à expurger, la sortie reste **identique** à l'ancienne (test de non-régression).
  - **Limite** : une valeur secrète sans en-tête ni nom de champ révélateur, et absente du reste du texte lu, ne peut pas être reconnue. L'expurgation par noms est volontairement large (un champ `key`, `token`... d'un en-tête est masqué même s'il est banal).
- **3. N7** : `Get-N8nSignatureNoeud` compare **toutes** les clés du nœud, casse exacte, valeurs en forme canonique. Exclus : `id`, `position`, `webhookId`, `notes`, `credentials` (E10), et dans `parameters` le chemin du webhook et le code de « Paramètres ». **Ajout non demandé : `notesInFlow`** (indicateur d'affichage de `notes`) est exclu avec `notes` ; à retirer si ZEUS ne le veut pas (`$script:CleNoeudHorsSignature`). Une clé inconnue (`Foo`, `extendsCredential`, `rewireOutputLogTo`, ...), même de valeur `null`, `""`, `false` ou `[]`, donne E19 ; une clé de la référence retirée ou d'une autre casse aussi (E19, ou E20 si la clé est contrôlée par D-A3).
- **Tests** (1232 -> **1326**, 1326 verts, 0 rouge) : groupes `D-113` (35 : pose à `creer`, formes refusées, `modifier` et `publier`, appelant, données d'exécution réalistes d'un webhook n8n avec `resultData.runData` et `headers` du nœud Webhook, `executions`, `lire`) et `N7` (39). E17 passe de 18 à 39, D-A2 de 498 à 497. Fixtures : les défauts de test (`Wf`, `Add-SimWf`, `Chk`, textes JSON de forme) portent maintenant les trois réglages (nouvelle fonction `With3`) afin que les tests existants gardent leur objet ; aucun test existant n'a été supprimé hors ceux listés ci-dessous.
- **Attendus modifiés par D-113 ou N7 (déclarés un par un)** :
  1. E17 « settings absents : acceptes (workflow sans jeton) » devient **refus E17** (`Test-N8nContenu` ; `creer` pose les réglages avant ce contrôle).
  2. E17 « jeton (B1) : saveDataSuccessExecution all / absent, saveDataErrorExecution all, saveManualExecutions true / absent, availableInMCP true : refuse » (6 cas, publier sur l'appelant) est **remplacé** par 9 cas de désactivation ou d'omission (`none`, absent, `progress`, `false`, chaîne `"true"`, `availableInMCP` true) joués sur `publier` de l'appelant, `publier` et `modifier` d'un workflow sans jeton (27 tests) ; « jeton (B1) : none / none / false accepte » devient « jeton (D-113) : all / all / true accepte » (même code attendu).
  3. Fixtures de l'appelant (`$sJeton`, `New-Appelant`) : `none / none / false` devient `all / all / true`.
  4. E27 « publier : webhook portant le jeton, reglages B1 absents sur l etat : refus » : l'état est maintenant construit avec `saveDataSuccessExecution = none` (au lieu de `all` qui était l'écart B1) ; même attendu (E17, aucune écriture).
  5. E24 « candidat v0.4.2-r reel (liste du depot) passe E10 a E20... » : le journal `reglage_force` attendu passe de `availableInMCP` à `availableInMCP,saveDataSuccessExecution,saveDataErrorExecution,saveManualExecutions` (le candidat porte `none / none / false`, remplacés à `creer`), avec en plus la vérification des trois valeurs du corps envoyé.
  6. D-A3 appelant « temoin : cles non controlees (noeud Foo, reglage Timezone2) acceptees » (modifier, publier) : le nœud `Foo` est maintenant refusé (N7) ; le témoin ne garde que le réglage `Timezone2` et est renommé.
  7. D-A2 témoin « connections et settings absents » : joué sur `creer` seulement (`modifier` refuse des settings absents, test dédié dans D-113).
  8. D-A3 témoin « ExecutionOrder » : la mutation de texte cible `"executionOrder":"v1"` au lieu de `"settings":{"executionOrder":"v1"}` (aucun changement d'attendu).
- **Les nouveaux tests échouent sur l'ancien code** : rejoués contre `outils/n8n_acces_commun.ps1` de `d843e53` (copie hors dépôt, supprimée), les tests `D-113` d'écriture, d'expurgation et de `lire` et les tests `N7` d'une clé inconnue échouent (liste relevée tronquée à 60 lignes ; nombre exact non relevé).
- **Reproduction** : `powershell -NoProfile -ExecutionPolicy Bypass -File preparation/K2/n8n_acces/tests_hors_ligne_n8n_acces.ps1` (environ 70 s). Tests de l'appelant de campagne rejoués (Node épinglé `C:\NILS\outils-externes\node-v22.22.3\node.exe`, `preparation/K2/campagnes/tests_hors_ligne_campagne.js`) : 344 OK, 0 échec ; **aucun fichier de campagne n'est modifié**.
- **Empreintes SHA-256** : `outils/n8n_acces_commun.ps1` `d95679bd9302dd58a4d07bea54352e59c514bca27f016525cfee5862f5f309ce` ; `outils/n8n_acces.ps1` `ea5a8b9bd2169cc7c2e39b62c8d760a51e1c47ec357e5d8cb10f16097f5f1714` (inchangée) ; `preparation/K2/n8n_acces/tests_hors_ligne_n8n_acces.ps1` `883fa75356265dbb5ba66306efcd27bfcfd1b2261e95e8c7495cc1d9c30a7066`. Scripts en ASCII, sans CR.
- **Fiches** : `preparation/K2/INTERVENTION_KRIS_05.md` (étapes 8.2, 9.5, 12 bis : règle D-113 à la place de « ne pas enregistrer », limite sur l'en-tête conservé par n8n), `preparation/K2/n8n_acces/FICHE_KRIS_SEANCE_N8N.md`, `preparation/K2/n8n_acces/PROCEDURE_AGENTS.md` (nouvelle étape 12 bis.4 point 1 bis : réglages à poser dans le fichier de travail). `INTERVENTION_KRIS_06.md` non touchée.
- **Écarts à signaler à ZEUS** :
  1. **Le fichier de référence de l'appelant** `preparation/K2/campagnes/workflow_appelant_campagne.json` (et `construire_appelant_campagne.js`, `NOTE_APPELANT_CAMPAGNE.md`, ainsi que l'attendu « B1 » de `tests_hors_ligne_campagne.js`) porte encore `none / none / false` : hors périmètre de ce cycle, non touchés. Conséquence : un fichier de travail tiré tel quel de la référence est refusé par `modifier` (E17) ; les fiches disent de corriger les trois réglages dans le fichier de travail hors dépôt (et Kris les règle dans l'interface après l'import). La référence est lue sur `main` pour C3 mais ses réglages ne sont pas comparés (C3 ne compare que nœuds et connexions) : pas d'effet sur E19. Une mise à jour de ces fichiers changerait l'empreinte `15c8bf6d...` de l'appelant citée par les fiches.
  2. Un workflow créé avant D-113 sans ces réglages sera refusé par `publier` et `modifier` tant que ses `settings` ne sont pas mis à jour.
  3. Méthode : au début de la mission, j'ai utilisé l'outil Bash pour des lectures (ls, grep, sed, wc) au lieu de PowerShell, et une commande contenait `<<` (un `cat > /dev/null` sans effet). Aucune écriture, aucun fichier modifié par ces commandes. Le reste de la mission est fait par PowerShell, Write et Edit.
  4. `DECISIONS.md` était déjà modifié (non commité) avant la mission ; je n'y ai pas touché et ne le commite pas. `etudes/ATLAS-E02/` et `.claude/settings.json.avant_K5` non touchés.
- Statut : livré par DEVOS ; non recetté. Requalification par QUALYS et contrôle court du diff par SECURITY (D-113) à faire sur le nouveau commit.

## Cycle N8N-C6b (correction après QUAL-N8N-R4 : régression D-A3 à `creer` ; N7-a ; appelant D-113)

- **Mission** : N8N-C6b, mandant ZEUS, GO 3, 02/12/2026, branche `eng/n8n-c6` (départ `f008458`). Contrats : `QUAL-N8N-R4_requalification.md` (REFUSÉ), D-113, SEC-NE-26e (N7-a, O-26e-4).
- **1. Défaut bloquant (cause)** : à `creer`, `Set-N8nReglagesJournalisation` s'exécutait avant `Assert-N8nCasseContenu` ; `Add-Member -Force` remplace une propriété PowerShell sans tenir compte de la casse, donc `SaveDataSuccessExecution` disparaissait avant le contrôle D-A3 et la trace disait « absent ». **Correction** : `Invoke-N8nOperation`, branche `creer` : `Assert-N8nCasse $stc $script:CasseReglages 'E17' 'settings'` est appelé juste après la lecture de `settings` du corps, **avant** le forçage d'`availableInMCP` et avant la pose des trois réglages. Une clé de réglage d'une autre casse est refusée (E17, 2, aucune écriture), jamais remplacée. Aucune autre ligne de `creer` n'est modifiée.
- **2. N7-a** : `Get-N8nSignatureNoeud` encode chaque nom de clé (`ConvertTo-Json -InputObject <nom> -Compress`) dans la signature : `;"nom"=<valeur canonique>`. La concaténation devient injective. Les signatures ne sont stockées nulle part (comparées entre candidat et référence, même fonction).
- **3. Appelant (O-26e-4, D-113)** : `workflow_appelant_campagne.json` et `construire_appelant_campagne.js` : `saveDataSuccessExecution: all`, `saveDataErrorExecution: all`, `saveManualExecutions: true` (ordre des clés inchangé). Le générateur, rejoué avec le Node épinglé, produit un JSON **identique octet pour octet** à la modification faite à la main. `NOTE_APPELANT_CAMPAGNE.md` aligné (3 passages : fichier à importer, paragraphe B1 devenu D-113 avec la limite sur l'en-tête conservé, écart 4). `EMPREINTES_CODE_PAR_NOEUD_CAMPAGNE.txt` et `codes_noeuds_campagne.json` : **inchangés** (sha256 identiques avant et après régénération ; git ne les voit pas modifiés).
- **Attendu modifié, imposé par D-113** : `tests_hors_ligne_campagne.js` ligne 42, « B1 : aucune donnée d'exécution conservée (none, none, false) » devient « D-113 : journalisation des exécutions exigée (all, all, true) ; remplace B1 ». Seul attendu modifié de ce cycle. Aucun attendu du script n8n n'est modifié.
- **Tests ajoutés (script n8n, 1326 -> 1350, 24 de plus, 1350 verts, 0 rouge)** : groupe D-A3 170 (+20) : K-13, K-14, C5-08 et A-c17, A-c18, A-c20 de QUALYS, joués sur `creer`, `modifier` et `publier` (18 tests : code 2, E17, 0 écriture, jamais « absent », jamais « reglage pose a la creation »), un cas `creer` avec `availableInMCP: true` et un réglage d'une autre casse (refus avant tout forçage, pas de ligne `reglage force`), un témoin `creer` (réglages exacts absents : posés, accepté). Groupe N7 43 (+4) : signature injective (clé `a=1;b` contre `a` et `b`), nom de clé avec guillemet, et de bout en bout sur l'appelant (`publier`, `modifier`) une clé `Foo=1;Goo` qui imitait deux clés consécutives de la référence : E19 (avec témoin positif).
- **Appelant de campagne** : 344 OK, 0 échec (Node épinglé `C:\NILS\outils-externes\node-v22.22.3\node.exe`, `preparation/K2/campagnes/tests_hors_ligne_campagne.js`). Le nombre ne change pas (attendu modifié, non ajouté).
- **Empreintes SHA-256** : `outils/n8n_acces_commun.ps1` `d5b6eff5deb53ad7757aa9d3b1e0938666a88091c32d3e4e8c38ea1d644f23c0` ; `outils/n8n_acces.ps1` `ea5a8b9bd2169cc7c2e39b62c8d760a51e1c47ec357e5d8cb10f16097f5f1714` (inchangée) ; `tests_hors_ligne_n8n_acces.ps1` `33be97174a3487b49be7d79e183c7c76815ae6643c40a7d58c558b16cd55212b` ; `workflow_appelant_campagne.json` `132ea86652c3b80f31d66c76fd55e7760ae3c9a2c4cb1ae022ec95fe186e768d` (ancienne `15c8bf6d...`) ; `EMPREINTES_CODE_PAR_NOEUD_CAMPAGNE.txt` `698fa5d20f168ff945fa233c4115931a3eff928042c6cebcbd886c0f2eebb1e8` (inchangée). Scripts en ASCII, sans CR.
- **Écarts et limites** : (1) non fait : élargissement de l'expurgation aux formes B-17 à B-19 (optionnel dans R4), et O-26e-1, O-26d-2. (2) La fiche 06, `SEC-NE-26_acces_n8n.md` (énoncé E17) et `DECISIONS.md` ne sont pas touchés (hors mission). Les fiches qui citent l'empreinte de l'appelant `15c8bf6d...` ou du module `d95679bd...` sont à mettre à jour par ZEUS. (3) Je n'ai pas rejoué les tests contre l'ancien code pour mesurer le nombre exact d'échecs des nouveaux tests ; l'échec attendu découle de la cause décrite en 1 (code 0 au lieu de 2). (4) Méthode : un appel de l'outil Bash (`echo skip`, sans effet, sans heredoc) a été fait par inadvertance ; le reste par PowerShell, Write et Edit.
- Statut : livré par DEVOS ; non recetté. Requalification complète par QUALYS et contrôle court de SECURITY à faire sur le nouveau commit.

## Limites et tests non exécutés

- **Aucun essai contre une instance n8n réelle** : les formes de réponse de l'API publique v1 (`data`, `nextCursor`, `tags`, `workflowId`, `PUT /workflows/{id}/tags`, statut de création 200 ou 201, comportement de `PUT` sur un workflow actif) sont [NV].
- Le transport réel n'est exercé par aucun test (il ouvrirait une connexion) ; il est court. La lecture réelle sur `main` par `git show` est exercée (appelant, empreintes, fichier absent).
- E15 est statique et contournable par obfuscation (R2) ; R1 (même compte Windows) reste entier : `-Agent` est déclaratif, le script ne protège pas contre un agent qui le modifierait ou qui en écrirait un autre.
- Le CLI est exercé en processus séparé (codes 0, 2, 1) sur simulateur ; la sortie avec accents n'est vérifiée qu'en appel direct (`&`).

## Prochaine action proposée

1. QUALYS : qualification des corrections C1 à C6 (le décompte ci-dessus est un résultat de développement, pas une recette).
2. SECURITY : contre-contrôle court des conditions C1 à C6, avis de levée avec les empreintes finales des deux scripts ; arbitrage de N1 (`Set-PSDebug`), N4, N6.
3. ZEUS : fusion `main` (APP-2, puis APP-3 après requalification, puis scripts d'accès et `CODES_ADMIS_E15.txt` après qualification de v0.4.2-r), report de l'avis dans `DECISIONS.md`.
4. Kris : séance unique (`FICHE_KRIS_SEANCE_N8N.md`) seulement après l'avis de levée, avec la comparaison des empreintes.
