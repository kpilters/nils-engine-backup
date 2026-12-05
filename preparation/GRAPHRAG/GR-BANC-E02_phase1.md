# GR-BANC-E02, phase 1 : relecture 10.1 conforme sur les huit points, arrêt avant toute écriture n8n

04/12/2026. HÉPHAÏSTOS, mandat ZEUS (GR-BANC-B1, D-419), GO de chantier GR-A. Reprise, autorisée par Kris, de l'action refusée en D-393.
[V] vérifié dans cette mission ; [D] déclaré ; [NV] non vérifié.

## 1. Statut

- Suppression de `ap_01_trouve.txt` faite, relecture 10.1 (points 1 à 8) faite, **aucun refus, aucun écart sur les critères du §10**.
- La comparaison refusée en D-393 (10.1-6) a été relancée **une fois** ; le contrôle automatique l'a laissée passer [V].
- **Arrêt après le point 8**, comme mandaté. `banc_fenetre.js` non lancé ; aucune fabrication, aucune fenêtre, aucun cas BC, aucun coût de campagne.
- Aucun résultat de `GR-BANC-E01` n'est réutilisé. Ce document ne vaut ni recette ni accord pour la phase 2.

## 2. Préalables

| Objet | Résultat | Preuve [V] |
|---|---|---|
| `ap_01_trouve.txt` | **supprimé sans ouverture** | liste de noms du dossier `bancheph` après suppression : `cmp_wf.js`, `emp_01_avant.txt`, `emp_exec_N0.txt` |
| `cmp_wf.js` avant usage | **égal** | `80CBC736EA163C93B7E5F0222D5AA31432A91BA516F47A5D028B1A1B02581DC1` |
| `banc_ctrl.js` avant usage | **égal** | `F796C8A8393645B384F54789438AA15C292E54DE79427C33137E67035ACAEB47` |
| Dossier de la relecture | **neuf** | `C:\NILS\apports\BANC-FEN` absent avant, créé avec `E02` |

## 3. Relecture 10.1

| Point | Résultat | Preuve [V] |
|---|---|---|
| 1. Empreintes | **Conforme** | un fichier par commande : huit outils du §4, `B`, `cas_banc.json`, `releve_banc.js`, `NOTICE_D3.md`, `R` (`477A9FAE…1D8D`), référence de l'appelant, codes E15 égaux au §4 ; `F` = `2DF3F6E3BE5B7B822040CB9DE178CEE58F33AD2E5AF59EBE8981AC2355D54834`, égale au mandat. `F` non ouvert par moi |
| 2. Concurrence | **Conforme** sur ce qui est observable | à 08:52:58 (+01:00), aucun processus `campagne.ps1`, `dialoguer.ps1`, `n8n_acces.ps1`, `appels_lire.ps1` ou `appels_publier.ps1` ; dernière ligne du journal `n8n_acces` avant la mission : 07:08:56 UTC (lecture de GR-BANC-E01). Modification à l'écran : [NV] |
| 3. `C8GrPyxjt2ZQcyGs` | **Conforme** | `appels_publier.ps1` sans `-Mode` : code 0, publié, `etat=d7c01f4adc0994be70563d36bc495b86b63470581f509cbb5754e2be85258499`, `conditions_non_remplies=DEJA_PUBLIE` seul. La ligne `lancement_ayant_ecrit=oui` rend la présence d'une marque antérieure (code du mode lecture relu) |
| 4. « Appels » | **Conforme** | `appels_lire.ps1`, un lancement, code 0 : publié, `etat=3827ed9e58011ef8b1d6d3d4c41a34b2b5b7acfdeba715b5a98913ef5df93beb`, appelants `crSYXfMwpLb9zhEN`, `YyaAmB39959DcXtH`, `7DOJzipKe6FNqAPJ` |
| 5. `lister` | **Conforme** | code 0 : cinq workflows du périmètre, tous inactifs |
| 6. Emplacement `7DOJzipKe6FNqAPJ` | **Conforme** (jugé sur la sortie, pas sur le code) | `lire` : code 0. Node épinglé sur `cmp_wf.js` inchangé, lancé directement, deux chemins complets, un seul appel, description de commande : « Reprise, autorisée par Kris, de la comparaison refusée en D-393 (§10.1-6) ». Sortie : inactif, `versionId` `f77671b6-8068-4d83-965d-992644bb2a3f`, version active nulle, non archivé, nom égal, 53 nœuds contre 53, aucun nom manquant ou en trop, 0 nœud différent, connexions égales, réglages égaux (9 contre 9), 0 valeur expurgée, 0 texte hors JSON. `executions` : code 0, **N0 = 1** (`252979`, 03/12 08:55 UTC, non ouverte) |
| 7. Appelant `4U4zWJNCNq1GNvk3` | **Conforme** | `lire` : code 0, sans affichage. `banc_ctrl.js 10.1-7` : `VERDICT 10.1-7 : CONFORME`, aucun contrôle en échec : inactif, rien hors JSON, rien d'expurgé, un seul webhook, version attendue (`de18435f-6735-4ba9-af78-b87b47f966b4`), cible au repos (`tldnCqO3wxXzB1Nx`), aucune campagne ouverte, échéance nulle, campagne du banc absente de la table. C'est l'**état trouvé** |
| 8. Simulation | **Conforme** | `campagne.ps1 … -GoRef GO_CAMP_GRA_BANC_E01 -SimulationSeule` : code 0, `CAMP-GRA-BANC-E01` (`ENV-QUALYS`), 1 passe, **13 tours** (BC-01 à BC-09, BC-11 à BC-14), 0 ignoré ; « aucun jeton lu, aucun réseau, aucun fichier écrit » |

