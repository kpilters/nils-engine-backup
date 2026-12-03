# V2-EMPL : création de l'emplacement stable du conducteur (recette, inactif)

- **Auteur** : HÉPHAÏSTOS. **Mandant** : ZEUS, GO 3 ; D-175. **Date** : 03/12/2026.
- **Références** : `SEC-V2-ACCES_avis.md` §5.2 point 1 ; `V2-ACCES_rapport.md` §13.3 étape 2.
- **Notation** : [V] vérifié (exécuté ou lu par HÉPHAÏSTOS) ; [D] déclaré ; [I] inféré ; [NV] non vérifié.
- **MCP** : aucun outil `mcp__` utilisé ; notices de serveurs présentes dans le contexte, aucune suivie.
- Branche `eng/v2-acces`, HEAD `835f683` ; rien commité ; aucune production.

## 1. Résultat

| Point | Relu après `modifier` [V] |
|---|---|
| Identifiant (16 caractères) | **`7DOJzipKe6FNqAPJ`** |
| Nom exact | `NILS ENGINE — Conducteur emplacement stable` |
| Tag | `MU6m9lalhdOYer6V` : `nils-engine` |
| État | `active` faux ; `activeVersionId` et `activeVersion` nuls ; `isArchived` faux ; `triggerCount` 0 |
| Appelants | `callerPolicy` = `workflowsFromAList` ; `callerIds` = `4U4zWJNCNq1GNvk3` (seul) |
| Conservation | succès `all`, erreurs `all`, manuelles `true`, progression `false` |
| Autres réglages | `executionTimeout` 150 ; `executionOrder` `v1` ; `availableInMCP` `false` |
| Version | `versionId` `1e57a455-876e-40d1-bdf0-d0eafa56249c` (inchangé par le `modifier` de réglages) ; `versionCounter` 1 puis 2 |
| Dates (UTC) | créé 06:49:10.072 ; mis à jour 06:49:52.165 |
| Exécutions | 0 |

Non publié, rien exécuté. Aucune écriture sur un autre workflow.

## 2. Opérations (journal `C:\NILS\journaux\n8n_acces\n8n_acces_journal.jsonl`, lignes 223 à 229, toutes `ok`) [V]

| Heure UTC | Opération | Résultat |
|---|---|---|
| 06:49:04 | `lister` | 4 workflows, tous inactifs, aucun de ce nom |
| 06:49:12 | `creer`, suffixe `Conducteur emplacement stable` | `7DOJzipKe6FNqAPJ`, tag posé, inactif ; corps `e3a326ffe500c48d056967f8cd5a043d80d4aea5e07582de2661d8bb442394e6` |
| 06:49:19 | `lire` (avant) | code 0 |
| 06:49:54 | `modifier` | code 0 ; corps `7155c46c0c1d43032d59b55d75306bab66fe24354600037397ead84c288c1688` |
| 06:50:10 | `lire` (après) | code 0 |
| 06:50:13 | `lister` | 5 workflows, tous inactifs |
| 06:50:14 | `executions` | 0 |

- Réglages forcés par le script à `creer` (journal, `reglage_force`) : `availableInMCP` `true` vers `false` ; D-113 : `saveDataSuccessExecution` et `saveDataErrorExecution` `none` vers `all`, `saveManualExecutions` `false` vers `true`.
- Codes admis E15 (`creer` et `modifier`) : « Requête OpenAI (rédaction) (base) », « Requête OpenAI (reprise) (base) », « Préparer la rédaction », « v0.4 Validation et restitution », « Requête OpenAI (rédaction) », « Requête OpenAI (reprise) ».
- Fichier de `modifier` : copie de la sortie de `lire`, une seule occurrence remplacée, **une ligne différente sur 1614** (`callerIds` : `""` vers `"4U4zWJNCNq1GNvk3"`).

## 3. Conformité au candidat [V]

- Candidat `engine\conducteur\V04_2R\candidat\workflow_conducteur_v0_4_2r_cand.json`, SHA-256 `0da0d185c0b2573e6812429757d54065e3733c8e5610d237ce847058362356e0`, conforme au mandat avant `creer`, identique après.
- Après `modifier` : 53 nœuds, **0 différent** du candidat (comparaison canonique, toutes clés) ; connexions égales.
- Entre les deux lectures : seuls `settings` (la seule clé `callerIds`), `updatedAt` et `versionCounter` changent.
- Types : `executeWorkflowTrigger` 1, `code` 37, `if` 8, `executeWorkflow` 2, `postgres` 2, `httpRequest` 2, `stickyNote` 1.
- Credentials (identifiants et noms) : `WSQpdzVhUBRiXYDs` OpenAI NILS recette ; `eOLfM3kwqqTQl6TG` NILS FanZone Recette - n8n ; `RnVmtAcnLn3TDf0f` NILS EOS Recette - n8n.
- Cible `executeWorkflow` : `QsgMYbHgIoSNeYG2` seule.
- `outils\n8n_acces.ps1` `ea5a8b9bd2169cc7c2e39b62c8d760a51e1c47ec357e5d8cb10f16097f5f1714` et `n8n_acces_commun.ps1` `d86ca5b67daf7095dbc0c9e5563b3b94ada556358beab2b5e78fa81be2ad6f78` (relevés avant les opérations).

