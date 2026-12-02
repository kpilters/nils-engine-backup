# Rendez-vous de convergence V2 : dossier Product Owner

ATLAS, étude ATLAS-E03, 03/12/2026. Proposition à discuter. Preuves et sources : `ETUDE.md`.

Repères : **[V]** vérifié par ATLAS dans un fichier du dépôt (code, contrat, présence ou absence) ; **[D]** déclaré par un document, à sa date ; **[H]** hypothèse d'ATLAS ; **[I]** inconnu. Les états des anciens chantiers datent surtout des 25 au 29/11 : ils peuvent avoir changé.

## 1. En une page

1. **NILS converse bien, mais ne mène pas encore un diagnostic.** C'est votre constat (36 échanges) et celui du comparatif : sur le banc public, EOS n'a servi aucun passage en 288 tours **[D QUALYS, 02/12]**.
2. **Beaucoup existe déjà**, mais en pièces séparées : un graphe de connaissances putting et petit jeu, une politique « poser une question ou répondre », une mémoire testée en recette, une conception de l'oubli, une trajectoire préparée. Le NPE, lui, n'existe qu'en spécification.
3. **La convergence tient en une boucle de coaching** : comprendre, situer, départager, conseiller, faire essayer, revenir sur le résultat, s'en souvenir.
4. **Proposition : trois versions jusqu'à l'Alpha**, chacune testable par vous. TRAJECTOIRE et NPE complets viennent après.
5. **Alerte** : la v0.4.3 telle qu'elle est spécifiée ne suffira pas à elle seule. Elle traite le conseil trop rapide (F01), mais pas complètement la vision d'ensemble (F02) ni la piste qui s'accroche (F03) **[H, à confirmer par ATHÉNA]**.

## 2. Les chantiers

### ENGINE et v0.4.3 (le moteur de conversation)

