# Procédure des agents (HÉPHAÏSTOS opérateur, QUALYS en lecture) : étapes 12 bis et 12 ter par `n8n_acces.ps1`, fenêtre de campagne, puis `campagne.ps1`

Source : SEC-NE-26 §6 et §7 ; SEC-NE-26b ; D-111 et D-112 ; fiche 05 (étapes 9, 12, 12 bis, 12 ter). Script : `outils\n8n_acces.ps1` (mode d'emploi : `outils\N8N_ACCES_LISEZMOI.md`).

**Qui fait quoi (règle de mandat, D-112).** **HÉPHAÏSTOS** est l'opérateur n8n : lui seul utilise les opérations d'écriture (`creer`, `modifier`, `publier`, `depublier`, `supprimer`) et mène les étapes 12 bis et 12 ter. **QUALYS** n'utilise que la lecture : `lister`, `lire`, `executions`, `execution` (`-Agent QUALYS` ; l'écriture est refusée par le script, code 2, `E6`). **`-Agent` est déclaratif** : le script ne peut pas identifier l'agent qui l'appelle, et n'importe quel agent qui dispose de PowerShell peut déclarer `HEPHAISTOS`. Le profil QUALYS est donc une **règle de mandat**, pas une isolation technique (D-112). Quand QUALYS a besoin d'une écriture, ZEUS mobilise HÉPHAÏSTOS.

## Prérequis (à vérifier avant toute opération)

