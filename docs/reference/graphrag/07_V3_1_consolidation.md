# 07 — V3.1 : consolidation (16/11/2026)

Statut : **proposition à valider par Kris**. Rien n'est appliqué sur EOS. La V3.1 ne change pas l'architecture et n'ajoute ni nœud, ni cause, ni exercice. Elle corrige le SQL, revoit la maîtrise et la mesure de l'efficacité, et fixe la règle entre les deux moteurs.

Fichiers : `01_SOCLE_migration_PROPOSITION_v3_1.sql`, `04_PUTTING_import_PROPOSITION_v3_1.sql`, `03_PUTTING_matrice_exercices_v3_1.md`, `06_BOUCLE_PROGRESSION_v2.md`, `outils/banc_conversationnel.py`.

## 1. Réponse à la relecture, point par point

| Point de la relecture | Verdict | Ce qui est fait en V3.1 |
|---|---|---|
| 1. Tri de l'historique inversé | **Non** : la clé était ascendante, donc l'exercice réussi deux fois passait bien en dernier (vérifié sur le banc V3). La clé porte maintenant un `asc` explicite pour qu'on ne puisse plus s'y tromper | — |
| 1 bis. Compteurs cumulés, sans récence | Juste | Le classement lit les **deux derniers résultats des 90 derniers jours**. « Acquis » = deux derniers résultats réussis, hors variante facile |
| 2. Matériel non filtré | Juste | Matériel **requis** en liste fermée (tees, club, miroir, métronome, plusieurs balles), en plus du putter et d'une balle. Filtre strict quand le joueur dit ce qu'il a. Le libellé affiché reste à part |
| 3. Maîtrise trop mécanique | Juste | Plus de table de niveau stocké. Le niveau est **calculé** depuis les déclarations datées du joueur et ses résultats ; la **difficulté de l'exercice** est une donnée séparée. Les échecs ne font jamais baisser le niveau |
| 4. Le taux de réussite favorise les exercices faciles | Juste | Les poids se calculent sur le **gain** du même joueur entre son premier et son dernier résultat. Le transfert vers le parcours n'est pas mesuré, et c'est dit |
| 5. `active_par` n'est pas une autorisation | Juste | Activation par une fonction que le rôle de service ne peut pas appeler ; écriture directe interdite ; une seule version active, garantie par la base ; retour arrière testé et tracé |
| 5 bis. Les tests locaux ne prouvent pas la compatibilité avec EOS | Juste, et le test sur EOS n'a été que partiel | Voir section 4 |
| Trop de logique, pas assez de conversation | Juste | Contrat entre les deux moteurs, section 2 |
| Les 1,7 ms ne sont pas la vitesse du chat | Juste | Rien de nouveau à mesurer tant que le graphe n'est pas branché. La mesure se fera sur la chaîne complète |

## 2. Le contrat entre les deux moteurs

- **Le moteur conversationnel** décide de ce dont le joueur a besoin maintenant. C'est lui qui lit le message, l'émotion, le moment.
- **Le moteur de connaissance** (le graphe) n'intervient que s'il est interrogé, par une seule porte : `kg_consulter(intention, symptôme, …)`. Il sait répondre « silence ».

| Intention donnée par la conversation | Ce que le graphe renvoie |
|---|---|
| `raconter`, `chiffres`, `autre` | `silence` |
| `comprendre` | une question au plus, puis une `explication` (cause, leviers). Il signale si un exercice existe, **sans le pousser** |
| `sentrainer` | une question au plus, puis un `exercice` (avec la variante), ou `rien_a_proposer` |
| cause hors du secteur (PUT-09) | `renvoi_secteur`, jamais d'exercice de putting |
| symptôme inconnu | `silence` |

Trois messages, le même sujet, trois réponses différentes :

| Message | Intention | Réponse du graphe |
|---|---|---|
| « J'ai fait 38 putts aujourd'hui, ça commence à me gonfler. » | raconter | silence : NILS accueille et écoute |
| « Je fais 38 putts presque à chaque partie. Tu comprends pourquoi ? » | comprendre | la question « ton premier putt reste loin, ou c'est le deuxième qui rate ? », puis une explication |
| « Trouve-moi un exercice pour arrêter de faire trois putts. » | s'entraîner | la même question, une seule fois, puis un exercice |

