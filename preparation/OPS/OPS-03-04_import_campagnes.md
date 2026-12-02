# OPS-03 + OPS-04 : import en recette et campagnes publiques du comparatif (suivi de reprise)

- **Auteur** : HÉPHAÏSTOS. **Mandant** : ZEUS, GO 3 ; GO de Kris D-114 et D-125. **Date** : 02/12/2026.
- **Notation** : [V] vérifié (preuve) ; [D] déclaré (source) ; [I] inféré ; [NV] non vérifié.
- **Outils MCP** : aucun outil `mcp__` ne m'est proposé (notices de serveurs présentes dans le contexte, aucune utilisée).
- Rien n'est commité ; branche `eng/v043` non changée.

## 0. État actuel (à lire pour reprendre)

| Point | État |
|---|---|
| Étape A, import | **incomplète** : arrêt au pas 12 bis.4.10 (`publier`), erreur technique HTTP 415, code 1 |
| Étape B, campagnes | **aucune jouée** ; 0 tour, 0 USD ; cumul `ENV-QUALYS` 0 USD (déclaré, D-117) |
| Appelant `4U4zWJNCNq1GNvk3` | **non publié** (inactif), `campagnes_ouvertes: []`, `ouvert_jusqu_au: null`, `conducteur_id` = v0.4.2 `tldnCqO3wxXzB1Nx`, contenu APP-3 [V relecture] |
| Candidats | v0.4.1, v0.4.2, v0.4.2-r créés, inactifs, conformes au fichier de `main` [V] |
| Blocage | `publier` ne fonctionne pas sur l'instance : aucune campagne ni le test (a) de 12 bis.5 ne sont possibles |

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
