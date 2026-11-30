# NILS — Conducteur v0.4.1-cand : notice (RECETTE, inactif, non fusionné)

Missions ENG-02 (D-074) et ENG-06 (D-077, contrat `preparation/ENG-06/CONTRAT_CORRECTION_SELECTION_v1_1.md`), développement par anticipation. Contrat : `preparation/ENG-01/AVENANT_v0_4_E1_E2_v1_2.md` (projet AV-1 v1.2, option B ; fichier non suivi à la date de cette notice, qui complète la v1 `AVENANT_v0_4_E1_E2_projet.md` §3), **non gelé** par Kris : ce candidat n'est qualifiable qu'après gel. Le dossier `V04_28-11/` (v0.4.0, `daf83f8b…`) est intact.

## Ce qui change par rapport à la v0.4.0
- Nouveau drapeau `controle_contexte` (faux par défaut, non réservé au banc), `nils.v04.drapeaux@2`.
- `controlerCarnetServi` (`src/controle_contexte.js`, pure, sans texte du carnet) : C1 (carnet servi seulement si décision active, contrat `carnet_lire_v1`, statut ok ou vide), C2 (aucune référence servie dans les oublis de session), C3 (nombre de références = lignes + engagements). Entrée mal formée : C0 (repli sûr).
- Nœud « Préparer la rédaction » : drapeau éteint, sortie = entrée. Allumé et conforme, requête identique octet pour octet, seule la clé `v04_controle` s'ajoute. Non conforme, carnet retiré en entier (requête et radar restaurés depuis « Préparer la rédaction (base) », `memoire_tour` = forme d'une lecture « refus » du nœud gelé, motif `controle_contexte`).
- `traces.v04.controle` (si allumé) et motif de journal `v04:controle_contexte:carnet_retire`. Version `nils.conducteur@0.4.1-cand`.
- **ENG-06** : nouveau drapeau `selection_v04` (faux par défaut, non réservé au banc), `nils.v04.drapeaux@3` (liste fermée à 9 drapeaux). Le nœud gelé « Comprendre et sélectionner » est renommé « Comprendre et sélectionner (base) » (code, `id` et paramètres identiques) ; un nouveau nœud « Comprendre et sélectionner » (`src/selection_v04.js`, `src/noeuds/n_selection.js`) s'insère entre « (base) » et « v0.4 Aiguillage ». **Éteint, il rend ses entrées telles quelles** (V-0). Allumé, il applique dans l'ordre **S-4** (diagnostic ouvert face à un autre secteur nommé, la question reste ouverte), **S-1** (reprise d'un exercice servi, secteur nommé : F-1), **S-3** (retour à la carte face à une autre cible `data`), **S-2** (R-5.1 : disponibilité `disponibilites`, contrainte `indisponibilites`, habitude `habitudes_entrainement` ; l'engagement n'est jamais posé ; **R-5.1-a** : après un marqueur de correction suivi d'un jour, seul le dernier jour compte). La compétence des appels, le thème, le sujet, le registre, `lecture_code` et `refuses` ne changent pas ; aucune question n'est ajoutée.
- `traces.v04.selection = { version: 'nils.v04.selection@2', corrections }` (si allumé ; codes de règle, capacités, clés de préférence seulement : aucun texte de message, aucun nom de jour, aucune valeur, aucun identifiant de question).
- Condition de retrait de `selection_v04` : contrat ENG-06 v1.1 §7 (drapeau de transition). Rapport de mission : `RAPPORT_ENG-06.md`.
- 45 nœuds gelés identiques ; **51 nœuds** : 6 nœuds ajoutés (les 5 d'ENG-02 et « Comprendre et sélectionner »), 2 renommages (« Préparer la rédaction (carnet) », « Comprendre et sélectionner (base) »).

## Reproduction
```
node build/assembler_candidat.js <export_gele.json>      # candidat/workflow_conducteur_v0_4_1_cand.json
node tests/run_tests_hors_ligne.js                       # 142 tests (97 historiques + 9 ENG-02 + 36 ENG-06)
```
Candidat : SHA-256 consigné dans `MANIFESTE_SHA256_v0_4_1_cand.txt`. Preuves : `tests/PREUVES_TESTS_HORS_LIGNE_v0_4_1.{txt,json}`.

Pour le reste (drapeaux historiques, harnais, limites B-1 à B-6, L-1 à L-6), voir `V04_28-11/LISEZMOI_CONDUCTEUR_v0_4_0_cand.md`. Rapport de mission : `RAPPORT_ENG-02.md`.
