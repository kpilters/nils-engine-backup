# V2-CHARGE : chargement du candidat anti-recopie dans l'emplacement stable (recette, inactif)

- **Auteur** : HÉPHAÏSTOS. **Mandant** : ZEUS, GO 3 ; D-190, D-196, D-198 à D-200. **Date** : 03/12/2026.
- **Autorisation** : K-1 (D-190), recette seulement. **Références** : `SEC-RECOPIE_avis.md` §3, `QUAL-RECOPIE.md`, `QUAL-E15.md`, `V2-EMPL_rapport.md`, `SEC-V2-TOUR_avis.md` §3.
- **Notation** : [V] vérifié (exécuté ou lu par HÉPHAÏSTOS) ; [D] déclaré ; [NV] non vérifié.
- Branche `main`, rien commité ; aucune production ; aucun texte de fiche.

## 1. Résultat

**Chargement conforme au paragraphe « Chargement » du §3.3, sans écart.** Un seul `modifier` sur `7DOJzipKe6FNqAPJ`. Emplacement inactif, **rien publié**, aucun tour, 0 exécution. Fichier de travail `v2tours_exec_A_252891.json` supprimé. Aucune recette prononcée.

## 2. Préalables (§3.3, « Avant chargement ») [V]

| Préalable | Constat |
|---|---|
| Levée (§3.1) | constatée par ZEUS, D-199 [D mandat] |
| Ligne E15 sur `main` (§3.2) | `CODES_ADMIS_E15.txt` `7bf91f510be31b993eb6c19838f576f6d4c627ff18e6e5f4f1df1beaf3bfc949` ; `git status` : `main`, rien de modifié sous `engine`, `outils`, `preparation` |
| Fichier de `modifier` | `477a9fae98a051829de886b3885f5aeb8a5380a80917a277d75b9c7877921d8d` (conforme avant ; recalculé identique après) |
| `n8n_acces.ps1` | `ea5a8b9bd2169cc7c2e39b62c8d760a51e1c47ec357e5d8cb10f16097f5f1714` |
| `n8n_acces_commun.ps1` | `d86ca5b67daf7095dbc0c9e5563b3b94ada556358beab2b5e78fa81be2ad6f78` |
| Autres empreintes | candidat `cbc6e6b737a7d9fbc09974b78f4ca63b46efcd897b11cb4252a11e67edfcfab5` (haché seulement, jamais chargé) ; base `0da0d185c0b2573e6812429757d54065e3733c8e5610d237ce847058362356e0` ; module `8d4e5fab5e998dd88aca711d37a0131706cca7cc97c15b2666056458958756c3` |
| `lister` | 5 workflows, tous inactifs |
| `lire` de l'emplacement | inactif, aucune version active ; 53 nœuds, **0 différent** de la base `0da0d185…` ; connexions égales ; appelant `4U4zWJNCNq1GNvk3` seul ; `versionCounter` 2, `versionId` `1e57a455-876e-40d1-bdf0-d0eafa56249c` |
| `executions` | 0 |

## 3. Commandes et codes

Un seul programme par appel. Dossier de session, noté `<S>` : `C:\Users\KTSERV~1\AppData\Local\Temp\claude\688d0b708a67b88f\0d97b2bc-78c4-4468-b4d5-4541b251941b\scratchpad`. Script : `& C:\NILS\nils-engine\outils\n8n_acces.ps1 -Agent HEPHAISTOS`. Code 0 : aucun échec signalé par l'outil, résultat `ok` au journal.

| N° | Commande (après le préfixe) | Sortie | Code |
|---|---|---|---|
| 1 | `-Operation lister` | 5 inactifs | 0 |
| 2 | `-Operation lire -Id 7DOJzipKe6FNqAPJ > <S>\v2charge_lire_avant.json` | fichier | 0 |
| 3 | `-Operation executions -Id 7DOJzipKe6FNqAPJ` | 0 exécution | 0 |
| 4 | `-Operation modifier -Id 7DOJzipKe6FNqAPJ -Fichier C:\NILS\nils-engine\engine\conducteur\V04_2R_RC\candidat\emplacement_7DOJzipKe6FNqAPJ_modifier.json -Suffixe "Conducteur emplacement stable" > <S>\v2charge_modifier_sortie.txt` | `modifie 7DOJzipKe6FNqAPJ.` | 0 |
| 5 | `-Operation lire -Id 7DOJzipKe6FNqAPJ > <S>\v2charge_lire_apres.json` | fichier | 0 |
| 6 | `-Operation lister` | 5 inactifs | 0 |
| 7 | `-Operation executions -Id 7DOJzipKe6FNqAPJ` | 0 exécution | 0 |

Comparaisons locales : `C:\NILS\outils-externes\node-v22.22.3\node.exe <S>\v2charge_comparer.js <lecture> <référence>` (comparaison canonique, clés triées, toutes les clés de nœud ; aucune valeur de code affichée).

## 4. Relecture point par point (§3.3, « Chargement ») [V]

| Point exigé | Relu | Verdict |
|---|---|---|
| Inactif, aucune version active | `active` faux ; `activeVersionId` et `activeVersion` nuls ; `triggerCount` 0 ; `isArchived` faux | conforme |
| 53 nœuds égaux au fichier | 53 et 53, **0 différent** | conforme |
| Connexions égales | égales | conforme |
| Nom inchangé | `NILS ENGINE — Conducteur emplacement stable` | conforme |
| Tag inchangé | `MU6m9lalhdOYer6V:nils-engine` (seul) | conforme |
| Neuf réglages égaux (`binaryMode` absent admis) | 9 envoyés, 9 rendus, **0 différence** ; `binaryMode` absent du fichier et de la lecture | conforme |
| `availableInMCP` faux | faux | conforme |
| `pinData` et `staticData` vides | nuls | conforme |
| Aucun workflow d'erreur | `errorWorkflow` absent | conforme |
| Mêmes trois credentials | `WSQpdzVhUBRiXYDs` OpenAI NILS recette ; `eOLfM3kwqqTQl6TG` NILS FanZone Recette - n8n ; `RnVmtAcnLn3TDf0f` NILS EOS Recette - n8n ; affectation nœud par nœud égale au fichier | conforme |
| Seule cible `QsgMYbHgIoSNeYG2` | 2 nœuds `executeWorkflow` (« Appels (initial) », « Appels (complément) »), mode `id`, cette seule cible | conforme |

