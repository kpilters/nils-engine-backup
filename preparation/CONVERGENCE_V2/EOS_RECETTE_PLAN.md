# EOS-PLAN : rétablir EOS en recette et démontrer la valeur du patrimoine golfique

- **Version** v1, 03/12/2026. **Auteur** ATHÉNA. **Mandant** ZEUS (GO 3 ; D-158, D-162, D-167, D-168). **Statut** : proposé. Aucun contrat gelé modifié, aucun code, aucune commande, aucune migration.
- **Notation** : [V] vérifié par moi sur un fichier du dépôt, ou preuve citée d'une mission ; [D] déclaré par un document, à sa date ; [I] inféré ; [NV] non vérifié. [H] sur un effort = hypothèse, en jours-agent.
- **MCP** : aucun outil `mcp__` ne m'est proposé parmi mes fonctions appelables (des notices de serveurs sont injectées ; aucune suivie).
- Copies d'« Appels » et des enveloppes (`C:\NILS\apports\`) non ouvertes : ce qui dépend de leur code vient de `SEC-APPELS_constat.md` ou reste [NV].

## 0. À retenir

1. **Publier ne suffira pas pour `eos.rechercher`.** Le conducteur envoie `{ question, theme }` ou `{ question }` [V `selection_v04.js` l. 110 ; candidat v0.4.2-r l. 402]. L'enveloppe des fiches exige 1 à 15 codes `ST..` ou `TM..` et refuse la question libre [D `EX-1F` l. 120]. Sauf traduction faite par « Appels » ([NV], à lire dans sa copie), une conversation obtiendrait un refus.
2. **La première réponse EOS réelle la plus courte** est une fiche demandée par son code, par un banc à nous, à travers « Appels ». Elle prouve l'accès, pas la valeur en conversation.
3. **La valeur golfique est dans le graphe**, absent d'EOS Recette (fonctions) [V PG-A1]. Le dépôt ne suffit pas à l'installer (§2).

## 1. Chaînes complètes

### 1.1 Tronc commun

| Maillon | État | Manque |
|---|---|---|
| Appelant `4U4zWJNCNq1GNvk3` vers conducteur candidat | passe [V E0-H1] ; workflows inactifs hors fenêtre | fenêtre et `GO_CAMP_` à chaque essai |
| Conducteur vers « Appels » `QsgMYbHgIoSNeYG2` (publié) | **refusé** : liste = `crSYXfMwpLb9zhEN` seul [V E0-H1 ; V SEC-APPELS] | écriture D : correction n° 2 (en cours), emplacement stable, tests, QUALYS, SECURITY, fusion, un lancement. **Déjà autorisée** par la phrase C+D |
| « Appels » vers cibles | table fermée [V SEC-APPELS §2] | une cible non publiée n'est pas appelable [D D-129] |
| Trace d'un appel | un refus est rendu `non_sollicite` [V E0-H1] | six états : `TRACES_EOS_contrat`, non codé. À défaut, lire chaque exécution |

### 1.2 Par capacité

