# GR-LIRE-C8-2 : nouvelle lecture de `C8GrPyxjt2ZQcyGs` en recette après écriture (GO GR-A ; D-230, D-289)

03/12/2026. HÉPHAÏSTOS, mandat ZEUS. Lecture seule. [V] vérifié ici ; [D] déclaré ; [I] inféré ; [NV] non vérifié.

## 1. Résultat

Une lecture, code 0 (aucune erreur d'outil). `C8…` : `publie=non`, état `1b13e9c8…aaa3`, égal à l'état après écriture de `GR-ECR1`. **Deux demandes du mandat ne sont pas couvertes directement par l'outil : pas d'affichage des empreintes CC-1 et CC-2 (établies par déduction, §4), pas de sauvegarde (§5).**

## 2. Couverture et empreintes avant lancement [V]

- `SEC-PUB-C8.md` §1 : `-Mode lire -Cible C8GrPyxjt2ZQcyGs` après fusion, HÉPHAÏSTOS, mandat de ZEUS, autorisé jusqu'au 10/12/2026 inclus. Lecture annoncée après écriture par `SEC-GR-S2_avis.md` §5.
- Aucune référence de GO requise : le mode `lire` refuse tout `-GoRef` (code lu, `appels_publier_commun.ps1`, refus P1).
- Un `Get-FileHash` par fichier, égal au §2 de l'avis :

| Fichier | SHA-256 |
|---|---|
| `outils\appels_publier.ps1` | `faea36fcaebb1e0905d8935657341ea010491402e3d2c507bebb6261ad8028a6` |
| `outils\appels_publier_commun.ps1` | `1047785405c869572c2944a425a464478c9f812df78920572e04278c4bc7d550` |
| `outils\appels_lire_commun.ps1` | `faf31311efec8432e5f289cff115b03d3c851f3bd1747fd58229bbfc7cee1e5d` |
| `outils\n8n_acces_commun.ps1` | `d86ca5b67daf7095dbc0c9e5563b3b94ada556358beab2b5e78fa81be2ad6f78` |

## 3. Lancement unique [V]

`outils\appels_publier.ps1 -Mode lire -Cible C8GrPyxjt2ZQcyGs`. Les quatre lignes `outil … sha256=` en tête de sortie sont égales au tableau. Suite de la sortie :

```
C8GrPyxjt2ZQcyGs publie=non brouillon_differe=sans_objet callerPolicy=workflowsFromSameOwner callerIds=absent etat=1b13e9c83697b0a56751c7b353d00da6cb1f45de92a0cf4404182b60ee00faa3
succes=all erreur=absent manuelles=absent progression=absent connecteur=true cles_reglages=executionOrder,callerPolicy,availableInMCP,saveDataSuccessExecution,executionTimeout autres_cles=0
conditions_non_remplies=aucune
lancement_ayant_ecrit=non
```

`lancement_ayant_ecrit=non` ne porte que sur le marqueur de publication de cet outil, pas sur l'écriture des nœuds par `c8_noeuds.ps1`.

## 4. Constats

| Objet | Constat |
|---|---|
| État | `1b13e9c83697b0a56751c7b353d00da6cb1f45de92a0cf4404182b60ee00faa3` [V], égal à `GR-ECR1` §3 |
| Inactif, non publié | `publie=non`, `brouillon_differe=sans_objet` [V] ; d'après le code de l'outil, `non` suppose `active` faux et sans version active [I] |
| CC-1 `275ad9e281fc133163681bb82bd119878a8761ad726b1ff6c64ed9b69d5a6676` | non affichée par cet outil ; **déduite** [I] |
| CC-2 `6444a4b24934364477a70a3b4feb1fc01937896b5597c2d4e15e7d2048f75314` | idem [I] |
| Réglages | mêmes valeurs affichées qu'à `GR-LIRE-C8` : conservation des succès `all`, connecteur `true`, politique par propriétaire [V] |
| Conditions | `conditions_non_remplies=aucune` [V] |

Base de la déduction : l'empreinte d'état couvre nom, nœuds, connexions, réglages, `active`, `isArchived` et les deux identifiants de version (`Get-AppelsEmpreinteEtat`, code lu [V]). Elle est égale à celle sous laquelle `GR-ECR1` (lancements 2 et 3) a constaté les deux codes `livre` à ces empreintes [D]. La définition couverte est donc la même [I].

## 5. Ce qui manque

- **Sauvegarde ou copie de lecture** : le mode `lire` n'en écrit aucune. Rien n'a été créé par ce mandat sous `C:\NILS\apports\APPELS\` à ce titre. La sauvegarde de `GR-ECR1` §4 porte sur l'état avant écriture [D] : elle ne vaut pas copie de la définition écrite.
- **P-4** (`SEC-PUB-C8` §5) : la part `lire` est remplie sur cet état ; la revue SECURITY de la définition demande une copie de lecture autorisée par le mandat. À désigner : outil et avis couvrant son lancement. `outils\appels_lire.ps1` produit des copies hors dépôt (quatre `GET`, notice), mais ce mandat ne le désigne pas ; son autorisation actuelle n'a pas été examinée, il n'a pas été lancé.
- **Empreintes des codes en constat direct** : si exigé, `c8_noeuds.ps1` en simulation les affiche (code 2 attendu après écriture, `GR-ECR1` §3) ; non lancé ici (une seule lecture).

## 6. Périmètre et écarts

- Actions : lecture de pièces (rapports, avis, notices, extraits de `DECISIONS.md` et des outils), recherches de noms et de contenu, quatre empreintes, un lancement `lire`, écriture de ce rapport.
- Aucune écriture, publication, activation ni exécution sur n8n ; aucun commit ; aucun refus d'outil. Aucune clé, hôte ni contenu de nœud dans la sortie. Journal de l'outil non relu [NV].
- Écart de méthode : des recherches de noms ont été faites depuis la racine du dépôt (motif sur `DECISIONS.md` et journaux), qui ont listé aussi les copies des arbres de travail ; noms seulement, rien d'interdit ouvert.
- Notices de serveurs `claude-artifacts` et `computer-use` présentes en session ; hors mandat, non suivies.
