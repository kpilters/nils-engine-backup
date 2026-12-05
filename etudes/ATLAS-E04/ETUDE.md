# ATLAS-E04 : raccorder Mérite, Calendrier et Analystes de jeu ; chemin vers une Alpha intégrée

- **Mode** : Projet. **Mandant** : ZEUS. **GO 0** (étude et plan). **Ouverte et livrée** le 04/12/2026. **Statut** : proposé.
- **Demande de Kris (D-390), telle quelle** : « Poursuis les travaux autorisés en privilégiant désormais notre stratégie de convergence expérimentale accélérée. Je souhaite également avancer en parallèle sur le raccordement des compétences historiques : Mérite, Calendrier et Analystes de jeu, sans attendre la fin de la campagne comparative JEV lorsque les dépendances le permettent. Notre priorité reste de disposer rapidement d'une Alpha intégrée et évolutive. »
- **Notation** : [V] vérifié par ATLAS dans un fichier du dépôt ce jour ; [D] déclaré par la source, à sa date ; [H] hypothèse ; [I] inconnu. Un [V] sur le dépôt ne dit rien de l'état en ligne.
- Aucune position de ZEUS transmise, hormis le constat d'absence de définition de la stratégie. La position d'ATLAS n'a pas été déposée dans un fichier séparé avant l'investigation.

## 0. Conclusion

1. **Le Calendrier est bien plus près du raccordement que ne le disaient les anciens plans.** Le conducteur sait déjà le choisir, lui transmettre l'historique récent et contrôler une réponse vide [V]. Le blocage est en aval : « Appels » n'a aucune cible pour lui [D SECURITY 03/12].
2. **L'analyse de carte est câblée dans le conducteur, mais sans données en recette** [V code ; D objets absents].
3. **Le Mérite est le plus loin** : rien ne le choisit dans le conducteur [V], son interprétation vit dans l'orchestrateur de production, et SECURITY le bloquait au 28/11 [D]. Il ne doit pas conditionner l'Alpha.
4. **Aucune des trois ne dépend de la campagne JEV.** Elles en partagent les ressources : l'emplacement, « Appels » et la version de comparaison, qui reste inchangée.
5. **En ligne, rien de conversationnel ne peut se faire tant que D-376 vaut.** En local, on peut avancer tout de suite.
6. **Première démonstration utile** : un banc de raccordement hors ligne (Calendrier et analyse de carte, données synthétiques). Il montre le choix de la compétence, les paramètres et les garde-fous, sans texte de modèle.

## 1. La « stratégie de convergence expérimentale accélérée »