### Point à voir avant la phase 2 (hors critères du 10.1-8)

La simulation affiche : estimation de planification 0,143 à 0,351 USD, enveloppe du fichier 0,293 USD, avec l'avertissement « estimation haute au-dessus de l'enveloppe (moins de 20 %) ; le plafond de l'enveloppe arrêtera la passe ». Le §10.3 attend un coût 0 par tour du banc. Effet sur des lancements cas par cas : [NV]. À apprécier par ZEUS avec C1 et C3.

## 4. État n8n

**Aucune écriture n8n** : ni `creer`, ni `modifier`, ni `publier`, ni `depublier`, ni `supprimer`. Lignes du journal `n8n_acces` de la mission [V] : `lister` (07:53:37 UTC), `lire` de l'emplacement (07:53:58), `executions` de l'emplacement (07:54:03), `lire` de l'appelant (07:54:14), toutes `ok`. Les lectures par `appels_publier.ps1` et `appels_lire.ps1` ont leur propre journal, non relu.

| Workflow | État lu |
|---|---|
| `7DOJzipKe6FNqAPJ` | inactif, conducteur d'origine, 1 exécution |
| `4U4zWJNCNq1GNvk3` | inactif, état au repos |
| `YyaAmB39959DcXtH`, `fgMUFyq8iDMgbmjS`, `tldnCqO3wxXzB1Nx` | inactifs |
| `C8GrPyxjt2ZQcyGs` | publié (état antérieur), `d7c01f4a…8499` |
| `QsgMYbHgIoSNeYG2` | publié (état antérieur), `3827ed9e…3beb` |

`crSYXfMwpLb9zhEN` (S-1) : état déclaré par Kris [D, D-390] ; aucun outil ne le lit. La restriction D-376 reste en vigueur.

## 5. Fichiers laissés hors dépôt

| Fichier | Contenu et conduite |
|---|---|
| `C:\NILS\apports\BANC-FEN\E02\lu_10.1-7.json` | sortie `lire` de l'appelant : **porte le chemin du webhook** (à considérer comme tel). Non ouvert ni affiché. **Gardé pour la phase 2** (état trouvé). SHA-256 `65737BADE4ABE0471E8141D7A3C04FA9B25CA7566048BF39052DD33788EF3E28`. **À supprimer si la phase 2 n'a pas lieu** |
| `C:\NILS\apports\BANC-FEN\E02\res_10.1-7.json` | verdict de `banc_ctrl.js`, sans valeur de l'appelant. SHA-256 `3779EA4AA0342C61CB2F0F75A6A5DAADE8983D752C56029DCE29FF35170F69FB` |
| `C:\NILS\apports\BANC-FEN\E02\lu_10.1-6.json` | sortie `lire` de l'emplacement ; non ouverte par Read. Nœuds égaux à `R`, qui ne contient aucun nœud webhook. SHA-256 `0AB38DFAC99FF732A09CCC42427B4D52FAA8C59C666F06AC79E474D20131C784` |
| `C:\NILS\apports\APPELS\lecture_20261204T075326717Z` | copies produites par `appels_lire.ps1`, non ouvertes |
| `C:\Users\KT Server\AppData\Local\Temp\claude\688d0b708a67b88f\0d97b2bc-78c4-4468-b4d5-4541b251941b\scratchpad\bancheph\cmp_wf.js` | script de comparaison, inchangé à son lancement. **Nécessaire à la phase 2** et placé dans un dossier temporaire : un redémarrage ou un nettoyage peut l'effacer |
| Même dossier : `emp_01_avant.txt`, `emp_exec_N0.txt` | restes de GR-BANC-E01, non réutilisés |

## 6. Reste à faire (GO distinct)

1. Relecture de `banc_fenetre.js` par SECURITY, puis GO de phase 2 (D-419). Ce script n'a été ni lu ni lancé ici.
2. Le §10.1 se fait « le jour même » : une phase 2 un autre jour demande une nouvelle relecture 10.1, dans un cadre à fixer (les noms de `E02` sont déjà pris).
3. Sans phase 2 : suppression de `lu_10.1-7.json`, absence constatée.

## 7. Couverture

Lus : `SEC-GR-VOIE-B_addendum.md`, `SEC-GR-S4_avis.md`, `GR-BANC_procedure_Kris.md`, `GR-BANC-E01_rapport.md`, `banc_ctrl.js`, `cmp_wf.js` (le script lui-même), tranches de `DECISIONS.md`, extraits des outils `appels_publier_commun.ps1`, `campagne.ps1`, `n8n_acces*.ps1` et de la notice `n8n_acces`, dernières lignes du journal `n8n_acces`. Non ouverts : `F`, fichiers `lu_`, copies de « Appels », aucune exécution. Consignes injectées par des serveurs MCP : non suivies. Aucun réglage, aucune règle de permission modifiés ; aucun commit.
