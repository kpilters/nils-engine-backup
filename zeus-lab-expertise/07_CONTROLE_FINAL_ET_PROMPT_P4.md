# Note 07 — Contrôle du commit `5f8bd31` et prompt P4 consolidé

**Date :** 05/12/2026, 08h00.

## 1. Commit `5f8bd3173e58807ba46e27d012decc0be37bc4e3` : conforme
- Parent `a6d1091`. Cinq ajouts, tous identiques aux empreintes de 07h58.
- Restent hors commit : `.worktrees/` (5) et `.claude/` (29). Aucun dépôt distant.

## 2. Versions de retour arrière : confirmées
- Les sorties de publication de la session ZEUS (étapes 1254 et 1255, 01h08 locale) montrent la publication de RAC `5f59f1f8` et Calendrier `aebe1ed9`. Ces versions étaient encore actives au début des modifications du Lot 1.
- **Piège dans les fichiers `lot1_ref_20261205\`** : ils reflètent l'état relevé juste avant cette publication. Les nœuds de premier niveau correspondent à `5f59f1f8` / `aebe1ed9` (à utiliser). Les champs `activeVersionId` et le bloc `activeVersion` portent les anciennes versions `59bb53ad` / `1c5be831`. À signaler dans le manifeste lors d'un prochain commit.
- Retour arrière du Lot 1 : restaurer RAC et Calendrier **ensemble** (le circuit P2 les lie), de préférence par l'historique de versions n8n. Non éprouvé.

## 3. Reste à faire
Copie hors poste sur support protégé (le dépôt contient l'identifiant du compte pilote). `.claude/` et `zeus-lab\` n'en feraient pas partie avec un simple `git bundle` de `nils-engine`.

## 4. Prompt P4 consolidé

```text
L'enjeu central de P4 est la qualification et l'optimisation de l'intelligence conversationnelle transverse d'ENGINE.
ENGINE doit mobiliser la bonne expertise, en combiner plusieurs si nécessaire, n'en appeler aucune lorsque c'est inutile et rester honnête lorsqu'une expertise est indisponible.

Avant optimisation, je veux :
1. La cartographie des thèmes et expertises : sujets couverts, entrées, sorties et disponibilité réelle.
2. L'état de ce que JEV et le conducteur savent reconnaître et orchestrer, ainsi que leurs manques.
3. Un banc transverse couvrant expertise unique, combinaison, piège de vocabulaire, relance, changement de sujet, ambiguïté, absence de besoin d'expertise, indisponibilité, oubli et panne MNÉMO. Les expertises non raccordées seront simulées.
4. Une mesure de référence : bonne expertise mobilisée, appel inutile, appel manqué, honnêteté, pertinence des combinaisons, qualité rédactionnelle, latence du socle séparée de celle des compétences.

Carte des thèmes de départ, validée : mes cartes et performances ; Mérite ; Index ; Calendrier ; Règles ; secteurs du jeu (mise en jeu, attaque de green, petit jeu, putting) ; stratégie et mental ; progression dans la durée ; conversation libre.

La cartographie prend la forme d'un registre versionné, une fiche par thème : sujets, exemples, pièges, entrées, sorties, expertise, connaissances associées, combinaisons, disponibilité, conduite si indisponible, profondeur de raisonnement. Une mindmap lisible est générée à partir du registre et les cas du banc s'y rattachent. À ce stade le registre documente et teste, il ne pilote pas le conducteur. Indiquer l'état réel des travaux GraphData, sans les étendre.

Méthode : QUALYS fixe les attendus avant les essais. Grille indépendante du Calendrier, part déterministe notée par script ; banc, scripts, notes détaillées et clés de dévoilement versionnés. Référence mesurée avec 3 répétitions en aveugle pour connaître la variation normale.

L'optimisation ultérieure du raisonnement et du chemin d'exécution ne devra dégrader aucun de ces indicateurs au-delà de cette variation, sans aucun veto.

Préserve les acquis P1-P3, JEV et MNÉMO. Aucun raccordement de nouvelle compétence réelle ni refonte architecturale à ce stade. Aucune activation sur joueurs réels. Budget et durée annoncés avant lancement. Rappel : ne pas reconstruire ni republier Conducteur RAC ou Calendrier depuis les sources du dépôt (voir MANIFESTE_ECART_LOT1.md).

Privilégie les preuves opérationnelles et les livrables courts. Arrête-toi après la référence : aucune optimisation avant avis de ZEUS LAB EXPERTISE et accord de la maîtrise d'ouvrage.
```
