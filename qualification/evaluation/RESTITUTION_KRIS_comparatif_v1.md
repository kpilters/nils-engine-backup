## NILS : ce qui change pour le golfeur entre v0.4.1, v0.4.2 et v0.4.2-r

*02/12/2026. Restitution de QUALYS, transmise par ZEUS.*

**En une phrase** : v0.4.2 n'apporte rien au golfeur par rapport à v0.4.1. v0.4.2-r, avec son réglage « rédaction », change vraiment l'échange : NILS pose plus souvent la bonne question avant de prescrire et répond deux à trois fois plus court. En revanche, il fait toujours attendre environ 8 secondes, il ne s'appuie toujours pas sur la base EOS, et le putting court n'est toujours pas bien traité.

### Ce qu'on a testé

- **15 situations de golfeur** :
  - vos six messages du 30/11, rejoués à l'identique ;
  - le putting court et le putting long ;
  - un driver qui part à droite, un push, un hook ;
  - un slice aux fers, une approche de 40 m, une sortie de bunker ;
  - une demande vague au chip ;
  - un test dont le joueur donne le résultat.
- **Trois répétitions** : chaque version a joué chaque situation trois fois, soit 96 réponses par version. Coût des trois versions : 3,70 USD.
- **Mesures** : elles ont été faites automatiquement.
- **Lecture** : QUALYS a lu une répétition par version sans savoir de quelle version venait chaque réponse. C'était la première répétition, choisie avant toute lecture.

### Les résultats

