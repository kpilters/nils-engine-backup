# OPS-06 : fenêtre de dialogue de Kris sur v0.4.2-r, et C-E3

- **Auteur** : HÉPHAÏSTOS. **Mandant** : ZEUS, GO 3 ; D-125, D-130, D-133. **Date** : 02/12/2026, vers 23:10 (+01:00).
- **Notation** : [V] vérifié (preuve) ; [D] déclaré (source) ; [I] inféré ; [NV] non vérifié.
- **Outils MCP** : aucun outil `mcp__` ne m'est proposé (des notices de serveurs MCP sont présentes dans le contexte ; aucune utilisée).

## 1. Pour Kris : la fenêtre est ouverte

Commande (PowerShell, une ligne) :

```
powershell -NoProfile -File C:\NILS\nils-engine\outils\dialoguer.ps1 -Campagne C:\NILS\nils-engine\preparation\K2\campagnes\CAMP-DIALOGUE-KRIS.json -GoRef GO_CAMP_DLG02_A
```

- Version : **v0.4.2-r**. Profil par défaut : `demo_selection`. Échéance : **09/12/2026 à 23:00 (+01:00)**. Enveloppe `ENV-KRIS` : 10 USD, dont **0,058226 USD** au registre après le contrôle.
- Commandes : `/fin` (quitter, à préférer à la fermeture de la fenêtre), `/nouvelle`, `/cout`, `/profil eteint|demo|demo_selection|redaction`.
- **`/profil redaction`** : accepté par le script et par la garde de l'appelant. La condition de Kris (K3-8 : dialogue après un rejeu conforme) **n'est pas remplie** (D-133) et ZEUS ne la lève pas. La taper est sa dérogation, pour ses seuls essais en recette, à consigner.
- **Aucune donnée personnelle** dans les messages : n8n conserve les exécutions (D-113). Transcriptions : `C:\NILS\campagnes\CAMP-DIALOGUE-KRIS\<horodatage>\transcript.md`.
- Limites de la garde [V, `noeuds\garde.js`] : message de 2000 caractères au plus ; historique de 60 échanges au plus (faire `/nouvelle` avant) ; un refus arrête le script, comme deux erreurs de suite.

## 2. Compatibilité (contrôle hors ligne) [V, lecture du code]

