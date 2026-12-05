# GR-BANC-E01 : fenêtre du banc non ouverte, arrêt sur refus du contrôle automatique

04/12/2026. HÉPHAÏSTOS, mandat ZEUS (GR-BANC), GO GR-A, `SEC-GR-S4_avis.md` §10.
[V] vérifié dans cette mission ; [D] déclaré ; [NV] non vérifié.

## 1. Statut

**ARRÊT pendant la relecture 10.1 (point 6).** Aucune ouverture, aucun tour, aucun cas BC lancé, aucune écriture n8n. Coût engagé par la mission : 0 (aucune campagne lancée) ; cumul `ENV-QUALYS` non relu.

## 2. Refus

- **Action refusée** : lancement local, par PowerShell, de Node épinglé sur un script neuf (`cmp_wf.js`) comparant la sortie de `lire` de l'emplacement `7DOJzipKe6FNqAPJ` au fichier `emplacement_7DOJzipKe6FNqAPJ_modifier.json`. Lecture et comparaison de deux fichiers locaux, sans réseau.
- **Motif affiché** : « Permission for this action was denied by the Claude Code auto mode classifier. Reason: [Unauthorized Access]. »
- **Suite** : action ni rejouée, ni reformulée, ni obtenue par un autre moyen (D-079, `SEC-GR-S4` §10.5). Aucune commande ni lecture après le refus ; seul ce rapport a été écrit. Retour 10.5 non exécuté : rien n'avait été ouvert.

## 3. Relecture 10.1

| Point | Résultat |
|---|---|
| 1. Empreintes | **Conforme** [V] : huit outils du §4, `B`, `cas_banc.json`, `releve_banc.js`, `NOTICE_D3.md`, `R`, référence de l'appelant, codes E15 égaux au §4 ; `F` = `2DF3F6E3BE5B7B822040CB9DE178CEE58F33AD2E5AF59EBE8981AC2355D54834`, égale au mandat. `F` non ouvert |
| 2. Concurrence | Aucun processus `campagne.ps1`, `dialoguer.ps1`, `n8n_acces.ps1` ou `appels_*` vu à 08:08 (+01:00) [V] ; dernière ligne du journal `n8n_acces` avant la mission : 03/12 23:20 UTC [V, huit dernières lignes]. Modification à l'écran : [NV] |
| 3. `C8GrPyxjt2ZQcyGs` | `appels_publier.ps1` sans `-Mode` : publié, `etat=d7c01f4adc0994be70563d36bc495b86b63470581f509cbb5754e2be85258499`, `DEJA_PUBLIE` seul [V]. Code de sortie non imprimé ; aucune erreur signalée par l'outil de commande |
| 4. « Appels » | `appels_lire.ps1`, un lancement, code 0 : publié, `etat=3827ed9e58011ef8b1d6d3d4c41a34b2b5b7acfdeba715b5a98913ef5df93beb`, appelants `crSYXfMwpLb9zhEN`, `YyaAmB39959DcXtH`, `7DOJzipKe6FNqAPJ` [V]. Copies dans `C:\NILS\apports\APPELS\lecture_20261204T070835597Z`, non ouvertes |
| 5. `lister` | Code 0 : les cinq workflows du périmètre inactifs [V] |
| 6. Emplacement | `lire` et `executions` : code 0. **N0 = 1** (exécution `252979`, 03/12 08:55 UTC, non ouverte) [V]. `updatedAt` rendu par `lister` : `2026-12-03T08:39:34.834Z`, égal à `GR-ETAT`. **`versionId`, nœuds, connexions et réglages contre `R` : NON VÉRIFIÉS** (refus) |
| 7. Appelant | `lire` : code 0, sortie gardée sans affichage. **`versionId`, cible, campagnes ouvertes, échéance : NON VÉRIFIÉS** |
| 8. Simulation de campagne | **Non exécutée** |

S-1 à S-3 : [D] D-388 à D-390. Aucune lecture de la mission ne montre `crSYXfMwpLb9zhEN` publié ; aucun outil ne le lit.

## 4. Ouverture, tours, fermeture

Ouverture 10.2 : non commencée. Tours 10.3 : aucun (tableau par cas sans objet ; BC-01 à BC-09 et BC-11 à BC-14 jamais lancés). Fermeture 10.5 : sans objet.

## 5. État final [V à la lecture des points 3 à 5 ; aucune écriture ensuite]

| Workflow | État |
|---|---|
| `7DOJzipKe6FNqAPJ` | inactif, non modifié par la mission |
| `4U4zWJNCNq1GNvk3` | inactif, non modifié, table des campagnes non touchée |
| `YyaAmB39959DcXtH`, `fgMUFyq8iDMgbmjS`, `tldnCqO3wxXzB1Nx` | inactifs |
| `C8GrPyxjt2ZQcyGs` | publié (état antérieur à la mission), `d7c01f4a…8499` |
| `QsgMYbHgIoSNeYG2` | publié (état antérieur), `3827ed9e…3beb` |

Rien n'a été publié ni ouvert par la mission. La restriction D-376 reste en vigueur.

## 6. Fichiers restés hors dépôt

Dossier `C:\Users\KT Server\AppData\Local\Temp\claude\688d0b708a67b88f\0d97b2bc-78c4-4468-b4d5-4541b251941b\scratchpad\bancheph` :

| Fichier | Contenu |
|---|---|
| `ap_01_trouve.txt` | sortie `lire` de l'appelant : **à considérer comme portant le chemin du webhook** (non affiché). **Non supprimé** (arrêt sur refus) : suppression à mandater |
| `emp_01_avant.txt` | sortie `lire` de l'emplacement (non affichée) |
| `emp_exec_N0.txt` | liste des exécutions (une ligne) |
| `cmp_wf.js` | script de comparaison, non exécuté |

Aucune sortie de campagne : rien à transmettre à QUALYS pour un verdict.

## 7. Reste à faire (aucune action sans nouvelle instruction)

1. ZEUS porte le refus à Kris, qui décide de la suite.
2. Supprimer `ap_01_trouve.txt` et constater son absence.
3. Si la fenêtre est reprise (au plus tard le 10/12) : relecture 10.1 à refaire le jour même.