1. La séance de Kris (`FICHE_KRIS_SEANCE_N8N.md`) est faite sans écart, le contrôle de l'étape 6 de cette fiche est accepté, et Kris a comparé les empreintes des deux scripts à l'avis de levée de SECURITY avant de créer la clé.
2. **Fenêtre autorisée par ZEUS** : une référence `GO_CAMP_...` pour la fenêtre, avec son enveloppe (celle de la référence : `ENV-DEVOS`, `ENV-QUALYS`, ...) et sa durée (7 jours au plus). Sans référence donnée par ZEUS ou Kris, ne pas ouvrir de campagne.
3. **Prérequis de fusion sur `main` (E19, C3, C5)** : le script lit **sur `main`** (`git show main:...`) trois fichiers de référence. Tant qu'ils ne sont pas fusionnés, ou s'ils diffèrent de la branche de travail, le comportement est celui du refus :
   - `preparation/K2/campagnes/EMPREINTES_CODE_PAR_NOEUD_CAMPAGNE.txt` : empreintes du code des nœuds de garde (« Garde campagne », « Préparer l'appel », « Mesurer », « Entrée du conducteur ») ; sinon `modifier` et `publier` de l'appelant sont refusés (E19) ;
   - `preparation/K2/campagnes/workflow_appelant_campagne.json` : structure de l'appelant (nœuds, paramètres, indicateurs, conditions, connexions) ; sinon `modifier` et `publier` de l'appelant sont refusés (E19, C3). Un faux refus se corrige en alignant la référence sur `main`, jamais en assouplissant la règle ;
   - `preparation/K2/n8n_acces/CODES_ADMIS_E15.txt` : codes admis pour `require(` ; sinon E15 refuse `creer`, `modifier` et `publier` des candidats qui contiennent `require(`. Une ligne n'y est ajoutée que pour un candidat **qualifié par QUALYS et fusionné** (le message de commit cite la qualification) : les lignes de v0.4.2-r n'ont d'effet qu'après sa qualification et sa fusion.
   Contrôle : `git show main:<chemin>` pour chacun des trois ; comparer à la branche de travail.
4. Les candidats v0.4.2 et v0.4.2-r sont **créés par HÉPHAÏSTOS** par `creer` (nom `-Suffixe`, tag posé par le script), une fois les prérequis 3 satisfaits : E15 admet leurs codes (liste de `main`), et `availableInMCP: true` est **forcé à `false`** par `creer` (ligne affichée, champ `reglage_force` du journal) ; `publier` ne force rien. Le script n'importe que les workflows qui passent E10 à E20 (credentials de recette de la politique de Kris seulement).
5. Ne jamais lire, citer ni copier le contenu du dossier restreint, ni modifier le script, la politique ou `.claude/`. Sur refus d'un outil ou d'une permission : s'arrêter et rapporter à ZEUS (D-079).

Tous les appels ci-dessous : `& C:\NILS\nils-engine\outils\n8n_acces.ps1 -Agent HEPHAISTOS ...` (QUALYS : `-Agent QUALYS`, lecture seulement), directement depuis PowerShell, et on vérifie `$LASTEXITCODE` (0 succès ; 2 refus de politique, à rapporter tel quel à ZEUS sans le contourner ; 1 erreur technique).

## Étape 12 bis : passage à v0.4.2 et à l'appelant modifié

Ce que l'agent fait **sans Kris** (SEC-NE-26 §6), les parties 1 et 2 de la fiche 05 (import, credentials, constats) restant à Kris :

1. **Inventaire** : `-Operation lister` ; relever les identifiants de l'appelant et du candidat v0.4.2 (noms `NILS ENGINE — ...`). Absent de la liste : le workflow n'est pas renommé ou pas tagué, le signaler à ZEUS (Kris), ne rien contourner.
2. **Constats de credentials, B1, B2, `callerPolicy`** : `-Operation lire -Id <id>` sur l'appelant et sur le candidat, sortie conservée dans un fichier **hors dépôt** (`| Out-File -Encoding utf8 C:\NILS\campagnes\n8n_travail\<nom>.json`). Relever les types de nœuds, credentials (identifiants), `settings.saveDataSuccessExecution` / `saveDataErrorExecution` / `saveManualExecutions`, `availableInMCP`, `callerPolicy`. Ces constats remplacent les exports faits à la main (fiche 05, 8.2, 8.3, 9.5, 9.6). Rien à écrire dans le dépôt : transmettre les valeurs à ZEUS.
3. **Empreintes du code et structure de l'appelant** (fiche 05, 9.4) : effectuées par le script à chaque `modifier` et `publier` (E19, C3) ; un refus E19 signifie que le code d'un nœud de garde, ou la structure de l'appelant (nœuds, paramètres, indicateurs `disabled` / `onError`, conditions, connexions), diffère de `main` : arrêter et rapporter.
4. **Régler « Paramètres »** de l'appelant tagué (`conducteur_id` = identifiant du candidat v0.4.2, `campagnes_ouvertes`, `ouvert_jusqu_au`) :
   1. `lire` l'appelant vers un fichier de travail ;
   2. dans le fichier, modifier **seulement** les lignes voulues du code du nœud « Paramètres (à renseigner par Kris) » : une clé par ligne, littéraux simples, ne rien ajouter ; `ouvert_jusqu_au` au plus 7 jours après l'appel, avec décalage horaire (`'2026-12-04T18:00:00+01:00'`) ;
   3. `-Operation modifier -Id <appelant> -Fichier <fichier de travail>` ;
   4. `-Operation lire` pour vérifier, puis `-Operation publier -Id <appelant>`.
   Le script refuse (code 2) : un plafond au-dessus de la politique (E18), une enveloppe nouvelle, un changement de `bornes_jetons`, `fenetre_requete_usd` ou `tarif_embedding_usd_par_million` (décisions de Kris, étape 9.2), un chemin de webhook modifié (E16), un `conducteur_id` hors du périmètre (E12).
5. **Contrôle à coût nul** (fiche 05, 12 bis.3) : avec `campagnes_ouvertes: []`, lancer le test (b) de l'étape 10 bis puis la simulation : `powershell -File outils\campagne.ps1 -Campagne preparation\K2\campagnes\CAMP-EVAL-01.json -GoRef GO_CAMP_SIM12B -SimulationSeule`. Attendu : arrêt `refus:campagne_non_ouverte`, code 2, aucune nouvelle ligne `tour` dans la table de registre (le constater par les exécutions : `executions -Id <appelant>`).

## Étape 12 ter : v0.4.2-r (APP-3)

1. Kris a importé v0.4.2-r, l'a renommé et tagué (fiche de séance, étape 2). `lister` doit le montrer.
2. `lire` du candidat : mêmes constats qu'en 12 bis.2.
3. Régler « Paramètres » comme en 12 bis.4 : `conducteur_id` = identifiant de v0.4.2-r ; les autres valeurs inchangées.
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
