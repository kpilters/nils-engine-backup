# RAPPORT ENG-02 — candidat v0.4.1 du conducteur (AV-1, option B)

- **Mission** : ENG-02, mandat ZEUS 30/11/2026, GO 3 (D-070), développement par anticipation (D-074). **Statut : livré pour qualification ; aucune fusion ; l'avenant n'est pas gelé par Kris.** DEVOS ne prononce pas sa recette.
- **Branche** : `eng/02-v041`, depuis `main` `decf2fc`. **Dernier commit de code testé** : `86ab46e` (le commit du rapport vient après).
- **Statuts** : [V] vérifié par exécution ou lecture dans cette mission ; [D] déclaré ; [I] inconnu.

## 1. Commits
| Commit | Contenu |
|---|---|
| `0b1709b` | copie à l'identique de `V04_28-11` vers `V04_1` (point de départ, diff = vide) |
| `b9b05bb` | `drapeaux.js`, `controle_contexte.js` (`controlerCarnetServi`), 3 nœuds, `assembler_candidat.js` |
| `62b2783` | `run_tests_hors_ligne.js` : libellés de version + 9 tests ENG-02 |
| `86ab46e` | notice v0.4.1, candidat assemblé, preuves, `verifier_import.js` (chemin par défaut) |
| suivant | manifeste v0.4.1 et ce rapport |

## 2. Points inconnus levés avant de coder [V]
1. **Entrée du nœud « (carnet) »** : sa seule entrée est « Préparer la rédaction (base) » (connexion unique dans l'export gelé), et le nœud lit `$input.first().json` = `b`. Il rend `{ ...b, requete_anthropic, radar_txt, memoire_tour }` (3 clés modifiées) ou `{ ...b, memoire_tour }`. La restauration depuis « (base) » est donc exacte.
2. **Forme de `memoire_tour` en refus v0.3.2** : `{ actif:true, statut:'refus', motif, transmis:false, refs:{}, duree_lecture_ms, n_lignes:0, n_engagements:0, n_exclus:0, section_caracteres:0, fiche_presente:false, compte_present:false, tnc_fiche:null, tnc_compte:null }`. Forme `{ actif:false }` si la mémoire n'est pas demandée.

## 3. Écarts et précisions par rapport au contrat (à arbitrer par ATHÉNA)
1. **`memoire_tour` au retrait.** La formule du §3.1 (`{ ...mt, transmis:false, refs:{}, statut:'refus', motif }`) garderait `n_lignes`, `section_caracteres`, `fiche_presente`… non nuls : « Mémoire (delta et mesures) » rapporterait des éléments « transmis » alors qu'aucun ne l'est, ce qui contredit RR-2 et le test 6 (« résultat d'une lecture refus »). **J'ai appliqué la forme complète d'un refus gelé** (compteurs à zéro, `duree_lecture_ms` conservée, motif `controle_contexte`). Le test 6 prouve l'égalité exacte avec la sortie du nœud gelé en refus. Aucune donnée du carnet n'est en jeu. Si ATHÉNA tient à la formule littérale, c'est une ligne à changer.
2. **`memoire.lire` n'est pas dans « Appels (initial) »** mais dans « Préparer les appels » (le plan d'appel, une occurrence dans tout le candidat), exécuté par « Appels (initial) » (sous-workflow, successeur unique). Le test 7 vérifie cela. Le texte du contrat (§1 et §3.2-7) est à rectifier.
3. **Code défensif C0** (hors contrat) : entrée mal formée de la garde, donc non conforme et retrait (repli sûr).
4. **`.last()` au lieu de `.first()`** pour lire « Préparer la rédaction (base) » (restauration) et `v04_controle` (nœud de validation) : « (base) » précède toujours « (carnet) » dans un même passage, donc `.last()` désigne le passage courant sans dépendre de la règle d'indice d'exécution de n8n. Identique à `.first()` quand le nœud ne s'exécute qu'une fois. **[I]** : le comportement n8n au second passage (après complément) n'est pas démontrable hors ligne ; à vérifier en recette.
5. Bloc `session` de la garde : `vide: null`, motif `non_evalue_par_la_garde` (le contrat ne dit rien). Bloc `carnet` : `vide` vrai si rien servi ou retiré.
6. Au retrait, la requête OpenAI reçoit encore le bloc d'instructions mémoire (« Requête OpenAI (rédaction) » l'ajoute dès `actif === true`), comme pour un refus v0.3.2. C'est le comportement gelé, reproduit par le test 6.

