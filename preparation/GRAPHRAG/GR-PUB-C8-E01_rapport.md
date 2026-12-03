# GR-PUB-C8-E01 : publication de `C8GrPyxjt2ZQcyGs` en recette

04/12/2026. HÉPHAÏSTOS, mandat ZEUS (GR-PUB). GO D-377, sous GO GR-A (O-5). Avis `SEC-GR-P6_avis.md`.
[V] vérifié dans cette mission ; [D] déclaré ; [NV] non vérifié.

## 1. Résultat

**Publication confirmée par l'outil et par la relecture** [V sortie d'outil]. Un seul lancement `-Mode ecrire`. Aucun arrêt, aucun écart avec les lignes attendues du §6. Aucun appel ni exécution de `C8GrPyxjt2ZQcyGs` ni d'un autre workflow lancé par moi. Aucune fenêtre.

| Objet | Valeur |
|---|---|
| Référence consommée | `GO_PUB_GRA_C8_E01` |
| État avant | `1b13e9c83697b0a56751c7b353d00da6cb1f45de92a0cf4404182b60ee00faa3` |
| Nouvel état | `d7c01f4adc0994be70563d36bc495b86b63470581f509cbb5754e2be85258499` |
| Sauvegarde | `publication_20261203T231626236Z_C8GrPyxjt2ZQcyGs_GO_PUB_GRA_C8_E01_ecriture.json` (sous `C:\NILS\apports\APPELS\sauvegardes\`) |
| SHA-256 de la sauvegarde (affiché par l'outil) | `ba5770fc55b9230760d991b81cafb4dd6e6f9c7c99545422780513318c9b2cc7` |

L'horodatage du nom de sauvegarde est en UTC (03/12 23:16Z).

## 2. Préalables constatés

Empreintes, une commande `Get-FileHash` par fichier, égales aux valeurs complètes du §2 de l'avis [V] :

| Fichier | SHA-256 |
|---|---|
| `outils\appels_publier.ps1` | `FAEA36FCAEBB1E0905D8935657341EA010491402E3D2C507BEBB6261AD8028A6` |
| `outils\appels_publier_commun.ps1` | `1047785405C869572C2944A425A464478C9F812DF78920572E04278C4BC7D550` |
| `outils\appels_lire_commun.ps1` | `FAF31311EFEC8432E5F289CFF115B03D3C851F3BD1747FD58229BBFC7CEE1E5D` |
| `outils\n8n_acces_commun.ps1` | `D86CA5B67DAF7095DBC0C9E5563B3B94ADA556358BEAB2B5E78FA81BE2AD6F78` |
| `preparation\GRAPHRAG\SEC-GR-P6_avis.md` | `66A32E72A64028423EE0DC9C3332C9FCE6BC3C46C441ED328F518314651D363A` |

- D-375, D-376 et D-377 présents dans `DECISIONS.md` (recherche de lignes) [V].
- Copie principale sur `main` [D ZEUS]. Absence d'autre mission, campagne, fenêtre, modification à l'écran ou geste SQL sur le graphe [D mandat ; NV].
- Date du mandat : 04/12/2026, avant l'échéance du 10/12.

## 3. Sorties telles que rendues

### 3.1 Relecture préalable

`& 'C:\NILS\nils-engine\outils\appels_publier.ps1' -Cible C8GrPyxjt2ZQcyGs`

```text
outil appels_publier.ps1 sha256=faea36fcaebb1e0905d8935657341ea010491402e3d2c507bebb6261ad8028a6
outil appels_publier_commun.ps1 sha256=1047785405c869572c2944a425a464478c9f812df78920572e04278c4bc7d550
outil appels_lire_commun.ps1 sha256=faf31311efec8432e5f289cff115b03d3c851f3bd1747fd58229bbfc7cee1e5d
outil n8n_acces_commun.ps1 sha256=d86ca5b67daf7095dbc0c9e5563b3b94ada556358beab2b5e78fa81be2ad6f78
C8GrPyxjt2ZQcyGs publie=non brouillon_differe=sans_objet callerPolicy=workflowsFromSameOwner callerIds=absent etat=1b13e9c83697b0a56751c7b353d00da6cb1f45de92a0cf4404182b60ee00faa3
succes=all erreur=absent manuelles=absent progression=absent connecteur=true cles_reglages=executionOrder,callerPolicy,availableInMCP,saveDataSuccessExecution,executionTimeout autres_cles=0
conditions_non_remplies=aucune
lancement_ayant_ecrit=non
```

### 3.2 Écriture (une fois)

`& 'C:\NILS\nils-engine\outils\appels_publier.ps1' -Mode ecrire -Cible C8GrPyxjt2ZQcyGs -GoRef GO_PUB_GRA_C8_E01 -EtatAttendu 1b13e9c83697b0a56751c7b353d00da6cb1f45de92a0cf4404182b60ee00faa3`

```text
outil appels_publier.ps1 sha256=faea36fcaebb1e0905d8935657341ea010491402e3d2c507bebb6261ad8028a6
outil appels_publier_commun.ps1 sha256=1047785405c869572c2944a425a464478c9f812df78920572e04278c4bc7d550
outil appels_lire_commun.ps1 sha256=faf31311efec8432e5f289cff115b03d3c851f3bd1747fd58229bbfc7cee1e5d
outil n8n_acces_commun.ps1 sha256=d86ca5b67daf7095dbc0c9e5563b3b94ada556358beab2b5e78fa81be2ad6f78
avant : C8GrPyxjt2ZQcyGs publie=non brouillon_differe=sans_objet callerPolicy=workflowsFromSameOwner callerIds=absent etat=1b13e9c83697b0a56751c7b353d00da6cb1f45de92a0cf4404182b60ee00faa3
avant : succes=all erreur=absent manuelles=absent progression=absent connecteur=true cles_reglages=executionOrder,callerPolicy,availableInMCP,saveDataSuccessExecution,executionTimeout autres_cles=0
sauvegarde=C:\NILS\apports\APPELS\sauvegardes\publication_20261203T231626236Z_C8GrPyxjt2ZQcyGs_GO_PUB_GRA_C8_E01_ecriture.json
sauvegarde_sha256=ba5770fc55b9230760d991b81cafb4dd6e6f9c7c99545422780513318c9b2cc7
reglages : PUT, statut HTTP 200.
publication : statut HTTP 200.
apres : C8GrPyxjt2ZQcyGs publie=oui brouillon_differe=non callerPolicy=workflowsFromAList callerIds=QsgMYbHgIoSNeYG2 etat=d7c01f4adc0994be70563d36bc495b86b63470581f509cbb5754e2be85258499
apres : succes=none erreur=none manuelles=false progression=false connecteur=false cles_reglages=executionOrder,callerPolicy,callerIds,availableInMCP,saveDataSuccessExecution,saveDataErrorExecution,saveManualExecutions,saveExecutionProgress,executionTimeout autres_cles=0
PUBLICATION CONFIRMEE : noeuds inchanges ; appelant unique, conservation coupee, connecteur coupe.
```

### 3.3 Relecture après publication

Même commande qu'au 3.1.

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

Codes de sortie : les trois commandes n'ont fait l'objet d'aucun signalement de code non nul ni d'erreur par l'outil PowerShell ; le code n'est pas imprimé séparément.

## 4. Restriction en vigueur depuis la publication (D-376)

Tant que B-e n'est pas levée, aucun conducteur admis par « Appels » n'est exécuté, publié ou utilisé, Kris compris, sauf avis écrit. Mandat seulement ; rien ne l'impose techniquement, d'après ce que j'ai lu.

## 5. Non vérifié

- Contenu des nœuds et de la sauvegarde : non ouverts. Empreinte de la sauvegarde non recalculée. « Noeuds inchanges » est le constat de l'outil.
- Journal autorisé du lancement : non lu.
- Comportement à l'exécution de `C8GrPyxjt2ZQcyGs` : aucun appel.
- Effet réel de `availableInMCP` faux et de la liste d'appelants ; contenu et rôle du credential PostgreSQL (seul le contrôle de l'outil par identifiant).
- Absence de `errorWorkflow` : non affichée comme telle ; la liste `cles_reglages` ne la contient pas et `autres_cles=0`.
- État actuel d'« Appels », de ses appelants (dont `crSYXfMwpLb9zhEN`), de l'emplacement et de l'appelant : non lus.
- État de la base et du graphe : non consulté.
- Retour arrière (`restaurer`) : non lancé, nouveau mandat nécessaire.
