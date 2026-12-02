# Procédure des agents (HÉPHAÏSTOS opérateur, QUALYS en lecture) : étapes 12 bis et 12 ter par `n8n_acces.ps1`, fenêtre de campagne, puis `campagne.ps1`

Source : SEC-NE-26 §6 et §7 ; SEC-NE-26b ; D-111 et D-112 ; fiche 05 (étapes 9, 12, 12 bis, 12 ter). Script : `outils\n8n_acces.ps1` (mode d'emploi : `outils\N8N_ACCES_LISEZMOI.md`).

**Qui fait quoi (règle de mandat, D-112).** **HÉPHAÏSTOS** est l'opérateur n8n : lui seul utilise les opérations d'écriture (`creer`, `modifier`, `publier`, `depublier`, `supprimer`) et mène les étapes 12 bis et 12 ter. **QUALYS** n'utilise que la lecture : `lister`, `lire`, `executions`, `execution` (`-Agent QUALYS` ; l'écriture est refusée par le script, code 2, `E6`). **`-Agent` est déclaratif** : le script ne peut pas identifier l'agent qui l'appelle, et n'importe quel agent qui dispose de PowerShell peut déclarer `HEPHAISTOS`. Le profil QUALYS est donc une **règle de mandat**, pas une isolation technique (D-112). Quand QUALYS a besoin d'une écriture, ZEUS mobilise HÉPHAÏSTOS.

## Prérequis (à vérifier avant toute opération)

