# OPS-07 : fermeture de la fenêtre de dialogue, ouverture de la campagne réservée CAMP-QR-02R

- **Auteur** : HÉPHAÏSTOS. **Mandant** : ZEUS, GO 3 ; D-114, D-125, D-138. **Date** : 02/12/2026, vers 23:55 à 00:05 (+01:00). D-138 est datée du 03/12.
- **Notation** : [V] vérifié (preuve) ; [D] déclaré (source) ; [I] inféré ; [NV] non vérifié.
- **Outils MCP** : aucun outil `mcp__` ne m'est proposé (des notices de serveurs MCP sont présentes dans le contexte ; aucune utilisée).

## 0. État à retenir

| Point | État |
|---|---|
| Fenêtre de dialogue | fermée [V] |
| Fenêtre `CAMP-QR-02R` | **ouverte** jusqu'au **03/12/2026 à 05:58:07 (+01:00)** ; actifs : appelant `4U4zWJNCNq1GNvk3` et v0.4.2-r `YyaAmB39959DcXtH` seulement [V `lister`, 23:59:14] |
| Campagne | **non lancée** par moi (QUALYS) |
| À régler avant le lancement | l'arbre de travail est sur `eng/v042r-e2`, dont le candidat v0.4.2-r diffère de `main` (§5) |

## 1. Contrôle préalable du dépôt [V]

