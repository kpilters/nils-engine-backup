# n8n_acces.ps1 : accès encadré de HÉPHAÏSTOS (opérateur) et de QUALYS (lecture) à l'API n8n

Mission N8N-ACCES (GO 3, 30/11/2026), cycle de corrections N8N-C1 (SEC-NE-26b, C1 à C6). Contrat : `preparation/K2/SEC-NE-26_acces_n8n.md` (exigences E1 à E27) et `preparation/K2/n8n_acces/SEC-NE-26b_controle_code.md`. PowerShell 5.1. Aucune dépendance (ni `node`, ni `python`).

## À quoi sert ce script

Il permet à **HÉPHAÏSTOS** (l'opérateur n8n, D-112) de lire, créer, modifier, publier et dépublier des workflows n8n **du périmètre « nils-engine » seulement**, sans jamais détenir la clé d'API. **QUALYS** n'utilise que la lecture (`lister`, `lire`, `executions`, `execution`). La clé et l'URL de base sont lues par le script dans un dossier que Kris alimente (voir `FICHE_KRIS_SEANCE_N8N.md`). Le script ne peut pas appeler un webhook ni exécuter un workflow : les campagnes passent toujours par `campagne.ps1`.

**Règle de mandat, pas protection technique (C1, D-112)** : `-Agent` est **déclaratif**. Le script ne peut pas identifier l'agent qui l'appelle : n'importe quel agent qui dispose de PowerShell peut déclarer `HEPHAISTOS`. Techniquement, seule la cohérence interne est vérifiée : une valeur d'`-Agent` inconnue est refusée, et `-Agent QUALYS` ne permet que les quatre opérations de lecture (toute autre : code 2, `E6`, journalisée). Qui déclare quoi relève du mandat : HÉPHAÏSTOS est le seul agent qui utilise les opérations d'écriture ; QUALYS n'utilise que la lecture ; aucun autre agent n'utilise le script. La même clé n8n sert à tous.

**Périmètre** : un workflow n'est touché que si son nom commence par `NILS ENGINE ` + tiret cadratin (U+2014) + espace **et** s'il porte le tag `nils-engine`. L'état est relu avant chaque opération.

**Limite connue (SEC-NE-26 §3, R1)** : le script tourne sous le même compte Windows que les agents. Un agent qui modifierait le script ou en écrirait un autre pourrait lire la clé. La protection est de gouvernance (revue SECURITY, commit, `git diff`), pas technique. Kris a accepté ce risque.

## Commande

```
& C:\NILS\nils-engine\outils\n8n_acces.ps1 -Agent <HEPHAISTOS|QUALYS> -Operation <operation> [-Id <id>] [-Fichier <workflow.json>] [-Suffixe <texte>]
```

Appeler le script directement depuis PowerShell (opérateur `&`), pas par un second `powershell.exe` : la sortie garde ses accents (noms de nœuds, tiret cadratin). Pour garder une sortie dans un fichier : `... | Out-File -Encoding utf8 <fichier>`.

| Paramètre | Rôle |
|---|---|
| `-Agent` | obligatoire, `HEPHAISTOS` (toutes les opérations) ou `QUALYS` (`lister`, `lire`, `executions`, `execution` seulement). **Déclaratif** (règle de mandat) et journalisé |
| `-Operation` | l'une des 9 opérations ci-dessous ; toute autre est refusée (code 2) |
| `-Id` | identifiant n8n (lettres et chiffres, 64 au plus) ; `lire`, `modifier`, `publier`, `depublier`, `supprimer`, `executions` : workflow ; `execution` : numéro d'exécution |
| `-Fichier` | `creer` et `modifier` : fichier JSON du workflow (2 Mo au plus) |
| `-Suffixe` | `creer` et `modifier` : nom construit par le script, `NILS ENGINE — <suffixe>` ; permet de rester en ASCII sur la ligne de commande. Forme admise : `^[A-Za-z0-9][A-Za-z0-9 ._()+-]{0,79}$` (sinon refus E9) |
| `-ModeTest`, `-RacineTest`, `-SimulateurTest` | tests hors ligne seulement (jamais de réseau) ; en `-ModeTest`, seule une clé fictive `CLE-FICTIVE-...` est admise (C2) |

Il n'existe **aucun paramètre** pour donner un autre chemin de clé, d'URL ou de politique, ni une autre URL.

## Les 9 opérations autorisées

| Opération | Effet | Garde |
|---|---|---|
| `lister` | id, actif, date, nom des workflows du périmètre | filtre nom + tag |
| `lire -Id` | affiche le workflow (JSON) ; **`pinData` remplacé par `[expurgé]`** (N6 : il n'est jamais émis par `modifier`, l'affichage reste donc réutilisable tel quel) ; si un en-tête sensible est expurgé ailleurs, une ligne AVERTISSEMENT le signale | périmètre |
| `creer -Fichier` | crée le workflow puis pose le tag `nils-engine` sur l'identifiant reçu (statut 200 ou 201) ; échec du tag : le workflow créé est supprimé. **`availableInMCP: true` est forcé à `false`** (ligne affichée, champ `reglage_force` du journal) ; aucune autre opération ne force quoi que ce soit | contenu E9 à E20 |
| `modifier -Id -Fichier` | remplace nom, nœuds, connexions, réglages ; ne touche ni aux tags ni à l'état actif | périmètre actuel puis contenu E9 à E20 |
| `publier -Id` | active le workflow | périmètre ; contenu de l'état actuel revérifié (dont webhook E16, réglages E17) |
| `depublier -Id` | désactive | périmètre |
| `supprimer -Id` | supprime un workflow **inactif** | périmètre ; inactif |
| `executions -Id` | liste des exécutions (id, statut, dates, mode) | périmètre |
| `execution -Id` | une exécution avec ses données, en-têtes `x-nils-campagne`, `authorization`, `x-n8n-api-key` remplacés par `[expurgé]` | périmètre du workflow de l'exécution, avant tout affichage |

Régler les « Paramètres » de l'appelant (campagnes ouvertes, échéance) : `lire`, modifier les lignes voulues du code du nœud « Paramètres (à renseigner par Kris) », `modifier`, puis `publier`.

## Ce que le script refuse (code 2)

- toute autre opération (credentials, tags, utilisateurs, variables, projets, transfert, contrôle de source, audit, `retry`, suppression d'exécutions, tables de données, exécution directe) ;
- un identifiant contenant autre chose que lettres et chiffres (`/`, `..`, `?`, `%`...), sans requête ;
- un workflow hors périmètre (nom sans préfixe exact, tiret ordinaire, espace insécable, tag absent) ; le message ne cite que l'identifiant ;
- un contenu qui sort des listes blanches de la politique :
  - **E10** credentials (identifiant **et** type) ; le jeton `NILS Campagne - jeton` seulement sur un nœud `webhook` ;
  - **E11** types de nœuds admis : `executeWorkflowTrigger`, `webhook`, `respondToWebhook`, `code`, `if`, `switch`, `set`, `merge`, `noOp`, `stickyNote`, `executeWorkflow`, `postgres`, `httpRequest`, `dataTable`, `manualTrigger` ; **C4** : un nœud `code` ne porte que du JavaScript (`language` absent ou `javaScript`), un nœud `merge` n'admet pas le mode `combineBySql` (ni un mode en expression) ;
  - **E12** `executeWorkflow` : source `database`, cible dans la liste, ou workflow du périmètre, ou l'expression exacte vers `conducteur_id` ;
  - **E13** `httpRequest` : URL littérale en https vers un hôte admis ; ni `options.proxy` non vide, ni `allowUnauthorizedCerts` autre que `false` (N3) ;
  - **E14** tables de données admises ;
  - **E15** `$env`, `process.`, `require(`, `import(`, `child_process`, `helpers.httpRequest`, `fetch(`, `$vars`, `eval(` dans un paramètre (contrôle statique : il évite les erreurs, il n'arrête pas un agent hostile). **Admission (C5, A1)** : le fichier `preparation/K2/n8n_acces/CODES_ADMIS_E15.txt`, **lu sur `main`** par `git show` (jamais dans la copie de travail ni dans la politique de Kris), liste les codes de nœuds de candidats **qualifiés par QUALYS et fusionnés** (`<sha256 du jsCode> <nom du nœud> <candidat>`). Une entrée ne lève que `require(`, pour un nœud `code` en JavaScript dont l'empreinte **et** le nom correspondent ; `$env`, `process.`, `import(`, `child_process`, `helpers.httpRequest`, `fetch(`, `$vars` et `eval(` restent refusés, ainsi que tous les autres contrôles. Fichier absent de `main` ou illisible : E15 s'applique sans exception. Les nœuds admis sont journalisés (`e15_admis`) ;
  - **E16** webhook : `headerAuth`, chemin en lettres, chiffres et tirets ; le chemin du webhook portant le jeton reste inchangé ; un agent ne crée pas un nouvel appelant ;
  - **E17** `errorWorkflow` dans le périmètre, `callerPolicy` différent de `any`, `availableInMCP` absent ou `false` ; pour l'appelant : exécutions non enregistrées (B1) ;
  - **E18** « Paramètres » : forme canonique, plafonds d'enveloppes de la politique, pas d'enveloppe nouvelle, bornes, fenêtre et tarif inchangés, échéance au plus 7 jours ;
  - **E19** appelant : code des nœuds de garde identique aux empreintes lues sur `main` ; **C3** : la structure est elle aussi figée sur l'appelant de référence `preparation/K2/campagnes/workflow_appelant_campagne.json` **lu sur `main`** (mêmes noms de nœuds ; pour chaque nœud mêmes `type`, `typeVersion`, `parameters` en JSON canonique, indicateurs `disabled`, `onError`, `continueOnFail`, `alwaysOutputData`, `executeOnce`, `retryOnFail`, `maxTries`, `waitBetweenTries` — absent et valeur par défaut ne sont pas confondus ; mêmes `connections`). Sont exclus de la comparaison : `id`, `position`, `webhookId`, `notes`, `credentials` (E10), `parameters.path` du webhook (E16) et le code de « Paramètres » (E18). Un faux refus se corrige en alignant la référence sur `main`, jamais en assouplissant la règle. Prérequis : l'appelant en service et ce fichier doivent être fusionnés sur `main` ;
  - **E20** 2 Mo, noms de nœuds uniques, aucun `pinData` portant le jeton.
- un autre processus en cours (verrou), un `-Agent` autre que `HEPHAISTOS` / `QUALYS`, ou une écriture sous `-Agent QUALYS` (E6, règle de mandat).

Code 1 : erreur technique ou réponse inattendue (statut, JSON invalide, champ manquant) ; aucune opération partielle silencieuse. Code 0 : succès.

## Journal

Une ligne JSON par opération, y compris les refus, dans `n8n_acces_journal.jsonl` du dossier indiqué par la politique (hors dépôt, hors dossier restreint ; `C:\NILS\journaux\n8n_acces` dans le modèle). Champs : `horodatage`, `agent`, `operation`, `id`, `workflow_id`, `workflow_nom` (seulement pour un workflow du périmètre), `resultat`, `code`, `incident`, `sha256_corps`, `e15_admis` (noms des nœuds admis par la liste E15), `reglage_force` (`availableInMCP` si forcé à `creer`). Jamais la clé, ni les en-têtes, ni les données d'exécution.

## Arrêt d'urgence et rotation

- **Arrêt d'urgence** : dans n8n, Paramètres > API n8n, supprimer la clé. Tout appel suivant échoue (code 1).
- **Rotation** : échéance de 90 jours à la création ; rotation immédiate en cas d'incident (clé affichée, script modifié hors revue, transcription suspecte). Kris remplace le contenu de `cle_api.txt`.
- Les agents ne modifient jamais le script, la politique ni les fichiers du dossier restreint (E26).

## Tests

`powershell -NoProfile -ExecutionPolicy Bypass -File preparation\K2\n8n_acces\tests_hors_ligne_n8n_acces.ps1` : 533 tests hors ligne sur transport simulé, clé fictive ; détail dans `preparation/K2/n8n_acces/RAPPORT_N8N-ACCES.md`.