| Existe et réutilisable | Manque | Dépend de |
|---|---|---|
| v0.4.2-r jouée en recette : conversation nettement meilleure en profil `redaction`, golf stable ou en léger recul, aucun appui EOS, non conforme à ce jour ; partie réservée en cours **[D comparatif, D-136, D-140]** | Verdict de la partie réservée **[I]** | QUALYS |
| Étape 2 (appui EOS) codée, non qualifiée ; correctif des formulations courantes spécifié (ENG-09 v1.5) **[D]** | Développement du correctif, suspendu à la revue de recouvrement d'ATHÉNA | ATHÉNA |
| v0.4.3 : politique complète (deux questions visées, trois au plus, « je ne sais pas », changement de sujet, résultat d'un test) **[V contrat ENG-05 v1.2]** ; premier module : un lot refusé (question reposée), un lot accepté **[D QUALYS]** | Correction, branchement, version testable | Étape 2 |
| | Aucune règle écrite pour **réviser ou abandonner la piste de NILS** (F03) **[V : non trouvée dans ENG-05 v1.2]** ; pas d'image structurée de la situation, par exemple « change de côté sous pression, disparaît à l'entraînement » (F02) **[H]** | Contrat à compléter |

Acquis à protéger : continuité, réponses courtes, fautes de frappe, contradictions, changement de secteur, vocabulaire golfique **[D bilan PO]**.

### EOS et GraphRAG (notre savoir golfique)

| Existe et réutilisable | Manque | Dépend de |
|---|---|---|
| Savoir en production : 166 fiches conseil valides, 521 exercices (497 servables), 15 910 extraits vidéo **[D Golf Intelligence, 26/11]** | Rien de cela n'est démontré dans les réponses d'ENGINE | |
| Graphe symptôme, cause, question, levier, exercice sur **putting et petit jeu** (224 nœuds) **[D 26/11]** ; 9 documents et la méthode « secteur par secteur » dans le dépôt **[V]** | État du graphe en recette et contenu réellement servi **[I]** | Relevé en recette |
| Essai du 16/11 sur 5 situations putting : le graphe apporte des exercices sourcés avec leur barème, sans ralentir **[D banc 24, petit échantillon, ancien moteur]** | La même preuve dans ENGINE | v0.4.3, banc |
| Grand jeu : fiches en production, au moins pour les fers **[D]** | Départ : **aucune connaissance structurée dans le dépôt** **[V]** | Votre relevé GJ-0.2, puis votre validation golfique |

### JEV et CORE (les deux chantiers historiques de compréhension et de conduite)

| Existe et réutilisable | Manque | Dépend de |
|---|---|---|
| CORE : son conducteur est devenu la base d'ENGINE ; NILS FACTORY a repris ces composants (D-062) **[V décision]** | Rien à reconstruire | |
| JEV : en production devant l'orchestrateur (q1.6) **[D 30/11]** ; une version q1.7 gelée mais non qualifiée ; un banc passé « non conforme » ; ENGINE sait recevoir son signal, mais n'en accepte aucune version **[V code]** | Preuve que JEV améliorerait la compréhension d'ENGINE **[I]** | Mesure ciblée |
| Un contrat de qualification commun (compréhension et aiguillage) gelé **[D]** | Les épreuves officielles gardées secrètes n'ont pas été produites ; certains attendus ont été exposés **[D]** | Votre arbitrage 1 |

### MNÉMO et Hindsight (la mémoire)

| Existe et réutilisable | Manque | Dépend de |
|---|---|---|
| Carnet du joueur consolidé la nuit ; recette de 7 nuits « conforme avec réserves » **[D SECURITY, 27/11]** | Mémoire d'une conversation à l'autre non démontrée dans ENGINE **[I]** | Comptes de test, identité |
| Lecture du carnet qualifiée en recette sur l'ancien conducteur ; adaptation à ENGINE actée par avenant (D-082) | Écriture durable : aucune autorisation en cours ; nuits manuelles **[D 29/11]** | SECURITY, vos autorisations |
| Comportement de « oublie ça » et « oublie cet objectif » déjà arbitré par vous le 27/11 **[V spécification, non appliquée]** | Application | P9 |
| **Hindsight** : seulement cité dans votre demande **[V : rien d'autre dans le dépôt hors `qualification` et `etudes/ATLAS-E02`]** | Tout : contenu, état, comparaison avec Mnémo **[I]** | Le dossier à nous désigner |

### TRAJECTOIRE et NPE (le suivi dans le temps et le plan de progression)

| Existe et réutilisable | Manque | Dépend de |
|---|---|---|
| TRAJECTOIRE : préparation livrée le 28/11, contrôles sans exécution 30/30, rien installé **[D]** ; hors Alpha dans l'ancien plan | Aucune preuve de fonctionnement ; ce que le joueur verrait n'a pas été relu par cette étude **[I]** | Mémoire et oubli qualifiés pour le raccordement |
| NPE : spécifié, « rien en base » **[D 25/11]** ; scénario cible « de 8 à 4 d'index » **[V document d'architecture]** | Le moteur lui-même ; une préparation « 33C » est citée **[I]** | Mémoire, données de jeu |

### La simplification de P9 (l'oubli)

| Existe et réutilisable | Manque | Dépend de |
|---|---|---|
| Conception complète, non codée. Sa révision conclut qu'on ne peut pas trier sûrement ligne par ligne : en cas d'oubli total, vider puis reconstruire **[V]** | Aucun code ; 7 décisions ouvertes ; vérification sur la base réelle | CORE (repris par la Factory), SECURITY |
| Exclusion immédiate à la lecture, spécifiée **[V]** | | |

Simplification proposée **[H]** : « oublie tout » vide toujours le carnet, sans calculer ce qui pourrait être gardé ; il se reconstruit avec ce que vous redites ensuite. On garde la coupure du contexte et la protection contre une consolidation en retard. L'effacement réel des anciens messages reste une décision à part.

## 3. Comment tout converge

| Ce que vit le golfeur | Brique | Version |
|---|---|---|
| NILS me comprend | ENGINE (acquis) ; JEV seulement si un manque est mesuré | acquis |
| Il voit l'ensemble de ma situation | **Dossier de situation** : ce qu'on sait, ce qui manque, les pistes **[H, élément nouveau]** | A |
| Il pose la question qui change le conseil | v0.4.3 et graphe EOS | A |
| Il change d'avis quand je lui apprends du neuf | Règle de révision de piste (nouveau) | A |
| Il s'appuie sur le savoir NILS | EOS et GraphRAG | A (putting, petit jeu), B (départ) |
| Il me fait essayer et revient sur le résultat | v0.4.3 (lecture du test), exercices du graphe | B |
| Il s'en souvient la fois suivante | MNÉMO | Alpha |
| Je peux lui faire oublier | P9 simplifié | Alpha |
| Il me suit sur des mois, avec un plan | TRAJECTOIRE et NPE | après l'Alpha |

La règle de convergence **[H]** : un seul dossier de situation, que le moteur remplit, qu'EOS éclaire, que la mémoire conserve et que la trajectoire relira. Pas un objet par chantier.

## 4. Feuille de route vers l'Alpha (première proposition)

Préalable, qui n'est pas une version : terminer la qualification en cours, recevoir la revue de recouvrement d'ATHÉNA, tenir le rendez-vous. Le travail de l'étape 2 est conservé et absorbé dans la version A, sans version intermédiaire à tester **[H, sous réserve d'ATHÉNA]**.