1. La séance de Kris (`FICHE_KRIS_SEANCE_N8N.md`) est faite sans écart, le contrôle de l'étape 6 de cette fiche est accepté, et Kris a comparé les empreintes des deux scripts à l'avis de levée de SECURITY avant de créer la clé.
2. **Fenêtre autorisée par ZEUS** : une référence `GO_CAMP_...` pour la fenêtre, avec son enveloppe (celle de la référence : `ENV-DEVOS`, `ENV-QUALYS`, ...) et sa durée (7 jours au plus). Sans référence donnée par ZEUS ou Kris, ne pas ouvrir de campagne.
3. **Prérequis de fusion sur `main` (E19, C3, C5)** : le script lit **sur `main`** (`git --no-replace-objects show refs/heads/main:...`, variables `GIT_*` retirées de l'environnement de `git`, C7) trois fichiers de référence. Tant qu'ils ne sont pas fusionnés, ou s'ils diffèrent de la branche de travail, le comportement est celui du refus :
   - `preparation/K2/campagnes/EMPREINTES_CODE_PAR_NOEUD_CAMPAGNE.txt` : empreintes du code des nœuds de garde (« Garde campagne », « Préparer l'appel », « Mesurer », « Entrée du conducteur ») ; sinon `modifier` et `publier` de l'appelant sont refusés (E19) ;
   - `preparation/K2/campagnes/workflow_appelant_campagne.json` : structure de l'appelant (nœuds, paramètres, indicateurs, conditions, connexions) ; sinon `modifier` et `publier` de l'appelant sont refusés (E19, C3). Un faux refus se corrige en alignant la référence sur `main`, jamais en assouplissant la règle ;
   - `preparation/K2/n8n_acces/CODES_ADMIS_E15.txt` : codes admis pour `require(` ; sinon E15 refuse `creer`, `modifier` et `publier` des candidats qui contiennent `require(`. Une ligne n'y est ajoutée que pour un candidat **qualifié par QUALYS et fusionné** (le message de commit cite la qualification) : les lignes de v0.4.2-r n'ont d'effet qu'après sa qualification et sa fusion.
   Contrôle : `git show refs/heads/main:<chemin>` pour chacun des trois ; comparer à la branche de travail.
4. Les candidats v0.4.1 (retour arrière et rejeu, ACCES-C4), v0.4.2 et v0.4.2-r sont **créés par HÉPHAÏSTOS** par `creer` (nom `-Suffixe`, tag posé par le script), une fois les prérequis 3 satisfaits : E15 admet leurs codes (liste de `main`), et `availableInMCP: true` est **forcé à `false`** par `creer` (ligne affichée, champ `reglage_force` du journal) ; `publier` ne force rien. Le script n'importe que les workflows qui passent E10 à E20 (credentials de recette de la politique de Kris seulement).
5. Ne jamais lire, citer ni copier le contenu du dossier restreint, ni modifier le script, la politique ou `.claude/`. Sur refus d'un outil ou d'une permission : s'arrêter et rapporter à ZEUS (D-079).

Tous les appels ci-dessous : `& C:\NILS\nils-engine\outils\n8n_acces.ps1 -Agent HEPHAISTOS ...` (QUALYS : `-Agent QUALYS`, lecture seulement), directement depuis PowerShell, et on vérifie `$LASTEXITCODE` (0 succès ; 2 refus de politique, à rapporter tel quel à ZEUS sans le contourner ; 1 erreur technique).

## Étape 12 bis : passage à v0.4.2 et à l'appelant modifié

Étape faite par **HÉPHAÏSTOS** (D-111, D-112), **sans Kris** : fiche 05, étape 12 bis (même contenu que ci-dessous). Prérequis supplémentaire : APP-3 requalifié et fusionné sur `main`, avec l'appelant dont le sha256 est **`132ea86652c3b80f31d66c76fd55e7760ae3c9a2c4cb1ae022ec95fe186e768d`** (fichier `preparation\K2\campagnes\workflow_appelant_campagne.json`, vérifié par `(Get-FileHash -Algorithm SHA256 <fichier>).Hash.ToLower()` ; autre valeur : arrêt).

**Préalables propres à 12 bis** (ACCES-C4, d'après l'état lu par OPS-01H) :

- avis d'activation de SECURITY rendu (il statue sur C-24.3 / C12-3, risque `callerPolicy`) et accord de ZEUS ;
- **état attendu de l'appelant en service avant écriture : il n'est pas « fermé » au sens de la fiche 05**. Il peut être publié, avec une campagne restée dans `campagnes_ouvertes` et une échéance passée. Ne pas tenter de le « refermer » par `modifier` : son ancien contenu serait refusé (E12, E17, E19). **La fermeture du canal se fait par `depublier`** (aucun contrôle de contenu), au pas 4.7, ou **immédiatement** si son `ouvert_jusqu_au` n'est pas passé. L'ancienne campagne ouverte et l'ancienne échéance disparaissent au `modifier` du pas 4.8 ;
- `depublier` n'est **pas réversible par le script** : l'ancien état ne peut être ni republié ni réécrit (voir « Retour arrière »).

1. **Inventaire et candidat v0.4.2** : `-Operation lister` ; relever l'identifiant, **le nom exact** et l'état publié de l'appelant en service (renommé et tagué par Kris) et, s'il existe, du candidat v0.4.2 (noms `NILS ENGINE — ...`). L'appelant absent de la liste : il n'est pas renommé ou pas tagué, le signaler à ZEUS (Kris), ne rien contourner. Le candidat v0.4.2 absent : vérifier l'empreinte du fichier lu sur `main` (`engine\conducteur\V04_2\candidat\workflow_conducteur_v0_4_2_cand.json` = `d726e5fcf54d2c7628e1467543849559b4e89d83fe0d8e7b2a097795c0863278` ; autre valeur : arrêt), puis `-Operation creer -Fichier <ce fichier> -Suffixe 'Conducteur v0.4.2'` ; noter l'identifiant reçu (futur `conducteur_id`).
1 bis. **Candidat v0.4.1 de retour arrière** (recommandé avant de toucher à l'appelant) : vérifier l'empreinte de `engine\conducteur\V04_1\candidat\workflow_conducteur_v0_4_1_cand.json` lu sur `main` (`715e4388994ddc1e58515fbe54a1faa0cde30b51dca8d66f0c7f1b450ef295ca` ; autre valeur : arrêt), puis `-Operation creer -Fichier <ce fichier> -Suffixe 'Conducteur v0.4.1'` ; noter l'identifiant. Prérequis : les lignes v0.4.1 de `CODES_ADMIS_E15.txt` sont sur `main` (sinon refus `E15`). C'est un **nouveau** workflow : le v0.4.1 historique, hors périmètre, n'est pas touché.
2. **Constats de credentials, journalisation (D-113), B2, `callerPolicy`** : `-Operation lire -Id <id>` sur l'appelant et sur le candidat, sortie conservée dans un fichier **hors dépôt** (`| Out-File -Encoding utf8 C:\NILS\campagnes\n8n_travail\<nom>.json`). Relever les types de nœuds, credentials (identifiants), `settings.saveDataSuccessExecution` / `saveDataErrorExecution` / `saveManualExecutions`, `availableInMCP`, `callerPolicy`. **Règle D-113 (02/12/2026, permanente)** : sur les workflows NILS ENGINE, ces trois réglages valent `all`, `all` et `true` (l'enregistrement des exécutions réussies, en erreur et manuelles est **activé** ; l'ancienne consigne « ne pas enregistrer » est abandonnée). `creer` les pose (lignes affichées et journalisées) ; `modifier` et `publier` refusent un workflow qui les désactive ou qui les omet (E17). Un workflow créé avant D-113 doit être mis à jour par `lire`, correction des `settings`, `modifier`. Ces constats remplacent les exports faits à la main (fiche 05, 8.2, 8.3, 9.5, 9.6). Rien à écrire dans le dépôt : transmettre les valeurs à ZEUS.
3. **Empreintes du code et structure de l'appelant** (fiche 05, 9.4) : effectuées par le script à chaque `modifier` et `publier` (E19, C3) ; un refus E19 signifie que le code d'un nœud de garde, ou la structure de l'appelant (nœuds, paramètres, indicateurs `disabled` / `onError`, conditions, connexions), diffère de `main` : arrêter et rapporter.
4. **Installer l'appelant APP-3 sur place** (l'appelant en service, tagué par Kris, est mis à jour : le script ne crée jamais un appelant, E16). Le fichier de travail est une copie du JSON de référence, **hors dépôt** (`C:\NILS\campagnes\n8n_travail\appelant_12bis.json`), modifiée par remplacements de texte (outil d'édition ; ne pas la réécrire par `ConvertFrom-Json` / `ConvertTo-Json`) :
   1. `lire` l'appelant en service vers un fichier d'état hors dépôt (`... -Operation lire -Id <appelant> | Out-File -Encoding utf8 C:\NILS\campagnes\n8n_travail\appelant_avant.json`). Cette sortie contient le chemin du webhook et des métadonnées de compte : **ne pas l'afficher en entier**, n'en extraire que les champs utiles ;
   2. **nom** : le fichier de référence se nomme `NILS — Appelant ...`, sans le préfixe exigé : `modifier` le refuse (**E9**). Remplacer la valeur de `"name"` par **le nom en service, à l'identique** (donné par `lister`) ; au 02/12 : `NILS ENGINE — Appelant de campagne candidat v0.4.1 (inactif, non exécuté)`. Ne pas utiliser `-Suffixe` (il refuse les accents, et il renommerait le workflow). Le nom ne fait pas partie de la comparaison de structure (C3) ni des empreintes de code (E19). La mention « v0.4.1 (inactif, non exécuté) » du nom est donc périmée mais conservée ;
   3. reporter de l'état lu le **chemin du webhook** (inchangé, E16 ; le fichier d'URL de recette reste valable) et les **identifiants de credentials** : dans `credentials.httpHeaderAuth` de « Webhook campagne » et dans `credentials.postgres` de « Lire tarifs », ajouter `"id": "<identifiant lu>"` à côté de `"name"` ;
   4. dans le code de « Paramètres (à renseigner par Kris) » du fichier de travail, **reprendre explicitement de l'état en service** : `conducteur_id` (= identifiant du candidat v0.4.2), `table_registre_id`, `tarif_embedding_usd_par_million` (le fichier de référence porte `null` : laissé à `null`, `modifier` est refusé, E18), `enveloppes_usd`, `bornes_jetons` (et `fenetre_requete_usd`, inchangée) ;
   5. **garder du nouveau JSON `campagne_enveloppe`** (7 entrées, dont `CAMP-QR-02`, `CAMP-QR-01R` et `CAMP-QR-02R` vers `ENV-QUALYS`) : **ne jamais la reprendre de l'état en service ni d'APP-2**, sinon la garde répond `campagne_sans_enveloppe` ;
   6. `campagnes_ouvertes: []` (inchangé) ; `ouvert_jusqu_au` : **une date valide à quelques heures** (7 jours au plus), avec décalage horaire (par exemple `'2026-12-04T18:00:00+01:00'`). Avec `null` ou une date passée, le contrôle du pas 5 (a) répondrait `canal_sans_echeance` ou `canal_expire` au lieu de l'attendu. Une clé par ligne, littéraux simples, ne rien ajouter. Les réglages `settings` du fichier de référence portent déjà `all`, `all`, `true` et `availableInMCP: false` (D-113) : les vérifier, ne rien changer ;
   7. `-Operation depublier -Id <appelant>`, puis `lister` : l'appelant n'est plus actif ;
   8. `-Operation modifier -Id <appelant> -Fichier C:\NILS\campagnes\n8n_travail\appelant_12bis.json` ;
   9. **relecture obligatoire avant toute publication** : `lire` vers un fichier hors dépôt, puis
      ```powershell
      $e = Get-Content -Raw -Encoding UTF8 C:\NILS\campagnes\n8n_travail\appelant_apres.json | ConvertFrom-Json
      $e.name; $e.active
      $e.settings | Format-List saveDataSuccessExecution, saveDataErrorExecution, saveManualExecutions, availableInMCP, callerPolicy
      ```
      (si `ConvertFrom-Json` échoue, chercher une ligne `AVERTISSEMENT` en fin de sortie : arrêt et rapport). Attendu : nom inchangé ; inactif ; `saveDataSuccessExecution` = `all` (**il était absent de l'appelant en service avant 12 bis** : vérifier qu'il est bien là), `saveDataErrorExecution` = `all`, `saveManualExecutions` = `True`, `availableInMCP` = `False` ; `callerPolicy` jamais `any` (noter la valeur ; avant 12 bis : `workflowsFromSameOwner`, le fichier de référence n'en porte pas ; autre valeur ou absence : le rapporter à ZEUS). Vérifier aussi « Paramètres » (les 9 clés), le chemin inchangé et les identifiants de credentials. **Si un des trois réglages manque : ne pas publier, laisser l'appelant dépublié, rapporter à ZEUS** (`publier` serait refusé, E17 ; ne rien ajuster dans l'interface) ;
   10. `-Operation publier -Id <appelant>`, seulement pour le contrôle du pas 5. Un refus `E19` à ce stade signifie que l'instance a réécrit des paramètres : ne rien contourner, rapporter.
   Le script refuse (code 2) : un nom hors préfixe (E9), un plafond au-dessus de la politique (E18), une enveloppe nouvelle, un changement de `bornes_jetons`, `fenetre_requete_usd` ou `tarif_embedding_usd_par_million` (décisions de Kris, étape 9.2), un chemin de webhook modifié (E16), un `conducteur_id` hors du périmètre (E12).
5. **Contrôle à coût nul** : deux commandes distinctes, appelant publié, `campagnes_ouvertes: []`, `ouvert_jusqu_au` valide.
   - **(a) test (b) de l'étape 10 bis** : une requête réelle, un seul tour, refusée par la garde avant tout appel du conducteur. Référence `GO_CAMP_...` **donnée par ZEUS** ; **sans** `-SimulationSeule`, sans `-Webhook` ni `-FichierJeton` :
     `powershell -File C:\NILS\nils-engine\outils\campagne.ps1 -Campagne C:\NILS\nils-engine\preparation\K2\campagnes\CAMP-INT-01.json -GoRef GO_CAMP_<référence de ZEUS> -MaxTours 1`
     Attendu : `Termine : 1 tour(s), cout 0 USD, arret : refus:campagne_non_ouverte.`, **code 2**. Constater ensuite par `executions -Id <appelant>` puis `execution -Id <numéro>` que le nœud « Inscrire registre » n'a pas été exécuté (aucune ligne `tour`). Autre refus (`canal_sans_echeance`, `canal_expire`, `campagne_sans_enveloppe`, `installation_incomplete`, `acces_refuse`) : arrêt, refermer (pas 6), rapporter.
   - **(b) simulation** (aucun réseau, aucun jeton lu, aucun fichier écrit) :
     `powershell -File C:\NILS\nils-engine\outils\campagne.ps1 -Campagne C:\NILS\nils-engine\preparation\K2\campagnes\CAMP-EVAL-01.json -GoRef GO_CAMP_SIM12B -SimulationSeule`
     Attendu : **code 0** ; `Campagne CAMP-EVAL-01 (ENV-QUALYS) : 3 passe(s), 12 scenario(s) jouable(s), 78 ignore(s) (prerequis K2-6), 93 tour(s).` ; estimation 1.023 à 2.511 USD ; `Simulation seule : aucun jeton lu, aucun reseau, aucun fichier ecrit.` La simulation ne prouve rien sur l'instance.
6. **Refermer** (que le contrôle soit conforme ou non) : `depublier -Id <appelant>` ; dans le fichier de travail remettre `ouvert_jusqu_au: null` ; `modifier` ; `lire` (inactif, `campagnes_ouvertes: []`, `ouvert_jusqu_au: null`, trois réglages D-113 présents). Les fichiers d'état hors dépôt (`appelant_avant.json`, `appelant_apres.json`, et celui d'OPS-01H) contiennent le chemin du webhook : les supprimer une fois 12 bis rapportée.

### Retour arrière de 12 bis (ce que le script permet réellement)

| Moment de l'échec | Geste | État obtenu |
|---|---|---|
| avant le pas 4.7 | rien sur l'appelant (un candidat créé et inutile : `supprimer`, il est inactif) | appelant inchangé |
| à partir du pas 4.7 | `depublier -Id <appelant>` (toujours accepté sur le périmètre) ; arrêt et rapport | **canal fermé** |
| 12 bis réussie, mais il faut revenir au conducteur v0.4.1 | `conducteur_id` = identifiant du **v0.4.1 recréé** (pas 1 bis) dans le fichier de travail, puis `depublier`, `modifier`, relecture (pas 4.9), `publier` à l'ouverture d'une fenêtre | appelant **APP-3** visant v0.4.1 |

**L'ancien appelant et l'ancien identifiant v0.4.1 hors périmètre ne peuvent pas être rétablis par le script** : republier l'ancien état est refusé (E12, E17), le réécrire aussi (E12, E19). Seul Kris pourrait le réactiver par l'interface ; ce n'est pas recommandé (journalisation D-113 incomplète). Le retour arrière fonctionnel passe donc par le v0.4.1 recréé, à créer **avant** d'en avoir besoin.

### Rejeu du banc QR sur v0.4.1 (comparatif)

Après 12 bis : fenêtre ouverte comme ci-dessous avec `conducteur_id` = v0.4.1 recréé et `campagnes_ouvertes: ['CAMP-QR-01']`, puis `campagne.ps1 -Campagne C:\NILS\nils-engine\preparation\K2\campagnes\CAMP-QR-01-V041.json -GoRef GO_CAMP_QR01V041_<suffixe>` (mêmes scénarios, passes et profils que `CAMP-QR-01` ; le nom de campagne est le même, la **référence GO doit être propre à v0.4.1** pour distinguer les sorties et le registre). Simulation préalable (`-SimulationSeule`) : 128 tours, 1.408 à 3.456 USD, enveloppe du fichier 5 USD. Ne pas la lancer en même temps qu'une autre campagne `ENV-QUALYS`. Remettre ensuite `conducteur_id` sur v0.4.2 avant `CAMP-QR-01` (sinon arrêt `version_v04_inattendue` au premier tour, qui est payé).

## Étape 12 ter : v0.4.2-r (APP-3)

Étape faite par **HÉPHAÏSTOS** (D-111), sans Kris. Prérequis : 12 bis faite ; v0.4.2-r **qualifiée par QUALYS et fusionnée sur `main`**, avec ses lignes de `CODES_ADMIS_E15.txt` (sans elles, `creer` est refusé par E15).

1. **Création** : vérifier l'empreinte du fichier `engine\conducteur\V04_2R\candidat\workflow_conducteur_v0_4_2r_cand.json` lu sur `main` (`0da0d185c0b2573e6812429757d54065e3733c8e5610d237ce847058362356e0` ; autre valeur : arrêt), puis `-Operation creer -Fichier <ce fichier> -Suffixe 'Conducteur v0.4.2-r'` (workflow inactif, tag posé, `availableInMCP` forcé à `false`). `lister` doit le montrer ; noter l'identifiant.
2. `lire` du candidat : mêmes constats qu'en 12 bis.2.
3. Régler « Paramètres » : l'appelant est **déjà celui d'APP-3** (`132ea866…`, installé en 12 bis.4 : aucun réimport). `lire` l'appelant, ne modifier que `conducteur_id` (= identifiant de v0.4.2-r) ; `table_registre_id`, `tarif_embedding_usd_par_million`, `enveloppes_usd` et `bornes_jetons` restent ceux de 12 bis ; **`campagne_enveloppe` reste celle du JSON d'APP-3 (7 entrées) : ne jamais la reprendre de 12 bis ni d'APP-2** (`CAMP-QR-02` serait refusée, `campagne_sans_enveloppe`). Puis `modifier`, `lire`, `publier`.
4. Retour arrière : remettre le `conducteur_id` précédent par le même geste (`lire`, `modifier`, `publier`).
5. Simulation : `campagne.ps1 -Campagne ...\CAMP-QR-02.json -GoRef GO_CAMP_SIM12C -SimulationSeule` (128 tours attendus).

## Ouvrir une fenêtre de campagne, jouer, fermer

**Ouverture** (référence `GO_CAMP_...` donnée par ZEUS) :

1. `lire` l'appelant vers le fichier de travail ; mettre `campagnes_ouvertes: ['CAMP-...']` (la campagne doit exister dans `campagne_enveloppe`) et `ouvert_jusqu_au` dans les 7 jours ;
2. `modifier -Id <appelant> -Fichier <fichier de travail>` puis `publier -Id <appelant>`.

**Jeu** : `powershell -File C:\NILS\nils-engine\outils\campagne.ps1 -Campagne <fichier de campagne> -GoRef GO_CAMP_<référence de la fenêtre>` ; l'agent joue dans l'enveloppe de la référence donnée par ZEUS (`ENV-DEVOS`, `ENV-QUALYS`, ...), sans nouveau GO pendant la fenêtre (fiche 05, étape 12.2). Le jeton et l'URL du webhook sont lus par `campagne.ps1` dans le dossier de Kris : l'agent n'y touche pas. Un arrêt `canal_expire`, `canal_sans_echeance` ou `echeance_trop_lointaine` (code 2) : revenir à ZEUS.

**Contrôle pendant et après** : `executions -Id <appelant>` pour l'état des exécutions ; `execution -Id <numéro>` pour une exécution précise (en-têtes expurgés, E22). L'alerte à 80 % de l'enveloppe est remontée à ZEUS (D-085).

**Fermeture** (fin de fenêtre ou incident) : `lire`, remettre `campagnes_ouvertes: []` et `ouvert_jusqu_au: null`, `modifier`, puis `depublier -Id <appelant>`. En cas d'incident, **arrêt d'urgence** : prévenir Kris, qui supprime la clé dans n8n (Paramètres > API n8n).

## Ce que l'agent ne fait pas

- créer un nouvel appelant à la place de l'ancien (E16) ; l'appelant existant, tagué par Kris, est modifié ;
- relever un plafond, changer une borne, la fenêtre ou le tarif d'embedding (décisions de Kris, étape 9.2) ;
- exécuter un workflow autrement que par le webhook épinglé et `campagne.ps1` (E5) ;
- toucher aux workflows de production, aux credentials, aux tables de données, aux utilisateurs ou aux variables ;
- contourner un refus du script : un refus est rapporté à ZEUS avec le code (E8, E10, ... E20) et l'identifiant concerné, sans contenu.
