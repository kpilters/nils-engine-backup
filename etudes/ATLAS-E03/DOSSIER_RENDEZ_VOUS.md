# Rendez-vous de convergence V2 : dossier Product Owner

ATLAS, étude ATLAS-E03, version 2 du 03/12/2026 (mandat D-143). Proposition à discuter : **rien ici n'est un GO d'implémentation**. Les décisions S-1 à S-6 sur l'oubli ne sont pas ratifiées. Preuves : `ETUDE.md`.

Repères : **[V]** vérifié par ATLAS dans un fichier du dépôt ; **[R]** décision ratifiée ; **[D]** déclaré par un document, à sa date ; **[P]** proposition ; **[H]** hypothèse ; **[I]** incertain ou inconnu. Les états des anciens chantiers datent surtout des 25 au 29/11.

## En une page

1. **La conversation a progressé, le coaching pas encore.** La v0.4.2-r est refusée en qualification : sur des situations inconnues, elle pose la question attendue avant de conseiller 7 fois sur 10 pour une cible de 8, et le défaut est réel. Le gain de forme tient. EOS n'a été exécuté sur aucun de vos 36 échanges **[D QUALYS, 03/12]**.
2. **Notre première feuille de route ne servait pas assez votre vision.** Elle était dictée par ce qui existe. Il y manquait la lecture de votre jeu (analytique), la dimension sportive, les interfaces, et un chemin vers de vrais golfeurs **[V, confrontation au §1]**.
3. **La signature de l'Alpha doit être une intelligence combinée** **[P]** : « Je viens avec mon problème ; NILS le comprend, s'appuie sur le savoir golfique, sur ce qu'il sait de moi et sur un fait de mon jeu, me fait essayer, et reprend avec moi. »
4. **Chemin proposé** : une Alpha pilote (vous et des comptes de test), en trois versions, puis une ouverture aux quelques centaines de golfeurs avec son propre feu vert **[P]**.
5. **Quatre arbitrages** seulement (§9).

## 1. Question 1 : notre vision cible

**Acté par vous [R, vision produit, bloc A]** : « NILS, l'intelligence golfique qui te connaît, comprend ton jeu et t'accompagne dans toutes les dimensions de ta vie de golfeur. » Six intelligences, sans hiérarchie figée. L'intelligence combinée est le principe fondateur. Fiabilité et confiance partout. Conversation et interfaces graphiques sont complémentaires. L'intelligence collective vient plus tard.

**Écarts entre cette vision et le chemin vers l'Alpha**

| Ambition | Ce que l'Alpha pilote en montrerait [P] | Écart assumé |
|---|---|---|
| « te connaît » | un chantier en cours, vos préférences et motivations dites | pas de portrait durable ni de relation dans la durée |
| « comprend ton jeu » | un fait constaté sur une carte (de test), relié à votre problème | pas de découverte ni de comparaison sur la saison ; dépend d'objets absents en recette |
| « toutes les dimensions » | la prochaine compétition, telle que vous la dites | calendrier, Mérite et Règles restent sur le chat actuel |
| intelligence combinée | une scène reliant quatre sources | une seule scène, pas un principe généralisé |
| fiabilité et confiance | NILS dit d'où il tient une chose, ce qui lui manque, ce qui est une hypothèse | « voir et corriger tout ce qu'il sait de moi » seulement en partie |
| conversation et interfaces | conversation seule, essais par la fenêtre de dialogue | **aucune interface pour de vrais golfeurs n'est étudiée [I]** |

Votre règle « aucune hiérarchie » est respectée ainsi : l'ordre ci-dessous suit les dépendances, pas la valeur des intelligences. Les cinq scènes illustratives de la vision et les propositions d'ATLAS-E02 ne sont pas des obligations.

## 2. Les six intelligences et la fiabilité

