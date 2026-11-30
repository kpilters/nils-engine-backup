# QUAL-V041-R2 — Requalification complète du candidat v0.4.1 après le cycle de correction n° 1 (niveau 1)

- **Émetteur** : QUALYS. **Date** : 30/11/2026. **Mandat** : ZEUS, GO 3 (D-080). **Objet** : levée de la réserve R-2 de QUAL-V041 (R-5.1-a non réalisée).
- **Candidat** : branche `eng/q-v041`, HEAD `99f69ab92e363e505c1082af389ec350cfddcdfd` (rebasée sur `main` `eada56f`), `engine/conducteur/V04_1/candidat/workflow_conducteur_v0_4_1_cand.json` **`715e4388994ddc1e58515fbe54a1faa0cde30b51dca8d66f0c7f1b450ef295ca`** (457 893 octets, 51 nœuds).
- **Contrats appliqués** : AV-1 v1.2 (`preparation/ENG-01/AVENANT_v0_4_E1_E2_v1_2.md`, qui renvoie à la v1 et à la v1.1 pour le reste) ; ENG-06 v1.1 (`preparation/ENG-06/CONTRAT_CORRECTION_SELECTION_v1_1.md`) ; R-5.1-a (`preparation/ENG-06/CONFIRMATIONS_ENG-06.md` §3, adoptée par D-080) ; SPEC v1.1 §10 ; `CONDITIONS_RETRAIT_DRAPEAUX.md`. **Aucun n'est gelé** (K2-1 ouvert).
- **Branche de qualification** : `eng/q-v041-r2` (depuis `99f69ab`). Banc v0.3 et oracle : `2c9a603` ; ce rapport : commit suivant. Rien n'est fusionné.
- **Statuts** : [V] vérifié par QUALYS (commande rejouée) ; [D] déclaré ; [I] inconnu. Le rapport de DEVOS `RAPPORT_CORR-1.md` n'a servi qu'à cibler les contrôles, pas comme preuve.

---

## 1. Verdict (niveau 1)

**ACCEPTÉ AVEC RÉSERVES.** Le candidat `715e4388…` est conforme aux contrats cités, sur tous les contrôles hors ligne rejoués. R-5.1-a est réalisée, et sa conformité a été vérifiée par un oracle indépendant écrit à partir du texte du contrat. La série complète de QUAL-V041 a été rejouée : aucune régression. La réserve R-2 de QUAL-V041 est **levée**. Les réserves restantes (§6) bornent la portée de l'acceptation, sans masquer de doute sur la conformité.

| Contrôle | Résultat | Statut |
|---|---|---|
| Assemblage depuis l'export gelé `792622d8…`, sur des fichiers supprimés au préalable | `715e4388…`, 51 nœuds ; `codes_noeuds_v04.json` `6631625c…` ; arbre propre | [V] |
| Manifeste `V04_1` | 26/26 conformes (`sha256sum -c`) | [V] |
| Tests hors ligne v0.4.1 | **142/142** (dont T-24 et T-25) ; preuves régénérées **identiques octet pour octet** aux preuves livrées | [V] |
| `V04_28-11` intact | `daf83f8b…`, aucun diff avec `main` ; **97/97** ; preuves régénérées : seuls `date` et `node` diffèrent (les preuves livrées ont été produites sous `v22.23.5`) | [V] |
| Structure (CA-3, AV-1 §3) | 45 nœuds gelés identiques par identifiant, 2 renommages, 6 ajouts, connexions gelées retrouvées ; candidat inactif, `callerIds` vide ; aucun motif EX-3 dans les nœuds ajoutés | [V] |
| T-1 (V-0, drapeau éteint), vérification indépendante | 187 tours × 6 variantes : sortie = entrée, même objet ; « (base) » = code gelé `b13b8bc8…` | [V] |
| T-11 (drapeau allumé), vérification indépendante | 5 tours modifiés, tous par S-2 (U-27, M2-03, M2-28, R3-020, R3-073) ; 0 violation d'invariant ; **M2-03 donne désormais `habitudes_entrainement: [vendredi]`** | [V] |
| **R-5.1-a, oracle indépendant** (§3.2) | **227/227 conformes** : 187 tours gelés et 40 messages synthétiques, dont 27 avec un marqueur et 21 autocorrections effectives | [V] |
| CA-1 (diff limité des tests) | +10 lignes et 0 retirée par rapport au candidat qualifié ; ligne 70 identique à celle de `V04_28-11` (`81ad5a8a…2960`) | [V] |
| CA-6 (EX-3 v2) | script `2a1abd76…552b` (validé par SECURITY [D]), `-Recompter -Profil v0.4.1` : 44 fichiers, 108 blocs, 24 occurrences sous exception, **0 non exemptée** | [V] |
| CA-8 (normalisation recopiée) | 192/192 égalités avec la ligne gelée de CS | [V] |
| Banc CONT v0.3 (106 cas), drapeaux éteints et allumés | **0 échec compté, 0 régression**. Allumé : 96 PASSE et 10 cibles ; 50/50 cas CONT | [V] |
| Équivalence avec v0.4.0, drapeaux éteints | 190/191 tours identiques, sous chacun des 7 profils ; la seule différence est attendue (P6-04) | [V] |
| Pouvoir de discrimination du banc | sur l'ancien candidat `bcee7cb7…`, 6 échecs comptés (P5-17, P5-19 à P5-22, P6-01) | [V] |
| Déterminisme | 24 passes exécutées deux fois : **24/24 fichiers de sortie identiques octet pour octet** | [V] |
| Intégrité | 246 fichiers suivis hachés avant les contrôles. Après : seuls mes 4 fichiers de banc ont changé, plus un fichier de SECURITY modifié hors de mon action (§8). Rien dans `engine/`, `contrats/`, `outils/` ni `DECISIONS.md` | [V] |