| Point | Constat |
|---|---|
| `candidat_attendu` = `nils.conducteur@0.4.1-cand` dans `CAMP-DIALOGUE-KRIS.json` | **Ne gêne pas** : `dialoguer.ps1` ne lit ni `candidat_attendu` ni `drapeaux_attendus_par_profil` (il n'appelle pas `Get-Verification`), et la requête envoyée ne les porte pas. La garde ne contrôle aucune version. Le champ et la description sont périmés ; non modifiés |
| `/profil redaction` | Admis par `dialoguer.ps1` ; `PROFILS.redaction` existe dans `garde.js`, sans restriction par campagne, sans identité. L'absence de `redaction` dans `drapeaux_attendus_par_profil` est sans effet sur le dialogue |
| Appelant en service | Structure d'APP-3 ; `publier` a passé les contrôles du script (E19, C3). `CAMP-DIALOGUE-KRIS` vers `ENV-KRIS` |
| Empreintes | campagne `2be9bb51081f94b7e69767a26bdb10f587e9c9ebe42e97be3f48f0438d600c5c` ; `dialoguer.ps1` `2c53130927ca3ceed9b9dbc9b41e3f64d3d459f776d02b1a17df97025d7b77e7` |

Le nom de l'appelant et le libellé de son nœud d'appel mentionnent encore v0.4.1 : mention périmée, la cible est `conducteur_id`.

## 3. Ouverture de la fenêtre [V]

- Avant : `lister` : 4 workflows, tous inactifs.
- Candidat `YyaAmB39959DcXtH` lu avant `publier` : 53 nœuds, types et paramètres égaux à la variante du dépôt (`01f459bdd577809c2866b3bd057d366693218314920af95e8df004c29bac31c6`) ; nœuds, connexions et réglages égaux à `v042r_apres_variante.json` ; fichier lu `v042r_avant_dlg.json` de même sha256 (`e9633d4d…`). Déclencheur `executeWorkflowTrigger` seul, aucun webhook, trois credentials de recette ; `workflowsFromAList`, seul appelant `4U4zWJNCNq1GNvk3` ; `availableInMCP` false ; `all` / `all` / `true`.
- Séquence (heures UTC du journal, 22:10:08 à 22:10:19), tout en code 0 : `publier` candidat ; `depublier`, `modifier` (sha256 du corps `2ad8606904ac…`), `lire`, `publier` appelant ; `lister`.
- Relecture avant `publier` : nom, connexions, réglages et identifiants de credentials inchangés ; seul le nœud « Paramètres » diffère, sur **deux lignes** : `campagnes_ouvertes: ['CAMP-DIALOGUE-KRIS']`, `ouvert_jusqu_au: '2026-12-09T23:00:00+01:00'`. `conducteur_id` = v0.4.2-r ; plafonds et bornes inchangés. `callerPolicy` de l'appelant : `workflowsFromSameOwner` (inchangé).
- État final (`lister`, rejoué après le contrôle) : **actifs : appelant et v0.4.2-r seulement** ; v0.4.1 et v0.4.2 inactifs.

## 4. Contrôle d'un tour : abouti [V]

- Référence `GO_CAMP_DLGCTRL_A` (**consommée**), un tour, un message synthétique non personnel, profil `demo_selection`.
- Joué par **`campagne.ps1`** (`-MaxTours 1`) avec un fichier de campagne temporaire hors dépôt (nom `CAMP-DIALOGUE-KRIS`, `ENV-KRIS`, mode `scenarios`) : `C:\Users\KTSERV~1\AppData\Local\Temp\claude\688d0b708a67b88f\0d97b2bc-78c4-4468-b4d5-4541b251941b\scratchpad\CAMP-DIALOGUE-KRIS_controle_un_tour.json`. Simulation préalable (`GO_CAMP_DLGCTRL_SIM`) : code 0. Jeton et URL lus par le script seul.
- Résultat : code 0, 1 tour sur 1 abouti, HTTP 200, 8174 ms, texte de 579 caractères, 0 erreur, refus ou anomalie ; version `nils.conducteur@0.4.2-r-cand`, drapeaux `controle_contexte` et `selection_v04` (`nils.v04.drapeaux@5`) ; coût mesuré **0,008138 USD** ; cumul `ENV-KRIS` 0,058226 USD.
- Sortie : `C:\NILS\campagnes\CAMP-DIALOGUE-KRIS\20261202-231039` ; `synthese.json` sha256 `b48f9fedd29da76d87abece63d8e35e2ae89b2cbbdd85de66a5cf1fef0281c8c`.
- Limite : `dialoguer.ps1` lui-même n'a pas été exécuté dans cette mission. Il envoie le tour par la même fonction (`Envoyer-Tour`). Le profil `redaction` n'a pas été essayé [NV sur ce montage ; joué au lot 3, D-132].

## 5. Anciens verrous [V]

`C:\NILS\campagnes\_enveloppes\ENV-KRIS.lock` et `C:\NILS\campagnes\CAMP-DIALOGUE-KRIS\verrou.lock` (vides, datés du 30/11 16:37:23) : **non tenus** avant le contrôle (ouverture exclusive réussie). Je ne les ai pas supprimés à la main ; `campagne.ps1` les a repris puis libérés, ils n'existent plus.

## 6. Fermer la fenêtre

Avant toute campagne QR, en cas d'incident, ou à la fin des essais. L'échéance ferme le canal de l'appelant mais **ne dépublie rien**. Écritures réservées à HÉPHAÏSTOS (règle de mandat) : demander la fermeture à ZEUS. Ordre :

```
& C:\NILS\nils-engine\outils\n8n_acces.ps1 -Agent HEPHAISTOS -Operation depublier -Id 4U4zWJNCNq1GNvk3
& C:\NILS\nils-engine\outils\n8n_acces.ps1 -Agent HEPHAISTOS -Operation depublier -Id YyaAmB39959DcXtH
& C:\NILS\nils-engine\outils\n8n_acces.ps1 -Agent HEPHAISTOS -Operation modifier -Id 4U4zWJNCNq1GNvk3 -Fichier C:\NILS\campagnes\n8n_travail\appelant_ferme_dlg.json
& C:\NILS\nils-engine\outils\n8n_acces.ps1 -Agent HEPHAISTOS -Operation lister
```

Après `modifier` : `lire` vers un fichier hors dépôt, vérifier `campagnes_ouvertes: []`, `ouvert_jusqu_au: null`, inactif ; puis supprimer ce fichier et `appelant_ferme_dlg.json` (ils portent le chemin). Arrêt d'urgence : Kris supprime la clé dans n8n.

## 7. C-E3 [V]

Dossier `C:\NILS\campagnes\n8n_travail\`. Critère : le fichier contient le chemin du webhook (recherche en mémoire, chemin non affiché). Après suppression, aucun autre fichier sous `C:\NILS\campagnes` ne le contient.

**Supprimés (31)** :
- `appelant_12bis`, `appelant_apres`, `appelant_avant`, `appelant_avant_12ter`, `appelant_avant_dlg`, `appelant_reprise2` (`.json`) ;
- `appelant_fenetre`, `appelant_fenetre_dlg`, `appelant_fenetre_essaiB`, `appelant_fenetre_lot1`, `appelant_fenetre_lot2`, `appelant_fenetre_lot3` ;
- `appelant_ferme_lot2`, `appelant_ferme_lot3` ;
- `appelant_relecture`, `appelant_relecture_dlg` (sha256 `dd2864ef4135ada310394fd14cd157c485cf8666685e2fed652b7f5967867dec`), `appelant_relecture_essaiB`, `appelant_relecture_ferme`, `appelant_relecture_ferme_essaiB`, `appelant_relecture_ferme_lot1`, `_lot2`, `_lot3`, `appelant_relecture_lot1`, `_lot2`, `_lot3` ;
- `execution_essai_251376`, `execution_lot1_251371`, `execution_lot1_251372`, `execution_test12b` ;
- `OPS-01H_appelant_lire`, `OPS-01Q_appelant_lire`.

Les rapports antérieurs qui citent ces fichiers ne peuvent plus être revérifiés sur pièces.

**Gardés** :
- `appelant_ferme_dlg.json` : seul fichier restant qui porte le chemin, nécessaire à la fermeture (sha256 `946c52c68321329f17acfedf3a0d89c0822637353efc3b02071f09eabc5fed40`) ;
- les trois fichiers du comparatif : `v041_apres_variante.json` (`96da5a9a…`), `v042_apres_variante.json` (`d18e669c…`), `v042r_apres_variante.json` (`e9633d4d…`), empreintes égales à celles d'OPS-03-04 §R3.1 ;
- sans le chemin, hors critère : `cumul_*`, `sim_*`, `executions_*.txt`, `execution_essai_251377.json`, `v04*_lu.json`, `v04*_avant_*.json`.

## 8. Écarts et suites

- Contrôle joué par `campagne.ps1` avec un fichier temporaire, et non par `dialoguer.ps1 -Messages` : ma fiche de rôle n'admet le lancement que par `campagne.ps1`.
- **Hôte en clair dans d'anciens journaux** : des `journal.log` du 30/11 sous `C:\NILS\campagnes\CAMP-DIALOGUE-KRIS\` (format antérieur à N-A) portent l'hôte. En lisant deux d'entre eux pour les verrous, il est apparu dans la sortie de mon outil. Je ne l'ai recopié dans aucun fichier ni message. Nettoyage à décider par ZEUS ; les autres dossiers de sortie n'ont pas été examinés sur ce point.
- Fichiers de fenêtre produits par remplacement de texte en PowerShell, pour ne pas afficher le chemin.
- Pendant la mission, `main` est passé de `f5f7cff` à `4fc7fb2` (commit d'un autre intervenant : deux fichiers `preparation\OPS\L2_ATHENA_*`), sans effet sur les scripts ni les campagnes. Je n'ai rien commité ni changé de branche.
- Aucun refus d'outil ni de script. Aucun `supprimer` ni `execution` n8n. Aucune autre campagne jouée.
- À faire par ZEUS : consigner l'heure d'ouverture (02/12, 23:10 +01:00) dans `DECISIONS.md` si D-133 ne suffit pas ; fermeture au plus tard le 09/12 à 23:00 et avant les campagnes réservées.