| Version | Promesse | Ce que vous testez | Hors version | Conditions | Taille [H] |
|---|---|---|---|---|---|
| **A. NILS comprend avant de conseiller** (v0.4.3 élargie) | Diagnostic au putting et petit jeu avec EOS ; au départ et aux fers, avec le savoir général annoncé comme tel | (1) Putts courts : ratés qui changent de côté sous pression et disparaissent à l'entraînement : NILS explore la différence avant tout exercice. (2) Driver : vous apportez un fait contraire, il révise sa piste et le dit. (3) Tout est dit d'emblée : il conseille sans questionner. (4) « Comment corriger mes putts ? » s'appuie sur EOS, preuve dans la trace. (5) Jamais plus de trois questions | Mémoire entre séances, débrief | Étape 2 corrigée ; compléments F02 et F03 | moyenne |
| **B. NILS va jusqu'au résultat avec notre savoir** | Exercice sourcé avec critère de réussite, essai, retour, ajustement ; départ pilote sur fiches ou graphe | (1) Vous revenez avec « 3 sur 10 à gauche » : il ajuste ou change de levier. (2) Un slice au driver traité avec une fiche validée par vous. (3) Même scène avec et sans graphe : vous jugez l'apport | Souvenir d'une séance à l'autre | Relevé GJ-0.2 et validation golfique ; droits de reformulation | grande |
| **C. Alpha : NILS se souvient, et sait oublier** | Reprise du chantier en cours le lendemain ; « oublie ça », « oublie tout » | (1) Nouvelle séance : il demande des nouvelles de l'exercice. (2) « Oublie ça » : plus jamais utilisé. (3) « Oublie tout » : il repart de zéro. (4) Rien d'inventé sur vous | Plan de progression, trajectoire | Mémoire écrite sur comptes de test, SECURITY, autorisations par nuit | grande, la plus incertaine |

- **Suivi à chaque version** : vos scènes, des cas neufs de QUALYS, les acquis non dégradés, attente et coût publiés. Attente actuelle : médiane de 7 à 8 s **[D]**, au-dessus de l'ambition.
- **Repli pour l'Alpha** : si l'écriture en mémoire n'est pas prête, Alpha avec un carnet de test préparé et lu seulement, en le disant.
- **Peut avancer en parallèle** : le relevé et la préparation du départ pendant A ; la conception mémoire et oubli pendant A et B.
- **Chemin le plus long** : mémoire, puis oubli, puis Alpha. Charges non étalonnées, aucune date proposée.

## 5. Arbitrages à prendre au rendez-vous

| N° | Question | Ma recommandation |
|---|---|---|
| 1 | **Qu'est-ce que l'Alpha ?** « Je peux venir avec un problème, NILS le comprend, me fait essayer quelque chose, et le lendemain il reprend avec moi. » Et on la juge sur vos scènes et des cas neufs, les épreuves officielles de compréhension et d'aiguillage passant à la bêta ? | **Oui.** Cela révise votre décision D-049 sur la qualification de l'Alpha ; ATHÉNA doit en vérifier l'effet sur les contrats. |
| 2 | **Quand je raconte juste « je rate mes putts courts », NILS va-t-il chercher dans notre savoir pour poser la bonne question ?** | **Oui en version A, pour s'orienter, jamais pour donner un exercice d'emblée.** Je vais plus loin qu'ATHÉNA, qui propose « non » pour la v0.4.2-r et de mesurer d'abord. |
| 3 | **Quand notre savoir n'a pas la question, NILS peut-il poser la sienne ?** (par exemple : « qu'est-ce qui change entre le practice et le parcours ? ») | **Oui**, une à la fois, en présentant sa conclusion comme une hypothèse. |
| 4 | **Au départ, voulez-vous le même raisonnement qu'au putting** (chercher la cause, puis un exercice relié) plutôt que des fiches lues une à une ? | **Oui**, départ comme seul secteur pilote. Votre geste utile dès maintenant : le relevé GJ-0.2. |
| 5 | **De quoi NILS se souvient-il dans l'Alpha ?** | **Peu, mais juste** : le chantier en cours, l'exercice, son résultat, vos préférences dites. Comptes de test seulement. |
| 6 | **L'oubli** : « oublie ça » = je ne l'utilise plus, tout de suite ; « oublie tout » = on repart de zéro | **Oui**, et NILS ne dit jamais « c'est effacé partout » tant que ce n'est pas prouvé. |
| 7 | **TRAJECTOIRE et NPE avant l'Alpha ?** | **Non.** L'Alpha suit un seul chantier à la fois. Les travaux sont conservés en l'état ; objectif d'index et plan ensuite. |
| 8 | **Hindsight et JEV** : faut-il les faire entrer maintenant ? | **Pas de choix sur Hindsight sans son dossier** ; ensuite, au plus un essai limité face à Mnémo, qui reste la référence. **JEV n'est pas un préalable de l'Alpha.** |
| 9 | **Le questionnement après une partie (débrief) bloque-t-il l'Alpha ?** Vous l'y avez mis (D-089). | **Le garder s'il est prêt en version B, sans bloquer l'Alpha.** Il attend un relevé et des cartes en recette. |

**Avant le rendez-vous** : autorisez-vous ATLAS à lire votre référentiel de vision produit (ATLAS-E02) ? Il n'a pas été lu. Cette feuille de route n'a donc pas été confrontée à votre vision **[V]**. Recommandation : **oui**, en lecture seule.

## 6. Ce que je conteste ou déconseille

- Faire entrer les six chantiers dans l'Alpha.
- Croire que la v0.4.3 et le graphe suffisent à rendre NILS intelligent : le graphe ne couvre ni le départ ni les fers, et la vision d'ensemble n'est portée par aucune brique actuelle.
- Étendre le graphe avant d'avoir montré, dans ENGINE, qu'il change vos réponses au putting.
- Corriger un symptôme golfique après l'autre : les nouvelles règles doivent valoir pour tous les secteurs.
