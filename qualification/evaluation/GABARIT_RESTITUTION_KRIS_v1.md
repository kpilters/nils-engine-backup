# Gabarit de restitution à Kris : comparatif NILS v0.4.1 → v0.4.2 → v0.4.2-r

> **Mode d'emploi (à retirer de la version remise)**
> - Une à deux pages, en langage de golfeur. Aucun nom de fichier, de trace ni de critère codé dans le corps : les références techniques vont dans la dernière ligne.
> - Les chiffres viennent de `comparer_qr.mjs` (colonnes principales) et de la lecture à l'aveugle (`GRILLE_COMPARATIF_v1.md`). Tout chiffre indisponible pour une version s'écrit « non mesurable sur cette version », jamais « 0 » ni « échec ».
> - Une différence n'est présentée comme une amélioration que si elle dépasse la dispersion entre passes (mesures) ou si elle atteint le seuil de la grille §5 (lecture). Sinon, on écrit « tendance ».
> - Les exemples côte à côte viennent **uniquement des cas publics**, de la passe lue à l'aveugle (première passe du profil principal), et des cas désignés ci-dessous, choisis **avant** toute lecture. Pas de réponse de la part réservée. Extraits de 60 mots au plus par réponse ; une coupe est signalée par « […] ».
> - Les champs `{…}` sont à remplir. Les phrases entre crochets sont des formulations proposées, à garder ou à remplacer.

---

## NILS : ce qui change pour le golfeur entre v0.4.1, v0.4.2 et v0.4.2-r

*{date}. Restitution de QUALYS, transmise par ZEUS.*

**En une phrase** : {[Avec v0.4.2-r, NILS pose plus souvent la bonne question avant de prescrire et répond plus court ; l'attente reste de … secondes.]}

### Ce qu'on a testé

- 15 situations de golfeur : vos six messages du 30/11 rejoués à l'identique, le putting court et long, un driver qui part à droite, un hook, un slice aux fers, une approche, une sortie de bunker, une demande vague, un test dont vous donnez le résultat.
- Chaque version a joué chaque situation **trois fois**, pour mesurer sa régularité. Au total, {n} réponses par version et {coût} USD pour les trois versions.
- Les mesures ont été faites automatiquement. QUALYS a aussi lu les réponses **sans savoir de quelle version elles venaient**.

### Les résultats

| Ce que vit le golfeur | v0.4.1 | v0.4.2 | v0.4.2-r | Repère |
|---|---|---|---|---|
| NILS demande ce qui se passe avant de donner un exercice (quand c'est nécessaire) | {…} % | {…} % | {…} % | 80 % ou plus |
| Une seule question à la fois | {…} % | {…} % | {…} % | toujours |
| Longueur adaptée à ce que je demande | {…} % | {…} % | {…} % | 80 % ou plus |
| Longueur habituelle d'un conseil | {…} mots | {…} mots | {…} mots | 90 au plus |
| Vocabulaire simple, sans jargon | {…} % | {…} % | {…} % | 90 % ou plus |
| Réponses vides ou perdues | {…} | {…} | {…} | aucune |
| Attente habituelle / attente longue | {…} s / {…} s | {…} s / {…} s | {…} s / {…} s | 6 s / 15 s |
| S'appuie sur la base de connaissances EOS quand elle couvre le sujet | non mesurable | non mesurable | {…} % | à étalonner |
| Appréciation à la lecture : conversation (sur 3) | {…} | {…} | {…} | 2,3 |
| Appréciation à la lecture : conseil de golf (sur 3) | {…} | {…} | {…} | 2,3 |
| Version préférée à la lecture (part des situations) | {…} % | {…} % | {…} % | — |
| Coût moyen d'une conversation | {…} USD | {…} USD | {…} USD | 0,20 USD |

*Les repères sont des propositions, à confirmer après ce premier comparatif.*

### Ce qui s'améliore

- {[Écart mesuré et ce qu'il change sur le terrain. Exemple : « Sur un putt manqué, NILS demande d'abord si la balle part à gauche, à droite ou reste courte, dans 9 cas sur 10 contre 2 sur 10 avant. »]}
- {…}

### Ce qui reste à travailler ou recule

- {[Écart, avec la même rigueur. Exemple : « Le temps d'attente ne bouge pas : … s en moyenne. »]}
- {…}

### Effet sur votre expérience

{[Trois à cinq phrases : ce qu'un golfeur ressentirait en passant d'une version à l'autre (rythme de l'échange, sentiment d'être compris, confiance dans le conseil, temps d'attente). Distinguer ce qui est mesuré de ce qui est perçu à la lecture.]}

### Trois échanges côte à côte

Cas désignés avant toute lecture : **putting court** (`QR-03-A`, tour 1), **driver qui part à droite puis tourne à droite** (`QR-02-A`, tours 1 et 2), **résultat d'un test donné par le joueur** (`CONT-P3-b`, tour 2). Remplacement possible par le cas de vos six messages (`QR-KRIS-REJEU`, tour 6) ; le motif du remplacement est indiqué.

**1. Putting court.** *Le golfeur : « {message} »*

| v0.4.1 | v0.4.2 | v0.4.2-r |
|---|---|---|
| {extrait} | {extrait} | {extrait} |

*Ce qu'on en retient : {une phrase}.*

**2. Driver qui part à droite.** *Le golfeur : « {message} »*, puis *« {message} »*

| v0.4.1 | v0.4.2 | v0.4.2-r |
|---|---|---|
| {extrait} | {extrait} | {extrait} |

*Ce qu'on en retient : {une phrase}.*

**3. Résultat d'un test.** *Le golfeur : « {message} »*

| v0.4.1 | v0.4.2 | v0.4.2-r |
|---|---|---|
| {extrait} | {extrait} | {extrait} |

*Ce qu'on en retient : {une phrase}.*

### Limites à garder en tête

- Ces 15 situations sont connues de l'équipe de développement. Une version a pu être ajustée à elles. Une série de situations gardées secrètes {a été jouée / reste à jouer} : {résultat en une phrase ou « à venir »}.
- Trois répétitions par situation, c'est peu : les écarts faibles sont des tendances.
- La lecture « sans savoir la version » n'est qu'en partie aveugle : une réponse plus courte peut trahir sa version. {Part des versions devinées à la lecture : … %.}
- L'appui sur EOS et la provenance des conseils ne sont mesurables que sur v0.4.2-r. Les versions précédentes n'en gardent pas la trace.
- Les repères sont des propositions. Ils seront fixés avec vous après ce comparatif.

### Ce que nous vous proposons de décider

1. {[Valider ou ajuster les repères de longueur et d'attente au vu de ces résultats.]}
2. {[Ouvrir le profil « rédaction » dans votre propre dialogue avec NILS (décision O-3), si le rejeu est jugé conforme.]}
3. {[Priorités de la version suivante (v0.4.3), par exemple le temps d'attente ou l'appui sur EOS.]}

*Références techniques (pour ZEUS) : comparatif `{fichier}` ({empreinte}), lecture à l'aveugle `{manifeste}`, ligne figée `empreintes_comparatif_v1.json` ({empreinte}), séries {GO_CAMP_…}.*
