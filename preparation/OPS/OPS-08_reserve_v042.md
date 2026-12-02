# OPS-08 : fermeture de `CAMP-QR-02R`, ouverture de la fenêtre réservée `CAMP-QR-01R` sur v0.4.2

- **Auteur** : HÉPHAÏSTOS. **Mandant** : ZEUS, GO 3 ; D-114, D-140, D-142. **Date** : 03/12/2026, vers 00:13 à 00:16 (+01:00) ; dernier `lister` à 00:15:37, même état.
- **Notation** : [V] vérifié (preuve) ; [D] déclaré (source) ; [NV] non vérifié.
- **Outils MCP** : aucun outil `mcp__` ne m'est proposé (des notices de serveurs MCP sont présentes dans le contexte ; aucune utilisée).
- Branche `main`, `HEAD` `3f26a8a`, non changée ; rien commité [V]. `git diff --quiet main -- outils preparation/K2` : code 0 [V].

## 0. État à retenir

| Point | État |
|---|---|
| Fenêtre `CAMP-QR-02R` | fermée [V] |
| Fenêtre réservée `CAMP-QR-01R` | **ouverte** jusqu'au **03/12/2026 à 06:14:29 (+01:00)** [V relecture] |
| Actifs | appelant `4U4zWJNCNq1GNvk3` et v0.4.2 `tldnCqO3wxXzB1Nx` seulement [V `lister`, 00:14:45] |
| Campagne | **non lancée** par moi (QUALYS) |
| Journaux du 30/11 de `CAMP-INT-01` | hôte masqué dans les trois [V] |

## 1. Fermeture de la fenêtre `CAMP-QR-02R` [V]

`CAMP-QR-02R` jouée : 63/63 [D D-142, QUAL-RES-1]. Aucun processus `campagne.ps1` trouvé avant la fermeture [V].

| Heure (+01:00) | Opération | Cible | Résultat |
|---|---|---|---|
| 00:13:44 | `lister` | | appelant et v0.4.2-r actifs (état conforme à OPS-07) |
| 00:13:56 | `depublier` | appelant | code 0 |
| 00:13:58 | `depublier` | v0.4.2-r | code 0 |
| après | `lister` | | **4 workflows, tous inactifs** |

## 2. Ouverture de la fenêtre `CAMP-QR-01R` [V]

### 2.1 v0.4.2 relu avant publication

- Variante du dépôt : `8f43e5c6a35d065eea3ba6dd4d0e5ce791a4845e0f1e0b1fec566feccb129c19` (attendue).
- Relecture `v042_avant_reserve.json` : `d18e669ca06e3c974d90c1d7ac93b4300d86d76c9fa2190bea1f037e049da58a`, **identique à l'octet** à la relecture « après variante » `v042_apres_variante.json`. Comparaison : `CONFORME` (51 nœuds, connexions, nom, réglages).
- Contrôle ajouté par moi, contre le fichier de variante du dépôt : 51 nœuds, connexions et nom égaux ; mon script a rendu `ECART` (code 2) sur les réglages. Affichage clé par clé : **seul écart, `binaryMode`** (`separate` dans le fichier, absent à la lecture) ; les neuf autres réglages sont égaux. Même écart que celui consigné pour v0.4.2-r (OPS-07 §3), et état identique à l'octet à celui d'après import. Je l'ai tenu pour connu et j'ai poursuivi ; la comparaison prévue par OPS-07 §4.1 est conforme.
- `availableInMCP` faux ; `all` / `all` / vrai ; `workflowsFromAList`, seul appelant `4U4zWJNCNq1GNvk3` ; déclencheur `executeWorkflowTrigger` seul ; aucun `errorWorkflow`.

### 2.2 Appelant (N-5)