## 4. Tests [V] (Node `780f44f2…`, extraction neuve hors dépôt, `--permission`)
- Extraction : `git clone -c core.longpaths=true --no-hardlinks --branch eng/02-v041` dans le scratchpad ; `--allow-fs-read=<extraction>`, `--allow-fs-write=…\V04_1\candidat` et `…\V04_1\tests`. Après exécution : `git status` vide (assemblage et preuves reproduits à l'identique).
- **Résultat : 106/106, 0 échec, 0 ignoré** = **97 historiques** (les 97 noms de `V04_28-11` sont retrouvés, tous OK) **+ 9** ENG-02 (`ENG-02 1/9` à `9/9`).
- Test 1 : 1 024 comparaisons (128 combinaisons des 7 autres drapeaux, avec et sans la clé explicite à faux, 3 entrées pour le nœud de rédaction, plus le nœud de validation) contre le code v0.4.0 du dossier `V04_28-11`.
- Tests 2 à 6 exécutent le **nœud gelé « (carnet) » de l'export** (code lu dans l'export) sur fixtures synthétiques, puis la garde, puis les nœuds gelés aval « Requête OpenAI (rédaction) » et « Mémoire (delta et mesures) ».
- Non fait : contrôle de mutation (je n'ai pas affaibli le code pour vérifier que chaque test échoue) ; exécution n8n ; second passage n8n.
- Reproduction : commandes du §8.

**CA** (état constaté, sans recette) : CA-1 [V] (diff admis : lignes 1, 8, 41, 232-235, plus l'insertion des tests, voir §6). CA-2 [V]. CA-3 [V] (45 nœuds gelés, export `792622d8…` : tests existants). CA-4 [V] (3 assemblages, dont 1 dans l'extraction sous permission : même empreinte). CA-5 : `V04_28-11` non modifié [V] (`git diff` vide ; candidat v0.4.0 toujours `daf83f8b…`) ; **le rejeu du script en vigueur n'a pas été fait** (je ne l'ai pas lancé en mode exécution : il clone et écrit dans `C:\NILS\repro_*`). CA-6 [V] avec réserve, voir §5. CA-7 [V] (tests 3 et 8 : le marqueur synthétique du carnet n'apparaît ni dans `v04_controle` ni dans `traces` ni dans le journal).

## 5. EX-3 v2 : recomptage `outils/reproduire_conducteur_v04.ps1 -Recompter <extraction>`
`42 fichiers .js, 106 blocs de code, 23 occurrences sous exception nommée, 1 NON exemptée` : **`fetch | V04_1/tests/run_tests_hors_ligne.js | ligne 70`**. C'est la même ligne que l'exception (ii) de `V04_28-11/tests/run_tests_hors_ligne.js` l. 70 (regex d'interdiction dans un test), mais le script ne l'exempte que pour le chemin `V04_28-11`. Aucune autre occurrence : **le nouveau code n'ajoute aucune occurrence**. Le critère « 0 hors exception » n'est donc **pas atteint à la lettre avec le script inchangé** ; il l'est après l'ajout du paramètre n° 4 ci-dessous. Script non modifié.

## 6. Équivalence drapeaux éteints, diff du code [V]
- Tous drapeaux éteints (ou `controle_contexte` explicite à faux) : sortie de « Préparer la rédaction » **identique** à v0.4.0 (test 1) ; nœud de validation identique **hors `traces.v04`**, et `traces.v04` identique aux seules chaînes de version près (`…@0.4.1-cand`, `drapeaux@2`) ; « Aiguillage » : mêmes sorties, version seule changée dans les cas terminaux. Les 4 variantes V-0 historiques passent.
- Diff des sources (hors tests) : `drapeaux.js` (8e drapeau, version `@2`), `controle_contexte.js` (+`controlerCarnetServi`, version `@2`), `n_preparer_redaction.js` (garde), `n_validation.js` (+`controle`, +motif, version), `n_aiguillage.js` (version), `assembler_candidat.js` (module, noms, version). Commande : `git diff 0b1709b 86ab46e -- engine/conducteur/V04_1/src engine/conducteur/V04_1/build`.
- Diff des tests : `diff <(tr -d '\r' < V04_28-11/tests/run_tests_hors_ligne.js) <(tr -d '\r' < V04_1/tests/run_tests_hors_ligne.js)` : lignes 1, 8, 41 (libellés), 232-235 (noms de preuves) et insertion de 134 lignes (9 tests).

## 7. Empreintes
| Objet | SHA-256 |
|---|---|
| **Candidat v0.4.1** `candidat/workflow_conducteur_v0_4_1_cand.json` (421 184 octets, 50 nœuds, `active:false`) | **`2585022664575aff63b484fe84344254254c72eb079ac6462cf90ff63b0f41ce`** |
| `candidat/codes_noeuds_v04.json` | `3edb2dc4aa6e54c0…` (complet dans le manifeste) |
| `tests/run_tests_hors_ligne.js` | `f844528d2e020672…` |
| Export gelé | `792622d8…` inchangé |
| Candidat v0.4.0 | `daf83f8b…` inchangé |
| Manifeste | `MANIFESTE_SHA256_v0_4_1_cand.txt` |

## 8. Banc de continuité CONT [V]
`qualification/nrleg_cont/harnais_cont.js` (QUALYS, non modifié) code en dur `V04_28-11`, le fichier candidat v0.4.0 et `daf83f8b…`. Rejeu sur une **copie privée** (scratchpad, hors dépôt) où seules ces 4 chaînes sont remplacées (chemin, nom de fichier, empreinte attendue) ; sur l'extraction, `--permission` en lecture seule, `--date 2026-11-30`.
- Cas du dépôt, tels quels : **48 PASSÉ, 1 ÉCHEC (SYNTH-CONT-08-04, F-1 déjà connu, identique à v0.4.0), 1 NON EXÉCUTABLE (SYNTH-CONT-05-05)**. **Empreinte des résultats `e0eebc6d…` identique à celle du rapport QUALYS sur v0.4.0 : aucune régression.** Deux exécutions identiques.
- SYNTH-CONT-05-05 reste « non exécutable » parce que le **fichier du cas** porte `statut_cas: conditionnel_AV-1` (fichier QUALYS, que je ne modifie pas). Sur une copie du dossier de cas où seules ces deux lignes de métadonnées sont retirées (attendus intacts) : **05-05 PASSÉ (5 contrôles), 49/50**, seul 08-04 en échec. L'hypothèse B est donc exécutable sur v0.4.1 ; **c'est à QUALYS de lever le statut** et de faire adapter le harnais (chemin, nom, empreinte).
- Harnais copie `00efdbf5…` ; original `b9d9786…`.

Reproduction (PowerShell, `$x` = extraction neuve) : `node --permission --allow-fs-read=$x --allow-fs-write=$x\engine\conducteur\V04_1\candidat --allow-fs-write=$x\engine\conducteur\V04_1\tests build\assembler_candidat.js ..\CONDUCTEUR_28-11\GEL_C5_v0_1_1\export_conducteur_crSYXfMwpLb9zhEN_ea0847e1.json` puis `… tests\run_tests_hors_ligne.js` (depuis `$x\engine\conducteur\V04_1`). Attention : `--allow-fs-read` exige le chemin réel (ici `C:\Users\KT Server\…`), pas le nom court 8.3.

## 9. Paramètres à ajouter à `reproduire_conducteur_v04.ps1` (non modifié ; pour contrôle du diff par SECURITY)
1. `-DossierV04` (défaut `V04_28-11`, nouveau : `V04_1`) en remplacement de `$RelV04` (l. 84), et aux l. 436 et 481 (dossier, `--allow-fs-write` assemblage `candidat`) et l. 19-20.
2. `-CandidatSuivi` : nom de fichier (`workflow_conducteur_v0_4_1_cand.json`) et **`-CandidatSha256`** (`2585022664575aff…`) pour l. 90.
3. `-TestsAttendus` (défaut 97, nouveau **106**) pour l. 532-536, plus le nom des 2 fichiers de preuves (`…_v0_4_1.{json,txt}`) et du manifeste.
4. L'exception (ii) de `Get-Exception` (l. 127) à rendre dépendante de `$RelV04` (elle l'est déjà par variable, donc elle suivra le paramètre 1) : **sans cela, 1 occurrence hors exception** (§5). Une exception supplémentaire pour `V04_28-11` ne doit pas être retirée si les deux dossiers sont comptés ensemble (le comptage porte sur tout `engine/conducteur`).
5. Garde-fou : refuser les valeurs hors liste fermée (`V04_28-11`, `V04_1`) et conserver la vérification `daf83f8b…`/97 comme profil par défaut, de sorte que le profil v0.4.0 reste reproductible tel quel (CA-5).

## 10. Limites et divers
- Non exécuté : n8n, tout test en ligne, recette distante, rejeu du script de reproduction en mode exécution, contrôle de mutation. Aucune lecture de G:, du laboratoire, de Hermes ; aucun MCP ; aucun réseau.
- Hors périmètre non touché : `contrats/`, `V04_28-11/`, `.claude/`, `.gitignore`, configuration Git, `qualification/`, script de reproduction.
- Le dépôt contenait, avant ma mission, des modifications étrangères non commitées (`preparation/K2/PAQUET_K2.md`, `preparation/ENG-06/`, `preparation/K2/INTERVENTION_KRIS_04.md`, `etudes/ATLAS-E02/`) : je ne les ai pas ajoutées.
- Un `git rm --cached -r .` suivi de `git reset` a été lancé par erreur dans `V04_1` avant tout `git add` : sans effet (index vide à cet endroit).
- Une commande lisant la configuration Git (`git config core.autocrlf`) a été refusée ; je ne l'ai pas contournée.
- Prochaine action proposée : ZEUS transmet à ATHÉNA les écarts §3 (surtout 1 et 2) ; QUALYS lève le statut de SYNTH-CONT-05-05 et adapte le harnais ; SECURITY contrôle le diff du script (§9) ; qualification de v0.4.1 après gel de l'avenant par Kris.