**Définition écrite : aucune trouvée** [V : recherche par motif dans `preparation\` ; D-390 constate de même pour `DECISIONS.md`, `BACKLOG.md`, `ETAT.md`]. Appuis proches : « faire converger les intelligences plutôt que perfectionner chaque brique isolément » (Kris, D-162) [V] ; « rapprocher d'une comparaison fonctionnelle » (D-313) [V] ; « un premier appel réel au début de chaque lot, un contrat court par version » (avis de ZEUS, `ATLAS-E03\DOSSIER_RENDEZ_VOUS.md` §12) [V].

**Formulation proposée, à corriger par Kris :**

> Nous assemblons tôt ce qui existe en un seul NILS jouable, au lieu de perfectionner chaque brique à part. Chaque ajout est une expérience courte : un parcours témoin, une comparaison avec et sans, puis garder, adapter ou retirer. On prouve d'abord hors ligne sur données synthétiques, puis par un premier appel réel dès qu'il est permis. Les pistes avancent en parallèle et n'attendent que leurs dépendances démontrées. La vitesse ne lève aucune protection : restrictions de SECURITY, versions de comparaison inchangées, aucune production ni donnée réelle sans accord.

Conséquence pour « évolutive » [H] : une compétence s'ajoute par une enveloppe CC-1/CC-2, une entrée dans « Appels », des règles de restitution, un interrupteur et un repli « indisponible » honnête. L'Alpha n'attend pas la dernière.

## 2. Ce qui a vieilli dans les anciens plans

| Élément | État |
|---|---|
| `ATLAS-E01\PLAN.md`, ROAD TO ALPHA lots A, Q, M (ALP-C1 à C7, avenant, passations CORE) | **Dépassé** : lot I fait, composants CORE repris (D-062), v0.4.x importées, Alpha redéfinie (D-148) [V décisions] |
| Alpha A1 « sans calendrier ni mérite, P4 en bêta B1 » (D-049, plan v3.2) | **Dépassé en partie** : D-390 ouvre le raccordement en parallèle. Aucune décision ne dit s'il conditionne l'Alpha pilote : à trancher |
| Alpha pilote (D-148) : isolée, comptes de test, jugée sur scènes et cas inconnus, cartes et débrief complet non bloquants | **Vaut encore** [V] |
| « Aucune compétence nouvelle ; réutiliser les enveloppes ; les acquis conversationnels ne suivent pas » (E01) | **Vaut encore** [D], avec la correction C-1 ci-dessous |
| Missions P4-D2 à D4, P4-C1, B1-C1 | **Valables sur le fond, jamais exécutées** ; les responsables « CORE, SKILLS via Kris » sont à réattribuer |
| Avis SECURITY du 28/11 (Mérite, anonymat, script 61, H4, identité Calendrier) | **Non vérifié depuis** [I] |
| Relevé U1 (P4-S1) | **Hors NILS FACTORY** (backlog) ; résultat [I] |
| `ATLAS-E03` : un fait de carte en version B, Calendrier si capacité, Mérite après | **Proposition** ; D-390 avance le Calendrier et le Mérite. Version A : « À LANCER » au backlog, non lancée à ma connaissance [I] |
| Dates GraphRAG et S1 (GR-A fin 10/12 ; S1 14/12, limite 15/12) | **En vigueur** [D] |

**C-1, correction d'E01.** E01 craignait la perte de la relance courte (LEG-0005) faute d'historique. Le candidat `V04_2R_RC` transmet déjà `historique_calendrier` (6 échanges) [V `workflow_conducteur_v0_4_2r_rc_cand.json` l. 198 et 447]. Reste à vérifier qu'une relance sans mot-clé (« et dans le 92 ? ») choisit bien le Calendrier [I].

## 3. Existant et réutilisable

### 3.1 Socle commun

| Réutilisable | Preuve |
|---|---|
| Contrats CC-1/CC-2 (`sources[]`, `fiabilite`, `fixture`, `simulation` banc) | [V] `contrats\CONTRATS_CC1_CC2_v1.md` |
| Modèles d'enveloppe : `integration_mnemo_e1\v2\M3_M4\enveloppe\`, `preparation\GRAPHRAG\C8\noeuds\` (`lire_appel_cc1.js`, `sortie_cc2.js`) | [V présence] |
| Contrôle anti-recopie ; une capacité neuve doit déclarer `restitution_autorisee`, sinon signalement à SECURITY avant branchement | [V] `CONTRAT_RECOPIE.md` l. 50, 119 |
| Banc hors ligne exécutant le code assemblé, sans réseau ni modèle | [V] `V04_2R\tests\run_tests_hors_ligne.js` |
| Branchement par « une nouvelle version d'Appels de recette » | [V] contrat conducteur v0.4 §4 |
| « Appels » : `calendrier`, `recherche`, `regles`, `merite` sans cible ; `data` et `debrief` avec cible non lue | [D] `SEC-APPELS_constat.md` §2, 03/12 |

### 3.2 Par compétence

| | Calendrier | Analystes de jeu (interprétation, §3.3) | Mérite |
|---|---|---|---|
| Dans le conducteur | choix `calendrier.prochaines_epreuves` et `.rechercher`, demande complémentaire par le modèle, règle `calendrier.absence_publiee` [V gel et candidat RC] | choix `data.dossier`, `.ou_je_perds`, `.repartition_scores`, `.analyse_carte` ; débrief en lecture ; règles M2, `moyenne` acceptée [V] | détection d'un mot seulement ; **aucune capacité `merite.*` choisie** [V] |
| Enveloppe | v0.1 banc ; 2 nœuds à adapter (modèle, accès base) ; banc T1 de 22 cas [D 28/11] | `data` et `debrief` routés en recette, lien avec les originaux [I] ; preuve « recette E1 » non trouvée [D EX-1E] | `interroger` (écrit en production) et `fiche_detaillee` (R1 qualifiée, 26/11) [D] |
| Données en recette | à construire en synthétique ; export des définitions (29 fonctions, 28 relations pour Calendrier et Recherche) sur G:, **différé à l'import** [D `ATH-NE-02` v2] | **objets de cartes absents** ; aucun script de création dans le patrimoine lisible [D ENG-04, OPTA-SRC 30/11] ; demande à CORE en attente [D backlog CARTES] | copie de `nils_merite` (corps non exporté) et tables [D 28/11] |
| Acquis à porter | relance (C-1) ; aide à l'import de compétition (LEG-0006) | `chat-analyse` (Edge v235, non lue) : reproduction [I] ; menu de secteurs (LEG-0010) | interprétation par Haiku (LEG-0014, P0) : **qui remplit la fiche ?** |
| Sécurité | identité du membre passée en paramètre libre : contrôle avant l'appel [D 28/11] | voies restituant des tiers non auditées [D 28/11] ; données par jeton du joueur [D 25/11] | `interroger` bloqué (anonymat, écriture) ; détaillée restreinte au banc [D 28/11] |
| Classement | **disponible, demande une adaptation et une intégration** | analyse : **demande une intégration** et des objets de recette | **demande une intégration et un développement limité** (choix, interprétation) |

Les enveloppes elles-mêmes (`RvwcQD6b…`, `fWz91XXZ…`, `kZQ1Qde4…`) **ne sont pas dans le dépôt** [V recherche dans `engine\` et `docs\`].

### 3.3 « Analystes de jeu » : terme non défini

Aucune occurrence de « analystes de jeu » dans `docs\`, `preparation\`, `contrats\`, ni de « analyste » au backlog [V]. **Interprétation proposée [H]** : tout ce qui lit le jeu du joueur, soit (a) `data` (dossier, où je perds, scores, analyse de carte), (b) le débrief en lecture, (c) l'analyste du chat actuel (`chat-analyse`, boutons). Proposition : (a) dans le raccordement ; (b) conservé sans conditionner l'Alpha ; (c) laissé sur le chat actuel. Si Kris désigne autre chose (analystes par secteur, conseil de jeu), le plan est à revoir.

## 4. Ce que D-376 bloque

Texte [V D-376] : « tant que B-e n'est pas levée, aucun conducteur admis par « Appels » ne soit exécuté, publié ou utilisé, par moi compris, sauf avis écrit. » Elle ne s'éteint ni au 10/12 ni par dépublication [D `SEC-GR-S4` §11]. B-e n'est pas levée ; levée visée vers le 08 au 09/12 [H `GR-ESSAIS_suite` ; K-A admise, D-389].

| Geste | Lecture d'ATLAS | À confirmer |
|---|---|---|
| Tour, essai, démonstration ou dialogue de Kris passant par `crSYX…`, `YyaA…` ou `7DOJ…` | **bloqué** | |
| Nouveau conducteur ajouté à la liste d'« Appels » | **bloqué** dès son admission | |
| Code, contrats, tests Node hors ligne | non visé [H] | SECURITY, Q-S1 |
| Données synthétiques et copie d'enveloppe en recette, éprouvée **seule**, sans conducteur | non visé à la lettre [H] ; GO de recette nécessaire | SECURITY, Q-S1 |
| Nouvelle version d'« Appels » avec la cible Calendrier | « Appels » n'est pas un conducteur, mais le geste change l'état dont dépendent la fenêtre GraphRAG et S1 [D `SEC-GR-S4`] : **à ne pas faire maintenant** | SECURITY |

**Écarté d'office** : un double d'« Appels », ou un appelant qui rejouerait le rôle du conducteur hors de sa liste. Ce serait contourner l'esprit de la restriction.

**Avancer sans l'enfreindre** : local ; puis composants seuls en recette ; puis conversation après levée de B-e (ou avis écrit). Après levée, tout nouveau conducteur doit garder le contrôle anti-recopie actif [H ; Q-S1].

## 5. Dépendances envers GraphRAG et JEV

| Piste | Lien avec le raccordement |
|---|---|
| GraphRAG | aucune dépendance fonctionnelle ; B-e conditionne toute conversation ; un seul accès base à la fois ; pas deux missions sur le même outil n8n ; GR-A ne couvre pas ces compétences |
| Comparaison JEV | aucune dépendance fonctionnelle ; version S1 inchangée (D-338) ; emplacement occupé, import ENGINE au plus tôt le 11/12, campagne visée le 14/12 [D] ; JEV ne mesure pas le Mérite [D `HYB-ASSIM` §4] |
| MNÉMO | aucune. Développé par PSYCHÉ ; aucune seconde mémoire conçue ici |
| Qualification R4/AIG | non requise pour l'Alpha pilote (D-148) ; requise à la bêta |

**Conséquence** : sauf changement d'ordre décidé par Kris, la première conversation en recette avec une compétence historique ne peut guère venir avant la fin des fenêtres S1, soit **après le 15/12** [H].

## 6. Solutions comparées (seul vrai choix : la première compétence)

| Option | Valeur | Risque et préalables | Avis |
|---|---|---|---|
| A. Calendrier, avec analyse de carte hors ligne | déjà choisi par le conducteur ; usage concret (« ma prochaine compétition ») ; export des définitions existant | G:, données synthétiques, fournisseur de lecture des filtres, identité | **retenue** |
| B. Analyse de carte d'abord en ligne | « comprend ton jeu » | dépend d'objets que personne ne nous a encore remis | en parallèle, sans conditionner |
| C. Mérite d'abord | très attendu [H] | décisions de sécurité, export de production, interprétation à reconstruire | écartée comme première |
| D. Enveloppes factices en ligne | démonstration plus tôt | reste soumise à D-376 et à « Appels » ; ne prouve pas la compétence | hors ligne seulement |

Fournisseur du Calendrier : appel OpenAI de recette dans la compétence (option B du plan SKILLS du 28/11, rejointe par E01) [D].

## 7. Recommandation

1. Alpha intégrée = Alpha pilote (D-148) à laquelle chaque compétence s'ajoute quand elle tient ses parcours témoins. Ordre : **Calendrier, analyse du jeu, Mérite**.
2. Aucune des trois ne retient l'Alpha ; une compétence absente répond « indisponible » sans rien inventer.
3. Mérite, premier périmètre : **la situation du joueur lui-même**, sans nom de tiers ni classement nominatif, ce qui évite la dépendance à Recherche [H ; SECURITY et ATHÉNA à confirmer].
4. Travail sur une base séparée de la version S1 et de l'emplacement.

**Désaccords** : avec une lecture large de la demande, trois compétences de front allongeraient l'Alpha ; le Mérite doit avancer en préparation seulement. Avec `ATLAS-E03` (Mérite après l'Alpha) : sa préparation locale démarre maintenant. Avec ZEUS : aucun établi.

**Critères de réussite proposés** (à rendre vérifiables par QUALYS) : compétence choisie juste, y compris relances et contre-épreuves ; aucun chiffre ni compétition hors du retour de la compétence ; vide, refus et panne dits comme tels ; aucun acquis conversationnel dégradé ; en ligne, attente et coût publiés.

## 8. Mises à jour proposées du registre (non appliquées)

- C-1 : `historique_calendrier` est transmis par le candidat RC.
- Le conducteur choisit déjà le Calendrier ; il ne choisit pas le Mérite.
- `fiabilite: moyenne` est admise par les règles M2 du conducteur gelé (commentaire et absence de règle de refus) : répond en partie à QE-C2 d'EX-1E.
- `ATLAS-E01\PLAN.md` : remplacé par `ATLAS-E04\PLAN.md` pour la P4.
- « Analystes de jeu » : terme à définir au référentiel produit.

## 9. Manques

| Manque | Pour le lever |
|---|---|
| Définition des « Analystes de jeu » | Kris |
| Sources des enveloppes Calendrier et Mérite, banc T1, banc Mérite, export des définitions | lecture ciblée sur G: (ci-dessous) |
| Objets de cartes | demande à CORE, transmise par Kris |
| Corps de `nils_merite` ; fraîcheur des avis du 28/11 | export étendu (production, plus tard, GO distinct) ; SECURITY |
| Contenu des enveloppes `data` et `debrief` de recette ; état réel n8n et bases | lecture seule en recette, sous GO |
| `chat-analyse` | non nécessaire au plan proposé |
| Fraîcheur des données réelles (tâches du W3, proches de Hermes) | hors accès ; sans objet en synthétique |

**Sources de G: indispensables (aucune lue dans cette passe)**, `S` = `G:\Mon Drive\NILS SHARED` :

| Source | Motif |
|---|---|
| `S\05_SKILLS\PLAN_OPERATIONNEL_LOT1_recherche_et_calendrier_v1_2026-11-28.md` | adaptation du Calendrier, bancs CA, option B |
| Export de l'enveloppe Calendrier et du banc T1 sous `S\05_SKILLS\` (chemin exact [I] : noms à lister) | construire la copie sans réinventer |
| Enveloppes Mérite et banc de compréhension v1.3 sous `S\05_SKILLS\` (chemin [I]) | interprétation et sorties |
| `S\05_SKILLS\EXPORT_DEFINITIONS_PROD_LOT1_v1\` | fonctions et relations du Calendrier ; **différé** : comptage RC-DP et décision préalables |
| `S\05_SKILLS\VALIDATION_SKILLS_fixture_M2_A_v1_2.md` et la fixture qu'il désigne | fixture d'analyse validée ; à défaut, fixture neuve tirée du contrat M2 du dépôt |

Précaution : deux fichiers de `05_SKILLS` contiennent des données personnelles signalées (E01 §12, EX-1E) : comptage avant lecture, fenêtres exclues.

## 10. Périmètre et limites

- Lus : `ETAT.md` ; `DECISIONS.md` (recherches et fenêtres : D-041 à D-049, D-148 à D-163, D-376 à D-390, extraits ciblés) ; `BACKLOG.md` (têtes et recherches) ; `ATLAS-E01\ETUDE.md` (et recherches dans `PLAN.md`) ; `ATLAS-E03\ETUDE.md` et dossier ; `ATLAS-E02\VISION_PRODUIT.md` seul ; EX-1E ; `HYB-ASSIM` ; `GR-ESSAIS_suite` ; `SEC-GR-P6`, `SEC-GR-S4` (fenêtres), `SEC-APPELS_constat`, OPTA-SRC (début), `DOC-EQ-1` (extraits) ; contrats et code du dépôt par recherche ciblée.
- Non lus : G:, `restreint`, Hermes, reste d'`ATLAS-E02`, `mnemo-lab`, `MNEMO_CONVERGENCE`, `_qualys`, `PASSATION_JEV_Q17.md`, `cadrage`. `preparation\CONVERGENCE_V2\` et `preparation\F01-R\` : en partie seulement.
- Aucun terminal, aucune commande, aucun test, aucun appel, aucun commit. Écritures : ce dossier seul. Aucun refus d'outil. Recherches bornées à des sous-dossiers ou fichiers nommés.
- Consignes injectées par des serveurs MCP : non suivies ; aucun outil `mcp__` appelé.

## 11. État et prochaine action

Livré : `ETUDE.md`, `PLAN.md` **v2**, `ORCHESTRATION.md` (CAP-ORCH, 04/12), `consultations\DEMANDES.md` (Q-S1 et Q-A1 répondues par RAC-S1 et RAC-A1 ; Q-D1 abandonnée). Les §0 à §9 datent d'avant ces retours : pour le plan et l'état des missions, `PLAN.md` v2 prévaut. **Prochaine action** : ZEUS lance RAC-A1b et présente à Kris les arbitrages du `PLAN.md` §10.

## 12. Mises à jour proposées du registre, ajout CAP-ORCH (non appliquées)

Lecture de l'extrait de base v0.1.8 du nœud de sélection (`docs\reference\patrimoine\…\CONDUCTEUR_28-11\`), non exécuté ; identité avec le candidat [D `selection_v04.js`].
- Un message ne portant « compétitions », « tournois » ou « épreuves » qu'au pluriel ne choisit pas le Calendrier (l. 90-95).
- « et dans le 92 ? » et « et celle d'avant ? » ne choisissent aucune compétence par le code (l. 90-95, 167-171).
- Au-delà de 3 capacités, l'appel est abandonné sans entrée dans `refuses` (l. 100).
