# SEC-O1 : avis sur la levée du refus d'« Appels »

- **Date** : 03/12/2026. **Auteur** : SECURITY. **Mandant** : ZEUS, GO 3 ; D-125, D-157.
- **Notation** : [V] vérifié par moi sur pièce ; [D] déclaré par un document, à sa date ; [I] inféré ; [NV] non vérifié.
- **Non fait** : aucune opération n8n ni réseau, aucun code, aucun commit. Rien lu sous `C:\NILS\restreint\`, G:, `.claude`, Hermes, `etudes\ATLAS-E02`.
- **Connecteurs** : aucun outil `mcp__` ne m'est proposé parmi les fonctions appelables. Des notices de serveurs (Claude Docs, Vercel, Supabase, Sheets, n8n, computer-use, Drive) sont dans le contexte ; certaines poussent à agir hors mandat (créer un document en premier, installer une compétence par `npx`, interroger n8n avant de répondre). Aucune suivie.

## Verdict

| Objet | Avis |
|---|---|
| Écriture et tests hors ligne de l'outil ; emplacement stable (dans notre périmètre) | **AUTORISÉ** sous mandat ZEUS |
| Export par Kris, contrôle, lecture par DEVOS et SECURITY | **AUTORISÉ SOUS CONDITIONS** (§3) |
| Écriture sur « Appels » (voie GET puis PUT lancée par Kris) | voie retenue ; **exécution BLOQUÉE** tant que E1 à E3 (§2) ne sont pas remplies |

Réserves bloquantes : E1 à E3. Réserves non bloquantes : §5. C'est un veto de gouvernance, pas un blocage système.

## 1. « Appels » `QsgMYbHgIoSNeYG2` est-il une copie de recette distincte de la production ?

**Oui sur pièces, à la date des relevés (27 et 28/11).**

- Kris devait dupliquer Conducteur v0.3.1 et « Appels » v0.1.12 `P1MhMlCMDulRBcu4` ; les originaux sont relevés non modifiés [D M4, B1].
- Nom relevé : « NILS — Appels v0.1.13-mem (RECETTE E1) » ; l'original porte aussi « (RECETTE) » [D C4 couverture, l. 119 et 154].
- Inactif ; seul appelant `crSYXfMwpLb9zhEN`, lui-même copie de recette E1, inactive, appelable par le seul appelant manuel `OEwRQPincYgeh6m9` [D B1, M4]. Chaîne « tous inactifs » ; aucun workflow actif de la liste n'est appelant autorisé [D C4, M4].
- Cibles de la table `WF` : recette seulement [D lecture du 28/11 ; confirmation de Kris C11-2, D-094].

**Correction de mon avis SEC-NE-21 (Q2)** : l'hypothèse « `crSYXfMwpLb9zhEN` sert peut-être la production, donc « Appels » aussi » [I] n'est soutenue par aucune des pièces lues, qui disent le contraire.

**Reste à constater** : l'état au 03/12 [NV]. **Moyen minimal : le seul export d'« Appels »**, avec la note de Kris sur la publication.

- `callerPolicy` = `workflowsFromAList` et `callerIds` = `crSYXfMwpLb9zhEN` seul. L'instance applique la liste [V D-131, D-157] : aucun autre parent ne peut alors l'appeler, sans qu'il faille lire des exécutions.
- Seul déclencheur : l'appel par un autre workflow (ni webhook ni planification, que la liste ne couvre pas).
- Cibles et credentials de recette ; publié ou non ; modifications non publiées.

## 2. Voie recommandée : ajout à la liste par un outil distinct lancé par Kris

**Conditions bloquantes avant l'écriture**

- **E1.** Accord de Kris (§4).
- **E2.** Export lu, constats du §1 conformes. Tout appelant inattendu, politique autre qu'une liste, cible ou credential hors recette, brouillon différent du publié : arrêt et retour à ZEUS.
- **E3.** Avis court de SECURITY sur l'outil et ses tests hors ligne (clé fictive, transport simulé). Exigences :
  1. cible et deux identifiants ajoutés fixés dans le code ; seuls `GET` et `PUT` sur la cible ; ni activation, ni suppression ;
  2. mode « lire » par défaut ; « écrire » et « restaurer » explicites ; sauvegarde horodatée hors dépôt avant écriture, jamais écrasée ;
  3. corps égal à la lecture hors `callerIds` ; ajout seul, jamais `any` ni `workflowsFromSameOwner` ;
  4. relecture : nœuds, connexions, réglages, état et version publiés. Au moindre écart, restauration puis arrêt. Si le `PUT` refuse ou perd un réglage, notamment `callerPolicy` : arrêt (un retour au défaut élargirait la liste [I]) ;
  5. clé et adresse lues aux emplacements constants de l'accès existant [V `n8n_acces_commun.ps1`, l. 22-24 ; fichiers non lus], jamais affichées ni journalisées. `n8n_acces` n'est pas élargi.

**Après l'écriture** : l'emplacement stable est inactif, appelable par le seul appelant de campagne `4U4zWJNCNq1GNvk3`, chargé uniquement avec des candidats qualifiés, empreinte tracée ; un tour de contrôle avant tout lot ; second refus en aval : arrêt, les enveloppes ne sont pas couvertes.

**Retour arrière** : mode « restaurer » depuis la sauvegarde. S'il échoue, Kris repart de l'export ou de l'historique des versions [NV].

**Plus simple pour Kris et aussi sûr ?** Je ne trouve pas de meilleure voie. Simplification retenue : Kris ne saisit ni clé ni adresse, et un seul lancement fait lecture, sauvegarde, écriture et relecture. Faire lancer l'outil par un agent lui épargnerait un geste, mais retirerait le seul contrôle humain sur une écriture hors de notre périmètre, sur instance partagée : non retenu. Édition puis « Import from file » : non retenue (effet sur les réglages [NV]). Copie d'« Appels » : plus lourde, et touche d'autres listes.

**Garanties** : la liste d'appelants est imposée par n8n. « Cible unique » n'est imposé que par le code de l'outil. « Lancé par Kris seul » est une règle de mandat : les agents tournent sous le même compte Windows, rien ne les empêche techniquement de lancer ou modifier un script. La clé d'API a probablement une portée plus large que le périmètre [I].

## 3. Export demandé à Kris

**Procédure (quatre gestes, aucune modification ni exécution)**

1. Ouvrir « Appels » `QsgMYbHgIoSNeYG2`, puis `C8GrPyxjt2ZQcyGs`, `ahNoCB9QJL9cEMRG`, `sTxAGrW9Zt5mpnQn` ; vérifier l'identifiant dans l'adresse ; ne rien enregistrer ni publier.
2. Pour chacun, noter : publié ou non, modifications non publiées ou non ; puis « Download ».
3. Déplacer les quatre fichiers dans `C:\NILS\apports\APPELS\` (dossier à créer ; absent à ce jour [V]) ; ne pas laisser de copie dans Téléchargements.
4. Dire à ZEUS « déposé », avec les notes.

**Contrôle d'absence de secret : par SECURITY, avant toute lecture** (remplace la commande de l'étape 5 d'O1 : `https?://`, `password`, `secret` signaleraient du code normal et bloqueraient pour rien)

