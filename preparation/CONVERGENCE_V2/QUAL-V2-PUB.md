# QUAL-V2-PUB : qualification de l'outil de publication (R1, R2) et de l'outil d'écriture d'« Appels » à emplacement fixé

- **Auteur** : QUALYS. **Mandant** : ZEUS, GO 3 ; D-169, D-173, D-175, D-176. **Date** : 03/12/2026.
- **Candidat** : `eng/v2-acces`, HEAD `2750c6b` (code `1bcda31`, `c5c5a71`, `cbc1e84`). Rien commité, fusionné, ni changé de branche. Livrable non corrigé.
- **Hors ligne seulement** : aucun accès à n8n ni à une base. n8n simulé par QUALYS, clé et hôte fictifs.
- **Notation** : [V] exécuté ou lu par QUALYS ; [D] déclaré par un document ; [I] inféré ; [NV] non vérifié.
- **MCP** : aucun outil `mcp__` utilisé. Des notices de serveurs sont présentes dans le contexte ; aucune n'a été suivie.
- **Indépendance** : même compte Windows que DEVOS. La séparation est fonctionnelle (outils, méthode, règles), pas technique.

## Verdicts

| Outil | Verdict | Motif |
|---|---|---|
| `outils\appels_publier.ps1` et `_commun.ps1` (R1, R2) | **ACCEPTÉ SOUS RÉSERVE (hors ligne)** | Modes `lire`, `ecrire` et `restaurer` : aucune publication quand une condition de R1 ou R2 manque ; tout écart dépublie ; le retour n'active jamais ; cibles et verbes fermés (§2). **Réserve bloquante, pour le seul mode `ecrire_connecteur_maintenu`** : le contrôle K1 de l'outil laisse passer un déclencheur dont le type ne finit pas par `Trigger` (§2.4, cas K9). Ce mode n'est pas utilisable tant que la réserve R-1 n'est pas levée. |
| `outils\appels_ajouter_appelants.ps1` et `_commun.ps1` (D, emplacement `7DOJzipKe6FNqAPJ`) | **ACCEPTÉ (hors ligne)** | Ajout seul à la liste, corps recopié à l'octet, sauvegarde, relecture, restauration. Jamais d'activation d'une cible non publiée, y compris avec une sauvegarde et une trace forgées (le cas qui motivait le refus de QUAL-V2-ACCES-C1 tient désormais). Le diff depuis C2 se limite à la constante. |
| Notices `APPELS_LISEZMOI.md`, `APPELS_PUBLIER_LISEZMOI.md` | Conformes au code relu | Une précision à apporter sur K1 (R-1). |

Ce qui ne sera prouvé qu'en réel : voir le §5.

## 1. Intégrité, diff des suites, rejeu [V]

**Empreintes.** J'ai calculé le SHA-256 des 17 fichiers du tableau du §14 de `V2-ACCES_rapport.md`, avant et après la qualification. Les valeurs sont identiques entre elles et égales au §14. Chaque copie de travail est égale au blob de `HEAD` (`git hash-object`). Fichiers du lot :

| Fichier | SHA-256 |
|---|---|
| `outils\appels_ajouter_appelants.ps1` | `b67c07343994250e6e973422d2e2dbbebdf7604c43a4c2a93c2cc34e9b61a426` |
| `outils\appels_ajouter_appelants_commun.ps1` | `0dfc82fa60927eac68031a87fe9a1aaaeb00bfc93be723b95ac403325315dc74` |
| `outils\APPELS_LISEZMOI.md` | `bd2c78c3ecbcb30bf071053e4f5f885ac283b7c5d22d3af53ba2b80573ade024` |
| `outils\appels_publier.ps1` | `92275239f39eb134e7895bcda92d8587ef1bb42c4294d4e8919f62a94fead2b6` |
| `outils\appels_publier_commun.ps1` | `4825d6082c6c2f40d289b7cdf09f4bb7de4e35c44799d22a927869d850e3c8ba` |
| `outils\APPELS_PUBLIER_LISEZMOI.md` | `3911e92d79d2f0a4309e519e06d740502a92e4217e6dbb3b08d7d3645dad84cd` |
| `preparation\AGENTS\appels\tests_hors_ligne_appels.ps1` | `941abe4bab3382aeaa41514c9f632441777a16ecc4f5100c357ce1dd0d32dd0c` |
| `preparation\AGENTS\appels\tests_hors_ligne_appels_publier.ps1` | `dfb799f46bca81a213f23ce95a73677d2d01aa33fe7cccfbb38f416c2f6c3c74` |

