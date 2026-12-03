# V2-EXEC-2 : reprise des publications R1 et R2 en recette (étapes 2 à 5)

03/12/2026. HÉPHAÏSTOS, mandat ZEUS, GO 3 (D-183, autorisation de Kris) ; D-173, D-177, D-178, D-180 ; `SEC-V2-PUB_avis.md` §4 et §5 ; `SEC-V2-POST_avis.md` §2 et §3. Recette seulement. Aucun commit, aucun changement de branche. [V] constaté sur sortie d'outil ; [I] inféré ; [NV] non vérifié.

## 0. Résultat

| Étape du §5.2 | État |
|---|---|
| 1. Écriture sur « Appels » | non rejouée (faite en V2-EXEC) |
| 2. Lecture des fiches | code 0, conforme |
| 3. Publication des fiches (R1) | **code 0, PUBLICATION CONFIRMEE** |
| 4. Lecture de la mémoire | code 0, conforme |
| 5. Publication de la mémoire (R2) | **code 0, PUBLICATION CONFIRMEE** |

Aucun refus d'outil, aucun écart arrêtant la séquence, aucune restauration, aucun `non_publie=NON_CONFIRME`. Aucun tour, aucune publication de candidat, d'appelant ni de l'emplacement.

## 1. Contrôles du §5.1 refaits (07:16 UTC) [V]

- `git rev-parse` : branche `main`, tête `1ea8ffa`. `git diff --quiet main -- outils` : code 0.
- Processus citant `campagne.ps1`, `appels_publier` ou `appels_ajouter` (`Get-CimInstance Win32_Process`, hors processus du contrôle) : 0.
- `Get-FileHash` SHA-256, les sept égaux au §5.1 :

