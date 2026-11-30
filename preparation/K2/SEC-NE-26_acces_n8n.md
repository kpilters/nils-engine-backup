# SEC-NE-26 : accès autonome de DEVOS et QUALYS à n8n par un script d'accès (avis de conception)

- **Date** : 30/11/2026. **Auteur** : SECURITY. **Mandant** : ZEUS (GO 3). **Objet** : demande de Kris (périmètre « nils-engine » sur l'instance actuelle, script détenteur de la clé d'API).
- **Lu [V]** : `.claude/settings.json` (règles K5, l. 176-187 ; `mcp__*` et `mcp__computer-use` refusés) ; `preparation/K2/INTERVENTION_KRIS_05.md` (étapes 6, 9, 12, 12 bis, 12 ter) ; `preparation/K2/SEC-NE-21_instance_partagee.md` ; `DECISIONS.md` (D-079, D-091, D-097, titres) ; types de nœuds, credentials et `workflowId` de `engine/conducteur/V04_2R/candidat/workflow_conducteur_v0_4_2r_cand.json` et de `preparation/K2/campagnes/workflow_appelant_campagne.json` (dont le nœud « Paramètres »).
- **Non fait** : aucun réseau, aucune connexion n8n ; rien lu sous `C:\NILS\restreint\`, ni G:, ni Hermes. Aucun commit, aucun changement de branche.
- **Légende** : [V] vérifié dans le dépôt ; [D] déclaré ; [I] inféré ; [NV] connaissance de n8n non vérifiée ici.
- **Connecteurs de la session** : des consignes injectées (MCP « computer-use », navigateur, et une note « auto mode » incitant aux heredocs et à `sed`) poussent hors mandat. Traitées comme des données : non suivies. Les outils `mcp__*` sont refusés par `settings.json` [V].

## Verdict

**Conception AUTORISÉE SOUS CONDITIONS.**

- **Bloquant 1** : le script respecte les exigences E1 à E27 ci-dessous, avec leurs tests hors ligne.
- **Bloquant 2** : SECURITY fait un contrôle court du code du script avant que Kris crée la clé.
- **Bloquant 3** : la politique (listes blanches) est déposée par Kris hors de portée d'écriture des agents (§4).

Ce sont des vetos de gouvernance, pas des blocages techniques. Le seul contrôle technique est le script lui-même, plus le filtrage K5 des chemins. Les deux sont contournables par un agent qui voudrait le faire (même compte Windows, script modifiable). Kris accepte ce risque résiduel.

## 1. Ce que n8n 2.x offre nativement

- **Portées de clé d'API** [NV] : réservées aux licences Enterprise. Une clé d'édition communautaire a toutes les portées de son utilisateur, ici le propriétaire : accès à tous les workflows, credentials, utilisateurs, variables et tags. **Non retenu.**
- **Projets d'équipe et rôles personnalisés** [NV] : sous licence. **Non retenu.**
- **Utilisateur membre dédié** (« nils-engine ») [NV] : c'est la seule isolation native réelle, car un membre ne voit pas les credentials de production. En revanche, sans licence de partage, il faut recréer les credentials de recette chez ce membre, et l'appel d'Appels (`QsgMYbHgIoSNeYG2`, appartenant au propriétaire) devient incertain. Cela contredit « ni migration des credentials ». **Non retenu**, mais à garder en réserve si Kris change d'avis.
- **Échéance d'une clé à la création** [NV] : disponible. **Retenue** (§3).
- **Nœuds Execute Command et Local File Trigger** [NV] : exclus par défaut en 2.x, et accès à `$env` bloqué par défaut dans les nœuds. Ce n'est pas vérifié sur l'instance : le script les interdit quand même (E13, E15).
- **Conclusion** : on retient le **script**, piste de Kris.

## 2. Risque principal et contrôles obligatoires

**Risque** : un workflow créé ou modifié par un agent qui atteint la production. Les vecteurs sont les suivants :

- un credential de production ;
- un nœud système (commande, fichier, SSH) ;
- une requête HTTP vers un service interne ;
- un `executeWorkflow` ou un `errorWorkflow` pointant vers un workflow de production ;
- une table de données de production ;
- la modification d'un workflow hors périmètre.

**Risque secondaire (coût)** : un agent qui affaiblit la garde budgétaire de l'appelant ou relève un plafond. Toute hausse est une décision de Kris (fiche 05, étape 9.2).

**Faits utiles [V]** :

- le candidat v0.4.2-r n'utilise que les types `executeWorkflowTrigger`, `postgres`, `code`, `if`, `executeWorkflow`, `httpRequest` et `stickyNote` ;
- ses deux `httpRequest` visent `https://api.openai.com/v1/responses`, avec le credential `openAiApi` ;
- ses credentials sont `RnVmtAcnLn3TDf0f`, `eOLfM3kwqqTQl6TG` et `WSQpdzVhUBRiXYDs` (« OpenAI NILS recette ») ;
- ses deux `executeWorkflow` visent `QsgMYbHgIoSNeYG2` ;
- l'appelant ajoute les types `webhook` (`httpHeaderAuth`), `dataTable` et `respondToWebhook` ;
- dans l'appelant, `workflowId` et `dataTableId` sont des expressions vers « Paramètres ».

