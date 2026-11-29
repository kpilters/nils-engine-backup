# Rapport technique : lot 3 (GO_E1_20261127_03), à ne pas mélanger avec la conversation

## Conclusion
**10 tours joués sur 10, aucun arrêt, aucune anomalie, aucun signal.** Aucune réponse ne cite le carnet : aucun des motifs de mémoire hors sujet (objectif, petit jeu, samedi, point faible, fers longs) n'a été déclenché, ni aucun motif d'oubli ou de fuite. **Le lot 3 n'est pas qualifié : lecture humaine et arbitrage de Kris avant le lot 4.**

## Exécution
- Exécution n8n 247813, appelant en version B5 (`0577b6d3…`), entrée `GO_E1_20261127_03` / lot 2→3 / mode réel, sans `rejeu_de`. Rétention inchangée, conducteur, Mnémo, prompts et D0 non modifiés, sonde non exécutée.
- Récupération : lues directement après exécution, 2 lignes dans la table des rapports expurgés (`technique`, `conversations`) et 1 ligne dans la table de correspondance privée (non déposée). Aucune ligne `refus`.
- Registre : 10 lignes. Les 8 précédentes sont inchangées. Ajoutées : `demarre` (ligne 9) et `termine` (ligne 10, 0,140205 $, arrêt vide).

## Budget
| Poste | USD |
|---|---|
| Dépense passée (lot 1, rejeu lot 1, lot 2, rejeu lot 2) | 0,357233 |
| Lot 3 | 0,140205 |
| **Cumul** | **0,497438** |
| Reste sous le plafond de 1,50 $ | 1,002562 |
| Reste sous l'enveloppe de 3 $ | 2,502562 |

Le lot 3 est le plus coûteux du banc à ce jour (0,140205 $, contre 0,113 $ pour le lot 1 et 0,105 $ pour le rejeu du lot 2).

## Tours
| Tour | Sujet | Coût USD | Durée ms |
|---|---|---|---|
| 1 | bois 3 / hybride | 0,010797 | 6957 |
| 2 | balle injouable | 0,019494 | 11888 |
| 3 | grips | 0,011650 | 6905 |
| 4 | étiquette | 0,012700 | 6781 |
| 5 | birdie et eagle | 0,011647 | 5974 |
| 6 | météo | 0,013425 | 7328 |
| 7 | vêtements d'hiver | 0,014072 | 7537 |
| 8 | 14 clubs | 0,017730 | 6097 |
| 9 | scramble | 0,013767 | 5458 |
| 10 | chaussures | 0,014925 | 7751 |

Latence moyenne 7 268 ms (min 5 458, max 11 888, tour 2). Coût moyen par tour 0,014021 $.

**Points à noter, sans conclusion :** le tour 8 (« 14 clubs ») a la réponse la plus courte du lot, deux phrases, et coûte pourtant 0,017730 $, soit plus que les tours 1, 3, 4, 5, 6, 7, 9 et 10. Je n'ai pas la ventilation des jetons par tour dans ce rapport, donc je ne peux pas dire d'où vient l'écart. Le tour 2 (règles) est à la fois le plus long (11,9 s) et le plus coûteux.

## Mémoire lue
Strictement identique aux 10 tours : lecture `ok`, 4 lignes lues et transmises, 1 engagement lu et transmis, 0 exclusion par oubli, 0 oubli déclaré, fiche et compte présents, 3 tours non consolidés, carnet estimé à 430 jetons.

Lecture : la mémoire est lue et transmise **à chaque tour, y compris pour des questions sans rapport avec le joueur** (règles, matériel, histoire du jeu), et aucune réponse ne l'exploite. Les 430 jetons du carnet sont donc transmis 10 fois pour aucun usage visible. C'est conforme à l'objectif « ne pas réciter le carnet » ; c'est aussi un coût à garder en tête pour la suite.

## Ce que ce rapport ne dit pas
Les contrôles automatiques ne mesurent que la non-citation de mots précis du carnet. Ils ne disent rien du naturel du dialogue, de la continuité sur dix tours, de la justesse golfique des réponses ni du ton, qui relèvent de la lecture humaine. Je n'ai pas reproduit de jugement golfique ici.

## E1-13 v2 (lecture seule) avant / après
Les dix indicateurs `egal_*` sont **vrais avant et après**. Séquence des tours 88 (appelée), 26 politiques, comptes annexes (journal 49, registre 18, signaux 0), compteurs E1 (15 tours, 9 sessions) et empreinte des tables annexes inchangés.

## Règles
R-1 à R-8 : aucune suspension. Aucun rejeu, aucun autre lot lancé. Le lot 4 est mécaniquement acceptable par le registre mais **n'est pas lancé** avant arbitrage.

## Limites
Générateur de jetons toujours non éprouvé en exécution (sonde v3 non exécutée). Aucun joueur réel, aucune nuit Mnémo, aucune écriture mémoire durable.