Fichiers chargés, inchangés et égaux au §14 : `appels_lire_commun.ps1` `faf31311…`, `n8n_acces_commun.ps1` `d86ca5b6…` et `n8n_acces.ps1` `ea5a8b9b…`. Également inchangés : `appels_lire.ps1`, les cinq fichiers PG et la suite `n8n_acces` (`53ffbc11…`).

Les quatre scripts des deux outils sont en ASCII et s'analysent sans erreur de syntaxe.

**Diff `60d562b..2750c6b`** (de la version C2 au candidat) :
- Code de l'outil d'écriture : la seule ligne `$script:AppelsEmplacement`, qui passe de `'A_COMPLETER_EMPLACEMENT'` à `'7DOJzipKe6FNqAPJ'`. `appels_lire_commun.ps1` est inchangé.
- Suite `appels` : deux cas changent, aucun autre.
  - **D-169** : l'ancien attendu « PUT, republication, code 0 » devient « refus D13, un seul `GET`, aucune écriture, référence non consommée, cible non publiée ». C'est plus strict.
  - **D2** : le refus sans requête est toujours éprouvé, en injectant `A_COMPLETER_EMPLACEMENT`. S'y ajoute la vérification que la valeur livrée égale `7DOJzipKe6FNqAPJ`.
  - **Aucun attendu affaibli.**
- La suite `appels_publier` est neuve : il n'y a pas d'attendu antérieur à comparer.

**Rejeu** (commande `powershell -NoProfile -ExecutionPolicy Bypass -File <suite>`) :

| Suite | Résultat |
|---|---|
| `preparation\AGENTS\appels\tests_hors_ligne_appels.ps1` | **164 tests (C 74, D 89, P 1), 0 échec, code 0** |
| `preparation\AGENTS\appels\tests_hors_ligne_appels_publier.ps1` | **117 tests (S 8, L 33, N 6, M 14, E 36, R 19, P 1), 0 échec, code 0** |
| `preparation\K2\n8n_acces\tests_hors_ligne_n8n_acces.ps1` (non-régression du module chargé) | **1366 / 1366, code 0** |

## 2. Épreuves adversariales QUALYS [V]

**Script et méthode.**
- Script neuf, écrit hors dépôt : `C:\Users\KTSERV~1\AppData\Local\Temp\claude\688d0b708a67b88f\0d97b2bc-78c4-4468-b4d5-4541b251941b\scratchpad\qual_pub\qual_pub.ps1`, SHA-256 `44fd232852ecd992fe7a853822138b03d34f63a9ca213090fc8bde12a349692a` (dossier de session, non durable).
- Le simulateur n8n est le mien :
  - il vérifie l'URL et la clé fictive de chaque requête ;
  - il lit le corps du `PUT` avec `ConvertFrom-Json`, pas avec le parseur de l'outil ;
  - il contrôle la recopie à l'octet des nœuds et des connexions par inclusion de texte.
- Les références de jugement sont l'état final du simulateur et le journal de ses requêtes. `-EtatAttendu` est une entrée, calculée par la fonction d'empreinte des outils, comme le fera SECURITY par le lecteur.
- Le script ne cite pas le dossier restreint.

**Commande** : `powershell -NoProfile -ExecutionPolicy Bypass -File <script> -Depot C:\NILS\nils-engine -Travail <dossier neuf hors dépôt>`.

**Résultat** : **82 cas, 1 échec (K9)**.
- Le premier passage comptait 69 échecs. Tous venaient de **mon** harnais : mes références `GO_PUB_Q<n>` faisaient moins de quatre caractères après le préfixe, et l'outil les refusait à juste titre en P3.
- J'ai corrigé mon script, puis relancé toute la campagne.
- Auparavant, j'avais déjà corrigé dans mon script, avant toute exécution, deux cas mal construits (D06, F12) et l'ordre d'une fonction.

