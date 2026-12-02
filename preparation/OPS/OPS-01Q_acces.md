# OPS-01Q : accès n8n de QUALYS en lecture, contre-constat d'OPS-01H

- **Émetteur** : QUALYS. **Mandant** : ZEUS, GO 3, D-112 (accès de QUALYS en lecture), D-115. **Date** : 02/12/2026.
- **Opérations** : `lister`, `lire`, `executions`, par `outils\n8n_acces.ps1 -Agent QUALYS`. Aucune opération `execution` (hors mandat), **aucune écriture tentée**, aucune campagne, aucun webhook appelé, coût nul.
- **Indépendance** : constats établis sans reprendre les fichiers ni les extractions d'HÉPHAÏSTOS. QUALYS a fait sa propre lecture et utilisé son propre script d'extraction. La séparation reste fonctionnelle : le profil QUALYS du script est une règle de mandat (`-Agent` est déclaratif), et la clé n8n est la même pour tous.
- **Confidentialité** : ce document ne reproduit ni chemin de webhook, ni hôte, ni adresse, ni IP, ni métadonnée de compte. La sortie de `lire` est conservée hors dépôt et n'a pas été affichée : seuls des champs choisis en ont été extraits.
- Script `outils\n8n_acces.ps1` `ea5a8b9b…`, `n8n_acces_commun.ps1` `d5b6eff5…` (inchangés par ACCES-C4), copie de travail `eng/pg-g4` `23d2577`.

## 1. Opérations et preuves [V]

| Heure UTC | Commande | Code | Sortie |
|---|---|---|---|
| 18:35:10 | `& C:\NILS\nils-engine\outils\n8n_acces.ps1 -Agent QUALYS -Operation lister` | 0 | 1 workflow dans le périmètre |
| 18:35:15 | `... -Agent QUALYS -Operation lire -Id 4U4zWJNCNq1GNvk3 \| Out-File -Encoding utf8 C:\NILS\campagnes\n8n_travail\OPS-01Q_appelant_lire.json` | 0 | 130 988 octets, SHA-256 `e3a34ab558a7f61837a5fbfac93c9d7f3e73d6d63d9e2b355a83eccb3f3ac004` |
| 18:35:37 | `... -Agent QUALYS -Operation executions -Id 4U4zWJNCNq1GNvk3` | 0 | 8 exécutions |