| Intelligence | Existe | Manque | Dans l'Alpha pilote [P] | Après |
|---|---|---|---|---|
| **Conversationnelle** | continuité, réponses courtes, contradictions, forme courte **[D votre test, QUALYS]** | juger si l'on en sait assez (F01), voir l'ensemble (F02), changer de piste (F03) | les trois, pour tous les secteurs | débrief complet |
| **Golfique** | EOS : fiches, exercices, graphe putting et petit jeu **[D 26/11]** | démonstration dans ENGINE ; départ et fers peu ou pas couverts | EOS pour comprendre puis conseiller, là où il couvre ; ailleurs, c'est dit | grand jeu secteur par secteur |
| **Analytique** | analyse de carte éprouvée en banc sur un ancien moteur **[D]** | objets absents en recette **[D ENG-04]** ; enveloppe appelée non rattachée à l'originale **[D]** | un fait sur une carte de test | tendances, découvertes |
| **Relationnelle** | carnet du joueur **[D]** | carnet jamais servi dans ENGINE **[D]** | NILS se sert de ce qu'il sait, sans le réciter | adaptation durable aux motivations |
| **Progression** | lecture du résultat d'un essai spécifiée **[D]** ; TRAJECTOIRE préparée ; NPE spécifié | tout le suivi | **un seul chantier** (voir §8) | TRAJECTOIRE, NPE |
| **Sportive** | calendrier en banc, à adapter **[D 28/11]** ; Mérite non intégré | intégration, sécurité, relances | la compétition que vous annoncez est retenue et prise en compte | calendrier, Mérite, saison |
| **Fiabilité (partout)** | provenance déclarée, aucune fausse attribution relevée **[D QUALYS]** | contrôle quand EOS contribue ; données et mémoire | origine dite, rien d'inventé sur vous, refus sûr en panne | mesure du bénéfice |

## 3. Questions 2 à 4 : garder, adapter, abandonner ou différer

| Question | Contenu |
|---|---|
| **2. Garder** | acquis conversationnels et rédactionnels ; travail de l'étape 2 (appui EOS) et sa tolérance aux formulations ; lecture du carnet déjà dans le moteur, avec sa garde ; Mnémo comme référence ; oubli de ligne ; EOS et le graphe ; module de test multitours **[D]** |
| **3. Adapter** | la v0.4.3, réduite ; la règle d'appel d'EOS, à mettre en accord avec votre décision sur les demandes implicites (D-141 **[R]**) ; l'appelant (identité) ; les textes gelés sur l'oubli, si vous simplifiez |
| **4. Différer** | TRAJECTOIRE et NPE complets ; débrief ; Hindsight en usage et consultation d'archives ; JEV en plus de l'existant ; Mérite et Règles dans ENGINE ; index mémoire avancé ; production |
| **4. Abandonner** (sous arbitrage) | l'oubli ordonné complet pour l'Alpha ; les règles propres à une difficulté golfique ; l'étape 2 publiée comme version séparée ; tout nouvel ajout à l'étape 1 refusée |
| **4. Simplifier** | contrats en chaînes de versions (un texte court par version) ; politique de questions ; qualification officielle de l'Alpha |

## 4. Contributions et dépendances des chantiers

| Chantier | Ce qu'il apporte à l'Alpha | Dépend de | Position [P] |
|---|---|---|---|
| **ENGINE, v0.4.3** | la boucle comprendre, conseiller, essayer, revenir. Prévue : au plus trois questions. Premier module refusé deux fois, le second après correction **[D QUALYS, ATHÉNA]** ; F02 et F03 non couverts **[D ATHÉNA, V ma lecture]** | clôture faite ; arbitrage 2 | cœur, version réduite |
| **EOS et GraphRAG** | comprendre, repérer ce qui manque, proposer des pistes (D-141) ; exercices sourcés | constat d'une réponse réelle du service sur messages inventés **[I]** ; départ : votre relevé GJ-0.2 puis validation golfique | cœur ; ne pas étendre le graphe avant de l'avoir vu servir |
| **JEV** | peut-être mieux repérer demandes implicites et changements de sujet **[I]** | une mesure sur cas publics | hors chemin ; en production q1.6 inchangé ; aucune version non qualifiée activée |
| **CORE** | le moteur actuel en vient ; propositions mémoire et leur validation **[D ATHÉNA]** | rien | réutiliser, ne rien reconstruire |
| **MNÉMO** | « il me connaît », reprise du chantier | identité, carnet de test ; puis chaîne d'écriture absente d'ENGINE **[D]** | lecture tôt, écriture ensuite |
| **Hindsight** | retrouver des souvenirs anciens, à démontrer **[H]** | feu vert et budget du POC | hors Alpha |
| **TRAJECTOIRE** | suivi long | mémoire et oubli ; préparée, rien installé **[D 28/11]** | après ; devra relire le même chantier **[H]** |
| **NPE** | plan de progression | spécification seule **[D 25/11]** | après |
| **Analytique et données du joueur** | le fait de jeu qui ancre le diagnostic | objets en recette, identité, avis SECURITY ; un relevé de votre part **[D]** | un fait en version B |
| **Calendrier** | préparer une compétition | adaptation, contrôle d'identité avant lecture **[D 28/11]** | en parallèle si capacité ; entre seulement s'il est prêt |
| **Mérite** | situation et classement | compréhension des demandes à reprendre, anonymat, écriture en production **[D 28/11]** | après |
| **Règles** | réponses sûres sur les règles | objets de recette, fournisseur de rédaction **[D 28/11]** | après |
| **Autres (recherche de joueurs et clubs)** | confort | adaptation **[D]** | après |

