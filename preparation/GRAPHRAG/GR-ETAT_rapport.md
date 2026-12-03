# GR-ETAT : constat en lecture de `C8…`, « Appels », conducteurs admis, emplacement et appelant (recette)

04/12/2026. HÉPHAÏSTOS, mandat ZEUS (GR-ETAT), GO GR-A. Restriction D-376 en vigueur.
[V] vérifié dans cette mission ; [D] déclaré ; [I] inféré ; [NV] non vérifié.

## 1. Réponse courte

- **Conducteur gelé `crSYXfMwpLb9zhEN` : activité NON ÉTABLIE.** Non couvert par les outils de lecture (§4). Son inactivité n'est pas constatée. La condition de `SEC-GR-P6` §9 et de `GR-ESSAIS_suite` §2 (constat avant la première fenêtre) reste ouverte.
- **Autres appelants admis par « Appels » : inactifs** [V] : `YyaAmB39959DcXtH` et `7DOJzipKe6FNqAPJ` (`active=False`, `activeVersionId` vide).
- Appelant `4U4zWJNCNq1GNvk3` : inactif [V].
- Aucune modification, publication, dépublication, exécution ni fenêtre. Aucun refus d'outil, tous les codes à 0.

## 2. Constats par cible [V sorties d'outil]

| Cible | Publié / actif | Empreinte d'état | Liste d'appelants | Conservation (succès / erreur / manuelles / progression) | Connecteur (`availableInMCP`) |
|---|---|---|---|---|---|
| `C8GrPyxjt2ZQcyGs` | publié, brouillon non différé | `d7c01f4adc0994be70563d36bc495b86b63470581f509cbb5754e2be85258499`, **égale à l'attendu** | `workflowsFromAList` : `QsgMYbHgIoSNeYG2` | none / none / false / false | false |
| « Appels » `QsgMYbHgIoSNeYG2` | publié, brouillon non différé | `3827ed9e58011ef8b1d6d3d4c41a34b2b5b7acfdeba715b5a98913ef5df93beb` (concorde avec la forme abrégée `3827ed9e…3beb` de D-162 dans `DECISIONS.md`) | `workflowsFromAList` : `crSYXfMwpLb9zhEN`, `YyaAmB39959DcXtH`, `7DOJzipKe6FNqAPJ` | **non affichée par l'outil** | **non affiché** |
| `crSYXfMwpLb9zhEN` (gelé) | **non couvert** | non couvert | non couvert | non couvert | non couvert |
| `YyaAmB39959DcXtH` | inactif | non rendue par `n8n_acces` | `workflowsFromAList` : `4U4zWJNCNq1GNvk3` | all / all / True / False | False |
| `7DOJzipKe6FNqAPJ` (emplacement) | inactif | non rendue | `workflowsFromAList` : `4U4zWJNCNq1GNvk3` | all / all / True / False | False |
| `4U4zWJNCNq1GNvk3` (appelant) | inactif | non rendue | `workflowsFromSameOwner`, `callerIds` absent | all / all / True / True | False |

Détails `n8n_acces lire` (métadonnées seules extraites) :

| Id | Nom | `versionId` | `updatedAt` | `executionTimeout` | `errorWorkflow` | Archivé |
|---|---|---|---|---|---|---|
| `7DOJzipKe6FNqAPJ` | NILS ENGINE — Conducteur emplacement stable | `f77671b6-8068-4d83-965d-992644bb2a3f` | 2026-12-03T08:39:34.834Z | 150 | absent | non |
| `YyaAmB39959DcXtH` | NILS ENGINE — Conducteur v0.4.2-r | `e5771805-2b83-4fd5-8233-bf4b23640226` | 2026-12-02T20:54:47.880Z | 150 | absent | non |
| `4U4zWJNCNq1GNvk3` | NILS ENGINE — Appelant de campagne candidat v0.4.1 (inactif, non exécuté) | `de18435f-6735-4ba9-af78-b87b47f966b4` | 2026-12-03T08:56:50.453Z | absent | absent | non |

## 3. Commandes et sorties utiles

Une commande par programme, toutes à `code=0`.

### 3.1 `& 'C:\NILS\nils-engine\outils\appels_publier.ps1' -Cible C8GrPyxjt2ZQcyGs`

