---
name: session-handoff
description: >-
  Met à jour la mémoire à 3 couches (STATE.md, DECISIONS_ACTIVE.md, BACKLOG_ACTIVE.md,
  missions.jsonl) en fin de jalon ou de session pour assurer une reprise instantanée.
---

# Continuité inter-sessions — Mise à jour mémoire 3 couches

## Règles de plafond strict (anti-obésité)
- **`STATE.md` ≤ 80 lignes** : remplacer l'état précédent (jamais d'historique empilé). Contient : Objectif courant, Branche & GO, ≤ 5 travaux en cours, Dernier jalon `[V]`, Blocages/Arbitrages Kris, Prochaine action immédiate.
- **`DECISIONS_ACTIVE.md` ≤ 150 lignes** : uniquement les décisions encore en vigueur (3–5 lignes chacune). Toute décision obsolète sort vers l'archive.
- **`BACKLOG_ACTIVE.md` ≤ 100 lignes** : tâches ouvertes uniquement.
- **`missions.jsonl`** : ajouter 1 ligne JSON compacte par jalon clos (`id`, `date`, `delegations`, `human_interventions`, `tests_passed`, `status`).

## Vérification finale
- Confirmer qu'aucun secret ni donnée personnelle n'apparaît dans ces fichiers.
- Confirmer que la prochaine session peut repartir en 10 secondes uniquement grâce à `STATE.md`.
