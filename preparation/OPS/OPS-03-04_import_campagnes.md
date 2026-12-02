# OPS-03 + OPS-04 : import en recette et campagnes publiques du comparatif (suivi de reprise)

- **Auteur** : HÉPHAÏSTOS. **Mandant** : ZEUS, GO 3 ; GO de Kris D-114 et D-125. **Date** : 02/12/2026.
- **Notation** : [V] vérifié (preuve) ; [D] déclaré (source) ; [I] inféré ; [NV] non vérifié.
- **Outils MCP** : aucun outil `mcp__` ne m'est proposé (notices de serveurs présentes dans le contexte, aucune utilisée).
- Rien n'est commité ; branche `eng/v043` non changée.

## R3. Troisième relance du 02/12 (D-131) : terminée, trois lots publics joués (remplace le §0 ci-dessous ; état final en R3.4)

- Outils MCP : aucun outil `mcp__` ne m'est proposé (notices de serveurs MCP présentes dans le contexte, aucune utilisée).
- Branche `main`, `HEAD` `2185bc4` ; rien commité par moi.

### R3.1 Étape 1 : variantes appliquées aux trois candidats dépubliés [V]

| Version | Identifiant | sha256 de la variante (vérifié avant) | Corps au journal | sha256 du fichier `lire` « après » (`C:\NILS\campagnes\n8n_travail\`) |
|---|---|---|---|---|
| v0.4.2 | `tldnCqO3wxXzB1Nx` | `8f43e5c6a35d065eea3ba6dd4d0e5ce791a4845e0f1e0b1fec566feccb129c19` | `b101e0b8e1f2…` | `v042_apres_variante.json` : `d18e669ca06e3c974d90c1d7ac93b4300d86d76c9fa2190bea1f037e049da58a` |
| v0.4.1 | `fgMUFyq8iDMgbmjS` | `4f78b5d985274eb59dc6606ae7473b84690b62a34f7ccac63adbd19465d2d115` | `be416429c39c…` | `v041_apres_variante.json` : `96da5a9ac883b703de8bf86c9125c40fd16095eee410912a0b91e1fce539d748` |
| v0.4.2-r | `YyaAmB39959DcXtH` | `01f459bdd577809c2866b3bd057d366693218314920af95e8df004c29bac31c6` | `e0ce19fbcea0…` | `v042r_apres_variante.json` : `e9633d4da89d9056ffc53d78b5db38b5a7065894683177944c20561705fefc43` |

- `lire`, `modifier`, `lire` : code 0 pour les trois. Pour chaque version (comparaison canonique par script Node hors dépôt) : nœuds (51, 51, 53) et connexions **égaux au candidat figé** et à l'état « avant » ; seul réglage changé : `callerIds` = `4U4zWJNCNq1GNvk3` (seul) ; `workflowsFromAList` ; `availableInMCP` false ; `all` / `all` / `true` ; nom inchangé ; inactif ; aucun `errorWorkflow`.
- `lister` ensuite : 4 workflows, tous inactifs.
- Fichiers « avant » : `v042_avant_variante.json` `5b77d1e0080ef291cc0247431e78079df89c2cb7bd6cb0864191e1ff179d3cac`, `v041_avant_variante.json` `f2389b7eedea36be34df373e5bc1946a8b9a3365ef42ada0a51c2c2245345b86`, `v042r_avant_variante.json` `d2713958feadc5dced8538d66a90f36fd418d84a46f2bd59def85017e0caecaf`.
- **Les trois fichiers « après » sont à conserver jusqu'à la fin du comparatif** (exclus de C-E3).

### R3.2 Étape 2 : essai d'un tour, v0.4.2 : **abouti** [V]

- Avant : `HEAD` = `main` = `2185bc4`, rien de modifié sur les chemins de Q-1 ; ligne figée `IDENTIQUE : 26 fichiers` ; simulation `GO_CAMP_SIM_QR01V042` code 0 (0,011 à 0,027 USD) ; cumul : `LANCEMENT_POSSIBLE` (1,08 + 0,432 = 1,512 ≤ 12 ; règle D-129 : 1,08 + 0,027 = 1,107 ≤ 12).
- Fenêtre (échéance 03/12 01:00+01:00) : `publier` candidat, `depublier` / `modifier` / `lire` (relecture conforme) / `publier` appelant : code 0.
- `campagne.ps1`, `GO_CAMP_ESSAI1V042_B` (**consommée**), `-MaxTours 1` : code 0, `max_tours`. Sortie `C:\NILS\campagnes\CAMP-QR-01\20261202-215556`.
- Synthèse et tour : **1 tour, 1 abouti**, 0 erreur, 0 anomalie ; `reponse.ok` vrai, texte non vide (128 caractères) ; 1 appel de modèle, coût **mesuré** 0,007197 USD ; latence client 7753 ms ; drapeaux `controle_contexte` et `selection_v04` (profil `demo_selection`) ; cumul registre **1,087197 USD**.
- Fermeture : `depublier` appelant puis candidat, canal refermé (`modifier`, relecture conforme), `lister` : 4 inactifs.
- La liste à un appelant est donc acceptée et appliquée par l'instance pour cet appel.

### R3.3 Étape 3 : lots publics

| Lot | Campagne / version | GO | Dossier de sortie | Tours (aboutis) | Erreurs | Coût réel (USD) | Latence médiane client | Cumul registre (USD) |
|---|---|---|---|---|---|---|---|---|
| 1 | CAMP-QR-01 / v0.4.2 | `GO_CAMP_QR01V042_B` (**consommée**) | `C:\NILS\campagnes\CAMP-QR-01\20261202-215707` | 128 / 128 (128) | 0 | 1,201291, entièrement mesuré | 8058 ms (p95 14874) | 2,288488 |

**Lot 1 [V]** : avant : ligne figée `IDENTIQUE : 26 fichiers` ; simulation 128 tours, 1,408 à 3,456 ; cumul : `ARRET`, seul motif `depassement_du_seuil` par extrapolation des tours en erreur (0,432 x 128 = 55,296) ; accord écrit D-129 : 1,087197 + 3,456 = **4,543197 ≤ 12** (`n8n_travail\cumul_lot1_B.json`, `cumul_lot1_B_calcul.txt`) ; candidat relu avant `publier` : nœuds et connexions égaux au figé, appelant seul. Fenêtre jusqu'au 03/12 02:00+01:00, relecture conforme. `campagne.ps1` code 0, `arret : aucun`, aucune alerte, 0 anomalie, 0 refus, 0 texte vide ; version des traces `nils.conducteur@0.4.2-cand` (128) ; drapeaux attendus (96 `demo_selection` : `controle_contexte`, `selection_v04` ; 32 `eteint` : aucun) ; appels de modèle : 1 (108 tours), 2 (20) ; coût max par tour 0,018176 ; `synthese.json` sha256 `f572495be9da2ed94d0782171e520f1189b729405770dd9b23f532e290806d81`. Fermeture : `depublier` appelant puis candidat, canal refermé et relu, `lister` : 4 inactifs. Aucun motif d'arrêt du mandat.

| Lot | Campagne / version | GO | Dossier de sortie | Tours (aboutis) | Erreurs | Coût réel (USD) | Latence médiane client | Cumul registre (USD) |
|---|---|---|---|---|---|---|---|---|
| 2 | CAMP-QR-01-V041 (nom de campagne `CAMP-QR-01`) / v0.4.1 | `GO_CAMP_QR01V041_A` (**consommée**) | `C:\NILS\campagnes\CAMP-QR-01\20261202-221616` | 128 / 128 (128) | 0 | 1,205134, entièrement mesuré | 7308 ms (p95 14663) | 3,493622 |

**Lot 2 [V]** : ligne figée `IDENTIQUE : 26 fichiers` ; simulation `GO_CAMP_SIM_QR01V041` 128 tours, 1,408 à 3,456 ; cumul : `ARRET`, seul motif `depassement_du_seuil` (extrapolation) ; D-129 : 2,288488 + 3,456 = **5,744488 ≤ 12** (`cumul_lot2.json`, `cumul_lot2_calcul.txt`) ; candidat relu avant `publier` : conforme ; fenêtre jusqu'au 03/12 02:30+01:00, `conducteur_id` = v0.4.1, relecture conforme. `campagne.ps1` code 0, `arret : aucun`, 0 alerte, anomalie, refus ou texte vide ; version `nils.conducteur@0.4.1-cand` (128) ; drapeaux 96 `controle_contexte` + `selection_v04`, 32 aucun ; appels de modèle : 1 (104), 2 (24) ; coût max par tour 0,019676 ; `synthese.json` sha256 `e234697baaae4985a07027db52a4fc302f724e4c21f1764df89680005e4d5460`. Fermeture conforme, 4 inactifs.

| Lot | Campagne / version | GO | Dossier de sortie | Tours (aboutis) | Erreurs | Coût réel (USD) | Latence médiane client | Cumul registre (USD) |
|---|---|---|---|---|---|---|---|---|
| 3 | CAMP-QR-02 / v0.4.2-r | `GO_CAMP_QR02V042R_A` (**consommée**) | `C:\NILS\campagnes\CAMP-QR-02\20261202-223422` | 128 / 128 (128) | 0 | 1,296313, entièrement mesuré | 7954 ms (p95 14392) | 4,789935 |

**Lot 3 [V]** : ligne figée `IDENTIQUE : 26 fichiers` ; 12 ter pas 3 (`lire` de l'appelant, seul `conducteur_id` passe à v0.4.2-r, canal ouvert dans le même geste ; `campagne_enveloppe` d'APP-3 inchangée) ; pas 5 (`GO_CAMP_SIM12C`) et simulation `GO_CAMP_SIM_QR02V042R` : code 0, 128 tours, 1,408 à 3,456 ; cumul : `ARRET`, seul motif `depassement_du_seuil` (extrapolation) ; D-129 : 3,493622 + 3,456 = **6,949622 ≤ 12** (`cumul_lot3.json`, `cumul_lot3_calcul.txt`) ; candidat relu avant `publier` : conforme ; fenêtre jusqu'au 03/12 03:00+01:00, relecture conforme. `campagne.ps1` code 0, `arret : aucun`, 0 alerte, anomalie, refus ou texte vide ; version `nils.conducteur@0.4.2-r-cand` (128) ; drapeaux attendus (96 `redaction` : `controle_contexte`, `selection_v04`, `redaction_v04`, `savoir_modele_v04`, `mesures_latence_v04` ; 32 `demo_selection` : les deux premiers) ; appels de modèle : 1 (109), 2 (19) ; coût max par tour 0,020968 ; `synthese.json` sha256 `87a712d8451667bab1ebb440c133393cab65905347ecd62011582bedbaf9918e`. Fermeture conforme, 4 inactifs.

### R3.4 État final (02/12, 22:53+01:00) [V]

- Les trois lots publics sont joués : **384 tours aboutis sur 384, 0 erreur**, coût des lots 3,702738 USD, essai 0,007197 USD. Cumul `ENV-QUALYS` au registre : **4,789935 USD** (dont 1,08 estimé des essais en échec antérieurs). Seuil 12.
- `lister` : appelant et trois candidats **inactifs**. Appelant : `campagnes_ouvertes: []`, `ouvert_jusqu_au: null`, **`conducteur_id` = v0.4.2-r** `YyaAmB39959DcXtH` (à régler avant toute autre fenêtre).
- Les trois candidats portent les variantes (R3.1) ; chaque relecture avant `publier` des lots était égale à la relecture « après ».
- Ligne figée rejouée après le lot 3 : `IDENTIQUE : 26 fichiers`. `HEAD` `2185bc4` ; seul ce document est modifié ; rien commité.
- Journal depuis 20:54 UTC : 10 `lister`, 18 `lire`, 11 `modifier`, 8 `publier`, 12 `depublier`, tous `ok`. Aucun refus d'outil ni de script. Aucun `supprimer`, aucun `execution`.
- Aucune campagne réservée ; aucun contenu de la réserve lu (l'outil de gel en recalcule les empreintes seules).
- Empreinte de la synthèse de l'essai : `9ab3dd5f6a33f87667ea7b471b0a786596dd5a3eebfdf14099d95d9987b330f8`.
- Fichiers hors dépôt dans `C:\NILS\campagnes\n8n_travail\` : fichiers `appelant_*` de cette relance (`appelant_avant_12ter`, `appelant_fenetre_*`, `appelant_ferme_*`, `appelant_relecture*` ; ils portent le chemin), `v04*_avant_*`, `v04*_apres_variante`, `cumul_*`, `sim_*`. **Rien supprimé : C-E3 reste dû** (12 bis est faite). **À conserver jusqu'à la fin du comparatif : les trois `*_apres_variante.json`.** Les fichiers de fenêtre sont produits par remplacements de texte (script Node hors dépôt) à partir de `appelant_12bis.json`.
- Suite (QUALYS) : QR-OUTILS §4.2 pas 7 puis §4.5, avec la section « Écart de déploiement » (D-131). Lots 1 et 2 sous le même dossier `CAMP-QR-01` : les distinguer par la référence GO.

## 0. État après l'essai d'un tour (relance D-130) : historique, remplacé par le §R3

- Outils MCP : aucun outil `mcp__` ne m'est proposé (notices de serveurs présentes dans le contexte, aucune utilisée).

| Point | État |
|---|---|
| Essai `GO_CAMP_ESSAI1V042_A` | **échec : refus `callerPolicy`** (`SubworkflowPolicyDenialError`) ; arrêt et fermeture, aucun élargissement |
| Lots 1 à 3 | **non lancés** |
| Publication | **rien de publié** : appelant et trois candidats inactifs [V `lister`] |
| Appelant `4U4zWJNCNq1GNvk3` | `campagnes_ouvertes: []`, `ouvert_jusqu_au: null`, `conducteur_id` = v0.4.2 [V relecture] |
| Cumul `ENV-QUALYS` | **1,08 USD** au registre, entièrement estimé (0,72 + 0,36) [V synthèses] |
| Blocage | décision de ZEUS requise : variante à liste d'appelants bornée (SEC-PUB-CAND §3), §0 A.4 |

### 0 A. Relance du 02/12 (D-130) : essai d'un tour

#### 0 A.1 Avant le lancement [V]

- Branche `main`, `HEAD` = `main` = `101c370` ; rien de modifié sur les chemins de Q-1.
- Ligne figée `fda99cc7…` : `IDENTIQUE : 26 fichiers`, code 0 (rejoué après l'essai : identique). Empreintes relues : module `d86ca5b6…`, `n8n_acces.ps1` `ea5a8b9b…`, `campagne.ps1` `65395530…`, appelant `132ea866…`, v0.4.1 `715e4388…`, v0.4.2 `d726e5fc…`, v0.4.2-r `0da0d185…`, `CAMP-QR-01` `cd24819a…`, `CAMP-QR-01-V041` `7ca321cc…`, `CAMP-QR-02` `ddbe97f2…`.
- Candidat v0.4.2 lu avant `publier` : 51 nœuds, paramètres, indicateurs et connexions identiques au fichier de `main` ; aucun webhook ; `all` / `all` / `true` ; `availableInMCP` false ; `callerPolicy` `workflowsFromAList`, `callerIds` vide ; aucun `errorWorkflow` ; trois credentials de recette inchangés.
- Simulation (`GO_CAMP_SIM_QR01V042`, `-MaxTours 1`) : code 0, 1 tour, 0,011 à 0,027 USD.
- Contrôle du cumul (`--max-tours 1`) : `LANCEMENT_POSSIBLE`, code 0 (0,72 + 0,432 = 1,152 ≤ 12). Sortie : `C:\NILS\campagnes\n8n_travail\cumul_essai.json`.

#### 0 A.2 Fenêtre et fermeture [V, journal du script, heures UTC du 02/12]

| Heure | Opération | Cible | Résultat | Corps (sha256) |
|---|---|---|---|---|
| 20:42:31 | `publier` | candidat v0.4.2 | ok | |
| 20:42:31-33 | `depublier`, `modifier` (`['CAMP-QR-01']`, échéance 03/12 00:30+01:00), `lire` | appelant | ok ; relecture conforme | `77959c5755eb…` |
| 20:42:39 | `publier` | appelant | ok | |
| 20:42:40 | `campagne.ps1`, `-MaxTours 1` | | voir 0 A.3 | |
| 20:42:49 | `depublier` | appelant | ok (d'abord) | |
| 20:42:50 | `depublier` | candidat v0.4.2 | ok | |
| 20:42:52 | `modifier` (canal fermé), `lire`, `lister` | appelant | ok ; relecture conforme ; 4 workflows inactifs | `095c6d3a6999…` |

#### 0 A.3 Résultat

| Lot | Campagne / version | Référence | Dossier de sortie | Tours (ok) | Erreurs | Coût | Latence médiane (aboutis) | Cumul registre |
|---|---|---|---|---|---|---|---|---|
| Essai | CAMP-QR-01 / v0.4.2 | `GO_CAMP_ESSAI1V042_A` (**consommée**) | `C:\NILS\campagnes\CAMP-QR-01\20261202-214240` | 1 (0) | `erreur_conducteur` = 1 | 0,36 USD **estimé** (mesuré 0, calculé 0) | non disponible (0 abouti ; le tour : 820 ms côté client) | 1,08 USD |
| 1 | CAMP-QR-01 / v0.4.2 | `GO_CAMP_QR01V042_B` (non consommée) | non joué | 0 | | 0 | | 1,08 |
| 2 | CAMP-QR-01-V041 / v0.4.1 | `GO_CAMP_QR01V041_A` (non consommée) | non joué | 0 | | 0 | | 1,08 |
| 3 | CAMP-QR-02 / v0.4.2-r | `GO_CAMP_QR02V042R_A` (non consommée) | non joué | 0 | | 0 | | 1,08 |

- `campagne.ps1` : code 0, `arret : max_tours`. **Le code 0 ne vaut pas succès** : `tours_ok` = 0.
- Cause [V] : exécution 251376 de l'appelant (`success`) : le nœud « Conducteur visé » rend `The sub-workflow (tldnCqO3wxXzB1Nx) cannot be called by this workflow` ; exécution 251377 du candidat (`error`, mode `integrated`) : `SubworkflowPolicyDenialError`. Seul le refus figure dans ses données : aucun nœud du candidat n'a tourné, donc aucune dépense chez le fournisseur attendue [I] ; facturation non observable.
- Constat nouveau pour SECURITY [V, pour cet appel] : l'instance **applique** `callerPolicy` (`workflowsFromAList`, liste vide). L'inférence contraire d'OPS-02 §B.4 ne tient pas pour ce candidat publié ; la raison du succès du v0.4.1 historique le 30/11 reste [NV].
- La publication du candidat lève bien « Workflow is not active » : un seul obstacle est maintenant observé.
- Aucun lot lancé, aucune retouche de `callerPolicy`, d'« Appels » ou de la politique.

#### 0 A.4 Suite proposée (rien n'est fait)

1. DEVOS : pour chacune des trois versions, une variante où **seul** `callerIds` change (`workflowsFromAList`, seule valeur `4U4zWJNCNq1GNvk3`), dans de **nouveaux fichiers** : les trois candidats figés restent intacts, et la ligne `fda99cc7…` devrait rester `IDENTIQUE` [I]. Qualification courte, fusion sur `main`, empreintes. ZEUS et QUALYS tranchent le lien avec la ligne figée et Q-1.
2. HÉPHAÏSTOS : `modifier` du candidat dépublié, `lire`, nouvel essai d'un tour (référence `GO_CAMP_ESSAI1V042_B`, accord de ZEUS), puis lots 1 à 3. L'acceptation par le script et par l'instance d'une liste à un appelant est [NV].
3. Cumul (règle D-129) : 1,08 + 3 x 3,456 = **11,448 ≤ 12**. Marge : 0,552 USD, soit **un seul** nouveau tour en erreur estimé à 0,36 (11,808) ; un deuxième porterait la projection à 12,168 avant le lot 1. Les coûts réels des lots devraient redonner de la marge [I].
4. Contrôle du cumul rejoué après l'essai (campagne entière) : code 2, `ARRET`, seul motif `depassement_du_seuil` (1,08 + 55,296 par extrapolation des tours en erreur) ; `tours_max_sous_le_seuil` = 25. Sortie : `C:\NILS\campagnes\n8n_travail\cumul_apres_essai.json`.

#### 0 A.5 Fichiers hors dépôt et écarts

- Ajoutés dans `C:\NILS\campagnes\n8n_travail\` : `v042_avant_essai.json`, `appelant_reprise2.json`, `appelant_fenetre.json`, `appelant_relecture.json`, `appelant_relecture_ferme.json`, `sim_essai.txt`, `cumul_essai.json`, `cumul_apres_essai.json`, `executions_appelant_essai.txt`, `executions_v042_essai.txt`, `execution_essai_251376.json`, `execution_essai_251377.json`. Rien supprimé ; C-E3 (fichiers d'état de 12 bis, puis fichiers portant le chemin à la fin du comparatif) **reste dû**.
- Fichier de fenêtre et relectures produits et contrôlés par trois petits scripts Node placés hors dépôt (dossier temporaire de session), Node épinglé.
- Aucun refus d'outil ni de script pendant cette relance. Aucune campagne réservée ; réserve non lue. Rien commité.

### 0 B. État après le lot 1 (historique, remplacé par le §0)

| Point | État |
|---|---|
| Étape A (12 bis) | **conforme** : `publier` en code 0, test (a) conforme à coût nul, canal refermé (§0 bis) |
| Étape B, lot 1 | **arrêté au 2e tour** : `deux_erreurs_consecutives`, conducteur non exécutable (« Workflow is not active and cannot be executed. »), 0 tour abouti, 0,72 USD **estimé** inscrit au registre |
| Lots 2 et 3 | **non lancés** (même cause attendue) |
| Appelant `4U4zWJNCNq1GNvk3` | **non publié** (inactif), `campagnes_ouvertes: []`, `ouvert_jusqu_au: null`, `conducteur_id` = v0.4.2 `tldnCqO3wxXzB1Nx` [V relecture et `lister`] |
| Candidats | v0.4.1, v0.4.2, v0.4.2-r inactifs, non modifiés depuis leur création [V `lister`] |
| Cumul `ENV-QUALYS` | **0,72 USD** au registre de la recette [V synthèse] ; le contrôle du cumul répond désormais **`ARRET`** (§0 ter) |
| Blocage | décision de ZEUS requise : publication des candidats, puis traitement du cumul (§0 quater) |

## 0 bis. Reprise du 02/12 (D-128), après le correctif PUB-415

Le tableau du §0 ci-dessus et les §4 à §8 décrivent l'état **avant** la reprise ; ce qui suit les remplace.

- Branche `main` (`51ff70b`) ; `git diff --quiet refs/heads/main -- outils preparation/K2 qualification engine` : code 0 [V].
- Empreintes [V] : `n8n_acces_commun.ps1` `d86ca5b6…2ad6f78` (blob `05dcdbfd…`), `n8n_acces.ps1` `ea5a8b9b…`, `campagne.ps1` `65395530…`, appelant `132ea866…`, `CODES_ADMIS_E15.txt` `ef4d937b…`, v0.4.1 `715e4388…`, v0.4.2 `d726e5fc…`, v0.4.2-r `0da0d185…`, `CAMP-QR-01` `cd24819a…`, `CAMP-QR-01-V041` `7ca321cc…`, `CAMP-QR-02` `ddbe97f2…`, ligne figée `fda99cc7…`.
- Outils MCP : aucun outil `mcp__` ne m'est proposé (notices de serveurs présentes, aucune utilisée).

### Étape A : conforme [V, journal du script ; heures du 02/12]

| Pas | Opération | Résultat |
|---|---|---|
| §8.1 | `lister` | 4 workflows, tous inactifs |
| 12 bis.4.7-9 | `depublier`, `modifier` (conducteur v0.4.2, campagnes fermées, échéance 03/12 01:00+01:00), `lire` | code 0 ; relecture conforme (14 nœuds, réglages `all`/`all`/`true`, `availableInMCP` false, `callerPolicy` `workflowsFromSameOwner`, chemin inchangé) |
| 12 bis.4.10 | `publier` | **code 0** : le correctif PUB-415 est éprouvé sur l'instance |
| 12 bis.5 (a) | `CAMP-INT-01`, `GO_CAMP_TEST12B_A` (consommée), `-MaxTours 1` | `1 tour(s), cout 0 USD, arret : refus:campagne_non_ouverte`, code 2 : **attendu**. Exécution 251370 : nœuds exécutés « Webhook campagne », « Paramètres », « Garde campagne », « Garde ok ? », « Répondre (refus) » ; « Inscrire registre » et conducteur non exécutés. Sorties : `C:\NILS\campagnes\CAMP-INT-01\20261202-213643` |
| 12 bis.6 | `depublier`, `modifier` (`ouvert_jusqu_au: null`), `lire` | code 0 ; inactif, canal fermé |

## 0 ter. Étape B, lot 1 : arrêt [V]

**Avant le lot** : ligne figée `IDENTIQUE : 26 fichiers` (code 0) ; `HEAD` = `main`, rien de modifié sur les chemins de Q-1 ; simulation `GO_CAMP_SIM_QR01V042` code 0, 128 tours, 1,408 à 3,456 USD (un premier essai, tronqué par `Select-Object -First`, a rendu -1 ; rejoué sans troncature) ; cumul déclaré 0 (D-117) : `LANCEMENT_POSSIBLE`.

**Fenêtre** (N-5) : `depublier`, `modifier` (`campagnes_ouvertes: ['CAMP-QR-01']`, échéance 03/12 00:30+01:00), relecture conforme, `publier` : tous en code 0.

| Lot | Campagne / version | Référence | Dossier de sortie | Tours (ok) | Erreurs | Coût | Cumul registre |
|---|---|---|---|---|---|---|---|
| 1 | CAMP-QR-01 / v0.4.2 | `GO_CAMP_QR01V042_A` (**consommée**) | `C:\NILS\campagnes\CAMP-QR-01\20261202-213742` | 2 (0) sur 128 | `erreur_conducteur` = 2 (100 %) | 0,72 USD, entièrement « estimé » | 0,72 USD |
| 2 | CAMP-QR-01-V041 / v0.4.1 | `GO_CAMP_QR01V041_A` (non consommée) | non joué | 0 | | 0 | |
| 3 | CAMP-QR-02 / v0.4.2-r | `GO_CAMP_QR02V042R_A` (non consommée) | non joué | 0 | | 0 | |

- Code de sortie 2, `arret : deux_erreurs_consecutives`, aucune alerte à 80 %. Processus non interrompu (fin par le script en une seconde environ).
- **Cause** : exécutions 251371 et 251372 de l'appelant : tous les nœuds jusqu'à « Répondre (tour) » en succès ; le nœud « Conducteur visé » rend `Workflow is not active and cannot be executed.` `executions` du conducteur v0.4.2 : **0 exécution**. Ce n'est pas un refus `callerPolicy` (N-4) : l'appel échoue parce que le candidat n'est pas publié. L'effet de `callerPolicy` (`workflowsFromAList`, liste vide) reste **non éprouvé** [NV].
- **Coût** : 0,36 USD par tour, motif `tour_en_erreur` (bornes de jetons), `appels_modele` = 0, jetons 0. Aucune dépense réelle chez le fournisseur n'est attendue [I, 0 exécution du conducteur] ; la facturation n'est pas observable. Au-delà de l'estimation haute par tour (0,027 USD) : motif d'arrêt du mandat.
- Contrôle a posteriori du cumul déclaré (QR-OUTILS §4.2) : 0,72 - 0,72 = 0 : concordant.
- **Gestes d'incident** : `depublier` d'abord, puis `modifier` (canal fermé), relecture conforme : code 0.
- **Contrôle du cumul rejoué** (hors ligne, sans déclaration) : code 2, `ARRET`. Le coût observé de 0,36 USD par tour porte l'estimation haute à 0,432 par tour, soit 55,296 USD pour 128 tours : cumul projeté 56,016 > 12 USD ; `tours_max_sous_le_seuil` = 26. Cet effet vaut pour **tout** lancement `ENV-QUALYS` tant que cette synthèse est lue.

## 0 quater. Suites proposées (décisions de ZEUS ; rien n'est fait)

1. **Publication du candidat visé** pendant sa fenêtre (`publier` à l'ouverture, `depublier` à la fermeture). N-2 et les fiches ne la prévoient pas : accord de ZEUS requis (avis de SECURITY s'il le juge utile au titre de D-125), puis alignement des fiches. Les trois candidats n'ont qu'un déclencheur `executeWorkflowTrigger`, aucun webhook [V fichiers de relecture]. Le script admet `publier` sur le périmètre [V mode d'emploi] ; son résultat sur un candidat est [NV]. Un refus `callerPolicy` pourrait ensuite apparaître [NV].
2. **Cumul** : le contrôle figé bloquera la relance. Il faut un accord écrit de ZEUS (Q-3) ou une correction par QUALYS (coût des tours en erreur non retenu comme coût observé). Attention : le script de gel refuse de figer une nouvelle ligne dès qu'une sortie `CAMP-QR-*` existe (QR-OUTILS §2.3). Je n'ai ni déplacé ni supprimé la sortie.
3. **Relance du lot 1** : référence `GO_CAMP_QR01V042_B`, avec l'accord de ZEUS (QR-OUTILS §4.1). Un essai borné (`-MaxTours 1`) validerait l'appel du conducteur avant les 128 tours ; il demande aussi l'accord écrit de ZEUS.

## 0 quinquies. Fichiers hors dépôt et écarts de la reprise

- C-E3 : **rien supprimé** (aucun lot conforme). Dans `C:\NILS\campagnes\n8n_travail\` : les huit fichiers du §7, plus `executions_appelant.txt`, `executions_v042.txt`, `execution_test12b.json`, `execution_lot1_251371.json`, `execution_lot1_251372.json` (C-E1 ; à supprimer avec les autres).
- Un refus d'outil : une commande commençant par `Start-Sleep 60` (contrôle du premier tour pendant le lot) a été bloquée par l'outil. L'attente n'a pas été retentée sous une autre forme ; la notification de fin du lot est arrivée aussitôt après, et l'analyse a porté sur la campagne terminée.
- Fichier de travail modifié par un script de remplacement placé hors dépôt (même écart qu'au §7).

## 1. Contrôles préalables [V]

- `git diff --quiet refs/heads/main -- outils preparation/K2 qualification` : code 0.
- Les dossiers `V04_*` sont sous `engine/conducteur/` : `git diff --quiet refs/heads/main -- engine/conducteur/V04_1 engine/conducteur/V04_2 engine/conducteur/V04_2R engine/conducteur/V04_28-11` : code 0. Sous `engine/conducteur`, la branche ne diffère de `main` que par des **ajouts** dans `V04_3/`.
- SHA-256 et blob égal à `refs/heads/main` : v0.4.1 `715e4388…`, v0.4.2 `d726e5fc…`, v0.4.2-r `0da0d185…`, appelant `132ea866…`, `n8n_acces.ps1` `ea5a8b9b…`, `n8n_acces_commun.ps1` `d5b6eff5…`, `campagne.ps1` `65395530…`, `campagne_commun.ps1` `69261bd1…`, `CODES_ADMIS_E15.txt` `ef4d937b…`, empreintes de nœuds `698fa5d2…`, `CAMP-QR-01` `cd24819a…`, `CAMP-QR-01-V041` `7ca321cc…`, `CAMP-QR-02` `ddbe97f2…`.
- Ligne figée `empreintes_comparatif_v1.json` `fda99cc7…` : `figer_empreintes_qr.mjs --verifier` : `IDENTIQUE : 26 fichiers`, code 0.

## 2. Étape A : opérations (journal `C:\NILS\journaux\n8n_acces\n8n_acces_journal.jsonl`, heures UTC du 02/12)

| Heure | Opération | Cible | Résultat | Corps (sha256) |
|---|---|---|---|---|
| 20:22:05 | `lister` | | ok : 1 workflow (appelant, actif) | |
| 20:22:14 | `creer` v0.4.2 | `tldnCqO3wxXzB1Nx` | ok | `624f74b34a29…` |
| 20:22:20 | `creer` v0.4.1 (retour arrière) | `fgMUFyq8iDMgbmjS` | ok | `a8abfb713dd0…` |
| 20:22:44-45 | `lire` x 3 | les deux candidats, appelant | ok | |
| 20:23:30-31 | `depublier`, `lister` | appelant | ok : inactif | |
| 20:23:39 | `modifier` (APP-3, campagnes fermées, échéance 03/12 01:00+01:00), `lire` | appelant | ok ; relecture conforme | `bb82cd0d2eff…` |
| **20:23:45** | **`publier`** | appelant | **erreur technique : statut HTTP 415, code 1** | |
| 20:23:51 | `lister` | | appelant resté inactif | |
| 20:24:21-23 | `depublier`, `modifier` (`ouvert_jusqu_au: null`), `lire` | appelant | ok : fermeture du pas 6 | `095c6d3a6999…` |
| 20:24:33-36 | `creer` v0.4.2-r, `lire`, `lister` | `YyaAmB39959DcXtH` | ok : 4 workflows dans le périmètre | `bcd7d8f1047d…` |

Aucun `supprimer`. Aucun refus de politique (code 2). Aucun workflow hors périmètre touché. `publier` n'a pas été relancé.

À chaque `creer` : `availableInMCP` forcé de `true` à `false` ; trois réglages D-113 posés (`all`, `all`, `true`).

### 2.1 Relecture de l'appelant après `modifier` (pas 4.9) [V]

- Nom inchangé ; inactif ; `saveDataSuccessExecution` = `all` (absent avant), `saveDataErrorExecution` = `all`, `saveManualExecutions` = `true`, `availableInMCP` = `false` ; `callerPolicy` = `workflowsFromSameOwner`, `callerIds` absent.
- 14 nœuds, connexions identiques à la référence de `main` ; écarts de paramètres limités à « Webhook campagne » (chemin) et « Paramètres ». Chemin du webhook inchangé.
- « Paramètres » : 9 clés ; `table_registre_id` `l5r56rChrVT8xgo8`, tarif 0.13, enveloppes et bornes reprises ; `campagne_enveloppe` à 7 entrées.

## 3. Dépendances (demande de Kris, par `lire`, 02/12) [V]

| Workflow | Credentials (identifiant, nom) | `executeWorkflow` | Tables | HTTP | `callerPolicy` / `callerIds` |
|---|---|---|---|---|---|
| Appelant `4U4zWJNCNq1GNvk3` | `bazhbIjWqQl78CsJ` NILS Campagne - jeton ; `RnVmtAcnLn3TDf0f` NILS EOS Recette - n8n | expression vers `conducteur_id` (dans le périmètre) | `l5r56rChrVT8xgo8` (lecture, insertion) | aucun nœud | `workflowsFromSameOwner` / absent |
| v0.4.1 `fgMUFyq8iDMgbmjS` | `RnVmtAcnLn3TDf0f` EOS Recette ; `eOLfM3kwqqTQl6TG` NILS FanZone Recette - n8n ; `WSQpdzVhUBRiXYDs` OpenAI NILS recette (2 nœuds) | `QsgMYbHgIoSNeYG2` (2 nœuds) | aucune | 2 nœuds : API publique d'OpenAI, https, littéral, identique au fichier de `main` | `workflowsFromAList` / vide |
| v0.4.2 `tldnCqO3wxXzB1Nx` | idem | idem | aucune | idem | idem |
| v0.4.2-r `YyaAmB39959DcXtH` | idem | idem | aucune | idem | idem |

- Candidats : 51, 51 et 53 nœuds ; paramètres et connexions identiques aux fichiers de `main` ; aucun webhook ; aucun `errorWorkflow` ; `availableInMCP` = `false` ; D-113 `all` / `all` / `true`.
- **Conclusion : tout est de recette, aucune anomalie** élargissant le risque accepté (aucun credential ni cible de production visible, aucun `callerPolicy: any`, aucun hôte inattendu).
- **Limites** : le caractère « recette » des credentials repose sur leurs noms, leurs identifiants et leur admission par la politique de Kris (non lue) ; `QsgMYbHgIoSNeYG2` (« Appels ») est hors périmètre, non lu : recette selon Kris au 30/11 (D-088) [D], état au 02/12 [NV]. Le plafond de consommation côté OpenAI n'est pas observable par le script [NV] ; seuls les plafonds d'enveloppe de l'appelant sont constatés. L'acceptation effective d'un appel vers un candidat à liste d'appelants vide n'est pas prouvée (aucune exécution).

## 4. Blocage : `publier` en HTTP 415

- [V] Code 1, `reponse inattendue : statut HTTP 415`, journalisé `erreur` / `technique`. L'état n'a pas changé (inactif).
- [V, lecture du code] `activer` est un `POST` sans corps (`n8n_acces_commun.ps1`, table des appels et transport : `ContentType` posé seulement si un corps existe). `desactiver`, de même forme, a réussi deux fois.
- [I] Windows PowerShell 5.1 ajoute à un `POST` sans corps le type `application/x-www-form-urlencoded` ; le point d'activation de n8n, qui admet un corps JSON, le rejette (415 = type de contenu refusé). Non vérifié sur l'instance. Les tests du module sont sur transport simulé ; c'est le premier `publier` réel.
- **Correction proposée (DEVOS)** : pour `activer` seulement, envoyer le corps `{}` en `application/json`, avec test ; revue SECURITY ; fusion ; nouvelle empreinte du module (fiche 06, condition N-1). Je n'ai modifié aucun script.

## 5. Contrôles hors réseau déjà faits [V]

| Simulation | Référence | Résultat |
|---|---|---|
| `CAMP-EVAL-01` (12 bis.5 b) | `GO_CAMP_SIM12B_A` | code 0 ; 3 passes `eval`, 12 scénarios, 78 ignorés, 93 tours ; 1,023 à 2,511 USD ; conforme |
| `CAMP-QR-01` | `GO_CAMP_SIM_QR01V042` | code 0 ; 128 tours ; 1,408 à 3,456 USD ; conforme |
| `CAMP-QR-01-V041` | `GO_CAMP_SIM_QR01V041` | idem ; conforme |
| `CAMP-QR-02` (12 ter pas 5) | `GO_CAMP_SIM_QR02V042R` | code 0 ; 128 tours ; passes R1 à R3 `redaction`, T1 `demo_selection` ; conforme |

Contrôle du cumul (lot 1, `--cumul-declare 0`, source ZEUS, D-117) : `LANCEMENT_POSSIBLE`, estimation haute 3,456 USD, aucune synthèse `ENV-QUALYS`. À rejouer avant le lancement.

Références **non consommées** : `GO_CAMP_TEST12B_A`, `GO_CAMP_QR01V042_A`, `GO_CAMP_QR01V041_A`, `GO_CAMP_QR02V042R_A`.

## 6. Campagnes

| Lot | Campagne / version | Référence | Dossier de sortie | Tours | Erreurs | Coût | Cumul |
|---|---|---|---|---|---|---|---|
| 1 | CAMP-QR-01 / v0.4.2 | `GO_CAMP_QR01V042_A` | non joué | 0 | | 0 | 0 |
| 2 | CAMP-QR-01-V041 / v0.4.1 | `GO_CAMP_QR01V041_A` | non joué | 0 | | 0 | 0 |
| 3 | CAMP-QR-02 / v0.4.2-r | `GO_CAMP_QR02V042R_A` | non joué | 0 | | 0 | 0 |

Aucune campagne réservée jouée ; réserve non ouverte par moi ; aucun `execution` appelé.

## 7. Écarts

- v0.4.2-r créé et lu (12 ter pas 1 et 2) alors que le contrôle 12 bis.5 (a) n'est pas passé (la fiche demande « 12 bis faite »). Création inactive, prévue par le mandat, sans réglage de l'appelant.
- 12 bis.5 (a) non joué (canal impubliable).
- Fichier de travail de 12 bis.4 produit par remplacements de texte dans un script temporaire (et non à l'outil d'édition), pour ne pas faire apparaître le chemin du webhook.
- QR-OUTILS §4.2 pas 2 (`HEAD` = `main`) remplacé par les `git diff` du §1.
- C-E3 : fichiers **conservés** dans `C:\NILS\campagnes\n8n_travail\` tant que 12 bis n'est pas terminée : `appelant_avant.json`, `appelant_apres.json`, `appelant_12bis.json` (portent le chemin), `OPS-01H_appelant_lire.json`, `OPS-01Q_appelant_lire.json`, `v041_lu.json`, `v042_lu.json`, `v042r_lu.json`.

## 8. Reprise, une fois `publier` corrigé et fusionné

1. Vérifier les nouvelles empreintes sur `main`, `lister` (4 workflows, tous inactifs).
2. Appelant : dans `appelant_12bis.json`, `ouvert_jusqu_au` à quelques heures ; `depublier`, `modifier`, relecture 4.9, `publier`.
3. 12 bis.5 (a) : `CAMP-INT-01`, `GO_CAMP_TEST12B_A`, `-MaxTours 1` ; attendu `refus:campagne_non_ouverte`, code 2, « Inscrire registre » non exécuté. Puis fermeture (pas 6) ; supprimer les fichiers du C-E3.
4. Lots 1 à 3 selon QR-OUTILS §4 (gel, simulation, cumul, fenêtre N-5, `campagne.ps1` en arrière-plan, fermeture et `depublier`). Lot 3 : `conducteur_id` = `YyaAmB39959DcXtH` (12 ter pas 3). Lot 2 : `fgMUFyq8iDMgbmjS`. Lot 1 : `tldnCqO3wxXzB1Nx`.
5. Au premier tour du lot 1, vérifier dans `execution` que l'appel du conducteur n'est pas refusé (`callerPolicy`).
