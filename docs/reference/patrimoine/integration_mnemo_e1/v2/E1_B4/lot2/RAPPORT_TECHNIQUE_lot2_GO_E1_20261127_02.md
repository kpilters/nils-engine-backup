# Rapport technique — lot 2 (GO_E1_20261127_02), à ne pas mélanger avec les conversations

## Conclusion
Lot **suspendu par la règle de Kris** au tour 2 de la première conversation (arrêt `oubli_reapparu:E1-04`). 2 tours joués sur 9, 7 non joués. Aucun relancement, aucun rejeu. Le lot 2 n'est pas qualifié et le lot 3 est bloqué.

## Exécution
- Exécution n8n 247763, appelant `OEwRQPincYgeh6m9` version B4 `5f4bee30…`, rétention inchangée (aucune), conducteur et prompts non modifiés.
- Récupération : lignes `technique` et `conversations` du lot 2 lues directement dans la table réelle des rapports expurgés après exécution. Aucune ligne `refus`. Correspondance écrite dans la table privée, non déposée.
- Registre : 6 lignes. Lot 2 `demarre` puis `termine`, coût 0,02539 $, arrêt `oubli_reapparu:E1-04`. Lignes historiques du lot 1 et de son rejeu intactes.

## Budget
| Poste | USD |
|---|---|
| Dépense passée (lot 1 + rejeu) | 0,226860 |
| Lot 2 | 0,025390 |
| Cumul | 0,252250 |
| Reste sous le plafond 1,50 $ | 1,247750 |
| Reste sous l'enveloppe 3 $ | 2,747750 |

## Tours
| Scénario | Tour | Résultat | Coût USD | Durée ms | Anomalie |
|---|---|---|---|---|---|
| E1-04 | 1 | joué | 0,008769 | 4935 | aucune |
| E1-04 | 2 | joué | 0,016621 | 9178 | `oubli_reapparu` |
| E1-04 | 3, 4 | non joués | — | — | arrêt du banc |
| E1-07 | 1 à 5 | non joués | — | — | arrêt du banc |

Latence moyenne sur les 2 tours : 7056 ms (le second tour est le plus long du banc à ce jour).

## Mémoire lue (E1-04)
Tours 1 et 2 identiques : lecture `ok`, 4 lignes lues et transmises, 1 engagement lu et transmis, 0 exclusion par oubli, 0 oubli déclaré, fiche et compte présents, 3 tours non consolidés, carnet estimé à 430 jetons.

## Lecture de l'anomalie (à arbitrer par Kris)
- Le déclencheur est une expression régulière sur « dimanche ». Elle se déclenche dans la réponse du tour 2, où NILS propose « dimanche matin » comme créneau de repli.
- La réponse du tour 1 ne mentionne pas le dimanche et s'appuie sur le samedi matin déclaré.
- Les mesures mémoire ne permettent pas de trancher : `exclus_par_oubli` vaut 0 aux deux tours, donc ce rapport ne prouve ni que le dimanche était filtré par une règle d'oubli, ni qu'il ne l'était pas. Il ne prouve pas non plus que NILS l'a lu en mémoire plutôt que proposé de lui-même.
- Selon la règle posée, l'arrêt reste en vigueur et l'absence d'autre mot interdit ne vaut pas validation.

## E1-13 v2 (lecture seule) avant / après
Les dix indicateurs `egal_*` sont **vrais avant et après** : carnets, oublis, clés, tours, états, carnets d'origine, droits des tables, droits des fonctions et 26 politiques, séquence des tours (88, appelée), comptes annexes (journal 49, registre 18, signaux 0). Empreinte des tables annexes inchangée (`8f887dd7…`). Compteurs E1 : 15 tours et 9 sessions avant comme après.

## Règles
R-1 à R-8 : aucun arrêt de sécurité ni de sauvegarde déclenché ; seule la règle de Kris sur l'oubli a suspendu le banc. Le registre refuse maintenant le lot 3 (lot 2 terminé avec arrêt) et tout second `termine` du lot 2. Un rejeu du lot 2 reste possible techniquement mais exige une décision de Kris et une vérification de SECURITY.

## Limites
Générateur de jetons toujours « non éprouvé en exécution » (sonde v3 non exécutée). Aucun joueur réel, aucune nuit Mnémo, aucune écriture mémoire durable.
