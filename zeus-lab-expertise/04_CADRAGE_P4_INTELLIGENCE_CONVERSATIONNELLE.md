# Note 04 — Cadrage P4 : intelligence conversationnelle transverse

**Date :** 05/12/2026 · **Statut :** carte des thèmes validée par Kris comme point de départ ; message à transmettre à ZEUS par la maîtrise d'ouvrage.

## 1. Enjeu
ENGINE doit comprendre de quoi parle le golfeur, mobiliser la bonne expertise, puis répondre d'une seule voix. La profondeur de raisonnement et la vitesse viennent au service de ce choix.

## 2. Carte des thèmes (point de départ validé)
1. Mes cartes et performances
2. Mérite
3. Index
4. Calendrier
5. Règles
6. Secteurs du jeu : mise en jeu, attaque de green, petit jeu, putting
7. Stratégie et mental
8. Progression dans la durée
9. Conversation libre

Un thème n'est pas forcément un module : certains relèvent d'une expertise à appeler, d'autres de la connaissance ou du raisonnement. ZEUS le précisera pour chacun. La carte reste évolutive, sur décision de la maîtrise d'ouvrage.

## 3. Message à transmettre à ZEUS

```text
ZEUS, cadrage P4 : intelligence conversationnelle transverse d'ENGINE, indépendamment des compétences métier. Le Calendrier n'est qu'une compétence parmi d'autres.

ENJEU CENTRAL
ENGINE doit mobiliser la bonne expertise ou le bon thème, en combiner plusieurs si nécessaire, n'en appeler aucune quand c'est inutile, et rester honnête quand une expertise n'est pas disponible.

CARTE DES THÈMES (validée par la maîtrise d'ouvrage comme point de départ)
Mes cartes et performances ; Mérite ; Index ; Calendrier ; Règles ; secteurs du jeu (mise en jeu, attaque de green, petit jeu, putting) ; stratégie et mental ; progression dans la durée ; conversation libre.

PRÉALABLE
Clore le Lot 1 par le commit de mise à l'abri (local, sous contrôle de ZEUS LAB EXPERTISE).

ÉTAPE 1 : AVANT TOUTE OPTIMISATION, avec QUALYS
1. Pour chaque thème : sujets couverts, informations nécessaires, résultat rendu, disponibilité actuelle, délai. Dire s'il s'agit d'une expertise à appeler, d'une connaissance ou de raisonnement.
2. État réel de ce que JEV et le conducteur savent déjà reconnaître, et les manques.
3. Banc transverse : expertise unique, combinaison, piège de vocabulaire, relance elliptique, changement de sujet, ambiguïté, aucune expertise, expertise indisponible, oubli, panne MNÉMO. Les expertises non branchées sont simulées.
4. Grille indépendante du Calendrier, part déterministe notée par script. Scripts, bancs et clés de dévoilement versionnés.
5. Mesure de référence : bonne expertise mobilisée, appel inutile, appel manqué, réponse honnête en cas d'indisponibilité ; temps du socle et temps des compétences séparés.
Remettre la référence pour avis avant l'étape 2.

ÉTAPE 2 : OPTIMISATION
Adapter la profondeur du raisonnement et le chemin d'exécution à la complexité de chaque échange, en trois niveaux au plus. Réutiliser les signaux existants sans modifier JEV. En cas de doute, choisir le niveau supérieur. Tracer le niveau choisi et son motif. Chaque changement est réversible et mesuré isolément.

ACCEPTATION
Comparaison en aveugle avant/après sur les mêmes entrées, 3 répétitions. Aucun veto. Aucune dégradation des quatre mesures de choix d'expertise, ni de la compréhension, de la continuité et du raisonnement au-delà de la variation observée sur la référence. Gain de latence médiane publié par niveau.

CONTRAINTES
Préserver JEV, MNÉMO et les acquis P1-P3 (le circuit court Calendrier reste corrigeable). Pas de refonte. Pas d'activation sur joueurs réels. Budget et durée annoncés avant lancement. La modularité et l'enrichissement golfique attendent la qualification QUALYS.
```

## 4. Contrôles de ZEUS LAB EXPERTISE
- **Étape 1 :** couverture du banc par thème et par situation ; grille réellement indépendante du Calendrier ; référence rejouable.
- **Étape 2 :** recalcul des notes, quatre mesures de choix d'expertise, versions publiées et retour arrière.

## 5. Cibles indicatives (non incluses dans le message)
En solo : réponse simple vers 4 s, réponse approfondie en 8 s au plus. À confirmer après la mesure de référence.

## 6. Suite
La fiche commune par expertise (étape 1, point 1) servira de base au chantier modularité.