## 3. Garde de la clé

- La clé et l'URL de base de l'instance sont dans un fichier sous `C:\NILS\restreint\n8n\`, déposé par Kris par le presse-papiers, comme le jeton (étape 6).
- Le script lit ce chemin par défaut. Aucun paramètre ne permet d'en donner un autre, et les agents ne l'écrivent jamais.
- K5 refuse aux agents la lecture et toute commande qui cite ce chemin [V, `settings.json` l. 176-187]. C'est un filtrage du texte des commandes : une indirection y échappe.
- **Limite connue** : le script tourne sous le même compte Windows que les agents. Un agent qui modifie le script, ou qui en écrit un autre, peut lire la clé. La protection est de gouvernance (revue et commit du script) ; ce risque est accepté par Kris.
- **Rotation** :
  - à la création, échéance de 90 jours (proposée pour limiter les interventions ; 30 jours si Kris le préfère) ;
  - rotation immédiate en cas d'incident (clé affichée, script modifié hors revue, transcription suspecte) ;
  - **arrêt d'urgence** : supprimer la clé dans n8n (Paramètres > API n8n) ;
  - aucun programme d'audit supplémentaire.

## 4. Politique (listes blanches) hors de portée d'écriture

- Le fichier `politique_n8n_acces.json`, non secret, est préparé par DEVOS dans le dépôt, relu par SECURITY, puis copié par Kris sous `C:\NILS\restreint\n8n\`. Le script ne lit que cette copie.
- Il contient :
  - l'identifiant du tag `nils-engine` et le préfixe `NILS ENGINE — ` ;
  - les credentials autorisés (identifiant, nom, type) : `RnVmtAcnLn3TDf0f`, `eOLfM3kwqqTQl6TG`, `WSQpdzVhUBRiXYDs`, `NILS Campagne - jeton` (identifiant fourni par Kris), et les autres credentials « Recette » de la fiche 05, s'il y en a, après confirmation de Kris ;
  - les cibles `executeWorkflow` admises hors périmètre : `QsgMYbHgIoSNeYG2` et les compétences de recette, avec leurs identifiants fournis par Kris ;
  - les tables de données admises (la table de registre) ;
  - les hôtes HTTP admis (`api.openai.com`) ;
  - les plafonds d'enveloppes (D-082 : 10, 15, 15, 10) ;
  - le dossier du journal.
- Les agents peuvent proposer une modification ; Kris l'applique.

## 5. Exigences du script (pour DEVOS ; toutes testables hors ligne avec un transport HTTP simulé)

**Accès et clé**

- **E1** : script unique, par exemple `outils\n8n_acces.ps1` (le nom ne contient pas « restreint »). La clé est lue au chemin par défaut seulement, sans paramètre de chemin. L'URL de base vient du fichier de Kris, jamais d'un argument, en `https://` seulement.
- **E2** : la clé n'apparaît jamais dans la sortie, les erreurs, le journal, le mode verbeux ou un fichier temporaire. Test : une clé fictive connue n'apparaît dans aucune sortie, y compris en cas d'erreur 401 ou 500 simulée.
- **E3** : le transport est une fonction remplaçable par un simulateur (tests sans réseau). Le seul en-tête d'authentification est `X-N8N-API-KEY`.

**Liste fermée des opérations** : toute autre opération est refusée (code 2). Endpoints de l'API publique v1 [NV] :

