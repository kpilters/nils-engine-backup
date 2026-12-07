# Note 11 — Avis sur le plan P4 de ZEUS

**Date :** 05/12/2026 · **Sources :** plan de ZEUS apporté par Kris ; export `lot1_post_20261205` du Conducteur RAC ; traces des exécutions 1568, 1583, 1590 de la session ZEUS. Aucun appel.

## Verdict
Bon sous-lot de **performance de la rédaction** (correspond à P4.4 de la note 10). Ce n'est **pas** le P4 cadré : le choix de l'expertise, les combinaisons, l'honnêteté, le banc transverse, la référence et l'arrêt avant optimisation sont absents.

## Vérifié
- Les gardes budget (rédaction et reprise) refusent tout effort différent de `medium`.
- `effort_bas_banc` existe, réservé au banc.
- Aucun `prompt_cache_key` dans l'export.
- La synthèse MNÉMO est ajoutée à la fin du premier message ; l'état sérialisé reprend tous les faits de session : doublon cohérent avec le code.

## Écarts
| Niveau | Constat |
|---|---|
| Élevé | Périmètre : intelligence transverse absente |
| Élevé | `low` en produit impose de modifier les deux gardes budget et le contrat du drapeau, alors que le plan annonce une garde inaltérée |
| Élevé | Acceptation fondée sur un IQC non rejouable ; « 95,5 » est une estimation sur 5 situations ; la marge de 1 point n'est pas mesurable sans répétitions |
| Élevé | Règle adaptative fondée sur le registre calculé par indicateurs lexicaux et illustrée par les situations du banc (risque de sur-ajustement ; contraire à « en cas de doute, niveau supérieur ») |
| Modéré | Incohérence : P53-U1 (exécution 1590) a le registre `conseil`, donc `low` selon la règle, mais est cité en `medium` |
| Modéré | Gains : rédaction solo mesurée 4,32 s (72 % de 5,97 s), non 4,7 s. La cible de LLM 2,2–3,2 s donne 3,9–4,9 s au total, pas 3,2–4,0 s. La mesure solo bénéficiait déjà du cache système (2 512 tokens) |
| Modéré | P4-1 groupe trois changements ; déplacer ou dédoublonner MNÉMO modifie le prompt et doit être qualifié séparément |
| Modéré | « Zéro impact Chat » : le Chat appelle le Conducteur RAC ; toute publication l'atteint, sauf copie ou drapeau prouvé |
| Faible | `prompt_cache_key` dérivé du pseudo joueur : préférer une clé sans élément propre au joueur |

## Arbitrages
1. **Effort :** tester `low` global et `low` adaptatif en P4.4, avec répétitions. Un essai exploratoire `low` global au banc pendant la référence est acceptable pour connaître le plafond, budget annoncé.
2. **Sources ↔ n8n :** résorber **maintenant**, en P4.0 : sources régénérant à l'identique les versions publiées (comparaison nœud par nœud avec les exports), sans changement fonctionnel.

## Message à ZEUS
```text
ZEUS, ton plan est retenu comme proposition pour le sous-lot « vitesse de la rédaction » (P4.4), non comme le plan P4. P4 reste l'intelligence conversationnelle transverse, phasée ainsi : P4.0 Cadrage ; P4.1 Instrument ; P4.2 Référence ; P4.3 Compréhension et orchestration ; P4.4 Profondeur et chemin ; P4.5 Stabilisation.
1. Remets le plan détaillé de P4.0 à P4.3 : tâches, responsables, livrables, critères de sortie, charge, coût et solde D-507, retour arrière.
2. P4.0 : résorber maintenant l'écart sources/n8n. Les sources doivent régénérer à l'identique les versions publiées d855d0c4 et eec6f90a, preuve nœud par nœud, sans changement fonctionnel ni publication.
3. Pour P4.4, préciser : la modification nécessaire des gardes budget et du drapeau effort_bas_banc (avec GUARDIAN) ; une règle de profondeur qui ne repose ni sur des mots-clés ni sur les situations du banc, niveau supérieur en cas de doute ; le cas P53-U1, de registre « conseil » mais annoncé en medium ; des cibles recalculées sur redaction_ms mesuré (4,32 s en solo) ; trois changements de cache et MNÉMO isolés et qualifiés un par un ; la protection du Chat lors des publications ; une clé de cache sans élément propre au joueur.
4. Un essai exploratoire « low global » au banc est admis pendant P4.2, budget annoncé avant.
5. Arrête-toi après le plan.
```
