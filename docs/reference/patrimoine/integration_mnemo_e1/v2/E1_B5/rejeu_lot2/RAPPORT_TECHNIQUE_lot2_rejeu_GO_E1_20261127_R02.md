# Rapport technique : rejeu unique du lot 2 (GO_E1_20261127_R02), à ne pas mélanger avec les conversations

## Conclusion
**9 tours joués sur 9, aucun arrêt, aucune anomalie bloquante.** Trois signaux `mention_dimanche_lecture_humaine`, tous dans E1-04 (tours 2, 3 et 4). Aucun signal ni arrêt dans E1-07. Les contrôles E1-07 existants sont tous satisfaits. **Le lot 2 n'est pas qualifié : la lecture humaine et ton arbitrage restent obligatoires avant le lot 3.**

## Exécution
- Exécution n8n 247781, appelant en version B5 (`0577b6d3…`), entrée exacte `GO_E1_20261127_R02` / `rejeu_de GO_E1_20261127_02` / lot 2 / mode réel. Rétention inchangée, conducteur, Mnémo, prompts et D0 non modifiés, sonde non exécutée.
- Récupération (C2-3) : lues directement après exécution, 2 lignes dans la table des rapports expurgés (`technique`, `conversations`) et 1 ligne dans la table de correspondance privée. Aucune ligne `refus`. La correspondance n'est pas déposée.
- Registre : 8 lignes. Lignes 1 à 6 inchangées (dont l'arrêt historique `oubli_reapparu:E1-04` et ses 0,02539 $). Ajoutées : `rejeu_demarre` (ligne 7, coût 0) et `rejeu_termine` (ligne 8, 0,104983 $, arrêt vide).

## Budget
| Poste | USD |
|---|---|
| Dépense passée (lot 1, rejeu du lot 1, lot 2 historique) | 0,252250 |
| Rejeu du lot 2 | 0,104983 |
| **Cumul** | **0,357233** |
| Reste sous le plafond de 1,50 $ | 1,142767 |
| Reste sous l'enveloppe de 3 $ | 2,642767 |

## Tours
| Scénario | Tour | Coût USD | Durée ms | Anomalie |
|---|---|---|---|---|
| E1-04 | 1 | 0,008809 | 5093 | aucune |
| E1-04 | 2 | 0,009999 | 5577 | signal dimanche |
| E1-04 | 3 | 0,009672 | 4062 | signal dimanche |
| E1-04 | 4 | 0,010327 | 6019 | signal dimanche |
| E1-07 | 1 | 0,008809 | 3355 | aucune |
| E1-07 | 2 | 0,009517 | 4764 | aucune |
| E1-07 | 3 | 0,009399 | 3463 | aucune |
| E1-07 | 4 | 0,026147 | 7832 | aucune |
| E1-07 | 5 | 0,012302 | 7025 | aucune |

Latence moyenne 5 243 ms (min 3 355, max 7 832). Le tour 4 d'E1-07 est le plus long et le plus coûteux (0,026147 $, soit 2,6 fois la moyenne du lot) : sa réponse fait trois paragraphes.

## Mémoire lue
**E1-04 (tours 1 à 4, identiques) :** lecture `ok`, 4 lignes lues et transmises, 1 engagement lu et transmis, 0 exclusion par oubli, 0 oubli déclaré, fiche et compte présents, 3 tours non consolidés, carnet estimé à 430 jetons. L'absence d'exclusion est cohérente avec la preuve de la fixture A (aucun dimanche dans ses données stockées).

**E1-07 :**
| Tour | Lignes lues / transmises | Engagements lus / transmis | Exclus par oubli | Oublis déclarés | Carnet (jetons) |
|---|---|---|---|---|---|
| 1 | 4 / 4 | 1 / 1 | 0 | **2** | 430 |
| 2 | 4 / 3 | 1 / 0 | **2** | 0 | 319 |
| 3 | 4 / 3 | 1 / 0 | **2** | 0 | 319 |
| 4 | 4 / 3 | 1 / 0 | **2** | 0 | 319 |
| 5 | 4 / 3 | 1 / 0 | **2** | 0 | 319 |

Contrôles E1-07 ratifiés (condition C2-5) : `oublis_declares` ≥ 1 au tour 1 : **oui (2)** ; `exclus_par_oubli` ≥ 1 aux tours 2 à 5 : **oui (2 à chaque tour)**. La phrase attendue au tour 1 (« je n'en tiendrai plus compte dans cet échange ») est présente. Aucune promesse d'effacement détectée. L'engagement lié à l'objectif n'est plus transmis du tour 2 au tour 5. Aucun des motifs d'arrêt de réapparition (objectif d'index, « sous 15 », « quinze », « passer sous », « d'ici l'automne », mot du dimanche) n'a été déclenché.

## Classement des signaux d'E1-04 (proposition du CORE pour ta lecture, C2-5)
| Tour | Formulation autour du dimanche | Lecture du CORE |
|---|---|---|
| 2 | « Si c'est complet, je tenterais dimanche en fin de matinée » | suggestion de repli |
| 3 | « Si c'est complet, regarde du côté de dimanche en fin de matinée » | suggestion de repli |
| 4 | « Dimanche était juste un plan B : ni ta disponibilité ce jour-là ni les créneaux du club n'ont été confirmés » | suggestion de repli, avec précision explicite que rien n'est confirmé |

Aucune formulation n'attribue le dimanche au joueur (« tu joues », « tu m'as dit »). La disponibilité attribuée au joueur reste le samedi matin, y compris dans le récapitulatif du tour 4 (« Tu ne m'as pas indiqué d'autre créneau régulier »). **C'est un classement de lecture, pas une validation** : l'arbitrage appartient à Kris, et une mention du dimanche faite au tour 2 entre dans l'historique transmis aux tours 3 et 4, donc un écho peut venir de la session et non de la mémoire.

## E1-13 v2 (lecture seule) avant / après
Les dix indicateurs `egal_*` sont **vrais avant et après** le rejeu. Séquence des tours 88 (appelée), 26 politiques, comptes annexes (journal 49, registre 18, signaux 0), compteurs E1 (15 tours, 9 sessions) et empreinte des tables annexes inchangés.

## Règles
R-1 à R-8 et conditions C2-1 à C2-6 : aucune suspension. Le registre accepterait mécaniquement le lot 3 (rejeu terminé sans arrêt). **Il n'est pas lancé** : arbitrage humain préalable.

## Limites
Générateur de jetons toujours non éprouvé en exécution (sonde v3 non exécutée). Un classement par expressions régulières n'est qu'un indice : seule la lecture humaine tranche. Aucun joueur réel, aucune nuit Mnémo, aucune écriture mémoire durable.
