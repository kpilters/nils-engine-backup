# NILS — Conducteur v0.4.2-cand : notice (RECETTE, inactif, non fusionné)

Mission ENG-08 (D-085, K2-9, mesure M8), développement local sous GO 3. Contrat : `preparation/ENG-08/CONTRAT_CHIFFRES_CITABLES_v1_1.md` (v1.1, fait foi). Candidat commun v0.4.2 : ENG-08 d'abord, puis ENG-05 (mission distincte, sur la même branche `eng/v042`). Les dossiers `V04_1/` (v0.4.1, `715e4388…`) et `V04_28-11/` (v0.4.0, `daf83f8b…`) sont intacts.

## Ce qui change par rapport à la v0.4.1
- **Nouveau drapeau `chiffres_v04`** (faux par défaut, **réservé au banc** : hors chaîne `banc`, refusé et éteint, `drapeau_banc_seul:chiffres_v04`). `VERSION_DRAPEAUX = nils.v04.drapeaux@4`, liste fermée à **10** drapeaux à ce stade (les 9 de `@3` et `chiffres_v04`) ; `debrief_v04` d'ENG-05 sera ajouté ensuite, **sans nouveau passage de version** (11 drapeaux, contrat ENG-08 v1.1 §3).
- **Nouveau module pur `src/chiffres_v04.js`** (`nils.v04.chiffres@1`) : table des chiffres citables du tour (valeur, unité **déclarée**, source : compétence / calcul / passages / carnet / diagnostic / épreuve / état / message / historique), rattachement de chaque nombre **cité** dans le texte servi (zones `reponse` puis `choix`), déclarations `chiffres_utilises`, comptes. Les prédicats de « Valider » (`num`, `arrondiOk`, `RECO_CUE`, `PERSO_CUE`, `UNITE`, `TROU_AVANT`, `TROU_APRES`) sont **recopiés à l'identique** (lignes citées dans le module ; un test les compare au code gelé).
- **Nœud « v0.4 Validation et restitution »** : si `chiffres_v04` est allumé, `traces.v04.chiffres` (toujours la **dernière** clé de `traces.v04`) et, si au moins un chiffre cité n'est pas rattaché, le motif de journal `v04:chiffres:non_rattache`. Toute exception : `{ version, erreur: 'trace_indisponible' }`. Version du nœud : `nils.conducteur@0.4.2-cand`.
- **Signaler, ne pas refuser** (K-3 ouvert, non implémenté) : « Valider » est gelé et inchangé ; la trace n'altère ni le texte servi, ni `delta`, ni les décisions, ni les écritures (0).
- **K-2** : la trace porte des **valeurs** de données de jeu associées à leur source ; chaîne banc et profils synthétiques seulement. Aucun texte (réponse, message, historique, résultat, passage), prénom, identifiant, `session_id` ni UUID.
- 45 nœuds gelés identiques ; **51 nœuds** ; mêmes connexions que la v0.4.1. Seuls changent les codes de « v0.4 Validation et restitution » et des trois nœuds v0.4 qui embarquent `drapeaux.js` (voir `RAPPORT_ENG-08.md`, écart E-1 sur le test T-2).

## Reproduction
```
node build/assembler_candidat.js <export_gele.json>      # candidat/workflow_conducteur_v0_4_2_cand.json
node tests/run_tests_hors_ligne.js                       # 166 tests (142 historiques + 24 ENG-08)
```
Candidat : SHA-256 consigné dans `MANIFESTE_SHA256_v0_4_2_cand.txt`. Preuves : `tests/PREUVES_TESTS_HORS_LIGNE_v0_4_2.{txt,json}`. Profil de reproduction : `outils/reproduire_conducteur_v04.ps1 -Profil v0.4.2`.

Pour le reste (drapeaux historiques, harnais, limites), voir `V04_28-11/LISEZMOI_CONDUCTEUR_v0_4_0_cand.md` et `V04_1/LISEZMOI_CONDUCTEUR_v0_4_1_cand.md`. Rapport de mission : `RAPPORT_ENG-08.md`.
