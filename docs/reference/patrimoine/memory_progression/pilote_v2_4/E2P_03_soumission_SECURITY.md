# E2P-03 — Soumission à SECURITY du pilote v2.4.1 (28/11/2026)

**Demande** : relire **le diff** et ratifier la version 2.4.1 (réserves R-M1 à R-M4 du verdict BLOC2). Rien n'a été exécuté en base ni sur modèle ; D0-v1, moteur et vérificateur inchangés. MEMORY ne déclare **aucune** ratification.

## Pièces
- Pilote 2.4.1 `9ee0ec9d…` — diff : `pilote_v2_4\diff_pilote_v24_v2401.diff` (la seule pièce de code ; les modifications sont limitées aux quatre réserves).
- Scénario E2a `13f90056…` — diff : `diff_scenario_v24_v2401.diff` : ajout de cas de contrôle (E2a-N1, E2a-N3, complément de E2a-1) ; fenêtres inchangées, statut `en_attente_GO`.
- Manifeste `a9538275…` ; banc `d14bce4a…` (202/202 ; diff `diff_banc_v24_v2401.diff`) ; vérificateur `822e2181…` et `scenario_R2G.json` `8ee20b69…` inchangés.

## Réponses point par point
R-M1 : voir E2P_00 (empreinte obligatoire pour `nuit` et `oubli`, contexte compte/fiche/session dans l'empreinte ; tests H1–H3c, I1–I2b). R-M2 : H4–H4f, I6, I6a. R-M3 : I3–I5b. R-M4 : motif de CORE repris à l'identique, vecteurs communs H5–H5b.

## Points à valider (interprétations)
1. R-M2 appliquée par carnet : curseur ≥ dernier tour de ce carnet dans les fenêtres antérieures.
2. `oubli` sans `go_ref` (seule la nuit le porte).
3. `f10` n'est plus accepté comme fiche courte (conséquence du motif commun).

## Reprise après interruption
Démontrée (I5, I5a, I5b) : nouvel `execution_id`, même `go_ref`, aucun carnet reconsolidé.

## Autres livrables hors pilote (pour information)
E2P_02 corrigé selon votre ordre définitif (prérequis du lot 1 bis rectifié) ; E2P_04 (scénarios engagement dépendants de 2c, non exécutables) ; E2P_05 (contrat d'autorisation par fiche, proposition à préparer avec CORE, aucun SQL, moteur inchangé).

## Non fait volontairement
Aucune installation, modification de base, nuit, appel Cloud ; aucun secret affiché ; aucune insertion de fixture ; aucun scénario modifié au-delà des cas de contrôle.