---

## 2. Version testée et conditions

| Élément | Valeur |
|---|---|
| Extractions | `git clone -c core.longpaths=true --no-hardlinks`, dans le scratchpad de la session, hors du dépôt : `x` et `b` (`eng/q-v041` `99f69ab`), `f` (`eng/q-v041-r2` `2c9a603`, passes du banc), `r0` (`79c68a3`, ancien candidat, pour la discrimination seulement). Après exécution, `git status --porcelain --untracked-files=all` est vide dans les quatre (dans `b`, après restauration des preuves datées de `V04_28-11`) |
| Node | `C:\NILS\outils-externes\node-v22.22.3\node.exe` v22.22.3, `780f44f2…0ac9b` ; `--permission` partout ; écriture limitée à `candidat\` (assemblage) et `tests\` (tests) |
| `date_ref` | `--date 2026-11-30` fixée pour les passes |
| Outils QUALYS | harnais v0.3 `9e50ccdb…c5d1` ; comparateur `bdd854d9…580f` ; oracle `qualification/v041r2/oracle_s2_r51a.js` `3e17d17e…3f1d` ; `verif_structure.js` `e2bc209e…558f` et `verif_t1_t11_187.js` `e2cc3eac…bf49` (inchangés) ; cas P5 `a58683a9…4612`, P6 `a4feb69f…025` |
| Corpus | 187 tours gelés (plan P2-a `07d9bc7c…`, R3 v1.1 `4a5d49ee…`, banc ouvert, D-067) ; banc CONT, couche ouverte (mon corpus, non gelé). Les messages ne sont pas reproduits ici |

---

## 3. R-5.1-a et contrats

### 3.1 Lecture du code contre le texte

La correction de `src/selection_v04.js` (+24/−2) reprend littéralement CONFIRMATIONS §3 : liste `MARQ` identique, `non` seul exclu, dernière correspondance, retrait des jours présents seulement avant le marqueur, report de classe sur `jc`, `VERSION_SELECTION = nils.v04.selection@2`. L'ordre S-4, S-1, S-3, S-2 est inchangé, et aucun autre fichier de code n'est modifié depuis `bcee7cb7…`. [V]

**Lecture retenue** : le texte dit « le dernier jour retiré ». Un jour n'est retiré de D, C ou H que s'il y figurait, c'est-à-dire s'il avait une classe. Le code retient donc le dernier jour **classé** parmi les jours retirés. C'est aussi la lecture de mon oracle. Pour qu'elle soit explicite au gel, je la signale à ATHÉNA (O-11).

### 3.2 Oracle indépendant (`qualification/v041r2/oracle_s2_r51a.js`)

L'oracle recopie les motifs R-5.1 et R-5.1-a **du texte des contrats**, pas du code. La normalisation vient de la ligne gelée de CS, extraite de l'export gelé. « (base) » est exécuté depuis l'export gelé, et le nœud v0.4 tel qu'il est livré dans le candidat, drapeau allumé. L'oracle compare ensuite les opérations `preference` de `ops_code` (`disponibilites`, `indisponibilites`, `habitudes_entrainement`) et vérifie qu'aucune autre opération ne change.
- **187 tours gelés : 187/187 conformes**.
- **40 messages synthétiques : 40/40 conformes**. Ils couvrent les 3 cas de T-24 et T-25, plusieurs marqueurs successifs, le report d'une classe contrainte ou habitude, un jour cité aussi après le marqueur, `non` seul, « plutôt que », un marqueur sans jour ou en tête de message, les majuscules et les accents, un engagement suivi d'une correction, et des états `disponibilites` ou `indisponibilites` (T-21, T-22, croisements avec R-5.1-a).

### 3.3 Critères

- **AV-1 v1.2 §2** : la liste fermée des 9 drapeaux est inchangée (`drapeaux.js` n'est pas modifié). `@3` est vérifié par P6-01, et `selection@2` par P6-01 (sur le banc) et T-25. La description « S-1 à S-4 » est conforme : O-4 de QUAL-V041 est soldé. [V]
- **AV-1 §1 et I-1** : les tests AV-1 §3.2 (9) sont verts. P6-05 passe hors ligne. [V] hors ligne ; [I] en ligne.
- **ENG-06** : CA-1 à CA-8 conformes (§1). Les tests ENG-06 passent à 36 (T-1 à T-25). CA-5 : le script n'a été exécuté qu'en `-Recompter`.
- **Condition de retrait de `selection_v04`, point (1)** : 40 cas S-1 à S-4, R-5.1 et R-5.1-a, avec 36 passés, 0 échec compté, 4 cibles hors contrat et 0 régression. **Remplie sur le banc ouvert.** Point (2) : T-11, 5/5 tours expliqués, **remplie**. Points (3) et (4) : ouverts (recette, K-3).
- **`controle_contexte`** : 11 tours mémoire, 11 conformes, 0 retrait ; 05-05 passe. Inchangé par rapport à QUAL-V041.

---

## 4. Banc CONT v0.3 (`qualification/nrleg_cont/`)

### 4.1 Changements (commit `2c9a603`), sans aucun attendu affaibli

- **Empreinte par profil** : la liste fermée `PROFILS` contient `v0.4.0` (`daf83f8b…`), `v0.4.1` (`715e4388…`) et `v0.4.1-r0` (`bcee7cb7…`, historique, réservé à la démonstration de discrimination). Le paramètre `--profil` est ajouté. `--dossier` reste accepté et désigne le profil en vigueur du dossier : sa sortie est identique octet pour octet à celle de `--profil v0.4.1`. Le harnais s'arrête (code 2) si le profil est hors liste, si le profil et le dossier sont incohérents, ou si l'empreinte ne correspond pas : profil `v0.4.1-r0` sur le nouveau candidat, ou `v0.4.1` sur l'ancien. Aucun attendu n'est porté par le profil.
- **SYNTH-PRIN-P6-01 : l'attendu suit le contrat, pas le candidat.** AV-1 v1.2 §2 fixe `VERSION_SELECTION@2`. L'attendu passe de `@1` à `@2`, avec la même égalité stricte. Ce n'est pas un affaiblissement : le contrôle exige désormais la version du contrat en vigueur, et l'ancien candidat y échoue.
- **SYNTH-PRIN-P5-17** : R-5.1-a le réalise. Le cas passe de `cible_D075` à `corrige_par: selection_v04`, attendu inchangé (`habitudes_entrainement: [vendredi]`), avec un contrôle ajouté (plus aucune `disponibilites` posée).
- **8 cas ajoutés** : P5-19 à P5-22 (T-24 b et c dans le graphe, dernière correspondance, report de la classe contrainte), qui sont `corrige_par` ; P5-23 (un jour cité aussi après le marqueur reste) et P5-24 (T-25 dans le graphe, sur deux tours) ; P5-25 et P5-26, deux **cibles** hors contrat (`non` seul ; un jour non classé après le marqueur). Le banc passe à **106 cas** (50 CONT et 56 par principe).
- Le comparateur nomme désormais les passes par profil. Sa logique est inchangée.

### 4.2 Résultats (depuis `f`, `2c9a603`)

| Passe | Cas | PASSE | ECHEC compté | ECHEC_ATTENDU | NON_APPLICABLE | Empreinte des résultats |
|---|---|---|---|---|---|---|
| v0.4.0, éteint | 106 | 66 | **0** | 37 | 3 | `2561b1fd…6e50` |
| v0.4.1, éteint | 106 | 66 | **0** | 37 | 3 | `4f0c6263…a629` |
| v0.4.1, `controle_contexte` | 106 | 68 | **0** | 37 | 1 | `67275112…a8a9` |
| v0.4.1, `selection_v04` | 106 | 94 | **0** | 10 | 2 | `86307e72…bed7` |
| **v0.4.1, les deux allumés** | 106 | **96** | **0** | **10** (cibles) | 0 | `a04bd9f2…4e70` |
| v0.4.1-r0 `bcee7cb7…`, allumé (discrimination) | 106 | 90 | **6** | 10 | 0 | — |

- **Couche CONT (50 cas)** : drapeaux éteints, 48 PASSE, 08-04 en échec attendu et 05-05 non applicable, comme en ALP-Q4 et QUAL-V041. Drapeaux allumés : **50/50**.
- **Cas par principe (56)**, drapeaux allumés : 46 passés, 0 échec compté, 10 cibles (P1-10, P1-11, P1-13, P3-03, P3-04, P4-04, P5-16, P5-18, P5-25, P5-26). Drapeaux éteints : 18 passés, 26 `corrige_par` et 10 cibles en échec attendu, 2 non applicables ; les 26 `corrige_par` passent tous drapeaux allumés.
- Par principe, drapeaux allumés : P1 24/30, P2 9/9, P3 5/8, P4 4/5, P5 23/28, P6 6/6. Le reste est fait des cibles listées ci-dessus.
- **Régressions** : **0**, avec v0.4.0 éteint pour référence, sur toutes les passes v0.4.1. Les modes `sans_v04`, `hist_aiguillage_seul` et `hist_tous` ont des échecs connus du banc (pas de `traces.v04`, ou voie terminale sans rédaction), **identiques sur v0.4.0 et v0.4.1** et sans régression entre les deux.
- **Discrimination** : sur `bcee7cb7…`, le banc v0.3 trouve exactement les 6 manques attendus : P5-17 (`[jeudi, vendredi]`), P5-19, P5-20, P5-21, P5-22 et P6-01 (`@1`).

### 4.3 Équivalence tour par tour (v0.4.0 contre v0.4.1, même profil de drapeaux ; 103 cas comparables, 191 tours)

| Profil | Tours identiques | Différence |
|---|---|---|
| éteint ; `eteint_explicite` ; `hist_qualification`, `index_memoire`, `propositions_memoire`, `conseil_decider`, `eos_ouvert`, `conserver_texte_synthetique` | **190/191** | P6-04 seulement : `drapeau_inconnu` sur v0.4.0, `drapeau_non_booleen` sur v0.4.1, et refus de l'appel dans les deux cas (attendu, comme en QUAL-V041) |
| `sans_v04` | **191/191** | — |
| `hist_aiguillage_seul`, `hist_tous` | 190 à libellé de version près (O-3) + P6-04 | — |
| allumé (contre v0.4.0 éteint) | 151 tours diffèrent par `traces.v04` seulement ; 40 sur le fond | 36 sont rattachés à une correction tracée. Les 4 autres s'expliquent : P3-01 t3, P4-04 t2 et **P5-24 t2** sont la conséquence d'état d'une correction du tour précédent (P5-24 t2 a `selection_regles = []`, ce que le cas contrôle) ; P6-04 est décrit plus haut |

---

## 5. Déterminisme et intégrité

- Les 24 passes (10 profils sur v0.4.0, 14 sur v0.4.1), exécutées deux fois, donnent **24/24 fichiers de sortie identiques octet pour octet**.
- 246 fichiers suivis (`engine`, `contrats`, `preparation`, `outils`, `qualification`, `DECISIONS.md`) ont été hachés avant les contrôles, sur la copie de travail à `99f69ab`. Après, ils restent identiques, sauf mes 4 fichiers de banc (commités dans `2c9a603`) et `preparation/ENG-06/SEC-NE-18_sortie_v0_4_1.md` (§8). Il n'y a aucun diff dans `engine/`, `contrats/`, `outils/` ni `DECISIONS.md` entre `99f69ab` et `eng/q-v041-r2`.

---

## 6. Réserves restantes (pour la recette et le gel)

- **R-1, contrats non gelés.** L'acceptation vaut pour AV-1 v1.2, ENG-06 v1.1 et R-5.1-a (CONFIRMATIONS §3), tels qu'ils sont aujourd'hui. Le gel relève de K2-1 (Kris). Toute modification de contrat ou de code impose une requalification complète : une commande par passe (§10).
- **R-3, inconnus de recette** (inchangés) :
  - (a) **fusion T3 réelle** des clés `indisponibilites` et `habitudes_entrainement`, contrôle SYNTH-DEMO-10 (CONFIRMATIONS §1 point 4). Une clé rejetée est un défaut bloquant pour S-2 ;
  - (b) **I-1 en ligne** (garde au second passage, `.last()`) ;
  - (c) **comportement du modèle** (niveaux 2 et 3, grille `GRILLE_QUALITE_v1`).
- **R-4 (nouvelle), limites de R-5.1-a prescrites par le contrat**, à juger sur pièce en recette, sans défaut de code :
  - un marqueur qui introduit une précision et non une correction retire le jour précédent (« dispo le mardi, plutôt le jeudi » donne `[jeudi]`) ;
  - `non` seul n'est pas un marqueur (P5-25, cible) ;
  - un jour cité après le marqueur sans classe propre est perdu (P5-26, cible).

  Toute occurrence en démonstration est à rattacher à ces limites, et non à un défaut S-2, pour l'appréciation de la condition de retrait (3).

---

## 7. Constats à transmettre (aucun n'est un défaut du code contre le contrat)

- **O-1** (ATHÉNA, fin et exception d'habitude) : maintenu, mission suivante (AV-1 v1.2 §2).
- **O-4** : soldé par AV-1 v1.2. **O-5** : soldé en substance. La notice cite maintenant l'avenant v1.2, mais le dit « non suivi », alors qu'il est commité dans `99f69ab` (mention périmée, relevée aussi par SECURITY [D]).
- **O-9 (ZEUS, SECURITY ; outillage)** : `reproduire_conducteur_v04.ps1 -Recompter -Profil v0.4.0`, lancé sur un arbre qui contient `V04_1`, s'arrête : la ligne 70 de `V04_1/tests/run_tests_hors_ligne.js` n'est pas couverte par l'`ExceptionII` du profil v0.4.0. Le profil v0.4.1 est conforme. Après fusion sur `main`, la reproduction de v0.4.0 par ce script s'arrêtera donc, sauf si le profil v0.4.0 est étendu. Ce point était déjà vrai à `bcee7cb7…` (la ligne 70 n'a pas changé).
- **O-10 (ZEUS, traçabilité)** : les preuves livrées de `V04_28-11` indiquent `node v22.23.5`, et non le Node de référence. Elles sont antérieures et inchangées depuis `main`. Leur rejeu sous v22.22.3 donne 97/97. Mon rapport QUAL-V041 (« seule la date diffère ») était inexact sur ce point : le champ `node` diffère aussi dans le fichier JSON.
- **O-11 (ATHÉNA, rédaction au gel)** : préciser dans R-5.1-a que « le dernier jour retiré » s'entend du dernier jour **classé** retiré (§3.1).

---

## 8. Non exécuté, limites, incidents, indépendance

- **Non exécuté** : niveaux 2 et 3, tout appel au modèle, démonstration en recette, fusion T3 réelle, I-1 en ligne, mode exécution du script de reproduction (seul `-Recompter` a été lancé), mesure de retrait d'`aiguillage_seul`, fixtures `controle_contexte` non conformes par le banc (couvertes par les tests unitaires seulement).
- **Intégrité, incident hors de mon action** : `preparation/ENG-06/SEC-NE-18_sortie_v0_4_1.md` a été modifié dans la copie de travail partagée **après** mon relevé initial (horodatage 11:57:35 ; +42 lignes, section « Correction n° 1 », signée SECURITY, mission V041-CORR-1-S). Je ne l'ai ni écrit, ni commité, ni validé ; je l'ai seulement lu. Il est hors du candidat, et le candidat a été testé sur des extractions du commit `99f69ab`.
- **Refus d'outil** : aucun dans cette mission. Une commande bash à heredoc a échoué sur une erreur de syntaxe du shell (ce n'est pas un refus de permission) : le même script a été écrit avec l'outil d'écriture de fichier, dans le scratchpad. Aucune lecture de G:, du laboratoire ni de Hermes ; aucun MCP, aucun réseau, aucun appel LLM. Le candidat n'a pas été modifié.
- **Indépendance fonctionnelle seulement** : même compte Windows que DEVOS, et le banc est une couche **ouverte**, lisible par DEVOS (qui l'a d'ailleurs rejoué sur une copie privée [D]). Une qualification réellement aveugle demande un jeu neuf produit au moment de la recette et tenu hors de portée du développement : le mécanisme est à arrêter avec SECURITY.

---

## 9. Dépendances et prochaine action proposée

1. **ZEUS** : consigner le verdict ; O-9, O-10 ; ordre de fusion (RB-18.1 de SECURITY : fusion exactement sur `99f69ab`, mon banc sur `eng/q-v041-r2` étant séparé).
2. **Kris (K2-1)** : gel d'AV-1 v1.2 et d'ENG-06 v1.1 avec R-5.1-a ; K-3.
3. **ATHÉNA** : O-1, O-11 ; trancher si P5-25 et P5-26 sont à traiter dans la mission suivante.
4. **QUALYS, en recette** : SYNTH-DEMO-10 (fusion T3), I-1 en ligne, conditions de retrait (3) et (4), revue des limites R-4 sur les traces `traces.v04.selection`.

## 10. Reproduction (PowerShell, extraction neuve `$x` de `eng/q-v041-r2`, Node de référence `$N`)

```
git clone -c core.longpaths=true --no-hardlinks --branch eng/q-v041-r2 C:\NILS\nils-engine $x
# assemblage (ecriture limitee a candidat\), puis tests (ecriture limitee a tests\)
& $N --permission --allow-fs-read=$x --allow-fs-write=$x\engine\conducteur\V04_1\candidat $x\engine\conducteur\V04_1\build\assembler_candidat.js $x\engine\conducteur\CONDUCTEUR_28-11\GEL_C5_v0_1_1\export_conducteur_crSYXfMwpLb9zhEN_ea0847e1.json
& $N --permission --allow-fs-read=$x --allow-fs-write=$x\engine\conducteur\V04_1\tests $x\engine\conducteur\V04_1\tests\run_tests_hors_ligne.js
# banc CONT v0.3 (profil v0.4.0 | v0.4.1 ; mode eteint | allume | selection | controle | eteint_explicite | sans_v04 | hist_<drapeau> | hist_tous)
& $N --permission --allow-fs-read=$x $x\qualification\nrleg_cont\harnais_cont.js $x --profil v0.4.1 --mode allume --date 2026-11-30 [--detail] [--empreintes-tours]
& $N --permission --allow-fs-read=$x --allow-fs-read=<sorties> $x\qualification\nrleg_cont\comparer_passes.js <ref.json> <passe.json> ...
# verifications independantes
& $N --permission --allow-fs-read=$x $x\qualification\v041\verif_structure.js $x
& $N --permission --allow-fs-read=$x $x\qualification\v041\verif_t1_t11_187.js $x
& $N --permission --allow-fs-read=$x $x\qualification\v041r2\oracle_s2_r51a.js $x
# EX-3 v2
& $x\outils\reproduire_conducteur_v04.ps1 -Recompter $x -Profil v0.4.1
```
Codes de sortie : 0 pour une passe sans échec compté (1 sinon), 2 en cas d'arrêt d'intégrité ; l'oracle renvoie 1 s'il trouve un écart. Utiliser les chemins réels : `--allow-fs-read` compare les chemins résolus.