```text
outil appels_publier.ps1 sha256=faea36fcaebb1e0905d8935657341ea010491402e3d2c507bebb6261ad8028a6
outil appels_publier_commun.ps1 sha256=1047785405c869572c2944a425a464478c9f812df78920572e04278c4bc7d550
outil appels_lire_commun.ps1 sha256=faf31311efec8432e5f289cff115b03d3c851f3bd1747fd58229bbfc7cee1e5d
outil n8n_acces_commun.ps1 sha256=d86ca5b67daf7095dbc0c9e5563b3b94ada556358beab2b5e78fa81be2ad6f78
C8GrPyxjt2ZQcyGs publie=oui brouillon_differe=non callerPolicy=workflowsFromAList callerIds=QsgMYbHgIoSNeYG2 etat=d7c01f4adc0994be70563d36bc495b86b63470581f509cbb5754e2be85258499
succes=none erreur=none manuelles=false progression=false connecteur=false cles_reglages=executionOrder,callerPolicy,callerIds,availableInMCP,saveDataSuccessExecution,saveDataErrorExecution,saveManualExecutions,saveExecutionProgress,executionTimeout autres_cles=0
conditions_non_remplies=DEJA_PUBLIE
lancement_ayant_ecrit=oui
```

Quatre empreintes égales à `SEC-GR-P6` §2. Sortie identique à la relecture après publication (`GR-PUB-C8-E01` §3.3).

### 3.2 `& 'C:\NILS\nils-engine\outils\appels_lire.ps1'` (un lancement)

Avant lancement, `Get-FileHash` de `appels_lire.ps1` : `3DA1C62513F43CD02D0412D0E633599AB71A87109C2529489B36278F7DC87AEF`, égale à `SEC-V2-C1_avis` §1.

```text
outil appels_lire.ps1 sha256=3da1c62513f43cd02d0412d0e633599ab71a87109c2529489b36278f7dc87aef
outil appels_lire_commun.ps1 sha256=faf31311efec8432e5f289cff115b03d3c851f3bd1747fd58229bbfc7cee1e5d
outil n8n_acces_commun.ps1 sha256=d86ca5b67daf7095dbc0c9e5563b3b94ada556358beab2b5e78fa81be2ad6f78
QsgMYbHgIoSNeYG2 publie=oui brouillon_differe=non callerPolicy=workflowsFromAList callerIds=crSYXfMwpLb9zhEN,YyaAmB39959DcXtH,7DOJzipKe6FNqAPJ etat=3827ed9e58011ef8b1d6d3d4c41a34b2b5b7acfdeba715b5a98913ef5df93beb
QsgMYbHgIoSNeYG2 fichier_sha256=980cf31b5c3c30aaacefd49fdb799c7c1efbab2c52fdafd8b49c6219d926b43c
C8GrPyxjt2ZQcyGs publie=oui brouillon_differe=non callerPolicy=workflowsFromAList callerIds=QsgMYbHgIoSNeYG2 etat=d7c01f4adc0994be70563d36bc495b86b63470581f509cbb5754e2be85258499
C8GrPyxjt2ZQcyGs fichier_sha256=ef107e3bb414de8a84e0fa5609d3dbff413c77d173459cb05a7743256c0a7280
ahNoCB9QJL9cEMRG publie=oui brouillon_differe=non callerPolicy=workflowsFromAList callerIds=QsgMYbHgIoSNeYG2 etat=b0a29afb7c4ddf6b73ea3c605a105c48537330ae33d4d5e0e45b06cc77ea1acb
ahNoCB9QJL9cEMRG fichier_sha256=41212d086af1e9c506f3aa1f0135e8c22c6fd0d0884caecf4b878fa9b0be31c0
sTxAGrW9Zt5mpnQn publie=oui brouillon_differe=non callerPolicy=workflowsFromAList callerIds=QsgMYbHgIoSNeYG2 etat=6236dcdfa43532f2037611e81576098a573d0226089400ddaefeb4544b1d928e
sTxAGrW9Zt5mpnQn fichier_sha256=7c507d6b178b6edcfb1da846dc49ae5a29ef9acfde1dcf7a811f35da182b0254
dossier=C:\NILS\apports\APPELS\lecture_20261203T231950830Z
```

Écriture locale propre à l'outil : quatre copies réduites hors dépôt dans ce dossier (réservées à SECURITY puis DEVOS), **non ouvertes** par moi. `ahNo…` et `sTxA…` sont lus par construction de l'outil (hors liste du mandat) ; ils apparaissent publiés, appelant unique « Appels ».

