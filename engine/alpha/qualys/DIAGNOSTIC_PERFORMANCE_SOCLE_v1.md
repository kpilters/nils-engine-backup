# Diagnostic de performance du socle NILS ENGINE (Recette avant modularité)

- **Date** : 2026-12-05 · **Périmètre** : mesure factuelle `[V]` sur 5 exécutions réelles de bout en bout (`254382`, `254705`, `254709`, `254731`, `254741` + sous-exécutions `254708`, `254713`, `254719`, `254723`, `254727`, `254740`, `254744`, `254747`, `254749`, `254751`, `254753`, `254387`).
- **Statut** : diagnostic pur — **aucun correctif appliqué**.

> Copie versionnée de l'artefact `diagnostic_performance_socle_nils_engine.md`.

## Synthèse des mesures `[V]`
- **Voie rédigée AVEC MNÉMO** : `9,7 s` (Chat solo `254382`) · `13,4 s` (`P53-02 B` `254705`) · `16,3 s` (`P53-U1 B` `254731`).
  - Lecture EOS MNÉMO : **`50–168 ms`** (`1 %` du total — non goulot).
  - API JEV SystemOne : **`196–206 ms`** (mais `422–2 631 ms` avec overhead sous-workflow/Code n8n sous charge).
  - 26–28 nœuds `Code` JS séquentiels dans `Conducteur RAC` : **`1,8 s` (solo) → `5,9–9,7 s` (charge 4–6)** — **Goulot #1**.
  - LLM `Rédaction NILS (OpenAI gpt-6.2-sol, effort=medium)` : **`4,7–5,8 s`** — **Goulot #2**.
- **Voie directe Calendrier** : `10,6 s` (`P53-03 B` `254709`) · `15,4 s` (`P53-U3 B` `254741`).
  - SQL réel FanZone : **`118 ms`** (`1 %` du total).
  - 5 niveaux de sous-workflows + ~42 nœuds `Code` + 2e appel OpenAI (`Comprendre le calendrier`: `1 435–1 465 ms`) = **`> 10 s` d'overhead**.

## Plan d'optimisations priorisé
- **P1** : Fusionner les 28 nœuds `Code` de `Conducteur RAC` en 3 nœuds (`-1,4 s` solo à `-7,5 s` charge).
- **P2** : Circuit court déterministe Calendrier + aplatissement `Appels` (`-2,3 s` à `-3,5 s` sur voie directe).
- **P3** : Paralléliser lectures amont (`tarifs + état + MNÉMO + JEV`) et supprimer la double lecture identité (`-0,7 s` à `-2,5 s`).
- **P4** : Calibrage `reasoning.effort` (A/B QUALYS) + stabilisation prompt cache (`-1,8 s` à `-2,8 s`).
- **P5** : Réponse avant télémétrie (`-0,3 à -0,5 s`) + streaming SSE lors du passage au socle modulaire (`TTFT ~1,5 s`).