| Maillon | `eos.rechercher` | `eos.consulter` | `eos.exercices` | Mémoire (lecture) |
|---|---|---|---|---|
| Émetteur | conducteur : question technique [V] | conducteur : exercice, suite ; `comprendre` par le complément seulement [V] | **aucun** dans la sélection de base [D `ETAPE0` §A.1] ; complément [NV] | demande de lecture avec session `s-e1-*`, tour, jeton ; APP-4 requis, fusion [NV] |
| Cible | `ahNoCB9QJL9cEMRG` | `C8GrPyxjt2ZQcyGs` | `C8GrPyxjt2ZQcyGs` | `sTxAGrW9Zt5mpnQn` |
| Publication | non [V] | non [V] | non [V] | non [V] |
| Liste d'appelants | politique absente [V] : à limiter à « Appels » | « même propriétaire » [V] : à limiter | idem | « Appels » seul [V] : rien |
| Conservation, connecteur | défaut d'instance [NV] ; `availableInMCP` oui | **conserve tout** : à couper ; `availableInMCP` oui | idem | aucune [V] |
| Fonctions en EOS Recette | `recette_fiches_lire` présente, `EXECUTE` pour `n8n_recette_eos` [V PG-A1] | `kg_consulter`, table `kg_exercice` : **absentes** [V] | `kg_classer_exercices`, `kg_exercice` : **absentes** [V] | `carnet_lire_pour_tour` présente [V] |
| Données | 15 fiches [D] ; table et contenu [NV] ; manifeste hors dépôt | `kg_noeud` présente en forme réduite, 0 ligne visible (RLS) [V] ; `kg_lien` absente [V] | idem | fixtures SYNTH-E1 : existence et bail [NV] |
| Droits | credential `RnVmtAcnLn3TDf0f` ; projet réel [D] | `EXECUTE` et lecture sous RLS à créer (fonctions sans `SECURITY DEFINER` dans le SQL du dépôt [V]) | idem | rôle réel du credential [NV] |
| Forme de la demande | **incompatible** : question contre codes (§0) | signature attendue par `C8…` [NV] : à lire par DEVOS | idem | trois preuves exigées [V O1] |
| Exploitation | sources non publiques, non restituables ; ni citation d'une fiche absente, ni fiche présentée comme exercice, ni texte tel quel, ni cause tirée d'une fiche [D `EX-1F`] | jamais atteinte par nos versions | idem | prouvée 13/13 le 27/11 [D `O1`] |

## 2. Patrimoine : de quoi installer le graphe en EOS Recette

### 2.1 Au dépôt (`docs\reference\graphrag\`) [V]