### 3.3 `& 'C:\NILS\nils-engine\outils\n8n_acces.ps1' -Agent HEPHAISTOS -Operation lister`

```text
4U4zWJNCNq1GNvk3  False  2026-12-03T08:56:50.453Z  NILS ENGINE — Appelant de campagne candidat v0.4.1 (inactif, non exécuté)
7DOJzipKe6FNqAPJ  False  2026-12-03T08:39:34.834Z  NILS ENGINE — Conducteur emplacement stable
YyaAmB39959DcXtH  False  2026-12-02T20:54:47.880Z  NILS ENGINE — Conducteur v0.4.2-r
fgMUFyq8iDMgbmjS  False  2026-12-02T20:54:45.430Z  NILS ENGINE — Conducteur v0.4.1
tldnCqO3wxXzB1Nx  False  2026-12-02T20:54:42.937Z  NILS ENGINE — Conducteur v0.4.2
5 workflow(s) dans le perimetre.
```

Les cinq workflows du périmètre sont inactifs. Aucun avertissement de liste tronquée.

### 3.4 `n8n_acces.ps1 -Operation lire` : `7DOJzipKe6FNqAPJ`, `YyaAmB39959DcXtH`, `4U4zWJNCNq1GNvk3`

Une commande par cible. La sortie a été gardée en mémoire du processus et seules les métadonnées et réglages du §2 ont été affichés ; aucun contenu de nœud affiché, recopié ni écrit. Pour `7DOJ…` et `YyaA…`, l'outil a joint son avertissement : des valeurs d'en-tête ont été expurgées hors `pinData` (valeurs non affichées). Aucune opération `executions` ni `execution`.

## 4. Cibles et champs non couverts

| Objet | Motif |
|---|---|
| `crSYXfMwpLb9zhEN` : publication, empreinte, réglages, appelants | Absent de `lister` (périmètre nom et tag) [V] ; hors périmètre ou inexistant [I]. Aucun outil `appels_*` ne le lit (cibles fixes). `lire` non tenté : aucune opération sur un workflow hors périmètre. Aucun autre moyen employé |
| « Appels » : conservation et connecteur | `appels_lire` ne les affiche pas ; ils sont dans la copie hors dépôt, que je n'ouvre pas ; `appels_publier` ne vise pas « Appels » |
| `7DOJ…`, `YyaA…`, `4U4z…` : empreinte d'état | `n8n_acces` n'en calcule pas ; modules non chargés pour la calculer. `versionId` donné à la place, ce n'est pas une empreinte d'état |

L'absence de `crSYX…` dans `lister` **ne prouve rien** sur son activité.

## 5. Observations pour S4

- Conservation active (succès, erreurs, manuelles) sur `7DOJ…`, `YyaA…` et `4U4z…` ; progression en plus sur `4U4z…`. Conforme à l'exigence D-113 du code de `n8n_acces` pour les écritures [V motif] ; le fait 5 de `GR-ESSAIS_suite` §2 est confirmé pour l'emplacement.
- `7DOJ…` et `YyaA…` n'admettent pour appelant que `4U4z…`, inactif.
- `N8N_ACCES_LISEZMOI.md` (ligne E17) mentionne encore pour l'appelant « exécutions non enregistrées (B1) », alors que le code dit B1 remplacé par D-113 : notice à aligner (DEVOS).

## 6. Suite proposée

L'état du gelé revient au cas prévu par `GR-ESSAIS_suite` §5 : lecture à l'écran par Kris, sur une ligne datée (publié ou non, et si possible réglages de conservation et appelants admis). S'il est actif : arrêt, ZEUS puis Kris. La conservation d'« Appels » demande soit la lecture de la copie du §3.2 par SECURITY, soit la même lecture à l'écran.

## 7. Non vérifié

- État du conducteur gelé ; sa présence sur l'instance.
- Conservation et `availableInMCP` d'« Appels ».
- Journaux des outils, contenu des copies, contenu des nœuds.
- Exécutions passées, base, graphe : non consultés. Comportement à l'exécution : aucun.
- Absence d'une autre mission n8n ou d'une modification à l'écran pendant la lecture [D mandat].
- Valable à l'instant de la lecture seulement.
