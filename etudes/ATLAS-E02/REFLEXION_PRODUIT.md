# ATLAS-E02 : Réflexion produit sur NILS

**Mode** Étude, réflexion stratégique et produit · **GO** 0, lecture seule · **Date** 29/11/2026 · **Auteur** ATLAS
**Demande de Kris** : huit questions sur l'ambition, la promesse, les dimensions d'intelligence, la différenciation, l'Alpha, le produit actuel, l'innovation et la vision. Pas d'inventaire technique, pas d'audit, pas de plan d'implémentation, pas de protocole.
**Position écrite avant toute lecture de l'avis de ZEUS** : je n'en ai reçu aucun.

Qualification des affirmations : **[V]** vérifié par une lecture de ce jour ; **[D]** documentaire (source et date : un document décrit un état passé, pas l'état d'aujourd'hui) ; **[H]** hypothèse ou conviction d'ATLAS ; **[I]** inconnu.

Chaque partie sépare quatre choses : **Ce que je comprends de votre vision**, **Ce que je crois**, **Ce que je propose** et **Où je ne suis pas d'accord**.

---

## 0. Conclusion d'abord

1. **NILS a une architecture claire et une vision de produit qui ne s'écrit nulle part.** Dans tout ce que j'ai lu, la seule phrase de produit est un principe de profondeur : « NILS peut répondre en dix mots ou en plusieurs paragraphes » [D, `PLAN_DIRECTEUR_CONSOLIDE_v2_1`, 22/11]. L'ambition, la promesse et la différenciation sont implicites. Le programme actuel décrit très bien comment reconstruire proprement le chat. Il ne dit presque rien de ce que le golfeur y gagne.
2. **Mon avis sur l'ambition** : NILS ne doit pas être « le chat de la Fanzone ». Il doit être **la mémoire et le jugement de la progression du golfeur amateur**, avec une interface conversationnelle. Le chat est le visage, la progression suivie et prouvée est le produit.
3. **Ma promesse en une phrase** : « NILS connaît ton jeu, s'en souvient, ne te raconte rien qu'il ne puisse prouver, et t'aide à passer de là où tu es à là où tu veux aller. »
4. **Ce qui différencie vraiment NILS n'est pas le modèle de langage.** Ce sont trois choses qu'un assistant généraliste n'a pas et qu'une application de golf classique ne sait pas faire : les cartes et le contexte fédéral du joueur, une mémoire vérifiable que le joueur peut lire et corriger, et une discipline de vérité (aucun chiffre sans outil, règles citées, silence quand on ne sait pas). Cette discipline existe déjà dans le patrimoine. Elle est sous-valorisée.
5. **Mon désaccord principal** : l'Alpha, tel que défini, qualifie un moteur et pas une valeur. Je propose qu'il démontre cinq moments où le golfeur sent la différence, avec le périmètre déjà prévu (`data`, `debrief` en lecture, `eos` sur fiches fermées, `memoire` en lecture, continuité). Pas de nouveau protocole : Kris regarde cinq scènes et dit si l'écart est visible.
6. **Mon deuxième désaccord** : l'« intelligence combinée » arrive en dernier (P7, B2). Je pense que c'est le produit, pas son couronnement. Une boucle simple « avant la compétition, pendant, après, et ce que NILS en retient » la démontre sans NPE complet.
7. **Mon angle mort à signaler** : je n'ai pas lu les rapports d'usage de Maât. Les seules mesures d'usage que j'ai sont celles de l'audit du 22/11, qui montrent un usage réel très faible (§6). Tout mon raisonnement sur la valeur est donc fragile tant qu'on ne sait pas ce que les joueurs font vraiment.

---

## 1. La véritable ambition de NILS

### Ce que je comprends de votre vision
- NILS est le compagnon IA de la Fanzone, application de golf qui porte les cartes de score, le calendrier des compétitions, le Mérite et le conseil de jeu [D, descriptions des chantiers et `ARCHITECTURE_MODULAIRE_NILS_v1_1`, 22/11].
- L'orientation validée le 22/11 est : un conducteur unique, des compétences spécialisées, un contexte commun, une mémoire durable (Mnémo), un moteur de progression (NPE) et une profondeur de réponse qui s'adapte [D, plan directeur v2.1].
- Le programme ROAD TO ALPHA reconstruit ce socle dans un dépôt maîtrisé, en recette, avant toute ouverture [D, `DECISIONS.md` D-049].

### Ce que je crois
L'ambition implicite est « un très bon chatbot de golf ». Je pense qu'elle est trop petite et qu'elle expose NILS. Un bon chatbot de golf, un assistant généraliste le sera dans un an avec un peu de contexte.

L'ambition qui tient dans la durée est celle-ci : **NILS est le système qui connaît la trajectoire d'un golfeur amateur et qui l'aide à prendre de meilleures décisions pour la faire progresser**. La conversation est la manière la plus naturelle de lui parler. Elle n'est pas la valeur. La valeur est un fil continu entre ce que le joueur a fait (ses cartes), ce qu'il veut (son objectif), ce que NILS lui a conseillé, et ce qui s'est passé ensuite.

Cette ambition est falsifiable : un an après, des joueurs ont-ils progressé, et NILS peut-il le montrer ? Si NILS ne sait pas répondre à cette question, il reste un compagnon agréable.

### Ce que je propose
Écrire cette ambition en quelques lignes de la main de Kris (je ne la rédige pas à sa place), et la placer en tête du dépôt. Elle sert de critère quand deux chantiers se disputent la priorité.

### Où je ne suis pas d'accord
Le programme se juge aujourd'hui sur la conformité du moteur (seuils R4/AIG, qualification, contrats). C'est nécessaire. Mais je n'ai trouvé nulle part un indicateur de bénéfice pour le golfeur [H, fondé sur la lecture du plan v3.2, du plan directeur et des décisions ; `rapports Maât` non consultés]. Un projet qui ne mesure que sa propre conformité finit par optimiser sa propre conformité.

---

## 2. La promesse de valeur pour le golfeur

### Ce que je comprends de votre vision
Les règles de contenu de Mnémo et du contrat conversationnel disent déjà beaucoup de la promesse : servir la demande, reconnaître ce qui est nouveau, relier au fil, ne poser une question que par nécessité, respecter les décisions du joueur, « rester vrai », ne jamais rendre un chiffre qui ne sorte pas d'un outil [D, `ARCHITECTURE_conversation_commune_v1` §3, 22/11 ; `MNEMO_reference_v1_2` §2, 16/11]. Et le joueur voit son carnet et peut le corriger [D, Mnémo §2, décision de Kris du 3/11].

### Ce que je crois
La promesse tient en trois engagements, qui sont déjà dans vos règles mais jamais présentés comme tels :

- **Il se souvient.** Tu ne te répètes pas. Ce que tu as dit, décidé ou essayé est connu, et tu peux le lire et le corriger.
- **Il est vrai.** Ses chiffres viennent de tes cartes, ses règles sont citées, et quand il ne sait pas, il le dit précisément.
- **Il te fait avancer.** Il ne répond pas seulement à ta question : il t'aide à tenir une direction, et il regarde si ça a marché.

Le troisième engagement est le plus faible aujourd'hui, parce que le NPE n'existe pas (« spécifié, rien en base » [D, `ARCHITECTURE_MODULAIRE_NILS_v1_1` §2.3, 22/11]). C'est pourtant celui que le golfeur paie, au sens figuré : il vient pour progresser.

### Ce que je propose
Que la promesse soit énoncée en une phrase simple, testée sur dix golfeurs de profils différents (compétiteur de club, joueur du dimanche, joueur qui reprend), et que seul ce qui la sert entre dans les parcours visibles.

### Où je ne suis pas d'accord
« La profondeur adaptative » est présentée comme principe produit. C'est une qualité de rédaction, pas une promesse. Un joueur ne choisit pas une application parce que ses réponses ont la bonne longueur.

---

## 3. Les grandes dimensions d'intelligence et leur interaction

### Ce que je comprends de votre vision
Le catalogue actuel est une liste de compétences : Calendrier, DATA, Mérite, Conseil de jeu, Débrief, Règles, Recherche, EOS, mémoire, NPE. Un conducteur les appelle selon un plan, un contexte partagé les relie, et les phases P5 à P7 prévoient de les combiner [D, plan v3.2 §3, 28/11 ; architecture modulaire §5].

### Ce que je crois
Une liste de compétences est un classement d'ingénieur. Le golfeur ne veut pas « appeler le Mérite ». Je regrouperais en **cinq intelligences et un garant** :

1. **L'intelligence de mon jeu** : ce que mes cartes disent, où je perds des coups, comment mon index évolue (DATA, Débrief). C'est la matière première, propre à chaque joueur.
2. **L'intelligence du golf** : le savoir validé sur le jeu, les causes, les exercices, les règles (graphe EOS, Conseil de jeu, Règles). Elle ne dépend pas du joueur.
3. **L'intelligence du contexte sportif** : où je joue, quand, contre qui, ce qui compte (Calendrier, Recherche, Mérite, clubs). C'est le contexte français et fédéral, que personne d'autre n'a.
4. **L'intelligence de la personne** : qui je suis comme joueur, ce que je veux, ce que j'ai essayé, comment on me parle (carnet Mnémo, « Ma façon de jouer », NPE, TRAJECTOIRE).
5. **L'intelligence de la conversation** : comprendre, tenir le fil, doser (Jev, conducteur, profondeur).
6. **Le garant, la fiabilité** : une exigence plus qu'une intelligence. Rien ne sort sans source, chaque réponse est mesurée (Maât, QUALYS, R4/AIG).

**Comment elles interagissent.** La valeur se trouve aux croisements, rarement dans une dimension seule :

- Mon jeu × le savoir golfique : « tu perds du temps sur les approches de 100 m » devient « voici pourquoi, et voici l'exercice qui y répond ». C'est la chaîne constat, cause, exercice.
- Cette chaîne × la personne : le même exercice n'est pas proposé à celui qui a déjà essayé trois fois, ni à celui qui a dit que ça le rebute.
- Le contexte sportif × mon jeu : « ta compétition de samedi se joue sur un parcours où tu as perdu des coups aux bunkers ; trois intentions pour le jour J ».
- Tout × le temps : ce que NILS conseille aujourd'hui devient demain la question « as-tu essayé ? », puis le constat « ça a marché ou pas ».

Règle d'interaction que je défendrais : **aucune dimension ne répond seule quand une autre sait quelque chose de pertinent.** Votre contrat contient déjà l'esprit de cette règle (« ce qu'un autre moteur sait, il ne dit pas l'ignorer », R10), mais seulement comme garde-fou.

### Ce que je propose
Présenter le produit à Kris et aux golfeurs en cinq intelligences, et non en dix compétences. Cela ne change rien à l'architecture : c'est un deuxième niveau de lecture qui sert à décider des parcours visibles.

### Où je ne suis pas d'accord
Dans le plan, l'intelligence combinée est une phase finale (P7, B2) [D, plan v3.2 §3]. Je pense qu'il faut la renverser : **le croisement est le produit, et il peut être démontré tôt, en petit**, avant que chaque compétence soit parfaite. Les compétences isolées existent déjà dans l'application actuelle ; ce qu'elle ne fait pas, c'est les croiser (voir §5 sur les douze conversations).

---

## 4. Ce qui différencie NILS

**Réserve** : je n'ai fait aucune étude de marché. Ce qui suit sur les autres produits est une connaissance générale, donc [H].

### Ce que je comprends de votre vision
La différenciation n'est pas formulée. Elle se déduit de la structure : un patrimoine de fonctions de données déterministes (72 fonctions `chat_*` [D, architecture modulaire §2.3]), un graphe de savoir validé (224 nœuds, 83 exercices [D, idem]), une mémoire à sources, et une gouvernance qui interdit d'inventer.

### Ce que je crois
**Face aux applications de golf classiques** (GPS, suivi de scores, tableaux de statistiques) [H] : elles montrent des chiffres et laissent le joueur interpréter. Elles ne se souviennent pas de ce qu'il a décidé, ne lui parlent pas, ne relient pas ses résultats à un exercice et ne suivent pas l'effet d'un conseil. NILS apporte l'interprétation et le fil.

**Face aux assistants IA généralistes** [H] : ils conversent très bien et n'ont pas les cartes du joueur, ni son calendrier, ni le Mérite de son club, ni un savoir d'exercices validé par un entraîneur. Ils peuvent inventer une règle ou un chiffre avec aplomb. NILS apporte des données propres au joueur et au contexte français, et une discipline de vérité mesurée. Dans le patrimoine, cette discipline est concrète : chiffres du Mérite toujours issus de la base (LEG-0015), texte de sécurité jamais généré (LEG-0022), repli déterministe servi tel quel (LEG-0044) [D, `LEGACY_REGISTRE_PATRIMOINE_FONCTIONNEL_v1`, 28/11].

**Ce qui n'est pas une différence** : le modèle. NILS change déjà de fournisseur selon les compétences (Haiku, Sonnet, OpenAI, tests de modèles locaux dans MEMORY) [D, plan lot 1, notes MEMORY]. Un avantage qui dépend du modèle disparaît à la prochaine version du modèle d'un concurrent.

**Ce qui est durable, par ordre de solidité** [H] :
1. La relation de données avec le joueur (cartes, objectifs, historique) : elle s'accumule et ne se copie pas.
2. Le savoir golfique validé et structuré : un coût de construction réel.
3. Le contexte fédéral français : calendrier, Mérite, règles.
4. La confiance : un joueur qui sait que NILS ne ment pas ne retourne pas vers un outil qui ment parfois.

**Le risque honnête** : les assistants généralistes auront de la mémoire et des outils. Si la seule différence est « NILS se souvient et lit des cartes », elle s'érodera. Ce qui restera est la boucle de progression (§7) et les données qu'elle produit.

### Ce que je propose
Se donner un test simple et visible : **le test du caddie**. Dix questions de golfeurs, posées à NILS et à un assistant généraliste, jugées à l'aveugle par Kris et un entraîneur. Ce n'est pas un protocole de qualification : c'est une démonstration et, si elle réussit, une preuve commerciale.

### Où je ne suis pas d'accord
Le dépôt investit beaucoup pour que NILS ne régresse pas par rapport à l'ancien moteur (non-régression, équivalence, ancien moteur conservé) [D, plan v3.2 §4, B1]. C'est de la prudence juste. Mais l'objectif « ne pas faire moins bien qu'avant » ne produit pas de différenciation. Il faut un objectif positif à côté.

---

## 5. Les expériences qui démontreraient la différence dès l'Alpha

### Ce que je comprends de votre vision
L'Alpha A1 est interne : Kris et des comptes de test, en recette. Il inclut le conducteur v0.4, la qualification JEV, R4 et AIG, la continuité conversationnelle, `data`, `debrief` en lecture, `eos` sur fiches fermées, `memoire` en lecture ; il exclut `calendrier`, `recherche`, `merite`, `regles`, `conseil` et `progression` [D, plan v3.2 §4, 28/11 ; D-049 A4, A5]. Son critère est la tenue des seuils du contrat commun [D, idem].

### Ce que je crois
Le périmètre de l'Alpha est étonnamment bon pour démontrer la différence : il contient exactement la mémoire, la lecture des données du joueur, le débrief et le savoir EOS. Ce qui manque, c'est de décider que l'Alpha **doit être vu**, et pas seulement qualifié.

Ce que l'audit du 22/11 dit des conversations réelles me sert de cahier des charges : sur douze conversations réelles, six cassent parce qu'un moteur ignore ce qui a été dit ou décidé ailleurs (un index donné puis oublié, une question reposée trois fois, une décision du joueur ignorée) [D, `ARCHITECTURE_conversation_commune_v1` §2, 22/11]. La meilleure démonstration est donc de **faire disparaître ces six défauts devant Kris**.

### Ce que je propose : cinq scènes, jouables avec le périmètre A1
1. **« Il se souvient »** : le joueur donne son objectif d'index lors d'une première conversation. Dans une seconde, plus tard, NILS ne le redemande pas, s'en sert, et dit d'où il le tient (« tu me l'as dit le… »). Mémoire, continuité.
2. **« Il ne triche pas »** : on pose une question dont NILS n'a pas la réponse (un chiffre qu'il ne possède pas, une règle hors de son corpus). Il dit précisément ce qui lui manque. La même question à un assistant généraliste donne une réponse assurée. Discipline de vérité.
3. **« Il lit mes cartes »** : « Où est-ce que je perds des coups ? » Une réponse chiffrée issue des cartes du compte de test, puis la cause probable, puis un exercice tiré des fiches EOS fermées. Constat, cause, exercice.
4. **« Il tient le fil »** : le joueur passe du putting à une question de règle de bunker et revient au putting en disant « donc pour le dosage ? ». NILS retrouve le fil, ne repose aucune question déjà répondue. Continuité réelle, la faiblesse n°1 observée.
5. **« Je vois et je corrige ce qu'il sait de moi »** : le joueur affiche son carnet, conteste une ligne, et elle disparaît. Transparence, confiance.

Chaque scène se joue en moins de dix minutes sur un compte de test, avec des cartes synthétiques. Kris la juge d'un coup d'œil : l'écart est-il visible ? Cela ne demande aucun protocole supplémentaire. Cela demande de **choisir ces cinq scènes comme ce que l'Alpha doit montrer**, en plus des seuils.

**Une démonstration en plus, à faible coût** : rejouer une vingtaine de conversations réelles anonymisées sur l'ancien et le nouveau moteur, et les faire lire à l'aveugle. Le banc conversationnel prévu pour la qualification peut servir [D, plan directeur v2.1 §4]. Je ne l'invente pas : je propose de lire ses résultats comme une démonstration, pas seulement comme un seuil.

### Où je ne suis pas d'accord
L'Alpha répond à la question « le moteur tient-il son contrat ? ». Il devrait aussi répondre à « Kris sent-il la différence ? ». Si les cinq scènes ne sont pas convaincantes en recette, ce n'est pas un problème de contrat : c'est un problème de produit, et il vaut mieux l'apprendre à l'Alpha qu'en bêta.

Point de vigilance : `memoire` en lecture dépend de la résolution de l'écart E-2 du contrat v0.4 [D, D-046]. Si E-2 n'est pas résolu, les scènes 1 et 5 perdent leur support. C'est une raison produit de plus de ne pas laisser cette dépendance traîner.

---

## 6. Forces, faiblesses et dimensions insuffisamment exploitées

### Ce que je comprends de votre vision
Le produit actuel est le chat de production : orchestrateur v2.9.56, agent v1.9.79, conseil de jeu v0.23.6b, Règles v1.2, Compagnon en héritage [D, `LEGACY_RAPPORT_SYNTHESE_ET_RECOMMANDATIONS_v1`, 28/11]. Il fonctionne, mais l'architecture est jugée trop enchevêtrée : l'agent est « déjà un second monolithe » [D, architecture modulaire §0].

### Forces
- **La discipline de vérité est réelle et déjà codée** (voir §4). Peu de produits d'IA conversationnelle ont ça.
- **La couche métier est déterministe et solide** : les compétences existent, au mauvais endroit mais sous forme de fonctions testées [D, architecture modulaire §0 point 2].
- **La lucidité sur ses défauts** : l'audit des douze conversations est honnête et précis. C'est rare et précieux.
- **La conception de la mémoire** : une source pour chaque ligne, jamais une hypothèse écrite comme un fait, le joueur qui voit et corrige son carnet, aucune donnée de santé [D, Mnémo §2]. C'est une conception éthique solide et un argument de confiance.
- **Le savoir EOS structuré** (graphe, exercices) [D, 224 nœuds, 83 exercices, 22/11].

### Faiblesses
1. **Usage réel très faible, ou mal connu.** Sur 30 jours au 22/11, environ 570 tours de joueurs hors compte de test, dont deux tiers de boutons, et de l'ordre de 120 tours de réponse libre sur 18 joueurs [D, `ARCHITECTURE_MODULAIRE_NILS_v1_1` §2.4]. Je dois être prudent : ces chiffres datent du 22/11 et je n'ai pas les rapports de Maât [I]. Mais s'ils sont représentatifs, on conçoit une plateforme pour un usage qu'on n'a pas encore prouvé.
2. **Les joueurs utilisent surtout les boutons.** L'analyse en boutons a fait plus de tours que la réponse libre [D, idem]. Cela suggère que le produit, dans l'esprit des joueurs, est « mes stats et mes cartes » plus que « un compagnon qui discute ». Je ne tranche pas, je signale : la conversation est-elle la valeur, ou la colle entre des cartes bien faites ?
3. **La continuité est cassée** : six conversations sur douze [D, audit conversation commune]. C'est la première raison de la refonte, et elle est bien comprise.
4. **La latence** : 9 à 20 secondes sur le texte libre [D, §2.4]. Un joueur sur un parking de club à la sortie d'une carte n'attend pas vingt secondes.
5. **Le NPE n'existe pas**, donc la promesse « je t'aide à progresser » n'est pas servie aujourd'hui [D, §2.3]. C'est la faiblesse produit la plus importante.
6. **Aucune mesure de bénéfice.** Maât mesure la qualité conversationnelle, pas l'effet [H, rapports non lus].
7. **Un NILS solitaire et réactif.** Il ne parle que quand on l'interroge, et le golf est un sport social.

### Dimensions insuffisamment exploitées
- **Les cartes, hors boutons.** Les 72 fonctions de données sont surtout touchées par des boutons. Elles pourraient nourrir des constats spontanés pertinents (« depuis trois cartes, ton jeu court se dégrade »), à condition d'être justes et rares.
- **Le calendrier comme déclencheur.** Il est traité comme une compétence de réponse (7 tours hors test sur 4 joueurs en 30 jours [D, §2.4]). Il devrait être le point de départ de la boucle d'engagement : la compétition à venir est le moment où le joueur a le plus envie de conseil.
- **Le Mérite**, qui est un vrai atout fédéral et social, est quasi inutilisé : 4 tours hors test, un joueur [D, §2.4]. Deux lectures possibles : il ne sert à rien, ou il n'est pas découvrable. Je pense la seconde plus probable mais c'est [H].
- **La nuit de Mnémo** : un travail de consolidation chaque nuit [D, Mnémo §4] qui ne produit rien de visible. C'est la seule chose que NILS fait quand le joueur n'est pas là.
- **La dimension sociale et club** : interclubs, partenaires de jeu, entraîneur du club. L'application est une Fanzone, le chat est individuel.
- **Les données agrégées** : repères par index, par tranche [D, `chat_repere_*`, `reperes_externes`]. À petite échelle, mais le début d'une intelligence collective.

### Où je ne suis pas d'accord
Le plan place la reconnexion des compétences existantes (P4) avant l'intelligence personnelle et golfique (P5, P6) [D, plan v3.2 §3]. Pour l'ingénierie du conducteur, j'ai confirmé cet ordre dans ATLAS-E01, et je le maintiens sur ce terrain. Mais vue produit, la hiérarchie de valeur est l'inverse : ce que les joueurs utilisent peu (Mérite, Calendrier, Recherche) passe avant ce qui différencie (mémoire, progression, conseil). Je ne propose pas de changer l'ordre technique. Je propose que **chaque compétence entre en B1 pour un usage précis**, pas par complétude. Le calendrier y gagne sa place comme déclencheur de la boucle (§7). Le Mérite devrait la gagner par une raison d'usage, qui n'est pas écrite aujourd'hui.

---

## 7. Des innovations auxquelles vous n'avez peut-être pas pensé

Ce sont mes propositions. Aucune n'est dans les documents que j'ai lus, sauf mention. Chacune est [H] : je n'ai vérifié ni la demande des joueurs, ni la faisabilité.

### 7.1 La boucle « avant, pendant, après »
Autour d'une compétition inscrite, NILS accompagne trois moments :
- **Avant** (calendrier, parcours, cartes passées, carnet) : trois intentions pour le jour J, pas dix conseils. Message court, proposé une seule fois, avec accord.
- **Après** (la carte saisie) : un débrief de quelques lignes qui compare à ce qui était visé.
- **Ensuite** : ce que NILS en retient, visible dans le carnet, qui servira à la préparation suivante.

C'est l'intelligence combinée, en petit et en vrai : calendrier, DATA, EOS, Débrief, Mnémo. Le prototype P1 « Ma prochaine compétition » est déjà prévu dans le plan directeur [D, plan directeur v2.1 §0 D8] ; ma proposition est de **fermer la boucle** (après, puis retenir) et d'en faire le fil rouge, pas un prototype isolé.

### 7.2 L'efficacité du conseil, mesurée
NILS propose un exercice pour un défaut constaté. Quelques cartes plus tard, il regarde si le défaut recule. Il peut alors dire : « les approches courtes se sont améliorées depuis l'exercice, bravo » ou « rien n'a bougé, changeons d'approche ». C'est la partie « il te fait avancer » de la promesse, rendue vérifiable.

Intérêt stratégique majeur : cette boucle produit, de façon agrégée, un savoir que personne d'autre n'a : **quels exercices fonctionnent pour quels profils de joueurs français**. C'est une donnée propriétaire, qui se renforce avec l'usage, et qui nourrit ensuite le graphe EOS. C'est, à mon avis, le véritable avantage compétitif à long terme. Volume actuel faible (§6) : à traiter comme une hypothèse à faire mûrir.

### 7.3 La provenance visible
Montrer au joueur pourquoi NILS lui dit quelque chose : « constaté sur tes 12 dernières cartes », « tu me l'as dit le 3 novembre », « conseil de la fiche EOS putting ». Ce que Mnémo fait en interne (source pour chaque ligne) devient un élément d'interface. Cela transforme la discipline de vérité en preuve que le joueur voit, donc en différenciation face aux assistants généralistes.

### 7.4 Le passage de relais à l'entraîneur du club
Un golfeur amateur qui progresse passe souvent par un professeur. NILS peut préparer pour lui une fiche (« voici ce que mes cartes montrent, voici ce que j'ai essayé ») et recevoir en retour ses prescriptions, qui entrent dans le carnet comme prescriptions intouchables. Le contrat CC-1 prévoit déjà un champ `prescriptions` intouchables [D, plan directeur v2.1 §0 D5] : l'idée est de lui donner un auteur humain. NILS ne remplace pas l'entraîneur, il le rend plus efficace et lui amène des clients. C'est aussi un canal de distribution : les clubs. [H, demande des entraîneurs non vérifiée]

### 7.5 Une proactivité rare et choisie
NILS ne parle que quand on l'interroge. Une seule initiative bien choisie, avec accord explicite (par exemple la préparation de la compétition de samedi, deux jours avant), vaut plus que dix notifications. Mnémo travaille déjà la nuit : il peut détecter qu'un moment utile arrive. Condition : fréquence très basse, désactivable en un geste. Risque : la proactivité mal dosée tue la confiance plus vite que le silence.

### 7.6 Le test du caddie comme preuve publique
Voir §4 : dix questions, deux réponses côte à côte, jugées à l'aveugle. À terme, c'est aussi l'argument de communication le plus simple pour NILS.

### 7.7 Une intelligence collective, à petite échelle
« Les joueurs d'index proche du tien qui ont gagné deux coups l'ont fait en travaillant surtout… » L'outillage de repères existe. À 18 joueurs actifs, c'est de la statistique de café du commerce. À prévoir comme horizon, pas comme chantier (§8). Prudence forte sur les mineurs et la confidentialité : agrégats seulement, seuils minimaux de cohorte.

---

## 8. Ma vision à moyen et long terme

Je ne donne pas de durées : aucune n'est fondée. Je donne trois horizons dans l'ordre.

**Horizon 1 : le compagnon qui se souvient et ne ment pas.**
Le moteur reconstruit montre cinq scènes convaincantes. Les joueurs de la bêta privée reviennent. On sait mesurer le retour des joueurs et ce qu'ils utilisent. Condition de réussite : les gens reviennent, et pas seulement « ça marche ». C'est l'Alpha puis B1.

**Horizon 2 : l'entraîneur.**
La boucle de progression est en place : objectif, plan, suivi par événements, mesure de l'effet des conseils. NILS peut dire à un joueur, preuves à l'appui, s'il avance. L'entraîneur du club entre dans le circuit. C'est P5, P6, puis B2, mais avec la boucle « avant, pendant, après » servant de ligne directrice dès le début.

**Horizon 3 : la plateforme de la progression du golfeur amateur.**
Le système sait quels exercices fonctionnent pour qui. Les clubs, les entraîneurs et peut-être les structures fédérales l'utilisent comme outil. Ajouter une compétence ne coûte presque rien : c'est ce que l'étude P3 sur le coût d'ajout d'une compétence cherche à établir [D, plan v3.2 §3]. À ce stade, le moteur est un levier, pas un projet.

**Ce qui pourrait me faire changer d'avis** :
- Si les joueurs réels n'utilisent que des boutons et ne reviennent pas pour converser, l'ambition devient une très bonne carte de stats augmentée. C'est un produit honorable, mais pas celui-ci.
- Si les assistants généralistes obtiennent un accès simple aux cartes de score des joueurs (par exemple par un standard d'export fédéral), l'avantage « mes données » s'amenuise, et il ne reste que la boucle de progression.
- Si l'effet des conseils ne peut pas être mesuré proprement avec le volume disponible, la promesse « il te fait avancer » restera déclarative.

---

## 9. Où je ne suis pas d'accord avec l'orientation actuelle (synthèse)

1. **La vision de produit n'est écrite nulle part.** C'est un risque : un programme qui ne sait pas dire pourquoi il existe optimise ce qu'il sait mesurer, la conformité du moteur.
2. **L'Alpha est jugé sur un contrat, pas sur une valeur perçue.** Ajouter cinq scènes à montrer (§5).
3. **L'intelligence combinée est rangée à la fin.** Elle est le produit. Une boucle minimale « avant, pendant, après » dès l'Alpha ou B1 (§7.1).
4. **L'ordre de valeur est inversé par rapport à l'usage observé.** Mérite, Calendrier et Recherche passent avant mémoire, conseil et progression, alors qu'ils sont les moins utilisés [D, 22/11]. L'ordre technique est défendable ; la justification produit de chaque compétence en B1 ne l'est pas encore.
5. **Aucune mesure de bénéfice pour le joueur.** Sans elle, la promesse « il te fait avancer » ne peut ni se démontrer ni se corriger.
6. **La conversation est tenue pour l'interface unique.** Les usages observés montrent que les joueurs se servent surtout de cartes et de boutons. Il faut décider explicitement si NILS est « un chat » ou « des cartes et un chat qui les relie ».
7. **Un NILS exclusivement réactif et individuel.** Ni proactivité choisie, ni dimension club ou entraîneur.

Ce que j'approuve sans réserve : la séparation « le modèle comprend, le code borne », la discipline de vérité, la conception du carnet (source par ligne, visible, corrigeable), et l'honnêteté de l'audit conversationnel.

---

## 10. Limites de cette réflexion

- **Usage réel** : je n'ai pas lu les rapports de Maât. Mes chiffres d'usage viennent de l'audit du 22/11, avec trafic mêlant joueurs réels, bancs et essais. Ils sont indicatifs [D].
- **Marché et concurrents** : aucune étude, aucune recherche externe. Mes affirmations sur les applications de golf et les assistants généralistes sont des connaissances générales [H].
- **Produit actuel** : je n'ai vu ni la Fanzone, ni une conversation en direct. Je le connais par les documents de LEGACY et de NILS SHARED, dont la plupart datent du 16 au 28/11.
- **Faisabilité** : je ne me suis pas prononcé sur la faisabilité technique des idées du §7. Elle relève de consultations.
- **Données personnelles** : aucune rencontrée dans les documents lus pour cette étude. Les conversations réelles de l'audit y sont désignées par des codes ; je n'en ai repris aucun.
- **Skill** : `atlas-product-innovation` chargé. Sa méthode (besoin, problème derrière l'idée, challenge, élargissement, proposition, valeur) a structuré chaque partie. Je n'ai pas produit les sections « Première version » et « Valeur » au format de l'étude de fonctionnalité, la demande étant une réflexion et pas une fonctionnalité. J'ai gardé l'exigence du Skill d'écrire au moins une objection que Kris n'avait pas formulée : ici, l'inversion entre usage observé et ordre des compétences (§6), et le risque d'érosion de l'avantage « mes données » (§8).
- **Aucune écriture hors de ce dossier. Aucun accès refusé. Aucun Skill trouvé dans G: utilisé.**

---

## 11. Consultations qui seraient utiles (non lancées)

Toutes sont à confier par ZEUS, si Kris le décide.

1. **Maât** : que demandent vraiment les joueurs en texte libre, qui revient, qui ne revient pas, quelle part de boutons et de conversation, quel taux de reprise d'un sujet. Sans cela, mes conclusions sur la valeur restent fragiles. C'est la consultation la plus utile.
2. **Kris lui-même** : quel joueur vise-t-il en premier (compétiteur de club, joueur du dimanche, joueur qui reprend) ; y a-t-il une place pour l'entraîneur du club ; la Fanzone est-elle d'abord une application de stats, de communauté ou de coaching. Ce sont des choix de produit, que seul Kris peut faire.
3. **Une expertise golf et pédagogie** (EOS) : la chaîne constat, cause, exercice est-elle réellement soutenue par le graphe, et un entraîneur la validerait-il ? Sans cela, la scène 3 de l'Alpha est une hypothèse.
4. **QUALYS** : comment lire le banc conversationnel comme une démonstration (scènes, comparaison à l'aveugle) sans créer un nouveau protocole, et comment définir proprement « le défaut recule après un conseil » pour le §7.2.
5. **SECURITY** : conditions de la proactivité (consentement, mineurs), du carnet visible, des cohortes agrégées, et d'un éventuel partage avec un entraîneur.
6. **ATHÉNA** : une version minimale de la boucle « avant, pendant, après » est-elle compatible avec le contrat commun v2 et la trajectoire de l'Alpha, ou exige-t-elle un avenant ? Et que coûte l'ajout d'une compétence (étude P3) ?
7. **DEVOS** : la latence de 9 à 20 secondes sur le texte libre est-elle réductible, et dans quelles conditions ?

---

## 12. État et prochaine action

**Statut** : réflexion livrée, une passe. Aucune consultation lancée, aucune écriture hors de `etudes/ATLAS-E02/`.
**Prochaine action proposée** : Kris lit et répond, en particulier sur son joueur cible, la promesse en une phrase et les cinq scènes de l'Alpha. ZEUS décide s'il lance la consultation Maât (n°1), qui conditionne la solidité du reste.
**Je rouvre cette étude** si Kris veut transformer l'un des sept §7 en proposition fonctionnelle (mode Étude suivant), ou si les rapports de Maât contredisent mes chiffres d'usage.
