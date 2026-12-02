# Fiche de Kris : séance unique « accès n8n encadré » (N8N-ACCES, SEC-NE-26 §6)

- **Mission** : N8N-ACCES, 30/11/2026. **Exécutant** : Kris seul (n8n, dossier restreint). Les agents ne participent pas à cette séance.
- **Durée prévue** : une séance, sans nouvelle instance, sans nouveau conteneur, sans migration de credentials.
- **Règle de la fiche 04 §0** : en cas d'écart, ne rien corriger, arrêter, transmettre à ZEUS le numéro d'étape, l'attendu et l'obtenu, **sans secret**. Ne jamais noter, afficher ni transmettre la clé.

## Avant de commencer (conditions posées par SEC-NE-26)

1. **Bloquant 2** : SECURITY a fait son contrôle du code (SEC-NE-26b) puis son **contre-contrôle des corrections C1 à C6**, et a rendu un **avis de levée** avec les empreintes finales des deux scripts. **Ne pas créer la clé avant cet avis de levée.**
2. **Bloquant 3** : la politique est déposée par toi, hors de portée d'écriture des agents (étape 5). Les agents proposent une modification, tu l'appliques.
3. **Vérification des empreintes (remplace la relecture du commit)** : dans ta session PowerShell, calculer l'empreinte des deux scripts et la comparer, caractère par caractère, à celles de l'**avis de levée de SECURITY** :
   - `(Get-FileHash -Algorithm SHA256 C:\NILS\nils-engine\outils\n8n_acces.ps1).Hash.ToLower()`
   - `(Get-FileHash -Algorithm SHA256 C:\NILS\nils-engine\outils\n8n_acces_commun.ps1).Hash.ToLower()`

   Empreintes de l'avis : `n8n_acces.ps1` = `____________` ; `n8n_acces_commun.ps1` = `____________` ; obtenues = `____________` / `____________`. **En cas de différence, ne crée pas la clé** : arrête et transmets à ZEUS les deux valeurs (pas de secret en jeu).
4. **Rôles (règle de mandat, D-112)** : HÉPHAÏSTOS est l'opérateur du script ; QUALYS n'utilise que la lecture. Le paramètre `-Agent` du script est **déclaratif** : le script ne peut pas identifier l'agent qui l'appelle, et la même clé sert à tous. Ce n'est pas une isolation technique ; le risque R1 (même compte Windows) reste accepté par toi.

## Étape 1 : créer le tag

Dans n8n, créer le tag exactement `nils-engine` (minuscules, tiret ASCII). Noter son identifiant à l'étape 5 (étape 1 bis).

## Étape 2 : renommer et taguer

Pour **chacun** des workflows ci-dessous : mettre le nom `NILS ENGINE — <nom actuel>` puis ajouter le tag `nils-engine`.

- l'appelant de campagne en service ;
- le candidat v0.4.2 déjà importé ;
- le candidat v0.4.2-r, s'il est importé (sinon, tu le feras à l'étape 12 ter de la fiche 05).

Précautions :