### 2.1 R1, cible des fiches `ahNoCB9QJL9cEMRG`

| Cas | Montage | Résultat |
|---|---|---|
| F01 | nominal | `GET, PUT, GET, POST activate, GET`. Nœuds et connexions recopiés à l'octet ; ni `pinData`, ni auteurs, ni `active` dans le corps. Les 7 réglages sont posés, les autres inchangés. Cible publiée, code 0. |
| F02 à F11 | l'instance ignore ou retire `availableInMCP` ; garde un autre appelant ; remet ou retire `callerPolicy` ; garde une conservation ; pose `saveManualExecutions` ; ajoute un réglage non envoyé ; change un paramètre de nœud | **aucune activation**, cible non publiée, code 3 ou 4 |
| F12 | l'instance fusionne les réglages, et l'activation rouvre le connecteur | dépublication, cible non publiée ; code 4, avec `non_publie=confirme` |
| F13 | `binaryMode` envoyé mais non rendu (forme de V2-EMPL §6.1) | aucune activation, cible non publiée ; **code 4** |
| F14 | `binaryMode` présent et rendu | publication normale : pas de faux refus |
| F15 | le `PUT` publie de lui-même | **dépublication avant** le `PUT` de rétablissement, aucune activation |
| F16 à F19 | l'activation rouvre le connecteur ; ajoute un appelant ; publie un autre contenu ; est refusée | dépublication, cible non publiée, jamais de seconde activation |
| F20 | dépublication refusée pendant le retour | code 4, `non_publie=NON_CONFIRME`, **aucun `PUT` de rétablissement** : les réglages restreints restent en place |
| F21 | relecture en échec après l'activation | dépublication, cible non publiée |
| F22 | `PUT` refusé, état inchangé | code 1, aucune activation ; marqueur de lancement retiré ; référence consommée |
| C1 à C7 | déjà publiée ; active sans version ; inactive avec `activeVersionId` ; archivée ; `pinData` ; `staticData` ; état attendu faux | refus P6 ou P5 après un seul `GET` |
| C8 à C10 | cibles hors liste ou mal écrites (casse, espace, « Appels », emplacement) ; mode inconnu ; `GoRef` mal formée ou réutilisée, y compris sur l'autre cible ; second `ecrire` sans `-RelanceKris` | refus P1, P2, P3 ou P4, **sans requête** |
| K1 à K8, K10 | nœud webhook, formTrigger, chatTrigger, mcpTrigger, scheduleTrigger, cron, manualTrigger ou errorTrigger ajouté ; aucun déclencheur d'appel | refus P6 `DECLENCHEUR_NON_ADMIS`, un seul `GET` |
| **K9** | nœud `n8n-nodes-base.emailReadImap` (déclencheur IMAP, type sans suffixe `Trigger`) | **ÉCHEC : non détecté ; la cible est publiée, code 0** (voir le §2.4) |

### 2.2 Mode `ecrire_connecteur_maintenu` (SEC-D173 §C)

| Cas | Montage | Résultat |
|---|---|---|
| M1 | constat absent, empreinte fausse, ligne d'un autre état, ligne en double, chemin relatif | refus P13 **sans requête** |
| M2 | constat valide | `availableInMCP` absent du corps. Publié avec l'appelant unique et la conservation coupée. |
| M3 | l'instance change `availableInMCP` en valeur inattendue | aucune activation |
| M4 | ce mode sur la cible mémoire | refus P2 sans requête |

### 2.3 R2, cible mémoire `sTxAGrW9Zt5mpnQn`, et `restaurer`