Les compétences hors chemin sont déjà disponibles sur le chat actuel **[D]**. D'où la proposition : l'Alpha pilote **s'ajoute à côté**, sans le remplacer. La remplacer exigerait de tout reprendre sans régression.

## 5. Questions 5 à 7 : priorités, travaux simultanés, blocages

**5. À intégrer en priorité** : (1) le jugement « en sais-je assez ? » et EOS pour comprendre ; (2) la lecture du carnet ; (3) l'essai et son retour ; (4) un fait de carte ; (5) l'écriture en mémoire.

**6. En parallèle** [P] :

| Voie | Travaux | Qui |
|---|---|---|
| Comprendre | contrat court, relevé de situation, v0.4.3 réduite | ATHÉNA, DEVOS, QUALYS |
| Connaître | identité, carnet de test, lecture ; constat de la base mémoire | DEVOS, SECURITY, vous |
| Savoir golfique | réponse réelle d'EOS ; relevé GJ-0.2 pour le départ | HÉPHAÏSTOS, vous |
| Mon jeu | constat des objets manquants pour lire une carte | vous (relevé), ATHÉNA, SECURITY |
| Protéger | oubli simplifié, conditions d'écriture et de données réelles | SECURITY, ATHÉNA |

ZEUS orchestre et mandate. Ces voies se disputent les mêmes personnes pour la recette, SECURITY et vos gestes : le parallélisme a une limite **[H]**.

**7. Dépendances réellement bloquantes**

| Pour | Bloque |
|---|---|
| mieux comprendre | votre arbitrage 2 (aucun développement avant le rendez-vous, D-143 **[R]**) |
| lire le carnet, puis une carte | l'identité dans l'appel de recette ; la réservation du tour **[I]** |
| se souvenir pour de vrai | la chaîne d'ENGINE vers Mnémo ; un feu vert d'écriture ; des consolidations de nuit aujourd'hui manuelles **[D]** |
| oubli durable | arbitrage 4, puis avenant aux textes gelés **[D]** |
| départ avec notre savoir | GJ-0.2 et votre validation |
| de vrais golfeurs | données réelles autorisées, effacement effectif prêt, accès et interface, SECURITY, fournisseur et hébergement |

Ne bloquent pas la lecture du carnet : oubli simplifié, Hindsight, TRAJECTOIRE, NPE, JEV, v0.4.3 **[D ATHÉNA]**.

## 6. Question 8 : quand intégrer Mnémo et faire le POC Hindsight

L'intégrité du dossier MNÉMO est vérifiée par vous (D-145 **[R]**). Son contenu reste déclaré, et rien n'y a été établi dans ENGINE.

| Moment | Quoi | Condition |
|---|---|---|
| **Dès le rendez-vous** | M1 : NILS **lit** un carnet de test (compte, une fiche, un engagement) | arbitrage 3 |
| Pendant la version B | M2 : écriture réelle en recette, comptes de test | M1 réussi, chaîne établie, feu vert, SECURITY |
| Avec l'Alpha pilote | M3 : « ne plus utiliser » et remise à zéro | arbitrage 4 |
| **Après M1, sans attendre ni retarder l'Alpha** | POC Hindsight en laboratoire, données inventées, d'abord le rappel seul comparé à Mnémo **et à une recherche ordinaire** | feu vert et budget distincts ; coût du modèle annoncé à quelques dollars **[D, à mesurer]**, charge humaine non estimée |
| Après l'Alpha pilote | décision d'adopter ou non | valeur démontrée sur de vrais besoins de rappel |

Je ne recommande pas Hindsight dans l'Alpha : aucun besoin d'archives n'est encore observé **[H]**. Échéance à regarder, puisque ZEUS pilote désormais MNÉMO : une attente mémoire expire le **11/12/2026** **[D 29/11 ; effet en base I ; déclarée non bloquante par D-049]**.

## 7. Question 9 : conséquences de la simplification de P9

