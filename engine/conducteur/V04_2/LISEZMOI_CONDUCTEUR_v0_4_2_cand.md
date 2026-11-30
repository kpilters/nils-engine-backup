# NILS — Conducteur v0.4.2-cand : notice (RECETTE, inactif, non fusionné)

Candidat commun v0.4.2 : **ENG-08** (chiffres citables, M8) puis **ENG-05 partie A** (lecture du débrief). Sur la branche `eng/v042`, développement local sous GO 3. Les dossiers `V04_1/` (v0.4.1, `715e4388…`) et `V04_28-11/` (v0.4.0, `daf83f8b…`) sont intacts.
Contrats (font foi) : `preparation/ENG-08/CONTRAT_CHIFFRES_CITABLES_v1_1.md` ; `preparation/ENG-05/CONTRAT_DEBRIEF_v1_1.md` **partie A seulement** (reprend `CONTRAT_DEBRIEF_v1.md` §2 à §6). La partie B (entonnoir) est en **v0.4.3** et n'est pas développée ici.

## Ce qui change par rapport à la v0.4.1
- **Drapeaux** : `VERSION_DRAPEAUX = nils.v04.drapeaux@4`, liste fermée à **11** (les 9 de `@3`, `chiffres_v04`, `debrief_v04`).
  - `chiffres_v04` (ENG-08) : faux par défaut, **réservé au banc** ; trace `traces.v04.chiffres`.
  - `debrief_v04` (ENG-05 A, K-1 accordé, D-089) : faux par défaut, **non réservé au banc** ; sélection de `debrief` sur une demande explicite de débrief d'une partie (règles D-1, D-2) ; trace `traces.v04.debrief` (`nils.v04.debrief@1`).
- **Nouveau module pur `src/chiffres_v04.js`** (ENG-08) : table des chiffres citables du tour et rattachement des nombres cités à leur source ; prédicats de « Valider » recopiés à l'identique.
- **Nouveau module pur `src/debrief_v04.js`** (ENG-05 A) : motifs, table de décision à 11 lignes, cible, combinaison avec `data.analyse_carte`, plafond, identité, recalcul du registre, du thème et du sujet. Recopies de `CS` avec la ligne source. Sans environnement, sans horloge, sans réseau ; ne modifie jamais son entrée.
  - **Mode fixé dans le code** (`DEBRIEF_APPEL`, jamais un paramètre de l'appelant) : **`desactive`** à la livraison. La décision est calculée et tracée, **aucun appel `debrief.*` n'est émis**, le nœud rend son entrée **sans modification** (même objet). Le mode `reel` existe dans le module et dans les tests (fixtures synthétiques) ; son passage dans le candidat exige K-2 (EC-11 levé, avis SECURITY NB-3, fiche P-1, admission par Appels) et une nouvelle empreinte.
  - `CAPACITE_DEBRIEF = 'debrief.dossier_epreuve'` reste **[H, provisoire]** (P-1).
  - `auj` (date du jour, Paris) est **injecté** : le nœud le dérive de `t0` (horloge du nœud gelé « Lire l'appel », déjà dans le flux) ; aucun objet de date n'est utilisé.
- **Nœud « Comprendre et sélectionner »** : après ENG-06 si `selection_v04` est allumé, puis la décision de `debrief` si `debrief_v04` est allumé ; toute exception : la sortie d'ENG-06 (ou l'entrée) est rendue telle quelle. Aucun drapeau allumé : entrée rendue sans modification (V-0).
- **Nœud « v0.4 Validation et restitution »** : `traces.v04.debrief` (clé présente seulement si `debrief_v04` est allumé), motif de journal `v04:debrief:non_emis` si la décision est `debrief` sans appel émis ; `traces.v04.chiffres` reste la dernière clé. Ordre : `…, selection, debrief, chiffres`. Chaque trace isole sa propre exception.
- **Nœud « v0.4 Aiguillage »** : les deux libellés de version du mode terminal (`aiguillage_seul`, `appel_invalide`) portent `nils.conducteur@0.4.2-cand` (écart E-3 d'ENG-08, aligné).
- 45 nœuds gelés identiques ; **51 nœuds** ; mêmes connexions que la v0.4.1. Changent les codes de « Comprendre et sélectionner », « v0.4 Validation et restitution » et, par le module `drapeaux.js` (et, pour l'aiguillage, les libellés de version), « Préparer la rédaction » et « v0.4 Aiguillage ».
- **Signaler, ne pas refuser** : « Valider » est gelé et inchangé ; aucune écriture durable (0).

## Reproduction
```
node build/assembler_candidat.js <export_gele.json>      # candidat/workflow_conducteur_v0_4_2_cand.json
node tests/run_tests_hors_ligne.js                       # 188 tests (142 historiques + 24 ENG-08 + 22 ENG-05 A)
```
Candidat : SHA-256 consigné dans `MANIFESTE_SHA256_v0_4_2_cand.txt`. Preuves : `tests/PREUVES_TESTS_HORS_LIGNE_v0_4_2.{txt,json}`. Profil de reproduction : `outils/reproduire_conducteur_v04.ps1 -Profil v0.4.2`.

Pour le reste (drapeaux historiques, harnais, limites), voir `V04_28-11/LISEZMOI_CONDUCTEUR_v0_4_0_cand.md` et `V04_1/LISEZMOI_CONDUCTEUR_v0_4_1_cand.md`. Rapports de mission : `RAPPORT_ENG-08.md`, `RAPPORT_ENG-05A.md`.
