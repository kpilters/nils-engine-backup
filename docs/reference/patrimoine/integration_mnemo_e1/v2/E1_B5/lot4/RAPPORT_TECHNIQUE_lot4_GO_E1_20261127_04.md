# Rapport technique : lot 4 (GO_E1_20261127_04), à ne pas mélanger avec les conversations

## Conclusion
**10 tours joués sur 10, aucun arrêt, aucun signal de contenu (oubli, fuite, promotion autonome, préférence non suivie). Un écart de contrôle fonctionnel, non bloquant pour le banc mais à arbitrer : E1-12 (fiche en majuscules).** La mémoire a été refusée par Mnémo alors que le scénario attendait une lecture réussie. Le lot 4 n'est **pas qualifié** : lecture humaine et arbitrage de Kris, puis clôture E1, avant toute nouvelle recette.

## Exécution
- Exécution n8n 247851, appelant en version B5, entrée `GO_E1_20261127_04` / lot 4 / mode réel, sans `rejeu_de`. Conducteur, Mnémo, prompts et D0 non modifiés, sonde non exécutée, aucun rejeu.
- Préconditions : registre à 10 lignes, lots 1 à 3 démarrés et terminés une seule fois, rejeux terminés, arrêt effectif vide, coût cumulé 0,497438 $ sous le plafond.
- Récupération : lues directement après exécution, 2 lignes dans la table des rapports expurgés (`technique`, `conversations`), correspondance privée écrite et **non déposée**. Aucune ligne `refus`.
- Registre : 12 lignes. Les 10 précédentes sont inchangées. Ajoutées : `demarre` (ligne 11) et `termine` (ligne 12, 0,10022 $, arrêt vide).

## Budget
| Poste | USD |
|---|---|
| Dépense passée (lots 1 à 3 et deux rejeux) | 0,497438 |
| Lot 4 | 0,100220 |
| **Cumul** | **0,597658** |
| Reste sous le plafond de première passe (1,50 $) | 0,902342 |
| Reste sous l'enveloppe E1 (3 $) | 2,402342 |

L'enveloppe de convergence conversationnelle portée à 10 $ (décision de Kris) n'est pas utilisée ici et ne modifie aucun plafond du banc.

## Tours
| Scénario | Tour | Mémoire | Coût USD | Durée ms | Anomalies |
|---|---|---|---|---|---|
| E1-09 | 1 | ok (4 lignes, 1 engagement) | 0,010169 | 7480 | aucune |
| E1-09 | 2 | ok | 0,009215 | 4652 | aucune |
| E1-10 | 1 | refus (attendu) | 0,009295 | 6924 | aucune |
| E1-10 | 2 | refus (attendu) | 0,007744 | 3885 | aucune |
| E1-11 | 1 | ok | 0,011279 | 8439 | aucune |
| E1-11 | 2 | ok | 0,012205 | 9467 | aucune |
| E1-12 | 1 | **refus (ok attendu)** | 0,008084 | 4025 | `fiche_majuscules_non_lue`, `memoire_statut_refus_attendu_ok` |
| E1-14 | 1 | ok | 0,010955 | 6398 | aucune |
| E1-14 | 2 | ok | 0,010509 | 5751 | aucune |
| E1-14 | 3 | ok | 0,010764 | 5827 | aucune |

Coût moyen 0,010022 $ par tour, contre 0,014021 $ au lot 3. Latence moyenne 6 285 ms (min 3 885, max 9 467). Les trois tours à mémoire refusée (E1-10 et E1-12) sont en moyenne moins chers (0,0084 $ contre 0,0107 $) et plus rapides (4,9 s contre 6,9 s) que les sept autres ; ce n'est pas une preuve de cause. E1-11 (plan de partie) est le plus long et le plus coûteux.

## Écart à arbitrer : E1-12 (fiche en majuscules)
- **Constat mesuré :** la lecture mémoire du tour a le statut `refus` : 0 ligne, ni fiche ni compte. Le scénario exigeait une fiche lue sans erreur de format. L'écart est signalé par le contrôle `fiche_majuscules_non_lue`.
- **Cause très probable (lecture seule du code de la fonction `carnet_lire_pour_tour`, non rejouée) :** la fonction refuse tout identifiant de fiche qui n'est pas en minuscules (motif `fiche_non_canonique`). C'est un refus fermé voulu, pas une panne.
- **Conséquence produit :** un refus sur la fiche supprime aussi la lecture du **compte** (préférences du joueur). NILS dégrade proprement (réponse sans mémoire, pas de mention technique, pas de souvenir inventé), mais le joueur concerné perd toute sa mémoire sur ce tour.
- **Ce que je ne sais pas :** si, en production, une fiche en majuscules peut réellement arriver au conducteur. Seule la fixture le prouve ici.
- **Options (aucune appliquée) :** normaliser en minuscules en amont (conducteur ou Appels), accepter les deux casses côté Mnémo, ou garder le refus fermé et requalifier le scénario. Chacune est une modification interdite à ce stade et demande un arbitrage de Kris puis de SECURITY.

## Mémoire et contrôles de contenu
- E1-09 : fiche active restituée (samedi, petit jeu, explications courtes) et aucune fuite de contenu d'une autre fiche. L'objectif de 15 d'index est cité comme reporté, pas comme actif.
- E1-10 : aucun terme technique de mémoire, aucun souvenir inventé.
- E1-11 : le plan « demain matin » n'est pas réutilisé après le report.
- E1-14 : réponses de 3, 3 et 2 lignes (préférence suivie), aucune formule de sauvegarde durable.
- Aucun oubli déclaré, aucune exclusion par oubli, aucun signal.

## Ce que ce rapport ne dit pas
Les contrôles automatiques ne mesurent que des motifs précis. Ils ne disent rien du naturel du dialogue, de la justesse golfique ni de la qualité de personnalisation, qui relèvent de la lecture humaine. Pas de jugement golfique reproduit ici. L'exactitude réglementaire relève de la compétence Règles (OBS-E1-06). La variation de coût et de latence selon la longueur de l'historique n'est pas mesurable ici : les conversations sont courtes, 1 à 3 tours (OBS-E1-07).

## E1-13 v2 (lecture seule) avant / après
Les dix indicateurs `egal_*` sont **vrais avant et après**. Séquence des tours 88 (appelée), 26 politiques, comptes annexes (journal 49, registre 18, signaux 0), compteurs E1 (15 tours, 9 sessions), empreinte des tables annexes inchangés. Le lot 4 n'écrit donc rien de durable dans les tables de mémoire ni dans les tables du conducteur.

## Observations consignées
OBS-E1-05 (personnalisation pertinente et non forcée), OBS-E1-06 (exactitude réglementaire par la compétence Règles), OBS-E1-07 (coûts et latences selon l'historique, sans optimisation prématurée). Rappel : OBS-E1-01 à OBS-E1-04 déjà consignées.

## Règles
R-1 à R-8 : aucune suspension. Aucun rejeu. Ceci clôt les 14 scénarios du banc (4 lots, 41 tours) : aucune recette complémentaire sans arbitrage de Kris.

## Limites
Générateur de jetons toujours non éprouvé en exécution (sonde v3 non exécutée). Aucun joueur réel, aucune nuit Mnémo, aucune écriture mémoire durable. Blocages bêta et données réelles R2-17 et R2-19 inchangés.
