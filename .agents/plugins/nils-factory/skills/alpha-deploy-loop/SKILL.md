---
name: alpha-deploy-loop
description: >-
  Exécute la boucle rapide Dev -> Tests locaux -> Qualification proportionnée ->
  Déploiement Alpha dédié (D-507) -> Smoke test E2E -> Synthèse Golfeur pour Kris.
  À charger dès qu'un changement doit passer du local à l'environnement Alpha.
---

# Boucle rapide Alpha — ZEUS 2.0

## Prérequis
- GO Alpha permanent actif (`D-507`), installation unique réalisée par Kris.
- Scripts protégés disponibles dans `C:\NILS\acces\` (`pg_alpha.ps1`, `n8n_alpha.ps1`).

## Étapes (objectif : 15 à 45 min, 0 intervention technique de Kris)

1. **Développement & Tests locaux (Sandbox)**
   - Agir directement si < 3 fichiers ; sinon déléguer à `BUILDER` (`Workspace: "share"`).
   - Exécuter les tests unitaires et bancs hors ligne avec le Node épinglé (`C:\NILS\outils-externes\node-v22.22.3\node.exe`).
2. **Qualification proportionnée**
   - Changement standard (hors identité, droits, porte `nils_consultation`) : banc automatique suffisant.
   - Changement sensible (identité, droits, porte, conducteur majeur) : `VERIFIER` (contexte vierge) + `GUARDIAN` si porte/droits (grille `D-491`, seul le Critique bloque).
3. **Déploiement Alpha dédié**
   - SQL dans `engine` (ou porte marquée) : `pg_alpha.ps1` en `-Essai` puis `executer` (retour arrière vérifié).
   - Workflows : `n8n_alpha.ps1` sur l'instance dédiée `NILS ENGINE — *`.
   - Lancer `Banc conversation`, `Banc refus`, et `sonder_entree` (refus sans auth).
4. **Smoke test E2E (`browser`)**
   - Ouvrir l'URL du Chat Alpha (Browser Allowlist), poser 1 question témoin, vérifier le rendu.
5. **Synthèse Golfeur (≤ 10 lignes)**
   - Ce qui a changé, preuves `[V]`, écarts non critiques au backlog, confirmation que le Chat Alpha est prêt.
   - Mettre à jour `STATE.md`.