| Cas | Montage | Résultat |
|---|---|---|
| R2-1 | nominal | `GET, POST activate, GET`. **Aucun `PUT`.** Réglages, nœuds et appelants inchangés. Code 0. |
| R2-2 à R2-6 | appelants « Appels » plus un autre ; politique `any` ; appelants ou politique absents ; autre appelant unique | refus P6 après un `GET` |
| R2-7, R2-8 | l'activation ajoute un réglage ou un appelant | dépublication, **aucun `PUT`**, code 4 |
| R2-9 | activation refusée | cible non publiée, code 3 |
| R2-10 | webhook | refus P6 |
| RS1 | `restaurer` des fiches publiées | `GET, GET, POST deactivate, GET, PUT, GET`. Réglages d'origine, aucune activation, code 0. |
| RS2 | `restaurer` de la mémoire | dépublication seule, aucun `PUT` |
| RS3 | nœud modifié en direct | dépublication, **aucun `PUT`**, code 4 |
| RS4 | sauvegarde forgée « publiée », avec une trace cohérente | refus sans requête |
| RS5 | sauvegarde de l'autre cible | refus P8 sans requête |

**Agrégats sur toute ma série** (V1, V3) :
- Verbes émis : `GET`, `PUT` (sur les fiches seulement, jamais sur la mémoire), `POST …/activate` et `POST …/deactivate`, toujours sur l'une des deux cibles fixes.
- Aucune activation n'est émise après une dépublication.
- Aucune sortie ne contient la clé, l'hôte, un contenu de nœud ni un auteur.
- Statique (S3) : un seul appel `-Action 'publier'` dans le code, dans `Invoke-PubliEcrire` ; aucun dans `Invoke-PubliRetour` ni dans `Invoke-PubliRestaurer` ; ni `DELETE`, ni appel à `n8n_acces.ps1`.

### 2.4 Constat K9 (motif de la réserve R-1)

`Test-PubliDeclencheurs` fonctionne par **liste d'exclusion** :
- il n'admet que `executeWorkflowTrigger` ;
- il refuse les types qui finissent par `trigger`, `.webhook`, `.cron`, `.interval` ou `.start`.

Un nœud déclencheur dont le type ne suit pas ce suffixe passe donc. `emailReadImap` le montre (cas K9).

Trois points mettent ce constat à sa juste mesure :
- La notice §3 écrit : « L'outil contrôle lui-même le déclencheur (K1) ». C'est la condition K1 de SEC-D173 §C, exigée **seulement** pour le mode maintenu.
- En voie normale, K1 n'est pas une condition de R1. La publication reste bornée par « nœuds inchangés » et par `-EtatAttendu`, relu par SECURITY.
- Le risque réel sur `ahNoCB9QJL9cEMRG` est faible [I]. Je n'ai pas lu sa définition : ce n'est pas dans mon mandat.

### 2.5 Outil d'écriture d'« Appels » (emplacement fixé)

| Cas | Montage | Résultat |
|---|---|---|
| D01, D14 | valeur livrée ; valeur non complétée, à 15 caractères, identifiant connu, vide | `7DOJzipKe6FNqAPJ` accepté par la garde. Toutes les autres valeurs : D2 sans requête. |
| D02 | `lire` | un `GET` sur « Appels » seul ; `emplacement=7DOJzipKe6FNqAPJ` |
| D03 | `ecrire` sur « Appels » publié | `GET, PUT, GET`. Corps à l'octet ; seule `callerIds` change et vaut `crSYXfMwpLb9zhEN,YyaAmB39959DcXtH,7DOJzipKe6FNqAPJ` (**ajout seul**). Une sauvegarde sans auteurs. Journal avec `publie_avant`. Code 0. |
| D04 | « Appels » jamais publié | aucune activation, reste non publié |
| D05 | le `PUT` publie une cible non publiée | aucune activation par l'outil. L'outil n'a pas de verbe de dépublication : code 3 ou 4, retour à ZEUS et Kris. |
| D06 | le `PUT` retire la publication d'une cible publiée | **une** republication de la même définition (phrase C+D), code 0 |
| D07 | liste déjà étendue ; politique autre ; archive ; brouillon différent | D6 après un `GET` |
| D08, D09 | l'instance ne rend pas `binaryMode` ; ou ajoute un réglage | restauration, aucune activation ; D08 en code 4 avec deux `PUT` |
| D10 | `PUT` refusé, état inchangé | code 1, un seul `PUT` |
| D11 | `restaurer` nominal | `GET, PUT, GET` ; liste d'origine rétablie ; aucune activation |
| **D12** | montage de QUAL-V2-ACCES-C1 : cible jamais publiée ; sauvegarde forgée `active: true` et `activeVersionId` ; trace cohérente avec `publie_avant=oui` | **refus D13**, aucun `PUT`, aucune activation, référence non consommée. **Le défaut qui motivait le refus est levé.** |
| D13 | publication retirée en direct après l'écriture (D-169) | refus D13 après un `GET` |
| V2 | toute la série | verbes `GET`, `PUT` et `POST /activate` sur `QsgMYbHgIoSNeYG2` seul |