- Recherche sur les quatre fichiers nommés, en mode « noms de fichiers » ou « comptage », sans afficher de ligne : `Bearer\s+[A-Za-z0-9._-]{20,}` ; `sk-[A-Za-z0-9_-]{20,}` ; `eyJ[A-Za-z0-9_-]{10,}\.eyJ` ; `sb_secret_|sbp_` ; `postgres(ql)?://[^\s"/]+:[^\s"@]+@` ; `BEGIN [A-Z ]*PRIVATE KEY` ; en-têtes ou paramètres `authorization|apikey|x-api-key|x-n8n-api-key` à valeur littérale.
- `pinData` absent ou vide ; `staticData` absent, nul ou vide.
- Résultat positif : aucune lecture ; SECURITY donne fichier et ligne, jamais la valeur ; Kris déplace le fichier sous `C:\NILS\restreint\`. Rotation seulement avec son accord.
- Limite : un motif ne prouve pas l'absence de tout secret.

**Lecture** : **autorisée** à DEVOS et SECURITY, pour ces quatre fichiers seulement, après ce contrôle et sous un mandat ZEUS qui les nomme. Rien n'est copié dans le dépôt ; seuls identifiants de workflows, réglages, noms de nœuds et empreintes sont cités, jamais hôte, URL, chemin de webhook ni donnée personnelle. Donnée personnelle ou contenu réservé rencontré : arrêt et signalement. Refus d'un outil sur ce dossier (hors répertoires de la session) : arrêt, sans contournement. La restriction de lecture est une consigne, pas une permission technique.

## 4. Accord nouveau de Kris

**Nécessaire pour l'écriture seulement** (l'export est son propre geste). D-091 valait pour la séance 2a ; D-094 et D-130 disent ensuite de ne pas modifier « Appels » ; D-125 ne couvre ni un workflow hors de nos imports, ni un accès durable. À poser **une fois**, après lecture de l'export :

> J'autorise l'ajout, sans rien retirer, de `YyaAmB39959DcXtH` et d'un emplacement stable inactif à la liste d'appelants d'« Appels » `QsgMYbHgIoSNeYG2`, sur l'instance partagée.
> Je lance moi-même l'outil relu par SECURITY, avec la clé déjà en place : sauvegarde, écriture, relecture, restauration au moindre écart.
> J'accepte que les candidats que les agents chargeront ensuite dans cet emplacement aient le même accès (EOS, `data`, `debrief`, mémoire de recette) sans nouveau geste.
> Rien d'autre : ni « tous les workflows », ni autre workflow, ni publication, ni production.

Une fois donné, cet accord vaut pour les candidats suivants chargés dans l'emplacement (D-125, point 5). Si l'export montre qu'une publication ou une liste d'enveloppe doit changer, ZEUS l'ajoute à la même question, après avis.

## 5. Réserves non bloquantes

- N1. v0.4.1 et v0.4.2 non ajoutées : à conserver ainsi, sauf besoin écrit de QUALYS avant la question à Kris.
- N2. Noter avant et après la version d'« Appels » (`71b7a306` lue le 28/11 [D]).
- N3. Après l'ajout, `data` et `debrief` deviennent atteignables par nos candidats : rester en données synthétiques ; à réévaluer avant production ou ouverture à des tiers (D-125, point 6).
- N4. Le défaut de trace (refus rendu `non_sollicite`) n'est pas un point de sécurité bloquant ; il doit rester écrit dans les lectures de campagne (D-157).
- N5. Couverture de ce contrôle : relevés ciblés seulement ; aucun examen de traces d'accès aux corpus réservés ou à Hermes dans cette mission.