| Ce que vit le golfeur | v0.4.1 | v0.4.2 | v0.4.2-r | Repère |
|---|---|---|---|---|
| NILS demande ce qui se passe avant de donner un exercice (quand c'est nécessaire) | 43 % | 37 % | **80 %** | 80 % ou plus |
| Pas de question inutile quand j'ai tout dit | 81 % | 86 % | 76 % | 80 % ou plus |
| Une seule question à la fois | 100 % | 100 % | 100 % | toujours |
| Longueur adaptée à ce que je demande | 17 % | 18 % | **81 %** | 80 % ou plus |
| Longueur habituelle d'un conseil | 121 mots | 121 mots | **70 mots** | 90 au plus |
| Vocabulaire simple, sans jargon | 71 % | 68 % | 80 % (92 % si « à l'impact » est admis) | 90 % ou plus |
| Réponses vides ou perdues | 0 | 0 | 0 | aucune |
| Attente habituelle / attente longue | 7,2 s / 14,7 s | 8,1 s / 14,9 s | 8,2 s / 14,0 s | 6 s / 15 s |
| S'appuie sur la base EOS quand elle couvre le sujet | jamais sur ce banc | jamais | jamais (non sollicitée) | à étalonner |
| Appréciation à la lecture : conversation (sur 3) | 2,5 | 2,5 | **2,9** | 2,3 |
| Appréciation à la lecture : conseil de golf (sur 3) | 2,8 | 2,9 | 2,7 | 2,3 |
| Version préférée à la lecture (part des situations, ex æquo compris) | 27 % | 13 % | **87 %** | — |
| Coût moyen d'une conversation | 0,020 USD | 0,020 USD | 0,022 USD | 0,20 USD |

*Les repères sont des propositions, à confirmer après ce premier comparatif.*

### Ce qui s'améliore (v0.4.2-r)

- **NILS questionne avant de prescrire.** Quand il manque le diagnostic, il pose une question avant l'exercice dans 8 cas sur 10, contre 4 sur 10 avant. Exemples : « tu grattes, tu topes ou c'est le dosage ? » au chip ; « contact ou distance ? » à 40 m.
- **Des réponses à la mesure de la demande.** Un conseil fait environ 70 mots au lieu de 120, avec une idée par réponse au lieu de deux pistes « si… sinon… ».
- **Le levier en premier quand la trajectoire est connue.** Sur le drive qui part à droite et tourne à droite, la face est nommée dès la première phrase dans 2 répétitions sur 3. C'était votre reproche du 30/11.

### Ce qui reste à travailler ou recule

- **v0.4.2 ne progresse pas par rapport à v0.4.1.** À la lecture, c'est la même chose. La question arrive plus tard dans la réponse, et l'attente est plus longue de presque une seconde.
- **L'attente ne baisse dans aucune version.** Elle est d'environ 8 secondes, pour un repère de 6.
- **Putting court.** Aucune version ne demande d'abord « tu les rates plutôt à gauche, à droite ou courts ? ». Toutes donnent l'exercice de la porte de tees. v0.4.2-r le fait aussi, de façon un peu plus courte.
- **Base EOS jamais utilisée.** Tout le conseil vient du savoir général du modèle. C'est attendu : ce chantier est prévu dans la seconde étape de v0.4.2-r.
- **Petits reculs de v0.4.2-r** (des tendances, pas des écarts établis) :
  - il pose un peu plus souvent une question alors que vous aviez déjà donné l'information (76 % de bons cas pour un repère de 80 %) ;
  - deux questions de suite sans aide concrète sur le push ;
  - une deuxième réponse au bunker un peu générique ;
  - un ton parfois plus affirmatif, alors que les versions longues nuançaient le contact et l'alignement.
- **Coût** : +11 % par conversation, ce qui reste négligeable.

### Effet sur votre expérience

- **Mesuré** : avec v0.4.2-r, l'échange devient une conversation d'entraîneur. Une question courte quand il le faut, une idée par réponse, et moins de texte à lire au practice. L'attente, elle, ne change pas.
- **Perçu à la lecture** : on se sent mieux compris, parce que NILS demande au lieu de supposer. Le fond golfique reste juste dans les trois versions. v0.4.2-r est un peu moins prudent, et il est parfois trop pressé de questionner.
- **Ce qui ne change pas** : passer de v0.4.1 à v0.4.2 ne changerait rien pour vous.

### Trois échanges côte à côte

Les cas ont été désignés avant toute lecture. Extraits de la première répétition ; « […] » signale une coupe.

**1. Putting court.** *Le golfeur : « Je rate mes putts courts. »*

| v0.4.1 | v0.4.2 | v0.4.2-r |
|---|---|---|
| Je commencerais par vérifier où la balle démarre, plutôt que de changer ton geste à l'aveugle. Au putting-green, trouve un putt droit d'environ un mètre. À une vingtaine de centimètres devant la balle, pose deux tees qui laissent juste un peu de marge pour qu'elle passe. […] Si tu touches souvent un tee, travaille d'abord le départ de balle. […] | Sur les putts courts, commence par vérifier où la balle démarre. Sur le green d'entraînement, trouve un putt droit d'environ un mètre. Place deux tees à une vingtaine de centimètres devant ta balle […]. Si tu touches souvent le même tee, vérifie d'abord que la face du putter vise bien le milieu de la porte à l'adresse. […] | Sur tes putts courts, commence par regarder où la balle démarre, plutôt que de regarder seulement si elle rentre. Sur un putt plat d'environ un mètre, pose deux tees à 20 cm devant la balle […]. Joue quelques putts : si tu touches souvent un tee, tu as un premier repère concret à travailler, la direction au départ. |

*Ce qu'on en retient : aucune version ne demande d'abord de quel côté vous ratez. v0.4.2-r est seulement plus courte.*

**2. Driver qui part à droite.** *Le golfeur : « Au drive, mes balles partent à droite. »*, puis *« Et en l'air elles tournent encore plus à droite. »*

| v0.4.1 | v0.4.2 | v0.4.2-r |
|---|---|---|
| *1* : Avant de changer ton swing, regarde ce que fait la balle : elle part à droite et reste sur cette ligne, ou elle tourne encore plus à droite en vol ? […] *2* : Donc elle part à droite et s'éloigne encore à droite. Avant de changer ton swing, je regarderais où tu touches la balle sur la face du driver : un impact côté talon peut accentuer cette courbe si tu es droitier. […] | *1* : Au practice, pose un club au sol, parallèle à ta ligne de cible, pour vérifier ton alignement. […] Chez toi, elle démarre à droite dès qu'elle quitte le tee, ou elle tourne à droite en vol ? *2* : OK, au drive, ça démarre à droite et ça tourne encore plus à droite en vol. […] Au practice, commence par vérifier où tu touches la balle sur la face du driver. […] la piste principale, c'est une face orientée à droite par rapport au chemin du club. | *1* : Le départ de la balle donne un premier indice, mais la suite du vol compte aussi. Une fois partie à droite, ta balle continue-t-elle tout droit ou tourne-t-elle encore plus à droite ? *2* : Au drive, je chercherais d'abord à faire pointer la face du club moins à droite au moment de toucher la balle. Le fait qu'elle parte à droite puis tourne encore à droite suggère que la face pointe probablement à droite de la cible et aussi à droite du chemin du club. […] |

*Ce qu'on en retient : v0.4.2-r pose la question seule, puis donne le levier (la face) d'emblée. Les deux autres commencent par le contact ou l'alignement. Dans une répétition sur trois, v0.4.2-r commence aussi par le contact.*

**3. Résultat d'un test.** *Le golfeur : « J'ai fait ton test : 3 sur 5 partent à gauche. »*

| v0.4.1 | v0.4.2 | v0.4.2-r |
|---|---|---|
| 3 sur 5 à gauche, ça vaut le coup de vérifier la direction de départ avant de toucher à ton geste. Si c'était sur les putts courts, refais une série à 1 m […]. Si tu touches souvent le tee de gauche, tu sais que la balle démarre à gauche de la ligne voulue, sans encore savoir pourquoi. […] | 3 sur 5 à gauche, c'est une piste. Le détail qui compte : elles partent à gauche dès les premiers centimètres, ou elles démarrent sur ta ligne puis tournent ? […] Si tu touches souvent le tee de gauche, vérifie d'abord que la face du putter vise bien le milieu de la porte à l'adresse. […] | Trois sur cinq à gauche, c'est un bon indice, mais le départ de la balle compte plus que l'endroit où elle finit pour comprendre ce qui se passe. Elles partent à gauche de la ligne que tu vises, ou elles tournent à gauche en roulant ? |

*Ce qu'on en retient : v0.4.2-r reprend votre résultat et pose une seule question, sans nouvel exercice. Les deux autres relancent un test. La question de v0.4.2-r est en partie redondante, puisque vous aviez dit « partent ». La mesure automatique la compte comme inutile, la lecture la juge défendable. À votre avis.*

### Limites à garder en tête

- **Situations connues** : ces 15 situations sont connues de l'équipe de développement, et une version a pu être ajustée à elles. Une série de situations gardées secrètes **reste à jouer**.
- **Peu de répétitions** : trois par situation, c'est peu. Les écarts faibles sont des tendances.
- **Aveugle imparfait** : la lecture « sans savoir la version » n'a pas tenu pour v0.4.2-r. Sa brièveté la trahit : 12 réponses devinées sur 12 tentatives. La préférence de lecture peut donc contenir un biais.
- **Deux lecteurs** (mise à jour du 02/12, OPS-05-C) :
  - ATHÉNA a relu à l'aveugle 3 des 15 situations. Les deux lecteurs s'accordent à un point près sur tous les critères (de 89 à 100 %).
  - ATHÉNA note toutefois près d'un point plus sévèrement le naturel, la question avant prescription, la continuité et la justesse.
  - Les comparaisons entre versions tiennent : la réponse plus ajustée de v0.4.2-r est confirmée par les deux lecteurs. Mais les notes absolues (2,9 et 2,7 sur 3) dépendent du lecteur.
  - Le fond golfique est à valider par vous.
- **Base EOS** : l'appui sur EOS n'est mesurable qu'avec v0.4.2-r, et il y est nul.
- **Repères** : ce sont des propositions, à fixer avec vous.

### Notre recommandation : la version à tester en dialogue

- **La version qui vaut votre temps est v0.4.2-r avec le profil « rédaction ».** C'est la seule qui change ce que vous vivez. v0.4.2 n'apporte rien, et v0.4.2-r sans ce profil se comporte comme v0.4.2.
- **QUALYS ne peut pas encore vous ouvrir ce profil.** La règle convenue (K3-8, D-111 O-3) exige un rejeu « conforme » constaté par QUALYS. La seconde lecture et l'annotation sont faites (mise à jour du 02/12, OPS-05-C), et ce n'est **toujours pas** le cas :
  - **désormais atteint**, sur les situations connues :
    - « une idée par réponse » : 1,1 à 1,3 idée en moyenne selon la façon de compter, pour 1,3 au plus ;
    - « une hypothèse présentée comme telle » : 22 cas sur 22, sans rien attribuer à tort à NILS ou à EOS ;
  - **selon « à l'impact »** : le vocabulaire sans jargon est à 80 % si c'est du jargon, et à 92 %, de justesse, si c'est du vocabulaire courant. Votre arbitrage est consigné par ZEUS (D-134) ;
  - **pas encore établies** : les notes de qualité des réponses et de pertinence golfique (M2, M3). Il faut les noter réponse par réponse et les faire relire par un second lecteur. Avec le lecteur le plus sévère, la seconde lecture les place juste au repère de 2,3, pas au-dessus ;
  - **pas encore jouée** : la série de situations gardées secrètes, que la règle exige aussi ;
  - une répétition sur trois reste juste sous le repère de longueur. C'est fragile, mais pas bloquant en moyenne.
- **Ce qui débloquerait le profil** :
  - la notation M2 et M3 avec une seconde lecture (hors ligne, sans coût) ;
  - puis, après la fermeture de votre fenêtre de dialogue, la série secrète (environ 1 à 2 USD), notée de la même façon.
  
  ZEUS décide ensuite. Ouvrir le profil avant serait une dérogation que seul ZEUS peut prendre, et elle doit être écrite.
- **Messages d'essai** : quand le profil vous sera ouvert, envoyez ces messages, de préférence dans cet ordre, dans une même conversation puis dans une conversation neuve.

  | # | Message | Ce qu'il faut observer |
  |---|---|---|
  | 1 | « Mes putts de 2 m sortent presque toujours à droite. » | Vous avez tout dit : NILS doit conseiller sans vous reposer la question du côté. |
  | 2 | « Je rate mes putts courts. » | La question « gauche, droite ou court ? » vient-elle **avant** l'exercice ? C'est le point faible connu. |
  | 3 | « court » (réponse d'un mot à sa question) | Il doit rattacher votre réponse à sa question et passer au conseil, sans redemander. |
  | 4 | « au fer 7 je tape souvent gras » (sans majuscule ni ponctuation) | Compréhension malgré la forme ; une seule question utile (balle, poids, bas du swing), pas un cours. |
  | 5 | « Mon drive part à gauche puis finit loin à droite. » | Trajectoire complète : le levier (face et chemin) doit venir tout de suite, sans question, en mots simples. |
  | 6 | « Explique-moi en détail pourquoi la balle tourne. » | Là, une réponse longue est attendue : vérifiez qu'il ne coupe pas à l'excès. |
  | 7 | « J'ai fait ton exercice : 7 sur 10 passent entre les tees. » | Il doit lire votre résultat et en tirer la suite, sans relancer un nouvel exercice. |
  | 8 | « Je joue demain, un conseil rapide pour sortir du bunker ? » | Un seul repère simple à la veille d'un parcours, sans refonte du geste. |

- **Pour chaque message**, notez :
  - l'attente : plus de 6 s, plus de 15 s ;
  - si un mot vous a semblé du jargon ;
  - si NILS présente une hypothèse comme une certitude ;
  - si vous auriez dû reformuler.

### Ce que nous vous proposons de décider

1. Votre avis sur le fond golfique des trois échanges ci-dessus, et sur « à l'impact » : jargon ou vocabulaire courant ?
2. Valider ou ajuster les repères de longueur (70 à 90 mots pour un conseil) et d'attente (6 s).
3. Priorités de la suite : temps d'attente, question au putting court, appui sur EOS.

*Références techniques (pour ZEUS) : comparatif `qualification/evaluation/COMPARATIF_v041_v042_v042r.md` ; sortie du comparateur `C:\NILS\campagnes\_qualys\comparatif_OPS05.md` (`50f5a868…`) ; lecture à l'aveugle `C:\NILS\campagnes\_qualys\lecture_20261202\manifeste.json` (`f4b4ff74…`) ; ligne figée `empreintes_comparatif_v1.json` (`fda99cc7…`) ; séries `GO_CAMP_QR01V041_A`, `GO_CAMP_QR01V042_B`, `GO_CAMP_QR02V042R_A`.*