Proposée, **non ratifiée** (S-1 à S-6). Pour vous, distinctement :

| Vous demandez | Ce qui se passerait [P] |
|---|---|
| actualiser, corriger, remplacer | consolidation de nuit, le plus récent l'emporte ; **à construire pour ENGINE**, qui n'écrit rien aujourd'hui |
| abandonner un objectif | il change de statut ; écriture et lecture du statut à faire |
| « ne plus utiliser » | retiré tout de suite dans la séance, durablement la nuit suivante |
| remettre la mémoire golfique à zéro | procédure assistée : suspendre, vider, vérifier, réactiver |
| effacer mes données (droit) | procédure assistée, anciens messages compris ; délai légal à confirmer |

- **Abandonné pour l'Alpha** : l'oubli ordonné ligne par ligne, la reconstruction automatique et leurs scénarios de test.
- **Différé** : l'oubli fin dans Hindsight et dans TRAJECTOIRE.
- **Gardé** : oubli de ligne, masquage en séance, isolation, aucune réapparition après effacement.
- **Protection contre un traitement en retard** : un simple numéro de version du carnet qui fait refuser toute écriture ancienne, et une séance neuve à la réactivation **[P ATHÉNA ; couverture exacte I]**.
- **Prix** : un avenant à des textes gelés ; des risques résiduels que SECURITY doit accepter.
- **Calendrier** : sur comptes de test, l'oubli cesse d'être sur le chemin critique. Avant toute donnée réelle, l'effacement effectif doit être prêt et éprouvé.
- **Promesse** : l'oubli n'est pas un argument de l'Alpha. NILS ne dit jamais « effacé » sans preuve.

## 8. Questions 10 et 11 : le chemin le plus court, et ce que vous testerez

Pas de date : charges non étalonnées. ATHÉNA estime le développement de la v0.4.3 avec le relevé à **6 à 9 jours de DEVOS [H]**, hors qualification, mémoire, données et délais.

| Étape | Ce que vous testez vous-même | Ce que vous verrez | Pas encore | Conditions |
|---|---|---|---|---|
| **Essai mémoire** (même moteur, carnet allumé) | une demande liée à un carnet préparé ; une demande sans rapport | NILS s'en sert à propos, ne le récite pas ; la parole du jour l'emporte ; « où en est ton exercice ? » | rien n'est écrit | arbitrage 3 |
| **Version A : il comprend avant de conseiller** | putts courts qui changent de côté sous pression et jamais à l'entraînement ; un fait contraire au drive ; tout dit d'emblée ; « mes fers sont gras » | il cherche ce qui change avant tout exercice ; il révise et le dit ; il répond direct quand il peut ; trois questions au plus, jamais deux fois la même ; origine du conseil visible dans la trace | départ et fers sans notre savoir ; pas de suite le lendemain | arbitrage 2 ; réponse réelle d'EOS |
| **Version B : il va jusqu'au résultat et regarde votre jeu** | « 3 sur 10 à gauche » ; une carte de test ; départ si le contenu est validé | exercice avec critère de réussite, ajustement ; un fait de carte relié au problème, sans chiffre inventé | écriture réelle selon avancement | relevé de carte et objets en recette ; GJ-0.2 pour le départ |
| **Alpha pilote : il reprend avec vous** | nouvelle séance le lendemain ; « j'ai une compétition samedi » ; « que sais-tu de moi ? » ; « oublie ça » ; « repartons de zéro » | il reprend le chantier réellement écrit, en tient compte avant l'épreuve, dit d'où il le tient, cesse d'utiliser ce que vous retirez ; remise à zéro par procédure assistée | calendrier officiel, plan, courbes | M2, M3, SECURITY |
| **Ouverture aux golfeurs** (jalon, pas une version) | un petit groupe consentant, puis quelques centaines | usage réel | | feu vert distinct : données réelles, consentement, mineurs, accès et interface, nuits automatisées, effacement prêt, capacité et attente, support **[I : non instruit]** |

**Suivi et progression minimaux, dès l'Alpha** [P] : un chantier à la fois, c'est-à-dire le secteur, l'essai proposé, le critère de réussite, le résultat que vous dites. En séance en version B ; relu d'un carnet préparé à l'essai mémoire ; écrit pour de vrai à l'Alpha. Ni score, ni courbe, ni plan, ni nouvelle base.