- Appelant déjà dépublié (§1). Fichier de fenêtre `appelant_fenetre_QR01R.json` : sha256 `a705105e80c1b8f446ca2b7522bf574a0d7990ba047b7e6b780107078ef92dd6`.
- `modifier` à 00:14:31 (code 0), puis `lire` : comparaison au fichier de fenêtre `CONFORME` (14 nœuds, connexions, nom, réglages envoyés).
- Contre le fichier fermé `appelant_ferme_v042.json` (`ECART` attendu) : seul le nœud « Paramètres » diffère, sur **deux lignes** (23 lignes de part et d'autre).
- Relu : `conducteur_id` = v0.4.2 ; `campagnes_ouvertes: ['CAMP-QR-01R']` (seule) ; `ouvert_jusqu_au: '2026-12-03T06:14:29+01:00'` (6 heures) ; `CAMP-QR-01R` rattachée à `ENV-QUALYS`.
- Plafonds inchangés : `ENV-DEVOS` 10, `ENV-QUALYS` 15, `ENV-BENCH` 15, `ENV-KRIS` 10 ; `fenetre_requete_usd` 5.
- Réglages rendus par l'instance en plus de ceux envoyés : `binaryMode`, `timeSavedMode`, `callerPolicy` (`workflowsFromSameOwner`), `saveExecutionProgress` (comme OPS-07 §2).

| Heure (+01:00) | Opération | Cible | Résultat |
|---|---|---|---|
| 00:14:42 | `publier` | v0.4.2 | code 0 |
| 00:14:44 | `publier` | appelant | code 0 |
| 00:14:45 | `lister` | | actifs : appelant et v0.4.2 ; v0.4.1 `fgMUFyq8iDMgbmjS` et v0.4.2-r `YyaAmB39959DcXtH` inactifs |

### 2.3 Pour QUALYS

- Lancement `GO_CAMP_QR01RV042_A`, simulation `GO_CAMP_SIM_QR01RV042` [D QR-OUTILS ; à confirmer par le mandat de ZEUS].
- Cumul `ENV-QUALYS` 5,350 USD [D D-142] ; avec l'estimation haute de 1,701 [D OPS-07] : 7,051, sous 12. Accord Q-3 : D-140.
- Je n'ai rien lu sous `qualification\banc_qr\reserve\`, lancé ni campagne ni simulation, appelé ni `execution` ni `executions`.

## 3. Masquage des journaux de `CAMP-INT-01` (D-140) [V]

Valeur du champ `hote=` de la première ligne remplacée par `<masque>`, une occurrence par fichier, reste identique à l'octet (vérifié en mémoire).

| Journal (`C:\NILS\campagnes\CAMP-INT-01\`) | SHA-256 avant | SHA-256 après |
|---|---|---|
| `20261130-161701\journal.log` | `cf965890cc7b5ddbe65c08b10a58c99db62e9ee4656575768ff77595da74f928` | `01298ad01605693eab510cc66ce0ad7a5381d8ec62a5e96238390b6e8113cb56` |
| `20261130-161731\journal.log` | `39fa0c67ef03d359f64f08bcdf9ce66df73b536dfe63d999b5f08cc14a859836` | `0669208010da90568491e415e745563a5eb8787c043d7af9956ca53e82be7818` |
| `20261130-161913\journal.log` | `62ff9c1315b248cdcb827d4bc721ae8e9410745294d34ab43c21e3fe65a97b76` | `2871cd71c1d60e39c0894876f536323e3c00c2a0457f621a250fbbb8fc7278da` |

Après masquage : 16 `journal.log` examinés sous `C:\NILS\campagnes` (chemins de campagnes réservées exclus), aucun ne porte cet hôte. Les sorties de tours et les autres fichiers n'ont été ni ouverts ni modifiés [NV pour leur contenu].

## 4. Fermeture finale (après `CAMP-QR-01R`, fin confirmée par QUALYS)

Une commande à la fois ; **arrêt au premier code non nul, au premier refus ou à tout `ECART`**. Variables à redéfinir dans chaque appel :

```
$s = 'C:\NILS\nils-engine\outils\n8n_acces.ps1'
$w = 'C:\NILS\campagnes\n8n_travail'
$A = '4U4zWJNCNq1GNvk3'   # appelant
$V = 'tldnCqO3wxXzB1Nx'   # v0.4.2
```

```
& $s -Agent HEPHAISTOS -Operation depublier -Id $A | Out-Null; $LASTEXITCODE
& $s -Agent HEPHAISTOS -Operation depublier -Id $V | Out-Null; $LASTEXITCODE
& $s -Agent HEPHAISTOS -Operation modifier -Id $A -Fichier "$w\appelant_ferme_v042.json" | Out-Null; $LASTEXITCODE
& $s -Agent HEPHAISTOS -Operation lire -Id $A | Out-File -Encoding utf8 "$w\appelant_relecture_ferme_finale.json"
powershell -NoProfile -ExecutionPolicy Bypass -File "$w\comparer_wf.ps1" -Attendu "$w\appelant_ferme_v042.json" -Lu "$w\appelant_relecture_ferme_finale.json" -Appelant
& $s -Agent HEPHAISTOS -Operation lister
```

Attendu : codes 0 ; `CONFORME` ; `conducteur_id` = v0.4.2, `campagnes_ouvertes: []`, `ouvert_jusqu_au: null` ; **aucun workflow actif**. Ensuite seulement, C-E3 (fichiers portant le chemin) :

```
Remove-Item "$w\appelant_ferme_dlg.json", "$w\appelant_ferme_v042.json", "$w\appelant_fenetre_QR02R.json", "$w\appelant_fenetre_QR01R.json", "$w\appelant_relecture_ferme_finale.json" -Confirm:$false
Get-ChildItem $w -Filter 'appelant_*' | Select-Object Name
```

Attendu : aucun fichier `appelant_*` restant.

- La même séquence sert de **fermeture d'urgence** pendant la fenêtre. L'échéance ferme le canal mais **ne dépublie rien**.
- `appelant_relecture_QR01R.json` (portait le chemin) est déjà supprimé par moi après contrôle.
- D'autres fichiers antérieurs restent dans `n8n_travail` (relectures de candidats, `cumul_*`, `sim_*`, `executions_*`, `execution_essai_251377.json`) : hors de cette liste, non examinés dans cette mission [NV] ; sort à décider par ZEUS.

## 5. Écarts et limites

- L'écart `binaryMode` du §2.1.
- Le processus `dialoguer.ps1` signalé en OPS-07 §2.1 (PID 25504, démarré le 02/12 à 23:14:41) tourne toujours [V] ; non arrêté. La fenêtre ouverte n'inclut pas `CAMP-DIALOGUE-KRIS`.
- C-E4 : les exécutions de la réserve contiennent ses messages ; seul QUALYS les ouvre.
- Aucun refus d'outil ni du script n8n. Aucun `supprimer`, aucun coût. Jeton, URL et politique non lus par moi ; aucun hôte, URL ni chemin de webhook recopié.
- Fichiers hors dépôt ajoutés : `appelant_fenetre_QR01R.json` (porte le chemin), `v042_avant_reserve.json`. Un seul fichier ajouté au dépôt : ce rapport.