| Pièce | Contenu | Usage pour l'installation |
|---|---|---|
| `01_SOCLE_migration_PROPOSITION_v3_1.sql` | tables `kg_*`, `kg_niveau`, `kg_classer_exercices`, `kg_consulter`, vues, RLS | **base de lecture, pas à installer tel quel** (écarts ci-dessous) |
| `02_PUTTING_squelette_v3.md`, `03_PUTTING_matrice_exercices_v3_1.md` | squelette ; 20 exercices rédigés | proposition du 16/11, antérieure aux validations ; non importable |
| `07`, `12` | contrat conversation et graphe ; corrections | conception |
| `14_PUTTING_etat_v3_3.md` | état final putting : 85 nœuds, 292 liens, 25 exercices validés, empreintes md5 | **témoin de fidélité** (formule d'agrégation à retrouver) |
| `23`, `24` | branchement et banc du 16/11, en production, compte de Kris | preuve historique [D] |
| `skills\graphe-secteur-nils\` (sous `docs\reference\`) | méthode | référence seulement |

**Écarts du SQL v3.1 avec le service décrit** : `kg_consulter` y prend un booléen en 4e position, le branchement lui passe la liste des questions posées [V `01_SOCLE` l. 534-536 ; D `23`] ; les `regles` de la v3.3 et `kg_graphe_actif` n'y sont pas [V, D]. L'installer produirait un graphe différent de celui qui a été mesuré [I].

### 2.2 Absent du dépôt

| Manque | Où il est dit exister | D'où il peut venir |
|---|---|---|
| Données putting importables (`putting_graphe_v1.json`, `04_PUTTING_import_…`) et scripts `14_DELTA` à `18_VALIDATION` | cités par `02`, `07`, `14` [V] | dossier GraphRAG du PC de Kris ou G: [D méthode] ; emplacement [NV] |
| Petit jeu (224 nœuds et 707 liens au total au 26/11, putting et petit jeu) | production EOS [D `EX-1F` §7] | **production seule** à ma connaissance ; aucune source au dépôt |
| Corps en service de `kg_consulter`, `kg_classer_exercices`, `kg_niveau`, `kg_apparier_score_joueur`, `kg_graphe_actif` ; schéma actuel ; état après le 26/11 | production [D] | **base de production, que seul Kris peut lire** (D-112, SEC-KRIS07 §B) |
| 15 fiches et manifeste GI v1.1 | EOS Recette [D] | copie de `ahNo…` (SECURITY, DEVOS) pour les codes [I] ; sinon lecture ciblée G: ci-dessous |

**Lectures ciblées G:** nécessaires seulement si ZEUS les mandate (non faites, RC-DP) : `G:\Mon Drive\NILS SHARED\05_SKILLS\LIVRAISON_SKILLS_enveloppe_EOS_fiches_recette_2026-11-26.md` (manifeste, banc) ; recherche **de noms seuls** sous `G:\Mon Drive\NILS SHARED\02_GOLF_INTELLIGENCE\` pour les fichiers du graphe [emplacement NV].

### 2.3 Source recommandée et contraintes d'installation

- **Source** : un export de lecture en production, en un fichier : définitions des tables et fonctions `kg_*`, lignes de `kg_ontologie`, `kg_secteur_branche`, `conseil_secteurs`, `kg_noeud`, `kg_lien`, `kg_exercice`, réglage des secteurs actifs. **Exclus** : `kg_essai`, `kg_declaration`, `kg_usage`, `kg_historique`, comptes de test, vecteurs ; auteurs remplacés. Fichier hors dépôt. Repli : fichiers du 16/11 (putting seul, antérieur).
- **Recette non vierge** [V PG-A1, ENG-04] : `kg_noeud`, `kg_ontologie`, `kg_reglage`, `conseil_secteurs` existent en forme réduite. `kg_reglage.conducteur_comptes` est lu par le nœud d'identité du conducteur : le script **complète, ne remplace ni ne vide**.
- Il faut aussi, vides : `kg_essai`, `kg_declaration`, `kg_poids_version`, `kg_poids`, et les réglages lus par le classement (`nils_reglages`, présence en recette [NV]).
- Statuts recopiés tels quels : aucune validation nouvelle. Seuls les `valide` sont servis.
- Un appel direct à `kg_consulter` pourrait ignorer l'interrupteur par secteur [H, `PILOTE_DRIVING` C-1].
- POSÉIDON ne peut pas créer dans `public` (D-112) et `nils_m` manque [V] : application par Kris.

## 3. Chemin le plus court, en paliers

### P0 : tout de suite, sans autorisation nouvelle (0,5 [H])

| Geste | Qui |
|---|---|
| Lire dans les copies : « Appels » transmet-il `parametres` sans les changer, et que refuse-t-il ? signature envoyée par `C8…` ; codes et forme de sortie de `ahNo…` ; aucun texte de fiche recopié | DEVOS, SECURITY |
| Fiche de valeur historique : les cinq situations du banc `24`, graphe actif contre coupé, avec limites (§4) | ATHÉNA ou QUALYS |
| Finir D : correction n° 2, QUALYS ; emplacement stable créé, inactif, relu ; constante ; SECURITY ; fusion ; lancement unique | DEVOS, QUALYS, HÉPHAÏSTOS, SECURITY |
| Préparer sans lancer : outil de publication, banc de P1, requête d'export, plan du script d'installation | DEVOS, SECURITY |

### P1 : première réponse EOS réelle, 15 fiches (2 à 3 [H])

- **Gestes agents** : D faite ; outil neuf de publication (écrit, testé, QUALYS, SECURITY ; il ne doit jamais activer autre chose en restaurant, cf. D-166) ; publication de `ahNo…` ; banc synthétique sans modèle chargé dans l'emplacement stable, qui demande des codes du manifeste et des refus témoins (question libre, code hors liste, 16 codes) ; fenêtre, un appel puis les 15, fermeture ; QUALYS compare codes et empreintes, publie des comptes seuls ; dépublication ou maintien selon l'autorisation.
- **À établir avant** [NV] : appelant et politique du script acceptent ce banc (E17 à E19) ; « Appels » le laisse passer ; usage de l'emplacement hors candidat admis au titre de C+D (SECURITY ; sinon une phrase de Kris). Si « Appels » filtre les codes : arrêt, retour à ZEUS, aucune modification d'« Appels ».
- **Réserve** : le banc et l'appelant conservent leurs exécutions (D-113) ; couper celles de `ahNo…` ne retire pas les textes des exécutions parentes. Avis SECURITY préalable.
- **Autorisation de Kris** : phrase R1.
- **En conversation** : hors de P1. Il faudrait une table de choix des codes (contenu golfique, GI) dans un candidat neuf et sa qualification. Non recommandé avant le graphe.

### P2 : mémoire, lecture (indépendant, non golfique ; 0,5 en sus d'APP-4 [H])

D, publication de `sTx…` (R2), APP-4 fusionné, un tour sur SYNTH-E1 (O-3, conditions C-1 à C-6). Résultat `ok` ou motif : arrêt au motif. Carnet V2 : script lancé par Kris (SEC-V2-C1 §3), à joindre au geste de R4.

### P3 : graphe en recette, `consulter` puis `exercices` (4 à 5 [H])

1. DEVOS écrit la requête d'export ; SECURITY relit ; **Kris la lance** (R3). Manuel indispensable : aucun agent n'accède à la production.
2. Agents : contrôle de secrets et de données personnelles, comptes par secteur et statut, comparaison aux empreintes du `14` (écarts attendus après le 16/11) ; script d'installation transactionnel avec garde de recette, essai annulé, retrait ; droits minimaux pour `n8n_recette_eos` ; répétition sur base locale (disponibilité [NV]) ; QUALYS, SECURITY.
3. **Kris applique** (R4). Manuel indispensable en l'état : aucun rôle d'agent ne peut créer ces objets. POSÉIDON vérifie par `lire`.
4. HÉPHAÏSTOS publie `C8…` (R5) ; premier tour « Donne-moi un exercice pour mes putts. » ; arrêt si refus, erreur ou base inattendue ; puis E-01 à E-05 et leurs suites (`ETAPE0` §A.2).
5. `eos.exercices` : appel direct par le banc, faute d'émetteur dans le conducteur.

### P4 : mesurer l'apport (1 à 1,5 [H], après P3)

Mêmes cas, avec et sans EOS (X0, X1 de `V2_JEV_position` §3.2), 2 passes, lecture aveugle, jugement golfique par Kris ou un référent. Moyen de couper EOS à bras égal [NV], DEVOS. Coût 0,5 USD, 1,1 au plus [H] ; enveloppe et `GO_CAMP_` : ZEUS.

### Autorisations : un seul rendez-vous

D est déjà accordée (C+D). Proposées, aucune obtenue :

> **R1.** « En recette seulement, j'autorise HÉPHAÏSTOS à publier une fois `ahNoCB9QJL9cEMRG`, nœuds inchangés, appelants limités à `QsgMYbHgIoSNeYG2`, conservation de ses exécutions coupée, par un outil relu par SECURITY ; restauration et dépublication au moindre écart. »

> **R2** (facultative). « Même autorisation pour publier `sTxAGrW9Zt5mpnQn`, nœuds et liste inchangés. »

> **R3.** « Je lancerai moi-même, en production et en lecture seule, la requête relue par SECURITY qui sort le graphe de connaissance sans donnée de joueur ni de compte ; je dépose le fichier dans `C:\NILS\depot_cartes\`, que les agents désignés pourront lire pour la recette. »

> **R4.** « En EOS Recette seulement, j'appliquerai le script d'installation du graphe relu par SECURITY, essai annulé d'abord. »

> **R5** (sous condition de R4 vérifié). « J'autorise alors HÉPHAÏSTOS à publier une fois `C8GrPyxjt2ZQcyGs`, nœuds inchangés, appelants limités à `QsgMYbHgIoSNeYG2`, conservation coupée, par le même outil ; restauration au moindre écart. Aucune production. »

Gestes manuels : R3 et R4 seulement (deux moments, l'installation dépendant de l'export). Le retrait d'`availableInMCP` n'est pas inclus : SECURITY dit s'il le faut ; le cas échéant, l'ajouter à R1 et R5.

### Risques et retour arrière

| Palier | Risques principaux | Retour arrière |
|---|---|---|
| D | effet d'un `PUT` sur un workflow publié [NV] ; liste élargie à `data`, `debrief` | restauration par l'outil ; sinon Kris depuis la sauvegarde |
| P1 | filtre inconnu dans « Appels » ; textes non publics conservés ; restauration activant à tort | dépublier `ahNo…`, restaurer ses réglages ; recharger ou vider l'emplacement |
| P2 | fixtures absentes ou bail échu ; motif non discriminant | dépublier `sTx…` ; aucune écriture |
| P3 export | donnée personnelle dans le fichier ; requête mal relue | aucune écriture ; supprimer le fichier |
| P3 install | casse du nœud d'identité (`kg_reglage`) ; droits ouverts à `anon` par défaut ; version différente de la production ; graphe changé depuis le 16/11 | transaction ; script de retrait borné aux objets créés et aux colonnes ajoutées ; interrupteur vidé |
| P3 publication | base inattendue ; exposition à d'autres appelants | dépublier `C8…`, restaurer |

## 4. Ce que chaque démonstration prouvera, et pas

| Palier | Prouve honnêtement | Ne prouve pas |
|---|---|---|
| P0 | le 16/11, en production, sur un compte et cinq situations de putting, la réponse avec graphe a donné des exercices sourcés et chiffrés là où l'autre en improvisait (situations 1 et 4) ; un léger avantage (2), une égalité (3), un échec des deux (5) ; sans pénalité de latence mesurée [D `24`] | rien sur la recette ni sur NILS ENGINE ; ni aveugle, ni validation golfique ; autre chaîne (Conseil v0.24.4) ; petit effectif |
| P1 | EOS Recette sert, à travers « Appels », des fiches du patrimoine conformes au manifeste, et refuse le reste | pertinence, choix de la bonne fiche, usage en conversation, valeur pour le joueur ; les 15 fiches ne sont pas « le patrimoine » |
| P2 | la lecture d'un carnet synthétique, ou son motif d'échec | rien de golfique |
| P3 | pour les symptômes reconnus (putting ; petit jeu si exporté) : questions, causes, leviers, exercices rendus par numéro d'exécution, et passage déclaré utilisé | que le conseil est meilleur ; exploitation seulement **déclarée** par le modèle ; rien pour driver, fers, mental, stratégie ; recette = copie datée |
| P4 | un écart observé avec et sans EOS sur les cas joués | une généralisation ou un progrès du joueur |

Référence de contraste disponible : au tour 252631, l'exercice servi venait du `savoir_modele`, pas d'EOS [V E0-H1 §3]. Aucun contenu golfique n'est à compléter ni à inventer pour combler un vide.

## 5. Choix ouverts et écarts pour ZEUS

| Id | Point | Recommandation | Arbitre |
|---|---|---|---|
| K-1 | Phrases R1 à R5 | les poser ensemble, après la lecture de P0 | **Kris**, ouvert |
| K-2 | Source du graphe : export de production ou fichiers du 16/11 | export | **Kris**, ouvert |
| K-3 | P1 par banc, sans conversation ; ou choix de codes dans un candidat | banc ; et P1 sautable si Kris veut aller droit au graphe | ZEUS ; Kris pour la table de codes, ouvert |
| K-4 | Textes de fiches non restituables : conservation dans les exécutions de banc, lecture par Kris | comptes et empreintes seuls hors instance | SECURITY puis **Kris**, ouvert |
| K-5 | Périmètre du graphe installé : putting seul ou putting et petit jeu | les deux, statuts conservés | **Kris**, ouvert |

**Écarts** : (1) « EOS avec 15 fiches » ne passe pas par la conversation en l'état (§0) ; (2) le SQL du dépôt n'est pas la version en service (§2.1) ; (3) `eos.exercices` n'a pas d'émetteur de base ; (4) fiches `ST` et `TM` dites « non localisées en base publique » alors que servies en recette [D `EX-1F` §7] : à confirmer par GI ; (5) la question proposée par SECURITY (`SEC-APPELS` §4) est reprise en R1 et R2 : une seule version doit être posée.

**Hors périmètre** : production en écriture, lecture de production par un agent, modification des nœuds d'« Appels », des enveloppes ou d'un nœud gelé, nouveau contenu golfique, recherche libre et embeddings, JEV, nouveau code ou registre de compétence (`eos`, `memoire` du registre §8 seuls).

**Dépendances** : D avant P1, P2, P3 ; lecture P0 avant R1 ; R3 avant R4 avant R5 ; P3 avant P4. QUALYS fige les critères avant le premier appel. Rien ne bloque la mesure du relevé ni F01 à F03.