## 4. Réglages : envoyés et rendus (noms de clés) [V]

| Moment | Clés de `settings` |
|---|---|
| Envoyées à `creer` (10 ; candidat après forçages [I code du script]) | `availableInMCP`, `binaryMode`, `callerIds`, `callerPolicy`, `executionOrder`, `executionTimeout`, `saveDataErrorExecution`, `saveDataSuccessExecution`, `saveExecutionProgress`, `saveManualExecutions` |
| Rendues avant `modifier` (9) | les mêmes **sans `binaryMode`** |
| Envoyées à `modifier` (9) | les 9 rendues |
| Rendues après `modifier` (9) | identiques |

- **Réglage rendu sans avoir été envoyé : aucun.**
- **Réglage envoyé et non rendu : `binaryMode`** (valeur du candidat : `separate`).
- Champs de premier niveau rendus par `lire` : `id`, `name`, `description`, `active`, `activeVersionId`, `createdAt`, `updatedAt`, `isArchived`, `versionId`, `versionCounter`, `sourceWorkflowId`, `triggerCount`, `nodes`, `connections`, `nodeGroups`, `settings`, `staticData`, `pinData`, `meta`, `tags`, `shared`, `activeVersion`, `parentFolder`. `pinData` et `staticData` vides.

## 5. Empreintes des fichiers hors dépôt [V]

Dossier temporaire de session `C:\Users\KTSERV~1\AppData\Local\Temp\claude\688d0b708a67b88f\0d97b2bc-78c4-4468-b4d5-4541b251941b\scratchpad` (non durable).

| Fichier | SHA-256 |
|---|---|
| `v2empl_lire_avant.json` | `990d2bcb494b8f46a2466286eca8e21fa12518ab066e2ce9ec018fb343f7570c` |
| `v2empl_modifier.json` | `05198c8bafcdbbe9f25bdb97030f628fc564be96ba4b4e3d1f98b20a202a1cc7` |
| `v2empl_lire_apres.json` | `ba5b1301148a9d24ed8706fe9430e2122c5390a5a4122d3e2067afd73fa54aa8` |

Empreintes canoniques (méthode locale à cette mission, clés triées ; ce n'est pas la fonction d'état des outils « Appels ») : nœuds `ec39c7ecb81796b44d85d0bb6e53a287f22d1f71cb56dcde321c0b3a3fe9581b` ; connexions `55f41afd2ede44e46661e2dce1d22be59116d1d4ed568565a655c4a021d8e4ce`.

## 6. Écarts et limites

1. **`binaryMode` non rendu après `creer`.** Constaté à la première lecture. J'ai poursuivi jusqu'au `modifier` après avoir vérifié que la relecture antérieure du v0.4.2-r `YyaAmB39959DcXtH` (`C:\NILS\campagnes\n8n_travail\v042r_apres_variante.json`, SHA-256 `e9633d4da89d9056ffc53d78b5db38b5a7065894683177944c20561705fefc43`, égal à celui d'OPS-03-04) porte exactement les 9 mêmes clés, donc sans `binaryMode`. Je l'ai tenu pour un comportement déjà observé de l'instance [I] et non pour un écart d'arrêt : ce jugement est le mien, à confirmer par ZEUS et SECURITY. Son effet à l'exécution sur cet emplacement : [NV].
2. **Unicité du nom** : `lister` ne montre que les workflows portant à la fois le préfixe et le tag ; un homonyme hors tag ne serait pas vu [NV].
3. **Commande locale erronée** : un fragment parasite en fin d'une commande de lecture du candidat a donné un code 1 (commande PowerShell inconnue), après l'affichage des valeurs attendues. Ce n'est ni un refus d'outil ni un refus du script ; aucun accès n8n dans cette commande.
4. Aucun refus d'outil ni de script.
5. Appel effectif de cet emplacement par l'appelant, publication et effet de la liste : [NV] (rien publié, rien exécuté). Aucune recette prononcée.

## 7. Prochaine action proposée

DEVOS : remplacer la seule valeur de `$script:AppelsEmplacement` par `7DOJzipKe6FNqAPJ`, après la décision de ZEUS sur le test « livré sans emplacement » (D2, `V2-ACCES_rapport.md` §13.3) ; puis SECURITY (diff, la présente preuve, empreintes, point 6.1) et fusion.
