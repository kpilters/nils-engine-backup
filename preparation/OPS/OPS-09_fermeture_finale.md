# OPS-09 : fermeture finale après `CAMP-QR-01R`

- **Auteur** : HÉPHAÏSTOS. **Mandant** : ZEUS, GO 3 ; D-140, D-146. **Date** : 03/12/2026, vers 00:29 à 00:31 (+01:00).
- **Notation** : [V] vérifié (preuve) ; [D] déclaré (source) ; [NV] non vérifié.
- **Outils MCP** : aucun outil `mcp__` ne m'est proposé parmi les fonctions appelables (seules des notices de serveurs MCP sont dans le contexte ; aucune utilisée).
- Branche `main`, `HEAD` `5c52d36`, non changée ; rien commité. `git diff --quiet main -- outils preparation/K2` : code 0 [V].

## 1. Fermeture (OPS-08 §4) [V]

`CAMP-QR-01R` terminée [D mandat ZEUS]. Aucun processus `campagne.ps1` trouvé avant la fermeture.

| Heure (+01:00) | Opération | Cible | Résultat |
|---|---|---|---|
| 00:29:46 | `lister` | | actifs : appelant `4U4zWJNCNq1GNvk3` et v0.4.2 `tldnCqO3wxXzB1Nx` |
| 00:29:51 | `depublier` | appelant | code 0 |
| 00:29:56 | `depublier` | v0.4.2 | code 0 |
| 00:30:05 | `modifier` (fichier fermé, sha256 `e69ea92cc674f8a761592ae1d2f1b11d7c03a1ef30ef5f1429971f6b0c974ea2`) | appelant | code 0 |
| ensuite | `lire` puis comparaison | appelant | `CONFORME`, code 0 : 14 nœuds, 0 différent, connexions, réglages envoyés et nom égaux, inactif |
| 00:30:23 | `lister` | | **4 workflows, tous inactifs** |

- Relu : `conducteur_id` = v0.4.2 ; `campagnes_ouvertes: []` ; `ouvert_jusqu_au: null` ; plafonds `ENV-DEVOS` 10, `ENV-QUALYS` 15, `ENV-BENCH` 15, `ENV-KRIS` 10 ; `fenetre_requete_usd` 5 ; `availableInMCP` faux.
- Réglages rendus en plus de ceux envoyés : `binaryMode`, `timeSavedMode`, `callerPolicy` (`workflowsFromSameOwner`), `saveExecutionProgress` (comme OPS-07 §2).
- Aucun `supprimer` : les candidats v0.4.1 `fgMUFyq8iDMgbmjS`, v0.4.2 et v0.4.2-r `YyaAmB39959DcXtH` restent importés, inactifs.

## 2. C-E3 : fichiers portant le chemin [V]

Recherche en mémoire sur les 42 fichiers de `C:\NILS\campagnes\n8n_travail\` (chemin non affiché) : **cinq** le portaient, ceux prévus par OPS-08 §4. Supprimés ; aucun `appelant_*` restant.

`appelant_ferme_dlg.json`, `appelant_ferme_v042.json`, `appelant_fenetre_QR02R.json`, `appelant_fenetre_QR01R.json`, `appelant_relecture_ferme_finale.json`.

## 3. Tri des autres fichiers de travail [V]

32 fichiers sans le chemin supprimés :

- `cumul_*` (9), `sim_*` (5), `executions_*.txt` (4), `execution_essai_251377.json` (1) ;
- relectures `v041_avant_lot2`, `v041_avant_variante`, `v041_lu` (3) ; `v042_avant_essai`, `v042_avant_lot1`, `v042_avant_reserve`, `v042_avant_variante`, `v042_lu` (5) ; `v042r_avant_dlg`, `v042r_avant_lot3`, `v042r_avant_reserve`, `v042r_avant_variante`, `v042r_lu` (5).

Cinq fichiers conservés :

| Fichier | SHA-256 |
|---|---|
| `v041_apres_variante.json` | `96da5a9ac883b703de8bf86c9125c40fd16095eee410912a0b91e1fce539d748` |
| `v042_apres_variante.json` | `d18e669ca06e3c974d90c1d7ac93b4300d86d76c9fa2190bea1f037e049da58a` |
| `v042r_apres_variante.json` | `e9633d4da89d9056ffc53d78b5db38b5a7065894683177944c20561705fefc43` |
| `comparer_wf.ps1` | `fe5f8ea91d8a575eda7e8007b152a0aa6adcef63239290bae948788b5409dd71` |
| `generer_fenetre.ps1` | `6d47ce103daa40df693031b2602b6a5b9ebe930197787391a1c347e5170eb886` |

Les deux scripts sont gardés par choix : sans le chemin, hors dépôt, utiles à une éventuelle réouverture.

## 4. Conséquences et limites

- Les rapports antérieurs citent certains fichiers supprimés (par exemple OPS-03-04 : `cumul_*`, `v04*_avant_variante.json`) : ils ne sont plus revérifiables sur ces fichiers.
- Il n'y a plus de fichier fermé ni de fichier de fenêtre de l'appelant : une réouverture demandera un nouveau `lire` de l'appelant et de nouveaux fichiers de travail.
- Le processus `dialoguer.ps1` (PID 25504, démarré le 02/12 à 23:14:41) tourne toujours [V] ; non arrêté. L'appelant est dépublié et n'ouvre aucune campagne.
- Contrôle du chemin limité à `n8n_travail` ; le reste de `C:\NILS\campagnes` n'a pas été examiné dans cette mission [NV].
- Aucun refus d'outil ni du script n8n. Aucune campagne lancée, ni `execution` ni `executions` appelés. Jeton, URL et politique non lus ; aucun secret, URL, hôte ni chemin de webhook écrit. Un seul fichier ajouté au dépôt : ce rapport.
