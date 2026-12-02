# NILS — Conducteur v0.4.2-r-cand, étapes 1 et 2 d'ENG-09 : notice (RECETTE, inactif, non fusionné, étape 2 non qualifiée)

Candidat `nils.conducteur@0.4.2-r-cand`, **55 nœuds** = 45 gelés (code identique à l'octet, 4 renommés) + 10 v0.4.
Branche de l'étape 2 : `eng/v042r-e2`. `main` garde le candidat de l'étape 1 (`0da0d185…`). Les dossiers `V04_2/`, `V04_1/`, `V04_28-11/` sont intacts.
Contrats : `preparation/ENG-09/CONTRAT_V042R_v1.md`, `_v1_1` à `_v1_4`, `AVENANT_AV1_v1_3_projet.md` ; D-107, D-108, D-111, D-136.
Rapports : `RAPPORT_ENG-09_ETAPE1.md` (L, R, P), `RAPPORT_ENG-09_ETAPE2.md` (C, B, RV-1 ; écarts et points ouverts).

## Drapeaux (`nils.v04.drapeaux@5`, 16, liste inchangée)
| Drapeau | Lot | Banc seul | Étape |
|---|---|---|---|
| `redaction_v04` | R : bloc de forme en fin d'`instructions` | non | 1 |
| `savoir_modele_v04` (exige `redaction_v04`) | P : provenance, trace `@2` à l'étape 2 | non | 1, 2 |
| `mesures_latence_v04` | L : trace de latence | non | 1 |
| `comprehension_v04` | C : compréhension, fil, S-5, S-6, RK-4 à RK-9 | non | 2 |
| `effort_bas_banc` | B : `reasoning.effort` à `low` | **oui** | 2 |

Plus aucun drapeau « non livré ».

## Ce qu'ajoute l'étape 2
- **RV-1 (v1.3)** : `traces.v04.provenance` `nils.v04.provenance@2` ; une prescription EOS servie compte comme appui ; un résultat EOS `ok` sans contenu utile vaut `non_couvert`. **S'applique dès que `savoir_modele_v04` est allumé** (seul changement à drapeaux d'étape 1 seuls).
- **Lot C** (`src/comprehension_v04.js`) : tolérance orthographique bornée, lexique de demande, fil technique, réponse courte, S-5 (`eos.consulter` sur un fil putting ou petit jeu), S-6 (calendrier, données), distance et pente comme indices, ligne « LECTURE v0.4 », fait de session `fil_technique`, `aiguillage@2`, trace `nils.v04.comprehension@3`.
- **RK-9** : voie **V9-b** (D-3). L'exercice est retiré du message au modèle ; « Sortie » (gelé) l'enregistre quand même en session (**limite LC-3**).
- **Lot B** : deux nœuds « v0.4 Effort (banc) » entre chaque garde budgétaire et l'appel HTTP ; requête exactement validée par la garde, sinon erreur `CONFIG` et aucun appel ; trace `effort_banc`, motif `v04:effort_bas_banc`.

## Drapeaux éteints
- Les cinq nouveaux éteints : sortie identique à v0.4.2 octet pour octet (hors les deux libellés de version).
- `comprehension_v04` et `effort_bas_banc` éteints : identique à l'étape 1, sauf `traces.v04.provenance` et le motif `v04:provenance:eos_sans_passage` (RV-1).

## Reproduction (dans `engine/conducteur/V04_2R/`)
```
node build/assembler_candidat.js ../CONDUCTEUR_28-11/GEL_C5_v0_1_1/export_conducteur_crSYXfMwpLb9zhEN_ea0847e1.json
node tests/run_tests_hors_ligne.js      # 313 tests = 186 hérités + 52 de l'étape 1 + 75 de l'étape 2
```
Empreinte : `MANIFESTE_SHA256_v0_4_2r_cand.txt`. Preuves : `tests/PREUVES_TESTS_HORS_LIGNE_v0_4_2r.{txt,json}`. Écarts de tests : `tests/DIFF_TESTS_HERITES.txt` (contre v0.4.2), `tests/DIFF_TESTS_ETAPE1_par_etape2.txt`. Référence de comparaison à l'étape 1 : `tests/reference_etape1/`. Profil : `outils/reproduire_conducteur_v04.ps1 -Profil v0.4.2-r`.

## Limites
- LC-3 (ci-dessus). LC-2 (v1.1) : une question EOS signalée comme déjà répondue reste ouverte en session.
- S-5 ne s'applique pas quand « (base) » a déjà choisi `eos.rechercher` (condition 2), voie fermée en recette : voir le rapport, écart A-1.
- Temps avant le premier jeton non observable ; D0-v1 inchangé ; « Sortie » trace la configuration `medium` même quand l'appel part en `low`.
- Aucun appel de modèle, aucune base, aucun réseau : contrôles hors ligne sur fixtures synthétiques. Contenu réel des arbres `PUT-xx` non établi.