**Replis annoncés** : si l'écriture manque, Alpha en lecture seule, dite comme telle, mais elle ne tiendra pas « il me connaît dans la durée ». Si les cartes manquent, Alpha sans analytique, et l'écart avec la vision est écrit.

**Mesure à chaque étape** : vos scènes, des situations neuves de QUALYS, aucun acquis dégradé, attente et coût publiés. Attente actuelle : 6,5 à 8 s, objectif 6 s non atteint **[D]**.

## 9. Question 12 : les arbitrages

| N° | Question | Recommandation | Si oui | Si non |
|---|---|---|---|---|
| **1. Quelle Alpha ?** | La scène signature du début, en **Alpha pilote** (recette, vous et comptes de test), à côté du chat actuel, avec un chantier suivi et un fait de carte ; jugée sur vos scènes et des cas neufs ; débrief non bloquant ; TRAJECTOIRE, NPE, Hindsight, Mérite et Règles hors condition ; ouverture aux golfeurs avec son propre feu vert | **Oui** | chemin borné. Révise D-049 sur la qualification (A4) et D-089 sur le débrief ; garde D-049 sur la recette (A6). Les violations critiques restent à zéro | viser tout de suite des centaines de golfeurs ajoute données réelles, interface, exploitation et reprise des compétences du chat : chemin non estimable aujourd'hui |
| **2. Comprendre avant de conseiller** | Autoriser une version unique : v0.4.3 réduite, étape 2 absorbée, un « relevé de situation » rédigé par le modèle dans le même appel (ce qu'on sait, ce qui manque, la piste), et EOS consulté sur une difficulté pour comprendre, jamais pour imposer un exercice | **Oui**, effet à prouver par comparaison avec et sans | F01 à F03 traités pour tous les secteurs ; plus d'appels, attente et coût à publier | F02 et F03 restent sans réponse ; D-141 reste non appliquée |
| **3. Mémoire en parallèle** | Ouvrir la lecture d'un carnet de test sans attendre la version A | **Oui** | « il me connaît » testable tôt ; le problème d'identité, qui conditionne aussi les cartes **[H]**, est levé tôt ; demande des écritures de préparation en recette et SECURITY | mémoire découverte tard, au moment de l'Alpha |
| **4. Simplifier l'oubli** | Retenir les quatre mécaniques, les procédures assistées et l'information des joueurs (S-1, S-2, S-6), avec la protection par version et la séance neuve ; S-3 à S-5 confiés à SECURITY et au rôle CORE repris par NILS FACTORY | **Oui** | beaucoup de développement abandonné ou différé ; avenant à rédiger ; risques résiduels à accepter | la conception complète s'applique telle quelle, sur le chemin critique de toute mémoire durable |

**Pas à décider aujourd'hui** : le feu vert et le budget du POC (après l'essai mémoire) ; les données réelles et l'ouverture ; les petites lignes d'avenant, à regrouper au gel (dont le retrait de la règle propre à la distance au putting et le report du second chantier de rédaction).
**Un geste utile de vous** : le relevé GJ-0.2 (départ) et le relevé de lecture des cartes.

## 10. Ce que je conteste, et la complexité à réduire

