# NILS — Conducteur v0.4.1-cand : notice (RECETTE, inactif, non fusionné)

Mission ENG-02, développement par anticipation (D-074). Contrat : `preparation/ENG-01/AVENANT_v0_4_E1_E2_projet.md` §3 (AV-1, option B), **non gelé** par Kris : ce candidat n'est qualifiable qu'après gel. Le dossier `V04_28-11/` (v0.4.0, `daf83f8b…`) est intact.

## Ce qui change par rapport à la v0.4.0
- Nouveau drapeau `controle_contexte` (faux par défaut, non réservé au banc), `nils.v04.drapeaux@2`.
- `controlerCarnetServi` (`src/controle_contexte.js`, pure, sans texte du carnet) : C1 (carnet servi seulement si décision active, contrat `carnet_lire_v1`, statut ok ou vide), C2 (aucune référence servie dans les oublis de session), C3 (nombre de références = lignes + engagements). Entrée mal formée : C0 (repli sûr).
- Nœud « Préparer la rédaction » : drapeau éteint, sortie = entrée. Allumé et conforme, requête identique octet pour octet, seule la clé `v04_controle` s'ajoute. Non conforme, carnet retiré en entier (requête et radar restaurés depuis « Préparer la rédaction (base) », `memoire_tour` = forme d'une lecture « refus » du nœud gelé, motif `controle_contexte`).
- `traces.v04.controle` (si allumé) et motif de journal `v04:controle_contexte:carnet_retire`. Version `nils.conducteur@0.4.1-cand`.
- Rien d'autre : 45 nœuds gelés identiques, mêmes 5 nœuds ajoutés, mêmes noms et même topologie.

## Reproduction
```
node build/assembler_candidat.js <export_gele.json>      # candidat/workflow_conducteur_v0_4_1_cand.json
node tests/run_tests_hors_ligne.js                       # 106 tests (97 historiques + 9 ENG-02)
```
Candidat : SHA-256 consigné dans `MANIFESTE_SHA256_v0_4_1_cand.txt`. Preuves : `tests/PREUVES_TESTS_HORS_LIGNE_v0_4_1.{txt,json}`.

Pour le reste (drapeaux historiques, harnais, limites B-1 à B-6, L-1 à L-6), voir `V04_28-11/LISEZMOI_CONDUCTEUR_v0_4_0_cand.md`. Rapport de mission : `RAPPORT_ENG-02.md`.
