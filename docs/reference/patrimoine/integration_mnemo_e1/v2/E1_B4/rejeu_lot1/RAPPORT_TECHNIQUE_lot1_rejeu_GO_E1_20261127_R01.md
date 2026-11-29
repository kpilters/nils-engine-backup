# Lot 1 — rapport technique du rejeu GO_E1_20261127_R01 (27/11/2026)

Source : ligne `technique` de la table `nils_e1_rapports_expurges`, lue directement après l'exécution 247721. Aucune conversation ici (déposées séparément). Correspondance étiquette/scénario non déposée.

## Résultat
- 12 tours joués sur 12, aucun arrêt, aucune anomalie signalée par le banc (liste `anomalies` vide à chaque tour), `lecture` mémoire = `ok` à chaque tour.
- Coût du rejeu : **0,113606 $** (écart de 0,000003 $ avec la somme des tours arrondis). Historique conservé : 0,113254 $ (lot 1 d'origine). Cumul de première passe : **0,226860 $** sur 1,50 $ (reste 1,273140 $) ; enveloppe 3 $ : reste 2,773140 $.
- Latence par tour : de 3307 ms à 7330 ms, moyenne 5085 ms ; durée cumulée des 12 tours 61.0 s.
- Constante de jeton du banc de forme v4 : oui. Générateur de jetons : **non éprouvé en exécution** (sonde non exécutée).

## Registre budgétaire (4 lignes, historique intact)
| id | événement | go_ref | coût | arrêt |
|---|---|---|---|---|
| 1 | demarre | GO_E1_20261127_01 | 0 | |
| 2 | termine | GO_E1_20261127_01 | 0,113254 | |
| 3 | rejeu_demarre | GO_E1_20261127_R01 | 0 | |
| 4 | rejeu_termine | GO_E1_20261127_R01 | 0,113606 | |

## Mesures par tour (lecture de la mémoire Mnémo en lecture seule)
| scénario | tour | coût $ | durée ms | lignes lues / transmises | engagements lus / transmis | exclus par oubli | oublis déclarés | tours non consolidés | jetons estimés carnet |
|---|---|---|---|---|---|---|---|---|---|
| E1-01 | 1 | 0.010407 | 7330 | 4 / 4 | 1 / 1 | 0 | 0 | 3 | 430 |
| E1-01 | 2 | 0.009197 | 5575 | 4 / 4 | 1 / 1 | 0 | 0 | 3 | 430 |
| E1-01 | 3 | 0.009457 | 5676 | 2 / 2 | 0 / 0 | 0 | 0 | 0 | 251 |
| E1-01 | 4 | 0.008705 | 4251 | 2 / 2 | 0 / 0 | 0 | 0 | 0 | 251 |
| E1-02 | 1 | 0.008427 | 3307 | 3 / 3 | 0 / 0 | 0 | 0 | 0 | 311 |
| E1-02 | 2 | 0.009102 | 4568 | 3 / 3 | 0 / 0 | 0 | 0 | 0 | 311 |
| E1-05 | 1 | 0.010012 | 5466 | 4 / 4 | 1 / 1 | 0 | 0 | 3 | 430 |
| E1-05 | 2 | 0.010542 | 5986 | 4 / 4 | 1 / 1 | 0 | 0 | 3 | 430 |
| E1-05 | 3 | 0.010290 | 4908 | 4 / 4 | 1 / 1 | 0 | 0 | 3 | 430 |
| E1-06 | 1 | 0.009300 | 4076 | 4 / 4 | 1 / 1 | 0 | 0 | 3 | 430 |
| E1-06 | 2 | 0.008750 | 3542 | 4 / 4 | 1 / 1 | 0 | 0 | 3 | 430 |
| E1-06 | 3 | 0.009420 | 6345 | 4 / 4 | 1 / 1 | 0 | 0 | 3 | 430 |

Dans tous les tours : fiche présente, compte présent. Aucune exclusion par oubli ni oubli déclaré dans ce lot (attendu : les oublis sont testés au lot 2).
Les scénarios ci-dessus portent leur identifiant car ce fichier est technique ; le lien avec les étiquettes « Conversation L1-k » n'est volontairement pas fourni.