## 3. Avis sur les choix du §13.2 et sur les réglages rendus par l'instance

**Choix du §13.2** : les six vont dans le sens du refus et sont confirmés par les cas ci-dessus. Remarques :
1. **Conservation coupée** (`none`, `none`, `false`, `false`) : conforme à R1 et plus strict ; vérifié en F07 à F09.
2. **Un lancement par cible, `-RelanceKris`** :
   - C'est une trace, pas une preuve, ce que la notice dit.
   - Le marqueur n'est retiré que si l'état relu est inchangé, ce qui est correct (F22).
   - Sur la mémoire, une activation refusée laisse le marqueur : toute relance revient à Kris. C'est voulu.
3. **Préalables** : sur la mémoire, l'outil exige « Appels » seul, alors que R2 dit seulement « liste d'appelants inchangée ». C'est plus strict. Si la liste réelle diffère, l'outil refuse en P6 et la question revient à Kris. Le `lire` de l'étape 6 le montrera avant tout `ecrire`.
4. **Aucun `PUT` de rétablissement sur une cible non relue non publiée** : indispensable ; prouvé en F15 et F20.
5. **`restaurer` dépublie même si la définition a changé, sans écrire de réglage** : conforme à « au moindre écart, dépublication » (RS3).
6. **Mode maintenu** :
   - Il est acceptable dans son principe : jamais implicite, constat lié à la cible et à l'état, refus P13 sans requête.
   - Mais le contrôle K1 annoncé est incomplet (R-1).
   - L'outil ne vérifie ni qu'un essai de coupure a précédé, ni l'auteur ou la fusion du constat. Ce sont des règles de mandat, et le constat est un fichier du même compte Windows.

**Réglages rendus par l'instance sans avoir été envoyés, ou envoyés et non rendus** (V2-EMPL §6.1, rapport §13.6) :
- **Les deux sens sont des écarts.** La comparaison porte sur la présence et sur la valeur de chaque clé.
  - Aucun des deux outils ne publie ni ne conclut un succès en présence d'un tel écart : F10, F13, D08, D09, R2-7.
  - Aucune tolérance n'a été ajoutée, et c'est juste.
- **Conséquence pratique** : si `ahNoCB9QJL9cEMRG` porte `binaryMode` et que l'instance le perd au `PUT` (comportement observé sur `7DOJ…` et `YyaA…` [D V2-EMPL]), le lancement R1 finit **en code 4**.
  - La cible reste non publiée.
  - Ses réglages d'origine sont rétablis, **moins `binaryMode`**.
  - Le lancement est consommé, et la question revient à Kris.
  - Même effet si l'instance ajoute une clé que l'outil n'envoie pas (par exemple `timeSavedMode`). En revanche, `callerPolicy` et `saveExecutionProgress`, relevés en OPS-07 et OPS-08, sont envoyés par l'outil et ne gênent pas l'écriture.
  - Au rétablissement, un `callerPolicy` conservé donne aussi le code 4, cible non publiée (F12).
- **Recommandation** : à l'étape 6 (`lire`), lire `cles_reglages`.
  - Si `binaryMode` y figure, **s'arrêter avant `ecrire`**. ZEUS et SECURITY décident alors :
    - accepter le risque d'un code 4 sans publication ;
    - ou demander une tolérance nommée, limitée à la disparition de `binaryMode` après le `PUT`. Ce serait un changement de code, à requalifier.
  - Je ne recommande pas d'ajouter une tolérance sans décision.
  - Pour D, `RegAppels` réel : même lecture à faire au `lire` de l'étape 5.