**Conséquence pour le lexique.** Le lexique dit **de quoi** parle le joueur, jamais **quoi faire**. Dans la proposition du lexique v1, « 38 putts » suffisait à lancer le diagnostic des trois putts : avec ce contrat, ce n'est plus possible, puisque le sujet seul ne déclenche rien.

**Ce qui n'est pas fait.** La détection de l'intention appartient au moteur conversationnel (Jev et le prompt du conseil). Elle n'est ni écrite ni testée ici. C'est le prochain vrai risque, et il ne se mesure que sur la chaîne réelle.

## 3. Banc conversationnel : 32 vérifications sur 32

Le banc rejoue des conversations sur une base locale qui reprend les tables d'EOS dont dépend le socle (mêmes colonnes, mêmes types, mêmes clés). Il donne l'intention au graphe, comme le ferait la conversation : **il vérifie le service rendu par le graphe, pas la détection de l'intention**.

Le premier passage a donné 29 sur 32. Les trois échecs venaient d'un vrai défaut dans le calcul du niveau : sans résultat, tout joueur sortait « confirmé ». Il est corrigé, et le banc a été relancé sur une base neuve.

| Vérification | Passe | Détail |
|---|---|---|
| S1 joueur A (raconter) : le graphe se tait | oui | silence |
| S2a joueur B (comprendre) : une question d'enquête | oui | Ton premier putt reste loin, ou c'est le deuxième qui rate ? |
| S2b après la réponse : une explication, pas d'exercice poussé, pas de 2e question | oui | C-PUT-AMPLITUDE ; exercice disponible = True |
| S3a joueur C (s'entraîner) : juste une question avant | oui | Ton premier putt reste loin, ou c'est le deuxième qui rate ? |
| S3b puis un exercice | oui | L'échelle |
| S4a semaine 1 : premier exercice proposé | oui | EX-PUT-01 La porte ; niveau debutant |
| S4b « 6 sur 10, c'était dur » : on garde l'exercice, en variante facile | oui | EX-PUT-01 / facile |
| S4c réussi en variante facile : pas encore acquis, on reste dessus | oui | réussi une fois, à confirmer |
| S4d deux réussites en standard, deux jours différents : exercice acquis, NILS passe au suivant | oui | EX-PUT-02 La porte du putter |
| S4e niveau sur la ligne : débutant → intermédiaire, pas confirmé | oui | intermediaire (resultat) |
| S4f l'exercice acquis passe en fin de liste, en variante difficile | oui | difficile / rang 6 |
| S4g son niveau sur le dosage n'a pas bougé (maîtrise par levier) | oui | debutant (index) |
| S5 maison, putter et une balle : ni miroir ni métronome | oui | avec filtre : EX-PUT-01,EX-PUT-02,EX-PUT-19 ; sans : EX-PUT-01,EX-PUT-02,EX-PUT-05,EX-PUT-19 |
| S5b dosage à la maison sans matériel : rien à proposer, plutôt qu'un exercice infaisable | oui | candidats : aucun |
| S6 premiers putts de loin : renvoi hors putting, aucun exercice de putting | oui | ['fers', 'petit_jeu'] |
| S7 exercice refusé hier : plus proposé | oui | EX-PUT-02,EX-PUT-03,EX-PUT-04,EX-PUT-05,EX-PUT-19 |
| S8a demande de chiffres : silence | oui |  |
| S8b symptôme inconnu : silence | oui |  |
| S9 trois échecs en variante difficile : le niveau déclaré ne baisse pas | oui | confirme (declare) |
| S9b seul le joueur peut faire baisser son niveau | oui | intermediaire (declare) |
| S10 même demande, trois fois : même classement | oui | EX-PUT-02,EX-PUT-03,EX-PUT-04,EX-PUT-05,EX-PUT-19,EX-PUT-01 |
| S11a l'exercice où les joueurs progressent le plus pèse plus que l'exercice facile | oui | EX-PUT-02=1.350 (gain 0.350) ; EX-PUT-04=1.050 (gain 0.050) |
| S11b version calculée, non activée : classement inchangé | oui | EX-PUT-01,EX-PUT-02,EX-PUT-03,EX-PUT-04,EX-PUT-05,EX-PUT-19 |
| S12a le rôle de service (chat, n8n, agents) ne peut pas activer | oui | ERROR:  permission denied for function kg_activer_poids |
| S12b ni écrire directement dans la table | oui | ERROR:  permission denied for table kg_poids_version |
| S12c activation sans nom refusée | oui | ERROR:  Activation refusée : nom du valideur obligatoire CONTEXT:  PL/ |
| S12d version activée mais réglage coupé : classement toujours inchangé | oui | EX-PUT-01,EX-PUT-02,EX-PUT-03,EX-PUT-04,EX-PUT-05,EX-PUT-19 |
| S12e réglage actif + version activée par Kris : l'exercice au meilleur gain passe en tête | oui | EX-PUT-02,EX-PUT-04,EX-PUT-01,EX-PUT-03,EX-PUT-05,EX-PUT-19 |
| S12f une seule version active à la fois | oui | 1 active |
| S12g deux versions actives : refusé par la base elle-même | oui | ERROR:  duplicate key value violates unique constraint "kg_p |
| S12h retour arrière : classement d'origine retrouvé | oui | EX-PUT-01,EX-PUT-02,EX-PUT-03,EX-PUT-04,EX-PUT-05,EX-PUT-19 |
| S12i activations et retour arrière tracés | oui | ACTIVATION v1 par kris ; ACTIVATION v2 par kris ; DESACTIVATION v2 par kris |

La conversation longue (S4) suit un joueur d'index 30 sur quatre semaines : 6 sur 10 et « c'était dur » → même exercice en variante facile ; réussi en facile → pas encore acquis ; deux réussites en standard sur deux jours → exercice acquis, NILS passe au suivant, et son niveau sur la ligne passe de débutant à intermédiaire, sans toucher à son niveau sur le dosage.

## 4. Test sur EOS : partiel

- J'ai créé une copie de travail d'EOS chez Supabase (une « branche »), puis je l'ai supprimée après les essais. Elle a pu être facturée quelques minutes.
- **Elle est arrivée vide.** L'historique des migrations d'EOS ne suffit pas à reconstruire la base : une partie des tables a été créée en dehors des migrations. Une branche n'est donc pas une copie fidèle d'EOS, et ce point mérite d'être réglé pour lui-même (voir section 5).
- Je n'ai pas pu y rejouer les fichiers complets : depuis ma session, je ne peux pas envoyer un fichier à cette base, seulement taper des requêtes.
- **Ce qui a été vérifié sur le vrai Supabase** (PostgreSQL 17, alors que ma base locale est en 16), avec des extraits courts des constructions à risque : la détection de doublon par le sens ; la jointure sur le type de branche vidéo ; la contrainte « une seule version active » ; le refus d'activation et d'écriture pour le rôle de service ; l'activation par le propriétaire. Tout est conforme.
- **Ce qui reste non prouvé** : l'application du fichier de migration complet et de l'import sur EOS même. En local, ils passent, et ils sont rejouables deux fois de suite sans erreur.

## 5. Avant d'appliquer sur EOS

1. Relecture et validation de Kris (socle v3.1, squelette, matrice, lexique, boucle de progression).
2. Application par migration Supabase, en un seul bloc : si une instruction échoue, rien n'est appliqué.
3. Vérification immédiate : bilan de santé, puis le banc conversationnel avec des joueurs de test.
4. Le graphe reste débranché (`graphe_secteurs_actifs` vide) et l'apprentissage coupé.
5. À part : reconstituer un historique de migrations complet pour EOS, pour qu'une branche soit enfin une vraie copie de test.

## 6. Ce qui vient ensuite

- Le moteur conversationnel : faire produire l'intention par la chaîne du conseil, et la tester sur de vraies conversations, y compris celles où NILS ne doit ni diagnostiquer ni proposer.
- Le branchement du putting derrière l'interrupteur, puis la mesure de la chaîne complète (temps de réponse, tokens, non-régression).
- Pas de petit jeu avant que le putting ait passé ce banc sur la chaîne réelle.