Journal `C:\NILS\journaux\n8n_acces\n8n_acces_journal.jsonl` : 12 lignes avant, 15 après. Les 3 lignes ajoutées sont `agent=QUALYS`, opérations `lister`, `lire`, `executions`, résultat `ok`, avec `sha256_corps` et `reglage_force` vides : **aucun corps n'a été envoyé**. Les 12 lignes précédentes s'arrêtent à 18:04:56 (fin d'OPS-01H) : **aucune opération n'a eu lieu entre OPS-01H et OPS-01Q**.

**Fait marquant** : la sortie de `lire` a **exactement la même empreinte** (`e3a34ab5…`) que celle consignée par HÉPHAÏSTOS en OPS-01H §3. L'état de l'appelant n'a pas changé à l'octet depuis, et la date de mise à jour reste `2026-12-02T16:24:33.345Z`.

## 2. Constats principaux d'OPS-01H : confirmés

| Constat d'OPS-01H | Lu par QUALYS | Verdict |
|---|---|---|
| Périmètre : un seul workflow, l'appelant `4U4zWJNCNq1GNvk3`, publié | `lister` : 1 workflow, `active = True`, nom `NILS ENGINE — Appelant de campagne candidat v0.4.1 (inactif, non exécuté)` ; tag `MU6m9lalhdOYer6V` (`nils-engine`) | **confirmé** (le nom dit « inactif », le workflow est publié) |
| D-113 : `saveDataSuccessExecution` **absent** | absent de `settings` | **confirmé : écart D-113** |
| `saveDataErrorExecution` = `all`, `saveManualExecutions` = `true` | `all`, `True` | confirmé |
| `availableInMCP` = `false`, `callerPolicy` = `workflowsFromSameOwner`, pas d'`errorWorkflow` | `False`, `workflowsFromSameOwner`, absent | confirmé |
| Clés de `settings` | `executionOrder`, `binaryMode`, `availableInMCP`, `timeSavedMode`, `saveDataErrorExecution`, `saveManualExecutions`, `callerPolicy`, `saveExecutionProgress` | confirmé |
| Canal échu, campagne restée ouverte | `ouvert_jusqu_au = '2026-11-30T23:00:00+01:00'`, **passée** à 18:35 UTC le 02/12 ; `campagnes_ouvertes = ['CAMP-DIALOGUE-KRIS']` | **confirmé** : la garde en service répondrait `canal_expire` (`garde.js` l. 21, avant toute campagne) [V code, aucun appel fait] |
| Appelant d'avant APP-2 : `campagne_enveloppe` à 3 entrées | `CAMP-INT-01`, `CAMP-EVAL-01`, `CAMP-DIALOGUE-KRIS` | confirmé |
| `conducteur_id` = v0.4.1 historique hors périmètre ; table de registre | `9RK9O2DbtINKm12l` ; `l5r56rChrVT8xgo8` | confirmé |
| `tarif_embedding_usd_par_million` = 0.13 ; `fenetre_requete_usd` = 5 | 0.13 ; 5 | confirmé |
| 14 nœuds (webhook 1, code 5, if 2, dataTable 2, postgres 1, executeWorkflow 1, respondToWebhook 2) | identique | confirmé |
| Credentials : jeton `bazhbIjWqQl78CsJ` (« NILS Campagne - jeton », `httpHeaderAuth`) ; `RnVmtAcnLn3TDf0f` (« NILS EOS Recette - n8n », `postgres`) | identique | confirmé |
| `pinData` vide ; aucun AVERTISSEMENT d'expurgation | `pinData` sans entrée ; aucun AVERTISSEMENT | confirmé |
| 8 exécutions, toutes du 30/11, mode `webhook`, aucune depuis | 249153 et 249154 `error` ; 249157, 249158, 249160, 249163, 249165, 249167 `success` ; toutes le 30/11 entre 15:36 et 15:45 UTC | **confirmé** : aucune exécution depuis le 30/11, donc D-113 n'est pas encore observable en exécution |

**Non vérifié par QUALYS** (hors mandat de cette mission) : contenu des exécutions (`execution`), et donc les constats d'OPS-01H §5 (erreur de droit sur les tarifs, 0 ligne, chaîne complète de 249167) et §7 (en-têtes d'hôte et d'adresse visibles dans `execution`). Les constats de §7 sur `lire` sont cohérents avec ce que QUALYS a observé : le fichier contient bien des champs sensibles (chemin du webhook, métadonnées de compte), d'où l'extraction champ par champ.

## 3. Écriture non tentée [V]

- Aucune commande `creer`, `modifier`, `publier`, `depublier` ni `supprimer` n'a été lancée, même pour éprouver le refus.
- Le refus d'écriture sous `-Agent QUALYS` (E6, code 2, avant toute requête) est établi hors ligne par les tests C1, rejoués dans la suite de 1362 tests (QUAL-ACCES-C4). Le code le refuse avant tout envoi (`n8n_acces_commun.ps1`, contrôle du profil QUALYS dans `Invoke-N8nAcces`).
- Journal : aucune ligne d'écriture, aucun `sha256_corps`.

## 4. Apport à 12 bis (lien avec QUAL-ACCES-C4 (b))

- La sortie réelle de `lire`, enregistrée par `Out-File -Encoding utf8`, se relit par `Get-Content -Raw -Encoding UTF8 | ConvertFrom-Json` sans erreur. La relecture que demande le pas 4.9 de la procédure est donc **praticable sur l'instance**.
- L'état réel concorde avec l'état simulé des tests 12bis (`New-SimEnService`) : publié, conducteur hors périmètre, campagne ouverte, échéance passée, `saveDataSuccessExecution` absent, `callerPolicy` = `workflowsFromSameOwner`.

## 5. Fichiers hors dépôt à traiter

`C:\NILS\campagnes\n8n_travail\OPS-01Q_appelant_lire.json` contient le chemin du webhook et des métadonnées de compte, comme le fichier d'OPS-01H, auquel il est identique. Il faut le supprimer ou le protéger avec ce dernier une fois 12 bis rapportée. QUALYS ne l'a pas supprimé : c'est la preuve de l'identité des empreintes.

## 6. Suite proposée

1. SECURITY : avis d'activation OPS-02 (§2 : écart D-113 confirmé ; canal échu confirmé).
2. HÉPHAÏSTOS, après fusion et avis : 12 bis selon les fiches corrigées (`depublier` d'abord).
3. QUALYS : nouvelle lecture après 12 bis pour constater les trois réglages D-113, puis lecture d'une exécution du contrôle à coût nul (`execution`) quand elle aura eu lieu.
