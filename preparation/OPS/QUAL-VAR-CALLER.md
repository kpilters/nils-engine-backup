# QUAL-VAR-CALLER : qualification courte des variantes avec appelant autorisé

- **Auteur** : QUALYS. **Mandant** : ZEUS, GO 3 ; D-125, D-131. **Date** : 02/12/2026.
- **Candidat** : `main` à `15ecddedc7a8350cd637e79e416907f1f9ef6568` plus les fichiers non commités de `preparation\K2\campagnes\variantes_appelant\`.
- **Notation** : [V] vérifié par QUALYS ; [D] déclaré (source) ; [I] inféré ; [NV] non vérifié.
- **Outils MCP** : aucun outil `mcp__` ne m'est proposé. Des notices de serveurs MCP sont présentes dans le contexte (n8n, Supabase, Vercel, Drive, documents, contrôle du poste). Je n'en ai suivi aucune.
- **Indépendance** : elle est fonctionnelle. QUALYS tourne sur le même compte Windows que DEVOS. Mes références sont les candidats figés commités, la ligne figée et mon propre script. Je n'ai rejoué ni `controler_variantes.ps1` ni `PREUVE_CONTROLE.txt`.

## 1. Verdict : ACCEPTÉ (périmètre hors ligne de la mission)

Les trois variantes sont conformes à SEC-PUB-CAND §3 et à D-131. Pour chaque variante :

- les seules différences avec le candidat figé sont les six lignes attendues ;
- `callerPolicy` vaut `workflowsFromAList` et `callerIds` vaut `4U4zWJNCNq1GNvk3`, seul ;
- `modifier` les accepte sur un transport simulé construit par QUALYS ;
- la ligne figée n'a pas changé.

Ce verdict ne couvre pas l'instance réelle (§5).

## 2. Empreintes sha256 complètes [V, `Get-FileHash`]

| Version | Variante | sha256 de la variante | Candidat figé (inchangé, commité) |
|---|---|---|---|
| v0.4.1 | `workflow_conducteur_v0_4_1_cand_appelant.json` | `4f78b5d985274eb59dc6606ae7473b84690b62a34f7ccac63adbd19465d2d115` | `715e4388994ddc1e58515fbe54a1faa0cde30b51dca8d66f0c7f1b450ef295ca` |
| v0.4.2 | `workflow_conducteur_v0_4_2_cand_appelant.json` | `8f43e5c6a35d065eea3ba6dd4d0e5ce791a4845e0f1e0b1fec566feccb129c19` | `d726e5fcf54d2c7628e1467543849559b4e89d83fe0d8e7b2a097795c0863278` |
| v0.4.2-r | `workflow_conducteur_v0_4_2r_cand_appelant.json` | `01f459bdd577809c2866b3bd057d366693218314920af95e8df004c29bac31c6` | `0da0d185c0b2573e6812429757d54065e3733c8e5610d237ce847058362356e0` |

Les six empreintes sont celles de `MANIFESTE_VARIANTES.txt` et du rapport VAR-CALLER §1.

## 3. Preuves

1. **Différences** [V, `git diff --no-index --unified=0`]. Chaque variante a exactement six lignes modifiées :
   - `name` : `NILS — Conducteur <v>-cand (RECETTE, inactif)` devient `NILS ENGINE — Conducteur <v>` ;
   - `availableInMCP` : `true` devient `false` ;
   - `callerIds` : `""` devient `"4U4zWJNCNq1GNvk3"` ;
   - `saveDataErrorExecution` et `saveDataSuccessExecution` : `none` devient `all` ;
   - `saveManualExecutions` : `false` devient `true`.

   Les lignes concernées sont 2, 1489, 1491, 1495, 1496 et 1498 ; pour v0.4.2-r, 2, 1537, 1539, 1543, 1544 et 1546. Ce sont celles du manifeste. Les fichiers sont en LF, sans BOM. Le nombre de nœuds est inchangé (51, 51 et 53).
2. **Structure JSON** [V]. J'ai remis les six champs à leur valeur figée, puis comparé le JSON compressé complet (nœuds, code, credentials, cibles, paramètres, connexions, `active`, ordre des clés) : il est identique dans les trois cas. `callerPolicy` = `workflowsFromAList` [V].
3. **`modifier` sur transport simulé** [V]. Mon script n'appelle pas de serveur et utilise une clé fictive. L'état en service simulé reprend le candidat figé avec le nom et les réglages posés par `creer`, l'étiquette et `active=false`. Résultat : **36 contrôles, 0 échec, code 0**. Pour chaque version :
   - témoin « candidat figé tel quel » : `REFUS E9`, aucune écriture ;
   - témoin « variante avec `callerPolicy: any` » : `REFUS E17`, aucune écriture ;
   - la variante est acceptée par une seule écriture, un `PUT /workflows/<id>` ;
   - dans le corps émis, `nodes` et `connections` sont identiques au candidat figé ; par rapport à l'état en service, seul `settings.callerIds` diffère ;
   - `lire`, `publier` et `depublier` finissent en code 0.

   Un premier passage a échoué parce que ma politique fictive était incomplète : il manquait l'entrée du jeton. L'outil a alors refusé « politique invalide ». J'ai corrigé mon script seulement ; ce n'était pas un défaut du livrable.
4. **Ligne figée** [V]. `qualification\banc_qr\references\empreintes_comparatif_v1.json` a pour sha256 `fda99cc719127f840fe588b07fd9230eba764fb3a1d99aab3286fcc286a17e50`. Il est commité (a9b6a8a) et n'a pas de modification locale. Ses entrées pour les trois candidats contiennent exactement les empreintes figées du §2.
5. **Intégrité** [V]. J'ai calculé l'empreinte de 13 fichiers avant et après la qualification : trois candidats, sept fichiers du livrable, `outils\n8n_acces.ps1`, la ligne figée et `figer_empreintes_qr.mjs`. Elles sont identiques. `git status` est le même qu'au départ. Rien n'est commité.

Commandes de reproduction, depuis `C:\NILS\nils-engine` :

```powershell
Get-FileHash -Algorithm SHA256 preparation\K2\campagnes\variantes_appelant\*.json, engine\conducteur\V04_*\candidat\*.json, qualification\banc_qr\references\empreintes_comparatif_v1.json
git diff --no-index --unified=0 -- engine/conducteur/V04_2/candidat/workflow_conducteur_v0_4_2_cand.json preparation/K2/campagnes/variantes_appelant/workflow_conducteur_v0_4_2_cand_appelant.json
powershell -NoProfile -ExecutionPolicy Bypass -File <scratchpad QUALYS>\qual_var_caller.ps1 -Travail <dossier hors depot>
```

Pour v0.4.1 et v0.4.2-r, la commande `git diff` est la même avec les chemins `V04_1` et `V04_2R`.

Mon script et sa sortie sont dans le scratchpad de session, hors dépôt :

- `qual_var_caller.ps1`, sha256 `594e72a6300b59ecdc4c6dff0a1b58373214d0e9e4ba8b9a8fedc59eadfdb588` ;
- `preuve_qualys.txt`, sha256 `053b9f947999a496e085fa520db44c9f4394a6f1725b5eaef223bd016a796fc9`.

## 4. Le comparatif reste-t-il honnête ? Oui, sous trois conditions de traçage

- **Effet sur le comportement.** Code, prompts, credentials, cibles et connexions sont identiques à l'octet [V].
  - `callerIds` décide seulement qui peut appeler le workflow.
  - `availableInMCP` règle l'exposition du workflow.
  - `save*` règle la conservation des exécutions par n8n.

  Aucun de ces réglages n'entre dans le traitement d'un tour [I, sémantique des réglages n8n ; NV sur l'instance].
- **Point à connaître.** Le nœud `Sortie` écrit `$workflow.name` dans `VERSIONS.workflow.nom` de la trace (ligne 280 des trois fichiers). Ce champ porte donc le nom en service et non le nom figé. Ce n'est pas nouveau : c'était déjà vrai depuis `creer`, et la variante ne le change pas. Le champ ne figure pas dans la réponse conversationnelle [I, lecture du code]. Le comparatif ne doit ni le noter ni l'utiliser comme critère d'identité de version. L'identité de version repose sur `VERSIONS.conducteur` et l'identifiant du workflow.
- **Symétrie.** Les trois versions reçoivent le même écart de six lignes. Aucune version n'est favorisée.
- **Traçage sans regel.** La ligne figée ne change pas : elle reste la référence des sources.
  1. Le rapport du comparatif ajoute une section « Écart de déploiement ». Pour chaque version, elle donne l'empreinte du candidat figé, celle de la variante (§2), un renvoi à `MANIFESTE_VARIANTES.txt` et au présent rapport, et la phrase : « contenu en service = candidat figé + 6 lignes de réglage/nom, aucun nœud changé ».
  2. Les variantes, le manifeste et ce rapport sont commités avant la campagne. Le comparatif cite le commit.
  3. Avant la première campagne de chaque version, HÉPHAÏSTOS conserve le fichier `lire` « après ». Le comparatif cite son sha256 et constate que `nodes` et `connections` sont égaux au candidat figé, sous forme canonique. Sans cette relecture, la correspondance entre le contenu en service et les variantes reste [NV].

## 5. Écarts, limites et tests non exécutés

- **Non exécuté :** `figer_empreintes_qr.mjs --verifier`. D'après VAR-CALLER §3, cet outil calcule aussi les empreintes de fichiers réservés, or la réserve est hors de mon mandat. Je l'ai remplacé par le contrôle du §3.4, qui ne couvre que l'empreinte du fichier figé et ses trois entrées de candidats. Les 23 autres entrées ne sont pas revérifiées par QUALYS.
- **Non exécutés :** la suite `tests_hors_ligne_n8n_acces.ps1` (1366) et `controler_variantes.ps1` de DEVOS. Ils sont hors du périmètre court, et l'outil n'a pas changé : empreinte constante et aucune modification sous `outils`.
- **[NV], hors mandat car aucune opération n8n :** acceptation du `PUT` par l'instance réelle ; application effective de `callerIds` à l'appel ; correspondance entre l'état réel actuel et l'état simulé. Un statut inattendu impose l'arrêt (SEC-PUB-CAND §3).
- **Écart de procédure (non bloquant) :** le livrable n'est pas commité. Le commit relève de ZEUS (VAR-CALLER §6).
- **Prochaine action proposée :** ZEUS commite le livrable et ce rapport, donne le GO à HÉPHAÏSTOS (VAR-CALLER §5), puis ajoute la section « Écart de déploiement » du §4 dans le comparatif.