| Fichier (`C:\NILS\nils-engine\outils\`) | SHA-256 |
|---|---|
| `appels_ajouter_appelants.ps1` | `b67c07343994250e6e973422d2e2dbbebdf7604c43a4c2a93c2cc34e9b61a426` |
| `appels_ajouter_appelants_commun.ps1` | `0dfc82fa60927eac68031a87fe9a1aaaeb00bfc93be723b95ac403325315dc74` |
| `appels_publier.ps1` | `92275239f39eb134e7895bcda92d8587ef1bb42c4294d4e8919f62a94fead2b6` |
| `appels_publier_commun.ps1` | `4825d6082c6c2f40d289b7cdf09f4bb7de4e35c44799d22a927869d850e3c8ba` |
| `appels_lire_commun.ps1` | `faf31311efec8432e5f289cff115b03d3c851f3bd1747fd58229bbfc7cee1e5d` |
| `n8n_acces.ps1` | `ea5a8b9bd2169cc7c2e39b62c8d760a51e1c47ec357e5d8cb10f16097f5f1714` |
| `n8n_acces_commun.ps1` | `d86ca5b67daf7095dbc0c9e5563b3b94ada556358beab2b5e78fa81be2ad6f78` |

- `n8n_acces.ps1 -Agent HEPHAISTOS -Operation lister` : code 0, 5 workflows, tous inactifs.

Les empreintes affichées en tête de chaque lancement de `appels_publier` (quatre fichiers) sont égales au tableau.

## 2. Étapes 2 et 3 : fiches `ahNoCB9QJL9cEMRG`

`$p = 'C:\NILS\nils-engine\outils\appels_publier.ps1'`

### 2.1 Lecture : `& $p -Cible ahNoCB9QJL9cEMRG`, code 0 [V]

```
ahNoCB9QJL9cEMRG publie=non brouillon_differe=sans_objet callerPolicy=absent callerIds=absent etat=51ae53dce62b23bea566707511b1a77e1849f8d1e7a200753dabc340b87a3667
succes=absent erreur=absent manuelles=absent progression=absent connecteur=true cles_reglages=executionOrder,availableInMCP autres_cles=0
conditions_non_remplies=aucune
lancement_ayant_ecrit=non
```

Égal à l'attendu. `binaryMode` absent.

### 2.2 Moyens de restauration avant écriture (07:16:58 UTC) [V]

`GO_PUB_R1_R01` (et `R1_E01`, `R2_E01`, `R2_R01`) sans marqueur de consommation ; mode `restaurer` présent dans `appels_publier_commun.ps1` (lu), empreintes conformes ; dossier `C:\NILS\apports\APPELS\sauvegardes` présent et listé ; processus concurrents : 0.

### 2.3 Publication : `& $p -Mode ecrire -Cible ahNoCB9QJL9cEMRG -GoRef GO_PUB_R1_E01 -EtatAttendu 51ae53dce62b23bea566707511b1a77e1849f8d1e7a200753dabc340b87a3667`, code 0 [V]

```
reglages : PUT, statut HTTP 200.
publication : statut HTTP 200.
apres : ahNoCB9QJL9cEMRG publie=oui brouillon_differe=non callerPolicy=workflowsFromAList callerIds=QsgMYbHgIoSNeYG2 etat=b0a29afb7c4ddf6b73ea3c605a105c48537330ae33d4d5e0e45b06cc77ea1acb
apres : succes=none erreur=none manuelles=false progression=false connecteur=false cles_reglages=executionOrder,callerPolicy,callerIds,availableInMCP,saveDataSuccessExecution,saveDataErrorExecution,saveManualExecutions,saveExecutionProgress autres_cles=0
PUBLICATION CONFIRMEE : noeuds inchanges ; appelant unique, conservation coupee, connecteur coupe.
```

Voie normale du §4 : toutes les lignes attendues. Aucun réglage ajouté par l'instance au-delà de ceux envoyés.

### 2.4 Sauvegarde et restauration prête (non exécutée)

- `C:\NILS\apports\APPELS\sauvegardes\publication_20261203T071706589Z_ahNoCB9QJL9cEMRG_GO_PUB_R1_E01_ecriture.json`
- SHA-256 recalculé, égal à celui rendu : `2b86a975653cd4161b2650f741ef1cf2e38a4b356362240d663ef37235cd5a17`

```powershell
$p = 'C:\NILS\nils-engine\outils\appels_publier.ps1'
& $p -Cible ahNoCB9QJL9cEMRG   # relever l'état (attendu si inchangé : b0a29afb...ea1acb)
& $p -Mode restaurer -Cible ahNoCB9QJL9cEMRG -GoRef GO_PUB_R1_R01 -EtatAttendu b0a29afb7c4ddf6b73ea3c605a105c48537330ae33d4d5e0e45b06cc77ea1acb -Sauvegarde publication_20261203T071706589Z_ahNoCB9QJL9cEMRG_GO_PUB_R1_E01_ecriture.json -EmpreinteSauvegarde 2b86a975653cd4161b2650f741ef1cf2e38a4b356362240d663ef37235cd5a17
```

Si l'état relu diffère de la valeur ci-dessus, c'est la valeur relue qui va dans `-EtatAttendu`. Limite connue (D-177) : le retour peut n'être que partiel (code 4 : non publiées, restrictions conservées, connecteur revenu à `true`).

## 3. Étapes 4 et 5 : mémoire `sTxAGrW9Zt5mpnQn`

### 3.1 Lecture : `& $p -Cible sTxAGrW9Zt5mpnQn`, code 0 [V]

```
sTxAGrW9Zt5mpnQn publie=non brouillon_differe=sans_objet callerPolicy=workflowsFromAList callerIds=QsgMYbHgIoSNeYG2 etat=abf49d359581b054d6954c81fec9599ff21ccbd3b77865c0461f145fedcf9aeb
succes=none erreur=none manuelles=false progression=false connecteur=true cles_reglages=executionOrder,callerPolicy,callerIds,availableInMCP,saveDataSuccessExecution,saveDataErrorExecution,saveManualExecutions,saveExecutionProgress,executionTimeout autres_cles=0
conditions_non_remplies=aucune
lancement_ayant_ecrit=non
```

Égal à l'attendu. Condition du §3.3 : satisfaite par D-177 et D-178.

### 3.2 Moyens de restauration avant écriture (07:17:24 UTC) [V]

`GO_PUB_R2_R01` et `GO_PUB_R2_E01` sans marqueur ; `GO_PUB_R1_R01` toujours libre ; mode `restaurer` présent, empreintes conformes ; dossier de sauvegarde présent, les deux sauvegardes existantes relues avec leurs empreintes attendues ; processus concurrents : 0.

### 3.3 Publication : `& $p -Mode ecrire -Cible sTxAGrW9Zt5mpnQn -GoRef GO_PUB_R2_E01 -EtatAttendu abf49d359581b054d6954c81fec9599ff21ccbd3b77865c0461f145fedcf9aeb`, code 0 [V]

```
publication : statut HTTP 200.
apres : sTxAGrW9Zt5mpnQn publie=oui brouillon_differe=non callerPolicy=workflowsFromAList callerIds=QsgMYbHgIoSNeYG2 etat=6236dcdfa43532f2037611e81576098a573d0226089400ddaefeb4544b1d928e
apres : succes=none erreur=none manuelles=false progression=false connecteur=true cles_reglages=executionOrder,callerPolicy,callerIds,availableInMCP,saveDataSuccessExecution,saveDataErrorExecution,saveManualExecutions,saveExecutionProgress,executionTimeout autres_cles=0
PUBLICATION CONFIRMEE : noeuds inchanges ; reglages et appelants inchanges.
```

`connecteur=true` inchangé : prévu (aucun `PUT` sur cette cible ; risque accepté, D-178).

### 3.4 Sauvegarde et restauration prête (non exécutée)

- `C:\NILS\apports\APPELS\sauvegardes\publication_20261203T071731492Z_sTxAGrW9Zt5mpnQn_GO_PUB_R2_E01_ecriture.json`
- SHA-256 recalculé, égal à celui rendu : `1185940553fde0fbb69b6567465d17d09ccbf8c9b663dc7ba787a8eb3951eed6`

```powershell
$p = 'C:\NILS\nils-engine\outils\appels_publier.ps1'
& $p -Cible sTxAGrW9Zt5mpnQn   # relever l'état (attendu si inchangé : 6236dcdf...d928e)
& $p -Mode restaurer -Cible sTxAGrW9Zt5mpnQn -GoRef GO_PUB_R2_R01 -EtatAttendu 6236dcdfa43532f2037611e81576098a573d0226089400ddaefeb4544b1d928e -Sauvegarde publication_20261203T071731492Z_sTxAGrW9Zt5mpnQn_GO_PUB_R2_E01_ecriture.json -EmpreinteSauvegarde 1185940553fde0fbb69b6567465d17d09ccbf8c9b663dc7ba787a8eb3951eed6
```

Mémoire : la restauration est une dépublication seule.

## 4. État final (07:17:42 UTC) [V]

| Workflow | État | Source |
|---|---|---|
| `ahNoCB9QJL9cEMRG` fiches | **publié**, appelant `QsgMYbHgIoSNeYG2` seul, conservation coupée, connecteur coupé | relecture de l'outil après publication |
| `sTxAGrW9Zt5mpnQn` mémoire | **publié**, appelant `QsgMYbHgIoSNeYG2` seul, conservation coupée, connecteur `true` | idem |
| `QsgMYbHgIoSNeYG2` « Appels » | non touché dans ce mandat ; état de V2-EXEC [NV à cette heure] | |
| `4U4zWJNCNq1GNvk3`, `7DOJzipKe6FNqAPJ`, `YyaAmB39959DcXtH`, `fgMUFyq8iDMgbmjS`, `tldnCqO3wxXzB1Nx` | tous inactifs | `lister` final, code 0 |

- `git diff --quiet main -- outils` : code 0 ; tête `1ea8ffa`.
- Marqueurs : `GO_APPELS_D162_E01`, `GO_PUB_R1_E01`, `GO_PUB_R2_E01` consommés ; `publication_<cible>.ecrit` pour les deux cibles. `GO_PUB_R1_R01`, `GO_PUB_R2_R01` : non consommés.
- Journal `C:\NILS\journaux\appels\appels_journal.jsonl` : SHA-256 `9f7a67d1dc110c71569a34b01a5e9a8b4f36669998b830e431beb48bb067f22c` (contenu non ouvert). Contenu des sauvegardes non ouvert.

## 5. Suite

- Aucun cas du §5.3 constaté : aucune restauration.
- Contrôle après coup de SECURITY (console, journal, sauvegardes) avant tout premier tour (§5.4, §6). Les tours ne sont pas dans ce GO.
- Tout nouveau `ecrire` sur ces deux cibles revient à Kris (`-RelanceKris`).
- Effet réel de la publication à l'appel (tour) : [NV].
