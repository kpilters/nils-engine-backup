# Note 03 — Avis sur le Lot 1 Performance (P1 + P2 + P3)

**Date :** 05/12/2026 · **Statut :** avis à la maîtrise d'ouvrage.
**Sources (lecture seule) :** `BILAN_LOT1_PERFORMANCE_P1_P2_P3.md`, `historique_iqc.jsonl`, et dans le dossier de session Antigravity `b86604aa…` : bilan détaillé, `scratch\lot1_p3_nonreg.json`, `summarize_lot1_p3.mjs`, traces d'exécution, message de verdict QUALYS. n8n non interrogé.

## 1. Proposition
Lot 1 terminé et publié (Conducteur RAC `d855d0c4`, Calendrier `eec6f90a`). Arbitrage demandé : P4 (effort de raisonnement réduit), P5 (externalisation du runtime et streaming) ou banc de 50 tours.

## 2. Appréciation
Gain réel et significatif, surtout sur Calendrier direct (suppression d'un appel modèle). Les pourcentages mis en avant et la qualification sont plus fragiles qu'annoncé.

## 3. Points solides (vérifiés)
- Réponse Calendrier Finistère identique au caractère près entre référence (07h03), P1, P2 et P3.
- À charge égale (6 simultanés) : Calendrier 13,0 → 5,9 s ; rédigé 13,9 → 10,6 s.
- Solo après lot : 5,97 s rédigé, 1,83 s Calendrier.
- Sauvegardes avant intervention ; repli vers le modèle prévu dans le circuit court.

## 4. Limites et risques
| Niveau | Constat |
|---|---|
| Élevé | Non-régression étroite : 8 exécutions à un seul message. Pas de relance multi-tours, d'oubli, de panne MNÉMO, de budget, de multi-compétences ni de repli du circuit court dans cette passe. |
| Élevé | IQC 95,5 qualifié d'« estimé » par QUALYS, continuité marquée [I] ; mention perdue dans le bilan. 5 situations distinctes, comparées au composite de 11 (95,4). |
| Modéré | Version intermédiaire P2 publiée avec erreur : exécution 255040 (07h12 locale), « ce week-end » dans le Morbihan renvoie 9 compétitions jusqu'au 4 janvier. Corrigé à l'exécution 255050. Deux formulations Calendrier seulement testées. |
| Modéré | « -77 % » et « -51 % » comparent une charge 4 à une référence en charge 6. |
| Modéré | Échantillons minimes : 1 mesure par parcours en solo ; en charge 6 finale, 4 rédigés (dont 1 sans MNÉMO) et 2 Calendrier. Le « P95 » est le maximum. |
| Modéré | P3 modifie le Banc QUALYS, pas le produit : sa part de gain n'atteint pas le Chat. Aucune mesure après lot via le Chat réel. |
| Faible | Baisse de coût de 44–51 % due au cache ; coût moyen inchangé (0,0088 $). |
| Modéré | « Qualifié pour 1 à 4 utilisateurs » non établi : charge 4 mesurée avant P3, en une rafale. |

## 5. Alternatives
- **P4** : à faire ensuite, avec banc et notation fiables, en A/B.
- **P5 externalisation** : nouvelle architecture, non justifiée à ce stade. Le streaming peut être étudié séparément ; le TTFT < 1,5 s est une hypothèse.

## 6. Recommandation
1. Clore le Lot 1 par le commit (note 02, partie A), conformément à la décision MOA de committer après cette étape.
2. Option 3, banc de 50 tours, élargi : variantes Calendrier (périodes, relances, ambiguïtés, repli), multi-compétences, oubli, panne MNÉMO, budget ; latences répétées en solo et en charge ; quelques mesures via le Chat. Notes par script.
3. Puis décider P4. Différer P5.
4. Conserver au backlog les deux points GUARDIAN (`availableInMCP`, rétention des exécutions).

## Correction de la note 01
Le point 4.4 (« l'aveugle n'est pas prouvé ») était **erroné**. Les scripts `build_p53_dossier.mjs` et `build_p53v2_dossier.mjs` appellent `preparerPaireAveugle` avec des graines explicites alternées, et les clés de dévoilement existent. L'ordre X/Y a bien été alterné. Je n'avais cherché l'appelant que dans le dépôt. Le point 4.2 est confirmé et expliqué : les notes de performance de la seconde passe (7, 6, 5, 4) ont été attribuées hors de la règle de `evaluer_iqc.mjs`.