- Branche `eng/v042r-e2`, non changée ; rien commité par moi. `HEAD` `52b8ca0` en fin de mission (D-138, commit d'un autre intervenant), `main` `731d13f`.
- `git diff --quiet main -- outils/n8n_acces.ps1 outils/n8n_acces_commun.ps1 outils/campagne.ps1 outils/campagne_commun.ps1 outils/dialoguer.ps1 preparation/K2 qualification/banc_qr` : **code 0**. Outils n8n, campagne, campagnes publiques, variantes et banc suivis identiques à `main`.
- Différences avec `main` : `DECISIONS.md`, `ETAT.md`, `engine/conducteur/V04_2R/` (étape 2), `outils/reproduire_conducteur_v04.ps1` (profil v0.4.2-r, commit `f832c6e` ; ni outil n8n ni campagne), `qualification/utilisateur/`.

## 2. Fermeture de la fenêtre de dialogue [V]

| Heure UTC (journal du script) | Opération | Cible | Résultat | Corps (sha256) |
|---|---|---|---|---|
| 22:56:38 | `lister` | | appelant et v0.4.2-r actifs | |
| 22:56:52 | `depublier` | appelant | ok | |
| 22:56:53 | `depublier` | v0.4.2-r | ok | |
| 22:56:55 | `modifier` (`appelant_ferme_dlg.json`, sha256 `946c52c6…`, égal à OPS-06) | appelant | ok | `78189a40695e…` |
| 22:56:55 | `lire` | appelant | ok | |
| 22:56:57 | `lister` | | **4 workflows, tous inactifs** | |

Relecture : 14 nœuds, connexions et nom égaux au fichier de fermeture ; les cinq réglages envoyés sont égaux ; l'instance rend en plus `binaryMode`, `timeSavedMode`, `callerPolicy` (`workflowsFromSameOwner`) et `saveExecutionProgress` (vrai). Leur valeur d'avant la mission n'a pas pu être comparée sur pièce (relectures supprimées en C-E3) [NV]. `campagnes_ouvertes: []`, `ouvert_jusqu_au: null`, `conducteur_id` = v0.4.2-r, inactif.

### 2.1 Cumul `ENV-KRIS`

| Session | Référence | Tours | Coût (USD) | Cumul registre (USD) |
|---|---|---|---|---|
| Contrôle `20261202-231039` | `GO_CAMP_DLGCTRL_A` | 1 | 0,008138 | 0,058226 |
| Essais de Kris `20261202-231441` | `GO_CAMP_DLG02_A` | 36 | 0,399158 | **0,457384** |

- Source : champ `cumul_registre_usd` des `synthese.json` (valeur rendue par le registre de la recette au dernier tour) [V]. La table du registre n'est pas lisible par le script [NV en direct]. 0,457384 sur 10 USD ; aucune alerte.
- 36 tours et 0,3992 USD concordent avec D-138. Dernier tour à 23:49:23. `synthese.json` sha256 `c2139c30e469668047eb96f4c0cc9f2be2cd553f02996a0417e78c94a48a3c3d` au moment de la lecture. Je n'ai lu que les totaux de la synthèse et les lignes du journal, aucun message.
- **Le processus `dialoguer.ps1` de Kris tourne encore** (PID 25504, démarré à 23:14:41) : verrou de la campagne de dialogue tenu, synthèse en `arret: en_cours`. Je ne l'ai pas arrêté. Kris peut taper `/fin` (la synthèse passera à son état final, son empreinte changera). Un nouveau message serait refusé par l'appelant. Aucun effet attendu sur `ENV-QUALYS` [I, verrous distincts].

## 3. Ouverture de la fenêtre `CAMP-QR-02R` [V]

- Candidat `YyaAmB39959DcXtH` relu avant `publier` : fichier lu `v042r_avant_reserve.json`, sha256 `e9633d4da89d9056ffc53d78b5db38b5a7065894683177944c20561705fefc43`, **égal à la relecture « après variante »** (OPS-03-04 §R3.1). Contre la variante du dépôt (sha256 `01f459bdd577809c2866b3bd057d366693218314920af95e8df004c29bac31c6`) : 53 nœuds, paramètres, indicateurs, identifiants de credentials, connexions et nom égaux ; seul écart de réglages : la clé `binaryMode`, présente dans le fichier et absente à la lecture (état déjà présent lors des lots publics). `workflowsFromAList`, seul appelant `4U4zWJNCNq1GNvk3` ; `availableInMCP` faux ; `all` / `all` / vrai ; déclencheur `executeWorkflowTrigger` seul ; aucun `errorWorkflow`.
- Fenêtre : `appelant_fenetre_QR02R.json` (sha256 `67f8d0f1b987700fe0cab3a615490af519cbeadb03daff2419268fa1aa858295`). Relecture : seul le nœud « Paramètres » diffère de l'état fermé, sur **deux lignes** : `campagnes_ouvertes: ['CAMP-QR-02R']` (seule), `ouvert_jusqu_au: '2026-12-03T05:58:07+01:00'` (6 heures). `conducteur_id` = v0.4.2-r ; enveloppes (`ENV-QUALYS` 15) et fenêtre de requête inchangées ; `CAMP-QR-02R` rattachée à `ENV-QUALYS` dans `campagne_enveloppe`.

| Heure UTC | Opération | Cible | Résultat | Corps (sha256) |
|---|---|---|---|---|
| 22:57:48 | `lire` | v0.4.2-r | ok | |
| 22:58:08 | `depublier` | appelant | ok | |
| 22:58:10 | `modifier` | appelant | ok | `b47199581faf…` |
| 22:58:10 | `lire` (relecture avant publication) | appelant | ok | |
| 22:58:22 | `publier` | v0.4.2-r | ok | |
| 22:58:24 | `publier` | appelant | ok | |
| 22:58:26 et 22:59:14 | `lister` | | actifs : appelant et v0.4.2-r ; v0.4.1 et v0.4.2 inactifs | |

Pour QUALYS (QR-OUTILS §4.1) : lancement `GO_CAMP_QR02RV042R_A`, simulation `GO_CAMP_SIM_QR02RV042R` [D ; à confirmer par le mandat de ZEUS], 63 tours, 0,693 à 1,701 USD. Je n'ai rien lu sous `qualification\banc_qr\reserve\`, ni lancé de simulation, ni appelé `execution`.

## 4. Suite : commandes exactes (HÉPHAÏSTOS)

Une commande à la fois ; **arrêt au premier code non nul, au premier refus ou à tout `ECART` non prévu**. Variables, à redéfinir dans chaque appel :

```
$s = 'C:\NILS\nils-engine\outils\n8n_acces.ps1'
$w = 'C:\NILS\campagnes\n8n_travail'
$A = '4U4zWJNCNq1GNvk3'   # appelant
$R = 'YyaAmB39959DcXtH'   # v0.4.2-r
$V = 'tldnCqO3wxXzB1Nx'   # v0.4.2
```

### 4.1 Bascule vers `CAMP-QR-01R` sur v0.4.2 (après la fin de `CAMP-QR-02R`, confirmée par QUALYS)

```
& $s -Agent HEPHAISTOS -Operation depublier -Id $A
& $s -Agent HEPHAISTOS -Operation depublier -Id $R
& $s -Agent HEPHAISTOS -Operation lire -Id $V | Out-File -Encoding utf8 "$w\v042_avant_reserve.json"
powershell -NoProfile -ExecutionPolicy Bypass -File "$w\comparer_wf.ps1" -Attendu "$w\v042_apres_variante.json" -Lu "$w\v042_avant_reserve.json"
powershell -NoProfile -ExecutionPolicy Bypass -File "$w\generer_fenetre.ps1" -Ferme "$w\appelant_ferme_v042.json" -Campagne CAMP-QR-01R -Sortie "$w\appelant_fenetre_QR01R.json" -Heures 6
& $s -Agent HEPHAISTOS -Operation modifier -Id $A -Fichier "$w\appelant_fenetre_QR01R.json"
& $s -Agent HEPHAISTOS -Operation lire -Id $A | Out-File -Encoding utf8 "$w\appelant_relecture_QR01R.json"
powershell -NoProfile -ExecutionPolicy Bypass -File "$w\comparer_wf.ps1" -Attendu "$w\appelant_fenetre_QR01R.json" -Lu "$w\appelant_relecture_QR01R.json" -Appelant
& $s -Agent HEPHAISTOS -Operation publier -Id $V
& $s -Agent HEPHAISTOS -Operation publier -Id $A
& $s -Agent HEPHAISTOS -Operation lister
```

Attendu : les deux comparaisons rendent `CONFORME` (code 0) ; relecture de l'appelant : `conducteur_id` = v0.4.2, `campagnes_ouvertes: ['CAMP-QR-01R']`, échéance à 6 heures ; `lister` : appelant et v0.4.2 actifs seulement. La commande `modifier` affiche le workflow ou son résultat : ajouter `| Out-Null`. QUALYS lance ensuite sous `GO_CAMP_QR01RV042_A` (simulation `GO_CAMP_SIM_QR01RV042`) [D QR-OUTILS].

### 4.2 Fermeture finale (après `CAMP-QR-01R`)

```
& $s -Agent HEPHAISTOS -Operation depublier -Id $A
& $s -Agent HEPHAISTOS -Operation depublier -Id $V
& $s -Agent HEPHAISTOS -Operation modifier -Id $A -Fichier "$w\appelant_ferme_v042.json" | Out-Null
& $s -Agent HEPHAISTOS -Operation lire -Id $A | Out-File -Encoding utf8 "$w\appelant_relecture_ferme_finale.json"
powershell -NoProfile -ExecutionPolicy Bypass -File "$w\comparer_wf.ps1" -Attendu "$w\appelant_ferme_v042.json" -Lu "$w\appelant_relecture_ferme_finale.json" -Appelant
& $s -Agent HEPHAISTOS -Operation lister
```

Attendu : `CONFORME`, `campagnes_ouvertes: []`, `ouvert_jusqu_au: null`, `conducteur_id` = v0.4.2 ; **aucun workflow actif**. Puis C-E3 :

```
Remove-Item "$w\appelant_ferme_dlg.json", "$w\appelant_ferme_v042.json", "$w\appelant_fenetre_QR02R.json", "$w\appelant_fenetre_QR01R.json", "$w\appelant_relecture_QR01R.json", "$w\appelant_relecture_ferme_finale.json" -Confirm:$false
```

### 4.3 Fermeture d'urgence pendant la fenêtre en cours (`CAMP-QR-02R`)

```
& $s -Agent HEPHAISTOS -Operation depublier -Id $A
& $s -Agent HEPHAISTOS -Operation depublier -Id $R
& $s -Agent HEPHAISTOS -Operation modifier -Id $A -Fichier "$w\appelant_ferme_dlg.json" | Out-Null
& $s -Agent HEPHAISTOS -Operation lire -Id $A | Out-File -Encoding utf8 "$w\appelant_relecture_ferme_urgence.json"
powershell -NoProfile -ExecutionPolicy Bypass -File "$w\comparer_wf.ps1" -Attendu "$w\appelant_ferme_dlg.json" -Lu "$w\appelant_relecture_ferme_urgence.json" -Appelant
& $s -Agent HEPHAISTOS -Operation lister
```

Si la bascule n'a pas lieu (arrêt après `CAMP-QR-02R`), cette séquence est aussi la fermeture finale, suivie de C-E3. L'échéance ferme le canal mais **ne dépublie rien**.

### 4.4 Fichiers préparés, hors dépôt (`C:\NILS\campagnes\n8n_travail\`)

| Fichier | Rôle | SHA-256 | Porte le chemin |
|---|---|---|---|
| `appelant_ferme_v042.json` | fermé, `conducteur_id` = v0.4.2 ; diffère de `appelant_ferme_dlg.json` par le seul nœud « Paramètres » [V] | `e69ea92cc674f8a761592ae1d2f1b11d7c03a1ef30ef5f1429971f6b0c974ea2` | oui |
| `appelant_ferme_dlg.json` | fermé, v0.4.2-r | `946c52c68321329f17acfedf3a0d89c0822637353efc3b02071f09eabc5fed40` | oui |
| `appelant_fenetre_QR02R.json` | fenêtre en cours | `67f8d0f1…` (§3) | oui |
| `generer_fenetre.ps1` | fabrique le fichier de fenêtre à l'heure de la bascule (échéance calculée) ; utilisé pour `CAMP-QR-02R` | `6d47ce103daa40df693031b2602b6a5b9ebe930197787391a1c347e5170eb886` | non |
| `comparer_wf.ps1` | relecture : nœuds, connexions, nom, réglages envoyés, lignes de « Paramètres » | `fe5f8ea91d8a575eda7e8007b152a0aa6adcef63239290bae948788b5409dd71` | non |
| `v042_apres_variante.json` | référence de relecture de v0.4.2 | `d18e669ca06e3c974d90c1d7ac93b4300d86d76c9fa2190bea1f037e049da58a` [V rejoué] | non |

La variante v0.4.2 du dépôt a l'empreinte attendue `8f43e5c6a35d065eea3ba6dd4d0e5ce791a4845e0f1e0b1fec566feccb129c19` [V]. Supprimés par moi après contrôle : `appelant_relecture_ferme_dlg.json` et `appelant_relecture_QR02R.json` (ils portaient le chemin). `v042r_avant_reserve.json` est ajouté (sans chemin).

## 5. Points à régler par ZEUS avant et pendant la réserve

1. **Candidat v0.4.2-r de l'arbre de travail** : sur `eng/v042r-e2`, `engine/conducteur/V04_2R/candidat/workflow_conducteur_v0_4_2r_cand.json` vaut `4ec00b87…` (étape 2) ; la ligne figée attend `0da0d185…` (celui que garde `main`, D-136). QR-OUTILS §4.2 pas 1 (`--verifier`) devrait donc rendre un écart, et le pas 2 (`HEAD` = `main`) n'est pas tenu [I ; je n'ai pas exécuté `--verifier`, qui lit la réserve]. Le workflow importé en recette, lui, est bien l'étape 1. Proposition : QUALYS joue depuis un arbre sur `main`, une fois la mission de contrat terminée (changement de branche par ZEUS ; il ne revient pas à QUALYS ni à moi). Si la fenêtre échoit avant, il faut la rouvrir.
2. **Cumul `ENV-QUALYS`** : 4,789935 USD au dernier relevé (OPS-03-04, non relu ici) [D]. Avec les estimations hautes : 6,490935 après `CAMP-QR-02R`, 8,191935 après les deux, sous 12. Le contrôle du cumul répondra probablement `ARRET` par extrapolation des tours en erreur, comme aux lots publics [I] : prévoir l'accord écrit de ZEUS (Q-3) pour les lots réservés.
3. **C-E4** : les exécutions de la réserve contiennent ses messages ; seul QUALYS les ouvre.

## 6. Journaux portant l'hôte en clair [V]

Masqués (valeur du champ `hote=` de la première ligne remplacée par `<masque>`, une occurrence par fichier, reste identique à l'octet), sous `C:\NILS\campagnes\CAMP-DIALOGUE-KRIS\` :

| Fichier | SHA-256 avant | SHA-256 après |
|---|---|---|
| `20261130-162459\journal.log` | `b167e1aa5e2a305299d11dbc72062fb7a986df1470c50b6aca0c0684286b7e8b` | `4b7be9e5e496dd1a8032a67358e7591a2b98d8cbe58d3b5396cee15e676111ef` |
| `20261130-163412\journal.log` | `41be93a05e255a396cebeed9581684c1ecef626dd1a8699bb727019ce7db8139` | `c52c47616356362b53fdf335408cbb1e6eb9b9b35f00a863452234c6d1ab52c4` |
| `20261130-163723\journal.log` | `d7da4e7f3c3b3b5d35b5d844cdb70f39946e926a8404641b1ac70d3482390cc3` | `536cfe4527b813de8a03c2ba702227a0c5df7111bcf9c88ba25608b3be5a8c1d` |
| `20261130-164010\journal.log` | `746905e8914a17cf9fc9a03c6189ab27da0354e6150f96d5c1611d37c32b8bd5` | `f3058a803434a9bfb18b50cea14651178ac1e533484e713b1c2e236e2caf30bf` |

- Rien supprimé ; ni transcriptions, ni tours, ni synthèses modifiés. Aucune citation des empreintes « avant » trouvée dans le dépôt (réserve exclue de la recherche).
- Après masquage, aucun fichier de `CAMP-DIALOGUE-KRIS` ne contient plus cet hôte (recherche en mémoire, valeur non affichée).
- **Reste, hors périmètre de la mission, non modifié** : trois journaux de `CAMP-INT-01` (`20261130-161701`, `20261130-161731`, `20261130-161913`) le portent encore. À autoriser par ZEUS. Seuls les `journal.log` des autres campagnes ont été examinés (campagnes réservées exclues), pas leurs autres fichiers.

## 7. Écarts et limites

- Relectures et fichiers de fenêtre produits et comparés par deux scripts PowerShell placés dans `n8n_travail` (hors dépôt), lancés avec `-ExecutionPolicy Bypass` comme dans QR-OUTILS.
- La première comparaison de la relecture de fermeture a rendu `ECART` parce que mon script exigeait l'égalité stricte des réglages ; je l'ai corrigé (les clés envoyées doivent être égales, les clés en plus sont listées), puis rejoué. Les réglages ont été affichés et vérifiés (§2).
- Aucun refus d'outil ni de script n8n. Aucun `supprimer` ni `execution` n8n. Aucune campagne, aucun coût. Jeton, URL et politique non lus par moi ; aucun hôte, URL ni chemin recopié.
- Un seul fichier ajouté au dépôt : ce rapport. Rien commité.
