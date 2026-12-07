# Note 13 — Contrôle de P4.1 bis et conditions du GO P4.2

**Date :** 05/12/2026, 10h20 · **Sources (lecture seule) :** commit `7720980`, banc et rapport, traces et journal d'appels de la session ZEUS, exports post-Lot 1. Aucun appel.

## Verdict
P4.1 bis **acceptable comme référence pour les défauts**, avec réserves. GO P4.2 sous conditions.

## Vérifié
- Commit `7720980` : parent `5f8bd31`, 6 fichiers, aucun dépôt distant.
- Relance : enchaînement réel, D-M3 écarté (3/3). Mon constat de la note 12 est confirmé.
- Moyennes cohérentes : 9 publiques 81,9 ; global 81,0.
- D-M1 : l'expression `mentionCal` contient bien `competition` et `grand prix`.

## Réserves
| Niveau | Constat |
|---|---|
| Élevé | Oubli non démontré : dès le premier tour (étape 1846) la synthèse de `synth-p53-dev03` est déjà `invalidated_pending_forgetting` (compteur à 2, puis 4). Aucune restauration préalable : l'absence de résidu mémoriel au tour 2 ne prouve rien côté MNÉMO |
| Élevé | D-M7 : sur le tour d'oubli, le conducteur **enregistre** la préférence `habitudes_entrainement = dimanche` (3/3). La session envoyée au tour 2 la contient, ainsi que l'historique non masqué ; `oublis` est vide. La réponse ne la cite pas, mais l'information à oublier est conservée |
| Modéré | La session du tour 2 est reconstruite par ZEUS (delta appliqué à la main) ; les 3 répétitions du tour 2 partent d'un même tour 1 |
| Élevé | Isolation incomplète : un clone du seul Conducteur RAC continue d'appeler le Calendrier (`YruyAHdECJrL0ir5`) et Appels (`o0MVV1XOixXN3S18`) utilisés par le Chat |
| Modéré | La création du clone et la modification du banc sont des écritures n8n à autoriser ; fonctionnement d'un sous-workflow inactif à vérifier |
| Modéré | Notes IQC encore au-dessus du plafond de la règle (ex. P41-05 : 99 pour au plus 97 vers 8 s). Piloter P4.2 sur la part déterministe et les réponses lues |
| Faible | Les cas cachés H1–H3 ne sont plus dans le banc public mais ont déjà été exécutés et vus : prévoir de nouveaux cas scellés |

## Ordre recommandé
D-M7 (intégrité de l'oubli), puis D-M2, D-M1, D-M4, D-M5, et D-M6 (touche le Calendrier). D-M6 et D-M7 ne vont pas au backlog.

## Message à ZEUS
```text
ZEUS, P4.1 bis accepté comme référence des défauts, avec réserves. GO P4.2 sous conditions.
1. D-M7 passe en premier : une demande d'oubli ne doit rien enregistrer de ce qu'elle demande d'oublier (session, préférences, historique transmis, mémoire). Avant correction, rejoue le test d'oubli avec une synthèse synthétique restaurée à l'état ready : celle de dev03 était déjà invalidée, l'absence de résidu n'est pas démontrée. Indique aussi le comportement du Chat réel sur ce point.
2. Ordre ensuite : D-M2, D-M1, D-M4, D-M5, D-M6.
3. Isolation : GO pour des clones de recette et la modification du banc manuel uniquement. Isole tout workflow que tu modifies (Conducteur RAC, et Calendrier ou Appels si concernés). Prouve avant le premier essai que le banc appelle les clones et que les versions utilisées par le Chat sont inchangées. Aucune publication atteignant le Chat sans mon accord.
4. Mécanismes génériques seulement. Pour D-M1 et D-M2, qui s'appuient sur les scores JEV : préciser la conduite si JEV est absent et montrer que les vraies demandes Calendrier restent détectées.
5. Un changement à la fois ; QUALYS qualifie avec des cas inédits et scellés (nouveaux), 3 répétitions ; décision sur la part déterministe et les réponses, notes IQC bornées par la règle du script.
6. Budget et solde annoncés avant chaque série ; commit local par changement qualifié.
Arrête-toi après P4.2 avec comparatifs, défauts résiduels, latences et coût. Arrêt immédiat si un oubli fuit ou si le Chat est touché. P4.3 et P4.4 suspendus.
```