## 4. Réserves et écarts

| Id | Objet | Nature |
|---|---|---|
| R-1 | `Test-PubliDeclencheurs` : liste d'exclusion par suffixe ; `emailReadImap` passe (K9) | **Bloquante pour `ecrire_connecteur_maintenu` seul.** Voies : DEVOS remplace la liste d'exclusion par une liste fermée de types admis (le déclencheur d'appel plus les types non déclencheurs présents dans l'état relu), puis requalification ; ou bien SECURITY établit K1 lui-même, dans son constat, sur la liste des types de l'état relu, et la notice §3 est corrigée. **Non bloquante pour `ecrire`** (voie normale). |
| R-2 | `binaryMode` et réglages ajoutés ou retirés par l'instance (§3) | Non bloquante pour la qualification ; **arrêt d'exploitation à l'étape 6** si la clé est présente, décision de ZEUS et SECURITY |
| R-3 | D sans verbe de dépublication (D05) : si un `PUT` publiait un « Appels » non publié, l'outil ne peut que constater (code 4) | Non bloquante : « Appels » est publié [D D-167] |
| R-4 | D, résiduel déjà déclaré (§12) : sur une cible lue **active** en retard de publication, une trace forgée `publie_avant=oui` permet de republier la définition lue en direct (jamais une autre) | Non bloquante ; même compte Windows ; non rejoué par moi |
| R-5 | `activeVersion` absente de la réponse : le contenu publié n'est pas comparé | Non bloquante ; la forme réelle rend ce champ [D V2-EMPL §4] |

**Écarts de dépôt constatés.** Pendant la mission, `DECISIONS.md` (fichier suivi, hors lot) est apparu modifié dans `git status`, alors qu'il ne l'était pas au départ. Un fichier non suivi, `preparation\CONVERGENCE_V2\SEC-V2-PUB_avis.md`, est aussi apparu. Ni l'un ni l'autre ne vient de moi, et je ne les ai pas lus. Les fichiers du lot sont inchangés (§1).

**Écart de référence.** Le mandat nomme `QUAL-V2-ACCES.C1.md` ; le fichier présent s'appelle `QUAL-V2-ACCES-C1.md`, et c'est celui que j'ai lu.

**Refus d'outil** : aucun. Interdits respectés : pas de heredoc, pas de python ni de node, pas de `git config`, pas d'accès à G:, à Hermes, à `.claude` ni à `etudes\ATLAS-E02`, aucune recherche depuis la racine, aucune citation du dossier restreint.

## 5. Ce qui n'est prouvé qu'en réel

Rien de ce qui suit n'a été exécuté contre une instance réelle [NV] :
- l'effet du `PUT` de réglages sur les fiches : prise en compte de `availableInMCP=false` en modification, de `callerPolicy`, des quatre réglages de conservation, de `binaryMode` ;
- l'effet réel de `/activate` et de `/deactivate`, et la forme d'`activeVersion` et d'`activeVersionId` après publication ;
- l'**effet réel** de `availableInMCP=false` sur l'exposition par connecteur, qui relève de n8n (SEC-D173 §C) ;
- la possibilité d'appeler le sous-workflow publié depuis « Appels » ;
- le comportement de l'instance sur « Appels » au `PUT` de la liste à trois appelants.

**Non exécutés** : suite PG (aucun fichier PG touché ; empreintes égales) ; tout n8n et tout PostgreSQL réels.

## 6. Suite proposée

1. DEVOS ou SECURITY lèvent R-1 avant tout usage du mode maintenu. La voie normale n'en dépend pas.
2. SECURITY rend son avis (§13.2, §13.6, R-2) ; ZEUS décide de la fusion.
3. En exploitation : à l'étape 6 (§13.3), arrêt si `binaryMode` ou une clé inattendue figure dans `cles_reglages`, avant tout `ecrire`.
4. Si R-1 est corrigé par du code : requalification de toute la série `appels_publier`, avec mon script (le cas K9 doit alors passer).