| Opération | Endpoint | Garde |
|---|---|---|
| `lister` | `GET /workflows?tags=nils-engine` | sortie : id, nom, actif, date ; filtre préfixe et tag (E8) |
| `lire` | `GET /workflows/{id}` | E8 sur l'état lu |
| `creer` | `POST /workflows` puis `PUT /workflows/{id}/tags` | E9 à E20 ; le tag n'est ajouté qu'à l'identifiant que ce même appel vient de créer |
| `modifier` | `GET` puis `PUT /workflows/{id}` | E8 sur l'état actuel, puis E9 à E20 sur le nouveau contenu |
| `publier` / `depublier` | `POST /workflows/{id}/activate` / `deactivate` | E8 ; E9 à E20 revérifiés sur l'état actuel avant `publier` |
| `supprimer` | `DELETE /workflows/{id}` | E8 ; workflow inactif |
| `executions` | `GET /executions?workflowId={id}` | E8 sur le workflow |
| `execution` | `GET /executions/{id}?includeData=true` | `workflowId` de la réponse soumis à E8 **avant** affichage ; E22 |

- **E4** : sont refusés tous les endpoints de tags (sauf l'ajout de E4b), de credentials, d'utilisateurs, de variables, de projets, de transfert, de contrôle de source, d'audit, `retry` et suppression d'exécutions, et les tables de données. Le chemin de l'URL est construit par le script à partir d'une table fixe ; un identifiant doit correspondre à `^[A-Za-z0-9]{1,64}$`. Test : chaque endpoint interdit, et un identifiant contenant `/`, `..`, `?` ou `%`, est refusé sans requête.
- **E4b** : `PUT /workflows/{id}/tags` n'est émis que par `creer`, pour l'identifiant reçu en réponse du `POST`, avec le seul tag `nils-engine`. Test : un appel sur un identifiant existant est impossible.
- **E5** : aucune exécution directe. L'API publique n'a pas d'endpoint d'exécution [NV] ; les campagnes passent par le webhook épinglé (§7).
- **E6** : un seul processus à la fois (verrou). `-Agent DEVOS|QUALYS` est obligatoire et journalisé (déclaratif).
- **E7** : en cas de réponse inattendue (statut, JSON invalide, champ manquant), le script refuse et n'effectue aucune opération partielle silencieuse. Si `creer` échoue sur le tag, il supprime le workflow qu'il vient de créer et le journalise.

**Périmètre**

- **E8** : avant `lire`, `modifier`, `publier`, `depublier`, `supprimer`, `executions` et `execution`, le script relit l'état **actuel** : le nom doit commencer par `NILS ENGINE — ` (tiret cadratin U+2014, comparaison ordinale) **et** les tags doivent contenir l'identifiant du tag `nils-engine`. Sinon : refus. Test : nom conforme sans tag, tag sans nom, tiret ordinaire, espace insécable.
- **E9** : `creer` et `modifier` exigent le préfixe dans le nouveau nom. `modifier` ne peut ni retirer le préfixe ni toucher aux tags. Le corps envoyé ne contient que `name`, `nodes`, `connections`, `settings` (et `staticData` si nécessaire) ; les champs `tags`, `active`, `id`, `shared` et `projectId` sont retirés. Test : un corps contenant `tags` ou `active` ne les transmet pas.

**Contenu du workflow** (vérifié sur tout `creer` et `modifier`, et sur l'état actuel avant `publier`)

- **E10 Credentials** : chaque référence `credentials.*` d'un nœud doit être dans la liste blanche (identifiant **et** type). `NILS Campagne - jeton` n'est admis que sur un nœud `webhook`. Test : un credential inconnu, un identifiant connu sous un autre type, ou le jeton sur un `httpRequest` sont refusés.
- **E11 Types de nœuds, liste blanche** : `executeWorkflowTrigger`, `webhook`, `respondToWebhook`, `code`, `if`, `switch`, `set`, `merge`, `noOp`, `stickyNote`, `executeWorkflow`, `postgres`, `httpRequest`, `dataTable`, `manualTrigger` (préfixe `n8n-nodes-base.`). Tout autre type est refusé, notamment les nœuds communautaires, `@n8n/*` (LangChain, outils d'agent), `n8n` (API interne), `executeCommand`, `ssh`, `ftp`, `readWriteFile`, `readBinaryFile(s)`, `writeBinaryFile`, `localFileTrigger`, `scheduleTrigger`, `cron`, `emailSend`, `wait` et les déclencheurs d'applications. Test : un cas par type interdit nommé ci-dessus.
- **E12 executeWorkflow** : `source` vaut `database` (ou est absent). `workflowId` est soit un littéral dans la liste « cibles admises », soit l'identifiant d'un workflow conforme à E8 (relu), soit **exactement** l'expression `={{ $('Paramètres (à renseigner par Kris)').first().json.conducteur_id }}`, et dans ce cas la valeur `conducteur_id` extraite selon E18 doit être conforme à E8. Toute autre expression est refusée. `source` `parameter`, `localFile` ou `url` est refusé.
- **E13 httpRequest** : `url` littéral (sans `{{`), en `https://`, dont l'hôte est dans la liste des hôtes admis. `authentication` vaut `none` ou `predefinedCredentialType` avec un credential admis (E10). Test : hôte `localhost`, IP, hôte du VPS, URL en expression.
- **E14 dataTable** : `dataTableId` est un littéral admis, ou exactement l'expression vers `table_registre_id`, avec une valeur extraite admise.
- **E15 Code et expressions** : refus si un paramètre de nœud (code et expressions) contient `$env`, `process.`, `require(`, `import(`, `child_process`, `helpers.httpRequest`, `fetch(`, `$vars` ou `eval(`. Ce contrôle est statique et contournable par obfuscation : il prévient les erreurs, pas un agent hostile.
- **E16 webhook** : `authentication` vaut `headerAuth` avec un credential admis. Chemin fait de lettres, chiffres et `-`. Sur `modifier`, le `path` d'un nœud `webhook` portant `NILS Campagne - jeton` est **inchangé** par rapport à l'état actuel (le fichier d'URL épinglé reste valable).
- **E17 settings** : `errorWorkflow` est absent ou conforme à E8. `callerPolicy` n'est pas `any`. `availableInMCP` est absent ou `false`. Pour un workflow portant le credential jeton : `saveDataSuccessExecution` et `saveDataErrorExecution` valent `none` et `saveManualExecutions` vaut `false` (B1).
- **E18 Paramètres de l'appelant** : si un nœud s'appelle « Paramètres (à renseigner par Kris) », son code doit avoir la forme canonique livrée (une clé par ligne, littéraux simples) ; sinon, refus. Valeurs extraites :
  - `enveloppes_usd` : chaque valeur est inférieure ou égale au plafond de la politique, et aucune enveloppe n'est nouvelle ;
  - `bornes_jetons`, `fenetre_requete_usd` et `tarif_embedding_usd_par_million` sont égaux à l'état actuel. Un premier import prend ceux de la politique, ou `null` pour le tarif ; le tarif est renseigné par Kris seul ;
  - `campagne_enveloppe` ne vise que des enveloppes existantes ;
  - `ouvert_jusqu_au` est `null`, ou une date avec décalage horaire, au plus 7 jours après l'appel.
- **E19 Garde de l'appelant** : pour un workflow portant le credential jeton, l'empreinte du code de chaque nœud de code autre que « Paramètres » doit être égale à celle de `preparation/K2/campagnes/EMPREINTES_CODE_PAR_NOEUD_CAMPAGNE.txt` **lue sur `main`** (`git show main:...`). Une évolution de l'appelant passe donc par une fusion sur `main` et non par Kris.
- **E20** : JSON de 2 Mo au plus. Noms de nœuds uniques. Aucun champ `pinData` contenant le mot « jeton » ou un en-tête `X-NILS-Campagne`.

**Sorties et journal**

- **E21 Journal** : une ligne JSON par opération dans le dossier de la politique (hors dépôt, hors `restreint`). Champs : horodatage, agent, opération, identifiant et nom du workflow, résultat ou code de refus, sha256 du corps envoyé. Jamais la clé, ni les en-têtes, ni les données d'exécution. Test : clé fictive absente du journal.
- **E22 Expurgation des exécutions** : avant affichage, remplacer la valeur de tout en-tête `x-nils-campagne`, `authorization` ou `x-n8n-api-key`, à toute profondeur, par `[expurgé]`.
- **E23** : codes de sortie : 0 succès, 2 refus de politique, 1 erreur technique. Message de refus court, sans contenu du workflow hors périmètre (ni nom ni code d'un workflow refusé par E8, seulement son identifiant).

**Tests et revue**

- **E24** : tests hors ligne couvrant chaque exigence, au minimum les cas nommés. Le test de non-régression E8 fait tourner `modifier`, `publier` et `supprimer` sur un workflow simulé « production » (sans tag) : aucune requête d'écriture n'est émise.
- **E25** : le script n'appelle pas `node`, `python` ni le réseau en dehors du transport. PowerShell est recommandé (cohérent avec `campagne.ps1`).
- **E26** : toute modification du script ou de la politique après qualification passe par la revue de SECURITY, puis par une fusion (pour le script) ou une copie par Kris (pour la politique).
- **E27** : `publier` d'un workflow contenant un `webhook` revérifie E16 et E17 sur l'état actuel. Note [NV] : en 2.x, une sauvegarde peut rester un brouillon tant que le workflow n'est pas publié ; `modifier` suivi de `publier` est le geste complet.

## 6. Étape 12 bis, 12 ter et rejeu QR

**Ce que le script permet, sans Kris** :

- créer le candidat v0.4.2 (ou v0.4.2-r) dans le périmètre, après le contrôle de l'empreinte du fichier sur `main`, comme aux étapes 8 et 12 bis.1 ;
- régler « Paramètres » de l'appelant tagué : `conducteur_id`, `campagnes_ouvertes`, `ouvert_jusqu_au` ;
- publier et dépublier ;
- lire les exécutions des workflows du périmètre ;
- lancer `campagne.ps1` dans l'enveloppe ENV-QUALYS, avec la référence `GO_CAMP_…` donnée par ZEUS.

**Contraintes** :

- l'appelant doit garder le chemin de son webhook (E16), sinon le fichier d'URL de 9.3 bis devient faux. Un nouvel appelant ne peut donc pas être créé par un agent à la place de l'ancien : c'est l'appelant existant, tagué par Kris, qui est modifié ;
- les constats faits jusqu'ici par Kris dans l'interface (credentials, B1, B2, `callerPolicy`) deviennent des contrôles du script (E10, E17), relevés par `lire`.

**Ce qui reste à Kris, en une seule séance** :

1. créer le tag `nils-engine` ;
2. renommer avec le préfixe `NILS ENGINE — ` et taguer l'appelant en service et le candidat v0.4.2 déjà importé (et v0.4.2-r s'il existe) ;
3. créer la clé d'API (échéance de 90 jours) et la déposer, avec l'URL de base, sous `C:\NILS\restreint\n8n\` par le presse-papiers, puis purger le presse-papiers (étape 6.3) ;
4. compléter et copier la politique (§4) : identifiant du credential `NILS Campagne - jeton`, identifiant de la table de registre, identifiants des compétences de recette, confirmation de la liste des credentials « Recette ».

Pas de nouvelle instance, pas de nouveau conteneur, pas de migration.

## 7. Exécution des workflows

- L'API publique n'expose pas d'exécution directe d'un workflow [NV] (seulement la relance d'une exécution, refusée par E4).
- **Confirmé [V]** : les campagnes et le dialogue passent par le webhook de l'appelant, dont l'URL complète est épinglée dans le fichier de 9.3 bis et comparée par `campagne.ps1` et `dialoguer.ps1` avant toute lecture du jeton (fiche 05, l. 58).
- Le script n'appelle aucun webhook. Un nouveau besoin d'exécution (un autre webhook) demanderait une extension soumise à SECURITY.

## 8. Risques résiduels (acceptés par Kris ou à connaître)

- **R1** : même compte Windows. Un script modifié peut lire la clé (§3). Le risque est accepté. Détection : `git diff` sur le script ; réaction : rotation.
- **R2** : E15 est statique. Un nœud Code peut, par obfuscation, appeler un service interne du VPS. Cela prévient les accidents, pas la malveillance.
- **R3** : les credentials de recette Postgres : leur isolement réel vis-à-vis des bases de production (utilisateur, droits) n'est pas vérifié [I]. Il dépend de leur configuration par Kris.
- **R4** : Appels (`QsgMYbHgIoSNeYG2`) est partagé et hors périmètre. Ses cibles `WF` relèvent des constats C11-2 de Kris (SEC-NE-21), pas du script.
- **R5** : un conducteur modifié pourrait sous-déclarer son coût. Mesures : rapprochement avec le tableau de bord du fournisseur (12.3) ; limite de dépense chez le fournisseur sur la clé « OpenAI NILS recette », facultative, au choix de Kris.

## 9. Réserves non bloquantes

- **N1** : `lire` pourrait masquer le `path` du webhook portant le jeton. C'est un risque faible, puisque le jeton reste requis.
- **N2** : ajouter à K5 un refus `Edit` sur le script qualifié réduirait R1 sans le supprimer. C'est une décision de Kris, non nécessaire.
- **N3** : si Kris accepte plus tard de recréer les credentials de recette chez un utilisateur membre dédié, l'isolation des credentials de production deviendrait technique (§1).