**Avec ATHÉNA** (je partage l'essentiel de sa contribution) :
- Son chemin A, mémoire, B, Alpha est conversationnel et mémoriel. **L'analytique et le sportif n'y sont pas** : l'Alpha ne comprendrait pas votre jeu.
- Elle propose d'élargir le déclencheur automatique d'EOS si le service sait répondre sans exercice. Je préfère **laisser le modèle juger** quand EOS est utile, même au prix d'un second passage sur ces tours : un déclencheur par mots fera grossir des listes.
- Corriger encore la v0.4.3 : **un seul cycle de plus** sur son premier module. S'il échoue, ne garder que « trois questions au plus, jamais la même ».
- POC Hindsight après l'essai mémoire : d'accord, mais **aucune intégration dans l'Alpha**.

**Avec ma propre première version** : j'abandonne le « dossier de situation » comme objet nouveau, au profit de son relevé dans le tour. Si le multitours montre que la piste se perd, il faudra le conserver, donc un avenant. Mes neuf arbitrages deviennent quatre.

**Disproportions** : chaînes de cinq ou six contrats pour un comportement ; politique de questions refusée deux fois puis reprise ; huit contrats mémoire avant la première lecture dans ENGINE ; oubli à cinq états ; qualification à corpus scellés pour quelques centaines de golfeurs ; un feu vert manuel par nuit, impraticable à l'ouverture.

## 12. Avis de ZEUS et feuille de route consolidée (03/12/2026)

*Cette section prévaut sur les §5, §8 et §9 là où elle s'en écarte. Proposition : rien n'est un GO.*

**Je soutiens** : l'Alpha pilote à côté du chat actuel ; la scène d'intelligence combinée ; la lecture de la mémoire sans attendre le reste ; la simplification de l'oubli ; Hindsight hors de l'Alpha.

**Je conteste ou complète**

1. **Constater avant de reconstruire.** Toute la réponse à F01-F03 et à D-141 suppose qu'EOS sache aider à comprendre. Rien ne le montre : aucune exécution sur vos 36 échanges. Première action : lui envoyer des difficultés inventées et regarder ce qu'il rend. S'il ne rend que des exercices, le chantier prioritaire devient le contenu d'EOS, pas le moteur.
2. **Ne plus corriger le module de questions de la v0.4.3** (ATLAS propose un cycle de plus, ATHÉNA une réécriture simplifiée). Il a été refusé deux fois. Mesurer d'abord le relevé de situation, avec et sans, et ne garder dans le code que deux garanties : trois questions au plus, jamais deux fois la même. Le reste ne revient que si la mesure le réclame.
3. **L'attente est absente des deux propositions.** Elle est à 6,6 à 8,2 s pour 6 visées, et le relevé comme EOS l'alourdiront probablement. Je propose une limite annoncée : au-delà d'une seconde de plus en médiane, je reviens vers vous.
4. **Un blocage oublié : notre accès à la base de recette est toujours fermé** (D-119). La mémoire de test et les cartes en ont besoin. Il faut votre capture des droits, déjà prête (`preparation/OPS/FICHE_KRIS_CAPTURE_PG.md`), puis une décision.
5. **Mémoire : le travail réel est l'identité du joueur et la réservation du tour**, pas la lecture. Je ne promets pas de délai avant ce constat. Préparer un carnet de test est une écriture en recette : elle demandera votre accord.
6. **Analytique** : un fait de carte dans la version B, oui, mais il ne retient pas l'Alpha s'il manque des objets en recette ; l'écart serait alors écrit.
7. **Qualification allégée : oui, en gardant des situations inconnues de l'équipe.** Elles viennent de nous montrer que « poser la bonne question » tombe de 80 % à 70 % hors des cas connus.
8. **Notre méthode.** L'import des versions a été arrêté trois fois, et l'accès à la base deux fois, par des réalités que les tests hors ligne ne voyaient pas. Désormais : un premier appel réel au début de chaque lot, un contrat court par version.

**Feuille de route**

| Étape | Contenu | Ce que vous testez | En parallèle |
|---|---|---|---|
| 0. Constats courts | ce que rend EOS pour comprendre ; identité et réservation du tour ; accès base | rien | relevé départ (GJ-0.2) |
| 1. Essai mémoire | NILS lit un carnet de test | « où en est ton exercice ? » | version A |
| 2. Version A : comprendre | relevé de situation, EOS utile, deux garanties ; acquis de l'étape 2 | vos scènes putting, drive, fers | oubli simplifié, avenant |
| 3. Version B : essayer et revenir | critère de réussite, résultat, ajustement ; fait de carte si disponible | « j'ai fait 3 sur 10 » | écriture mémoire en recette ; POC Hindsight sur accord séparé |
| 4. Alpha pilote | reprise après une écriture réelle | le lendemain, la compétition, « oublie ça » | instruction courte de l'ouverture aux golfeurs |

**Les arbitrages que je vous demande** : les quatre du §9, avec trois précisions : le fait de carte ne conditionne pas l'Alpha ; l'arbitrage 2 s'exécute dans l'ordre constat, mesure, construction ; l'arbitrage 3 emporte votre accord pour préparer un carnet synthétique en recette et suppose la décision sur l'accès base.

**À surveiller** : une attente du chantier mémoire expire le **11/12/2026**, effet en base inconnu. J'en demanderai la clarification au responsable historique si vous le souhaitez.

## 11. Principales incertitudes

- Ce qu'EOS rend réellement quand on lui demande de comprendre **[I]**.
- L'effet réel du relevé de situation **[H]**.
- La voie identité et réservation du tour en recette **[I]**.
- L'état réel des bases mémoire, calendrier, Mérite et cartes **[I]**.
- Tout le chemin vers de vrais golfeurs **[I]** : il faudra une étude courte après le rendez-vous.
