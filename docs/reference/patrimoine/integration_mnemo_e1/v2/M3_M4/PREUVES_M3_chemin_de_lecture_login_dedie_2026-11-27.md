# M3 — Preuve du chemin de lecture sous le login dédié (E1, 27/11/2026)

Statut : exécutée, 12 cas sur 12 conformes. Données synthétiques SYNTH-E1 uniquement. Aucune écriture, aucun appel Cloud, aucun modèle.

## Méthode
- Enveloppe `NILS — Mnémo lecture v0.1 (RECETTE E1)` (sTxAGrW9Zt5mpnQn), seul credential « NILS — Mnémo Lecture — EOS Recette ».
- Appelant temporaire sans rétention (archivé après l'essai), un appel CC-1 par cas, résultat réduit à des statuts, motifs, comptes et marqueurs booléens (aucun texte de carnet) puis écrit dans une table de données temporaire (`tmp_preuve_m3_e1`). Aucune exécution lisible n'est conservée pour les trois workflows (réglages « aucune » vérifiés).
- Liste des appelants de l'enveloppe : étendue à l'appelant temporaire pendant l'essai, rétablie ensuite (Appels v0.1.12 seul ; sera remplacée par l'identifiant de la copie d'Appels).

## Résultats
| Cas | Entrée (état authentifié) | Attendu | Obtenu |
|---|---|---|---|
| 01 | A, fiche F1 | ok ; fiche F1 + compte A ; objectif reporté (1 engagement) ; rien de B | ok · 3 lignes fiche · 1 ligne compte · 1 engagement · 3 tours non consolidés · marqueurs A seuls |
| 02 | A, fiche F2 | ok ; fiche F2 seulement ; compte A toujours lu | ok · 1 + 1 · « fers longs » présent, objectif F1 absent |
| 03 | B, fiche B1 | ok ; rien de A | ok · 2 + 1 · marqueurs B seuls |
| 04 | A, fiche `_compte` | ok ; compte seul | ok · 0 + 1 |
| 05 | Session B avec tour et jeton de A | refus générique | refus `identite_refusee` |
| 06 | Bail expiré | refus | refus `identite_refusee` |
| 07 | Tour terminé, jeton rejoué | refus | refus `identite_refusee` |
| 08 | Session hors périmètre E1 (`fz-…`) | refus avant toute lecture | refus `session_hors_perimetre_e1` |
| 09 | Paramètre libre (`membre_id`) | refus | refus `parametre_non_autorise` |
| 10 | Jeton mal formé | refus avant lecture | refus `jeton_invalide` |
| 11 | Tour non numérique (tentative d'injection) | refus avant lecture | refus `tour_invalide` |
| 12 | A sans fiche | ok ; compte seul | ok · 0 + 1 |

Sur les 12 cas : `ecritures = 0`, `appels_llm = 0`, `lecture_seule = true`, aucune erreur d'exécution, ni jeton ni session dans la sortie. Une erreur de base ne reproduit jamais le message brut (il peut citer la requête et le jeton) : une classe seulement.

## Réserves
- La table `tmp_preuve_m3_e1` (12 lignes agrégées, non sensibles) reste à supprimer par Kris (aucun outil de suppression de table côté CORE).
- Les exécutions n8n 247549 et 247562 (appelant temporaire) n'ont conservé aucune donnée.
- Le pooler reste non chiffré sur son dernier segment (R2-19) : acceptable en synthétique, bloquant avec des données réelles.
