# NILS — Conducteur v0.4.2-r-cand, étape 1 d'ENG-09 : notice (RECETTE, inactif, non fusionné)

Candidat `nils.conducteur@0.4.2-r-cand`. **Étape 1** de la mission ENG-09 : lots **L** (mesures de latence), **R** (bloc de rédaction) et **P** (provenance). Les lots C (compréhension et sélection) et B (effort au banc) sont de l'**étape 2** : **non livrés**.
Branche `eng/v042r`. Les dossiers `V04_2/` (v0.4.2, `d726e5fc…`), `V04_1/` (`715e4388…`) et `V04_28-11/` (`daf83f8b…`) sont intacts.
Contrats (font foi) : `preparation/ENG-09/CONTRAT_V042R_v1.md` (lots L, R, P ; inchangés en v1.1), `AVENANT_AV1_v1_3_projet.md` ; décisions D-100, D-102, D-103 (K3-1 à K3-8 accordés), D-107.

## Ce qui change par rapport à la v0.4.2
- **Drapeaux** : `VERSION_DRAPEAUX = nils.v04.drapeaux@5`, liste fermée de **16** (les 11 de `@4`, puis `redaction_v04`, `savoir_modele_v04`, `comprehension_v04`, `mesures_latence_v04`, `effort_bas_banc`, dans l'ordre de L-1).
  - `redaction_v04` (lot R) : faux par défaut, non réservé au banc.
  - `savoir_modele_v04` (lot P) : faux par défaut, non réservé au banc, **exige `redaction_v04`** (sinon refus, motif `drapeau_sans_prerequis:savoir_modele_v04`).
  - `mesures_latence_v04` (lot L) : faux par défaut, non réservé au banc (K3-7).
  - `comprehension_v04` (lot C) et `effort_bas_banc` (lot B, réservé au banc) : **noms réservés dans la liste fermée, comportement livré à l'étape 2**. Allumés, ils sont **refusés** (`drapeau_non_livre:<nom>`, appel invalide) : aucun drapeau muet.
- **K3-1 (voie R-I)** : les deux nœuds gelés « Requête OpenAI (rédaction) » et « (reprise) » (v0.3.2-mem) sont **renommés** « … (mémoire) » (code, identifiant, paramètres, position identiques à l'octet) ; deux nœuds v0.4 prennent leurs noms d'origine et s'intercalent entre eux et la garde budgétaire. La garde, « Sortie » et « Mémoire (delta et mesures) », qui lisent la requête par son nom, voient donc la requête **réellement envoyée**.
- **Lot R** : le nœud R-I ajoute `'\n' + BLOC_TOUR` comme **dernière partie des `instructions`** (après D0-v1, la couche CORE et, s'il est présent, le bloc mémoire v2), après vérification, dans l'ordre : empreinte du bloc, instructions entrantes et D0/CORE, configuration de recette ; tout écart lève `INTEGRITE` ou `CONFIG`, aucun appel. Bloc constant par combinaison de drapeaux. Propriété facultative `forme` de l'outil `repondre` ; trace `traces.v04.redaction` (`nils.v04.redaction@1`), motif `v04:redaction:hors_plage` (signaler, ne pas reprendre).
- **Lot P** : paragraphe C1-c ajouté au bloc (empreinte distincte) ; propriété facultative `provenance { fond, statut }` ; trace `traces.v04.provenance` (`nils.v04.provenance@1`), motif `v04:provenance:eos_sans_passage`.
- **Lot L** : trace `traces.v04.latence` (`nils.v04.latence@1`) : jetons lus dans l'**usage brut** des nœuds HTTP (corrige `perf:pensee:0` sans toucher à « Valider »), durée par appel, tentatives, volume du contexte, `type_tour_v04` d'après les appels exécutés (DEF-06). Lecture seule.
- **Ordre des traces** : `…, selection, debrief, redaction, provenance, latence, chiffres` ; `chiffres` reste la dernière clé ; chaque trace isole sa propre exception.
- **53 nœuds** = 45 gelés (code identique à l'octet) + 8 v0.4 (6 de v0.4.2 + 2 nœuds R-I). Les 2 nœuds « effort (banc) » du lot B (55 nœuds, L-7) viennent à l'étape 2.
- **Drapeaux éteints** : sortie identique à v0.4.2 octet pour octet, hors les deux libellés de version (`nils.conducteur@0.4.2-r-cand`, `nils.v04.drapeaux@5`) normalisés.

## Reproduction
```
node build/assembler_candidat.js ../CONDUCTEUR_28-11/GEL_C5_v0_1_1/export_conducteur_crSYXfMwpLb9zhEN_ea0847e1.json   # candidat/ (2 fichiers)
node tests/run_tests_hors_ligne.js            # 238 tests = 186 hérités de v0.4.2 + 52 de l'étape 1
node build/generer_blocs.js <CONTRAT_V042R_v1.md> src/blocs_v04.js           # régénère le texte des blocs depuis le contrat
node build/generer_diff_bloc.js <export_gele.json> diff/DIFF_BLOC_REDACTION_v0_4_2r.md
```
Candidat : SHA-256 consigné dans `MANIFESTE_SHA256_v0_4_2r_cand.txt`. Preuves : `tests/PREUVES_TESTS_HORS_LIGNE_v0_4_2r.{txt,json}`. Écarts des tests hérités : `tests/DIFF_TESTS_HERITES.txt`. Profil de reproduction : `outils/reproduire_conducteur_v04.ps1 -Profil v0.4.2-r`.
Rapport de mission : `RAPPORT_ENG-09_ETAPE1.md` (exigence, fichier, ligne, test ; écarts ; points ouverts).

## Limites
- Le temps avant le premier jeton n'est pas observable (requête sans flux) : tracé à `null`, motif `voie_sans_flux`.
- D0-v1 et la couche CORE restent inchangées : leurs passages « Tu choisis librement la forme et la longueur… » et « elle ne contraint ni la forme, ni la longueur… » restent en contradiction avec le bloc, qui dit primer sur eux (D0-v2, CONTRAT §3.5).
- Aucun appel de modèle n'a été exécuté : tous les contrôles sont hors ligne, sur fixtures synthétiques ; les nœuds gelés (base, mémoire, garde, adaptateur) sont exécutés tels qu'exportés.