- **Préfixe exact** : `NILS ENGINE` + espace + tiret cadratin `—` (U+2014, pas `-` ni `–`) + espace ordinaire (pas d'espace insécable). Copier le préfixe depuis cette ligne : `NILS ENGINE — `. Le script compare caractère par caractère.
- Renommer ne change pas le chemin du webhook de l'appelant : le fichier d'URL de recette (9.3 bis) reste valable. Ne pas toucher au chemin.
- Vérifier au passage, dans les réglages de chaque workflow concerné : `availableInMCP` à `false` (B2) ; pour chaque workflow, exécutions réussies et en erreur à « enregistrer » et manuelles à « enregistrer » (règle D-113, du 02/12/2026 : la journalisation est activée, l'ancienne consigne « ne pas enregistrer » est abandonnée) ; `callerPolicy` jamais « any ». Le script refusera de publier ou de modifier un workflow qui ne respecte pas ces réglages (E17). n8n conserve sur ton VPS l'en-tête `x-nils-campagne` des requêtes reçues par le webhook ; le script n'en montre rien aux agents, et tu n'ouvres pas l'écran des exécutions n8n devant un agent.
- Le candidat tel qu'il sort du dépôt a `availableInMCP: true` : pour un workflow que **tu** as déjà importé, le repasser à `false` (fiche 05, étape 8.3). Pour un candidat **créé par HÉPHAÏSTOS**, `creer` le force à `false` et pose les trois réglages de journalisation (`all`, `all`, `true` ; lignes affichées et journalisées) : rien à faire.
- E15 et les candidats (arbitrage de SECURITY, SEC-NE-26b A1) : le contrôle E15 refuse `require(` sauf pour les nœuds listés dans `preparation\K2\n8n_acces\CODES_ADMIS_E15.txt`, lu **sur `main`**. Les candidats v0.4.2 et v0.4.2-r sont créés ensuite par HÉPHAÏSTOS (étapes 12 bis et 12 ter, D-111), une fois le fichier fusionné ; tu n'as plus à les importer à la main.

## Étape 3 : créer la clé d'API (échéance 90 jours)

1. n8n : Paramètres > API n8n > créer une clé, étiquette `nils-engine-acces`, **échéance 90 jours** (30 jours si tu préfères : plus d'interventions).
2. **Ne pas afficher la clé à l'écran plus que nécessaire.** Elle sert à l'étape 4 puis n'est plus nécessaire à personne d'autre.
3. Noter dans ton agenda la date d'échéance (rotation : étape 7).

## Étape 4 : déposer la clé et l'URL (par le presse-papiers) puis purger

Dossier du dépôt : `C:\NILS\restreint\n8n\` (hors dépôt Git, jamais sur G:).

1. Créer le dossier (PowerShell) : `New-Item -ItemType Directory -Force C:\NILS\restreint\n8n`.
2. **Clé** : copier la clé depuis n8n, puis `Get-Clipboard | Set-Content -Encoding ascii C:\NILS\restreint\n8n\cle_api.txt`. Une seule ligne, sans espace.
3. **URL de base** : copier l'adresse de ton instance, **sans** `/api/v1` : `https://hôte[:port][/préfixe]`, en `https://` seulement (le script refuse `http://`, un identifiant, un paramètre, un caractère non ASCII). Puis `Get-Clipboard | Set-Content -Encoding ascii C:\NILS\restreint\n8n\url_base.txt`.
4. **Purge du presse-papiers (comme l'étape 6.3 de la fiche 05)** : `Set-Clipboard -Value ' '`, puis Win+V > « Effacer tout », et vérifier que la synchronisation du presse-papiers dans le nuage est désactivée.
5. Créer le dossier du journal : `New-Item -ItemType Directory -Force C:\NILS\journaux\n8n_acces` (ou le dossier de ton choix, hors dépôt et hors `restreint`, à reporter dans la politique).

Noms attendus (fixes, aucun paramètre ne permet d'en changer) : `cle_api.txt`, `url_base.txt`, `politique_n8n_acces.json`.

## Étape 5 : compléter et déposer la politique

Source : `preparation\K2\n8n_acces\politique_modele.json` (non secret ; relue par SECURITY). Tout champ `A_COMPLETER...` est ignoré par le script : une entrée non complétée n'autorise rien. **Exception (N4)** : l'entrée `NILS Campagne - jeton` doit être complétée, et il n'en faut qu'une seule (`type httpHeaderAuth`, `role jeton`, `seulement_noeud webhook`, sans aucun autre credential `httpHeaderAuth`). Sinon le script refuse de démarrer (code 1, message « politique invalide », aucune requête) : c'est voulu, la garde de l'appelant ne doit pas être désarmée par une erreur de saisie.

**Étape 1 bis : identifiant du tag.** n8n n'affiche pas l'identifiant d'un tag. Dans ta propre session PowerShell (pas un agent), affiche seulement les identifiants et les noms :

`(Invoke-RestMethod -Uri ((Get-Content C:\NILS\restreint\n8n\url_base.txt) + '/api/v1/tags') -Headers @{ 'X-N8N-API-KEY' = (Get-Content C:\NILS\restreint\n8n\cle_api.txt) }).data | ForEach-Object { $_.id + '  ' + $_.name }`

Relever l'identifiant de la ligne `nils-engine`.

**À compléter** (identifiants lus dans l'adresse de la page n8n correspondante, `.../workflow/<id>`, `.../credentials/<id>`, ou la table de données) :

| Champ de la politique | Quoi y mettre | Fait |
|---|---|---|
| `tag.id` | identifiant du tag `nils-engine` (étape 1 bis) | |
| `credentials` : entrée `NILS Campagne - jeton` | son identifiant (type `httpHeaderAuth`, déjà prérempli avec `role: jeton` et `seulement_noeud: webhook` : ne pas modifier ces deux champs) | |
| `credentials` : `RnVmtAcnLn3TDf0f`, `eOLfM3kwqqTQl6TG`, `WSQpdzVhUBRiXYDs` | vérifier que ce sont bien les identifiants de `NILS EOS Recette - n8n` (postgres), `NILS FanZone Recette - n8n` (postgres) et `OpenAI NILS recette` (openAiApi) ; vérifier aussi que l'appelant utilise le **même** credential `NILS EOS Recette - n8n` que le candidat | |
| `credentials` : 4e entrée | **le dépôt en montre 3 credentials de recette, la fiche 05 en annonce 4** : donner l'identifiant, le nom et le type du 4e, ou supprimer l'entrée si le chiffre 4 est erroné. Confirmer qu'aucun credential de production n'est dans la liste | |
| `tables_donnees` | identifiant de la table de registre des campagnes (`table_registre_id`) | |
| `cibles_executeWorkflow` | `QsgMYbHgIoSNeYG2` (Appels, déjà prérempli) + une entrée par **compétence de recette** appelée par un candidat (identifiant et nom) | |
| `hotes_http` | `api.openai.com` (prérempli) ; ajouter un hôte seulement par décision de ZEUS | |
| `plafonds_enveloppes` | 10, 15, 15, 10 (D-082, préremplis) | |
| `bornes_jetons`, `fenetre_requete_usd` | 40000 / 4000 et 5 (préremplis : ils doivent égaler les valeurs en service de « Paramètres ») | |
| `dossier_journal` | dossier de l'étape 4.5 (doubler les `\` dans le JSON) | |

**Dépôt** (par le presse-papiers) : ouvrir la copie complétée dans ton éditeur, sélectionner tout, copier, puis `Get-Clipboard | Set-Content -Encoding utf8 C:\NILS\restreint\n8n\politique_n8n_acces.json`, puis purger le presse-papiers comme à l'étape 4.4. Ne pas laisser de copie complétée dans le dépôt Git ni dans un dossier partagé (elle n'est pas secrète, mais elle ne doit pas être modifiable par un agent).

Le tarif d'embedding (`tarif_embedding_usd_par_million`) reste à toi seul : le script refuse qu'un agent le modifie (E18).

## Étape 6 : contrôle de bon fonctionnement (toi, sans agent)

Dans ta session PowerShell :

1. `& C:\NILS\nils-engine\outils\n8n_acces.ps1 -Agent HEPHAISTOS -Operation lister` : doit afficher exactement les workflows renommés et tagués à l'étape 2 (l'appelant, le candidat v0.4.2, éventuellement v0.4.2-r) et `N workflow(s) dans le perimetre.` Code de sortie 0 (`$LASTEXITCODE`).
2. `... -Operation lire -Id <identifiant d'un workflow de production>` : doit répondre `REFUS E8`, code 2, sans nom ni contenu.
3. Vérifier qu'une ligne est apparue dans `n8n_acces_journal.jsonl` pour chaque commande, sans la clé.
4. Écart (code 1 ou liste différente) : arrêter, transmettre à ZEUS l'étape, l'attendu et l'obtenu.

## Étape 7 : arrêt d'urgence et rotation

- **Arrêt d'urgence** : n8n > Paramètres > API n8n > supprimer la clé. Tout est coupé immédiatement.
- **Rotation immédiate** en cas d'incident : clé affichée, script modifié hors revue (`git diff`), transcription suspecte.
- **Rotation d'échéance** : créer une nouvelle clé, refaire l'étape 4.2 et 4.4 seulement, supprimer l'ancienne.

## Récapitulatif à envoyer à ZEUS (sans secret)

Étapes faites, empreintes des deux scripts comparées à l'avis de levée (identiques : oui ou non), date d'échéance de la clé, identifiants **non secrets** renseignés dans la politique (tag, table, credentials, compétences : oui/non, pas la clé), résultat des trois contrôles de l'étape 6, écarts.