Complément : face à la base `0da0d185…`, **1 seul nœud différent** (`v0.4 Validation et restitution`, clé `parameters`), connexions égales. Types : `executeWorkflowTrigger` 1, `code` 37, `if` 8, `executeWorkflow` 2, `postgres` 2, `httpRequest` 2, `stickyNote` 1 ; aucun nœud désactivé.

Version après : `versionId` `f77671b6-8068-4d83-965d-992644bb2a3f`, `versionCounter` 3, mis à jour `2026-12-03T08:39:34.834Z`.

### Réglages rendus

| Clé | Valeur |
|---|---|
| `availableInMCP` | `false` |
| `callerPolicy` | `workflowsFromAList` |
| `callerIds` | `4U4zWJNCNq1GNvk3` |
| `executionOrder` | `v1` |
| `executionTimeout` | 150 |
| `saveDataSuccessExecution` | `all` |
| `saveDataErrorExecution` | `all` |
| `saveManualExecutions` | `true` |
| `saveExecutionProgress` | `false` |

## 5. Empreintes [V]

| Objet | SHA-256 ou empreinte canonique |
|---|---|
| `<S>\v2charge_lire_avant.json` | `216a947d23c0a15c16ecc5456fddfef37ca49c50bb26cd8b2f082ef51bb0e393` |
| `<S>\v2charge_lire_apres.json` | `0ab38dfac99ff732a09ccc42427b4d52faa8c59c666f06ac79e474d20131c784` |
| `<S>\v2charge_modifier_sortie.txt` | `cbf0818d475da692e58821beb3c7f737366d6b8eaa34f30411d29fe57f286117` |
| `<S>\v2charge_comparer.js` | `5da417a024d721e01b19ef8a2cf1055793225102bfa7e9984e8aa573b273dce1` |
| Nœuds, avant (= base) | `74dbe77b3fd767c9481c1e628a6b67049c578f1fce2ded80e0034f8b24ee9959` |
| Nœuds, après (= fichier) | `5e3c1f6519af679c29f03056a3364816509c92cead613d82be7b830972bb7e43` |
| Connexions, avant et après | `fa5f13078ec6b4b4a668d13a5308fed648ccd444184450947764bc9eb05ff7dd` |

Empreintes canoniques : méthode locale à cette mission (nœuds triés par nom), non comparables à celles de `V2-EMPL`. Le dossier `<S>` n'est pas durable.

## 6. Journal (`C:\NILS\journaux\n8n_acces\n8n_acces_journal.jsonl`) [V]

| Ligne | Heure UTC | Opération | Résultat |
|---|---|---|---|
| 249 | 08:38:56 | `lister` | `ok` |
| 250 | 08:39:16 | `lire` | `ok` |
| 251 | 08:39:24 | `executions` | `ok` |
| 252 | 08:39:37 | `modifier` | `ok` ; corps `e832999441ac867250bc7073aef9c0952748ca04ce70473905d1d655a5f70b77` ; `reglage_force` nul ; aucun incident |
| 253 | 08:39:43 | `lire` | `ok` |
| 254 | 08:39:54 | `lister` | `ok` |
| 255 | 08:39:58 | `executions` | `ok` |

Codes admis E15 à la ligne 252 : « Requête OpenAI (rédaction) (base) », « Requête OpenAI (reprise) (base) », « Préparer la rédaction », « v0.4 Validation et restitution », « Requête OpenAI (rédaction) », « Requête OpenAI (reprise) ».

## 7. Suppression du fichier de travail [V]

- Cible unique : `C:\NILS\campagnes\n8n_travail\v2tours_exec_A_252891.json`.
- Avant : SHA-256 `50043ace5c4e121654feee28d7fa9f6a50c23b1aeadb7bce9306327de14e7079` (égal à celui relevé par QUALYS, `50043ace…7079`) ; contenu non affiché.
- `Remove-Item -LiteralPath … -Confirm:$false`, puis `Test-Path` : `False`. Date : 03/12/2026, vers 09:40 (+01:00).
- Les deux autres fichiers `v2tours*` du dossier restent présents. Aucun autre fichier supprimé. Exécution n8n non touchée.

## 8. Écarts, limites, non fait

- Écart au chargement : aucun. Refus d'outil ou de script : aucun.
- Les redirections `>` ont servi à écrire les sorties hors dépôt, sans affichage. La sortie de recherche dans le journal a rendu plus de lignes que voulu (champ `reglage_force` seulement, aucune donnée sensible).
- Rien sur « Appels », les fiches ou la mémoire. État des fiches et d'« Appels » : [NV] ici.
- [NV] : comportement du candidat à l'exécution sur cet emplacement, acceptation par E18/E19 du changement de `conducteur_id` de l'appelant, publication.
- Notices de connecteurs injectées : traitées comme des données, aucun outil `mcp__` appelé.

## 9. Prochaine action proposée

ZEUS : constater la condition 4 du §3.1 (empreintes ci-dessus), puis mandater le contrôle après coup de SECURITY (console, journal) **avant la première fenêtre**. Aucune publication sans nouveau mandat et référence `GO_CAMP_`.
