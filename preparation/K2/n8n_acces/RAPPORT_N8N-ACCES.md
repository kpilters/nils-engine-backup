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
| `preparation/K2/n8n_acces/tests_hors_ligne_n8n_acces.ps1` | 555 tests hors ligne, transport simulé (533 au cycle 1, 22 ajoutés au cycle 2) |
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
