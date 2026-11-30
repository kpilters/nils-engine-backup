# QUAL-V041 — Qualification du candidat v0.4.1 (niveau 1) et extension du banc CONT par principe

- **Émetteur** : QUALYS. **Date** : 30/11/2026. **Mandat** : ZEUS, GO 3. **Références** : D-075, D-077, D-078 (`DECISIONS.md` sur `main` `c5d85fa`).
- **Candidat** : branche `eng/02-v041`, HEAD `219dd91605befa206d8399338608c4faaef23fdb`, `engine/conducteur/V04_1/candidat/workflow_conducteur_v0_4_1_cand.json` **`bcee7cb7b7018aea6808400af3fcde0e0d1dda91864c73fa830d27127b4e82f6`** (455 625 octets, 51 nœuds).
- **Contrats appliqués** : `preparation/ENG-01/AVENANT_v0_4_E1_E2_v1_1.md` (§1 à §3), `preparation/ENG-06/CONTRAT_CORRECTION_SELECTION_v1_1.md` (R-SEL-1, R-8.1, R-8.2, R-9.1, R-5.1, T-1 à T-23, CA-1 à CA-8, §7), `preparation/ENG-03/SPEC_CONTINUITE_v1_1.md` (§10), `preparation/ENG-01/CONDITIONS_RETRAIT_DRAPEAUX.md`. **Aucun n'est gelé** (K2-1 ouvert).
- **Branche de qualification** : `eng/q-v041` (depuis `219dd91`). Banc et vérifications : `8fb6103` ; grille : `23925e8` ; ce rapport : commit suivant. Rien n'est fusionné.
- **Statuts** : [V] vérifié par QUALYS (commande rejouée, preuve citée) ; [D] déclaré par une source ; [I] inconnu.

---

## 1. Verdict (niveau 1)

**ACCEPTÉ AVEC RÉSERVES** : le candidat v0.4.1 `bcee7cb7…` est conforme aux contrats ci-dessus, sur tous les contrôles hors ligne rejoués. Les réserves R-1 à R-3 (§6) sont explicites. Elles bornent la portée de l'acceptation, sans masquer de doute sur la conformité.

| Contrôle | Résultat | Statut |
|---|---|---|
| Assemblage depuis l'export gelé `792622d8…` | `bcee7cb7…`, 51 nœuds, identique au manifeste ; `codes_noeuds_v04.json` `9177314b…` ; arbre propre après assemblage | [V] |
| Manifeste `V04_1` (26 fichiers) | 26/26 conformes (`sha256sum -c`) | [V] |
| Tests hors ligne v0.4.1 | **140/140** ; preuves régénérées identiques octet pour octet aux preuves livrées | [V] |
| `V04_28-11` intact | `daf83f8b…` ; aucun diff avec `main` ; **97/97** (seule la date diffère dans les preuves régénérées) | [V] |
| Équivalence drapeaux éteints avec v0.4.0, à `traces.v04` près | 98 cas, 182 tours, comparés tour par tour sous 10 profils de drapeaux : **181/182 tours identiques** ; la seule différence est attendue (§4.4) | [V] |
| CA-3 et AV-1 §3 (structure) | 45 nœuds gelés identiques par identifiant, 2 renommages, 6 ajouts, connexions gelées retrouvées ; candidat inactif, `callerIds` vide | [V] |
| T-1 (V-0, drapeau éteint), indépendant | 187 tours × 6 variantes : sortie = entrée, même objet | [V] |
| T-11 (drapeau allumé), indépendant | 187 tours, **5 modifiés, tous S-2** (U-27, M2-03, M2-28, R3-020, R3-073), 0 violation d'invariant, 0 différence sans correction | [V] |
| CA-1 (diff limité des tests existants) | 11 lignes retirées, toutes dans la liste déclarée ; ligne 70 inchangée | [V] |
| CA-6 (EX-3 v2) | 0 occurrence non exemptée (44 fichiers, 108 blocs, 24 sous exception), avec le script en vigueur `7ba55f18…` **et** avec celui de la branche `c4636b62…` | [V] |
| CA-8 (normalisation recopiée) | 192/192 égalités avec la ligne gelée de CS (187 messages gelés et 5 messages fabriqués) | [V] |
| Banc CONT, couche ouverte et cas par principe | v0.4.1 allumé : **0 échec compté, 0 régression** ; 50/50 cas CONT passent, dont 08-04 et 05-05 ; 39/48 cas par principe passent, les 9 autres sont des cibles D-075 | [V] |
| I-1 (AV-1 v1.1, garde au second passage) | hors ligne : garde évaluée à chaque passage, conforme, carnet servi aux deux passages, trace du dernier passage (P6-05) | [V] hors ligne ; [I] en ligne |

---

## 2. Version testée et conditions

| Élément | Valeur | Statut |
|---|---|---|
| Extraction | `git clone -c core.longpaths=true --no-hardlinks`, dans le scratchpad de la session, hors du dépôt : `x` (`eng/02-v041` `219dd91`), `b` (construction et tests), `f` (`eng/q-v041` `23925e8`, passes finales). Après exécution : `git status --porcelain --untracked-files=all` vide dans `x` et `f`, et dans `b` après restauration des preuves datées de `V04_28-11` | [V] |
| Node | `C:\NILS\outils-externes\node-v22.22.3\node.exe` v22.22.3, `780f44f2c53c108bae261ada21a525b4bfe733c020ac85e41bfe94479090ac9b` | [V] |
| Permissions | `--permission --allow-fs-read=<extraction>` pour toutes les passes ; écriture limitée à `candidat\` pour l'assemblage et à `tests\` pour les tests | [V] |
| `date_ref` | 2026-11-30 (Europe/Paris, calculée par le harnais avec `Intl`) | [V] |
| Harnais | `qualification/nrleg_cont/harnais_cont.js` v0.2 `70dc0436408cb6a3e328ba813b160c4c7de763b17540155635118d6db383b169` | [V] |
| Comparateur | `qualification/nrleg_cont/comparer_passes.js` `20bcb82799f52f706f043bc2f9a8cda0c427c93b35fe2862d125afd5629895b4` | [V] |
| Vérifications | `qualification/v041/verif_structure.js` `e2bc209e…558f` ; `qualification/v041/verif_t1_t11_187.js` `e2cc3eac…bf49` | [V] |
| Déterminisme | 24 passes exécutées deux fois (a, b) : 24/24 empreintes de résultats identiques | [V] |
| Intégrité | 231 fichiers suivis (`engine`, `contrats`, `preparation`, `outils`, `qualification`, `DECISIONS.md`), hachés avant et après : 227 identiques ; 4 modifiés volontairement par QUALYS (§4.1), validés dans `8fb6103` | [V] |
| Corpus | 187 tours gelés : plan P2-a `07d9bc7c…` et entrées R3 v1.1 `4a5d49ee…`, statut « banc ouvert » (D-067). Les messages ne sont pas reproduits dans ce rapport | [V] |

---

## 3. Niveau 1 : détail des critères

### 3.1 Avenant AV-1 v1.1

- R-1 à R-5 : couverts par les 9 tests AV-1 §3.2, rejoués et verts (dans les 140). [V]
- Liste fermée (§2) : `drapeaux.js` porte exactement les 9 drapeaux listés ; `aiguillage_seul` et `conserver_texte_synthetique` sont réservés au banc ; un drapeau inconnu ou non booléen est refusé. Lu dans le code, puis vérifié par P6-04 (`selection_v04: "oui"` donne `appel_invalide` et aucun appel). [V]
- `VERSION_DRAPEAUX` vaut `nils.v04.drapeaux@3` (P6-01 sur v0.4.1). ATHÉNA confirme `@3` [D, `preparation/ENG-06/CONFIRMATIONS_ENG-06.md`, non suivi dans le dépôt]. [V]/[D]
- §3, nœuds ajoutés : 6 au total, les 5 d'ENG-02 et « Comprendre et sélectionner » ; « (base) » a le code (`b13b8bc8…`) et l'identifiant du nœud gelé. [V]
- I-1 : vérifié hors ligne seulement (P6-05). [V] hors ligne ; à confirmer en recette.

### 3.2 ENG-06 v1.1

| CA | Résultat |
|---|---|
| CA-1 | 106 tests historiques et ENG-02 verts ; diff des tests limité (§1) |
| CA-2 | T-1 à T-23 verts (34 tests). Les règles sont aussi rejouées dans le graphe complet par les cas de principe (§4) |
| CA-3 | Conforme (§1) |
| CA-4 | Assemblage reproduit dans une extraction neuve ; empreinte égale au manifeste |
| CA-5 | `V04_28-11` intact, 97/97, `daf83f8b…`. Le script en vigueur n'a été exécuté qu'en mode `-Recompter` (le mode exécution est réservé) |
| CA-6 | EX-3 = 0 (§1) ; mes propres outils n'ont ni réseau, ni variable d'environnement, ni écriture de fichier (seuls `process.argv`, `process.exit` et `process.version` sont lus) |
| CA-7 | T-11 publié par DEVOS ; ma vérification indépendante donne la même liste (§3.3) |
| CA-8 | Conforme (§1) |

### 3.3 T-11 : lecture des 5 tours modifiés contre R-5.1

Les 5 sont **conformes à la lettre de R-5.1** : chaque différence se limite à `ops_code`, est expliquée par S-2, et `lecture_code`, `refuses`, `sujet`, le registre et les appels sont identiques. Trois appellent un constat de fond, transmis à ATHÉNA (§7, O-1, O-2) :
- **M2-03** (autocorrection « jeudi… non pardon, le vendredi ») : `habitudes_entrainement` vaut `[jeudi, vendredi]`. Conforme à v1.1, contraire au principe 1. Voir la réserve R-2.
- **M2-28** (« je ne joue plus le jeudi ») est classé contrainte, alors qu'il s'agit plutôt de la fin d'une habitude.
- **R3-073** (« tous les jours sauf le dimanche ») est classé contrainte, alors qu'il s'agit plutôt d'une exception dans une habitude.

---

## 4. Banc CONT adapté et enrichi (`qualification/nrleg_cont/`)

### 4.1 Adaptations (harnais v0.2)

- **Paramétré par dossier** : `--dossier V04_28-11 | V04_1`, liste fermée, empreinte attendue par dossier, arrêt sinon.
- **Renommage** : la tête de chaîne exécute « Comprendre et sélectionner (base) », dont le code est vérifié contre l'empreinte gelée, puis le graphe reprend au nouveau nœud livré.
- **Drapeaux** : `--mode` fixe le profil envoyé par l'appelant, dans une liste fermée : `eteint`, `sans_v04`, `eteint_explicite`, `controle`, `selection`, `allume`, `hist_<drapeau>` et `hist_tous`. Un mode qui cite un drapeau inconnu du dossier provoque un arrêt.
- **R-16 sans artefact (11-01, 11-05)** : le contrôle `v04.drapeaux.actifs vide` devient `drapeaux_hors_appel vide` (drapeaux actifs non envoyés) et `drapeaux_manquants vide` (drapeaux envoyés devenus inactifs). Le sens de R-16 est préservé : quand aucun drapeau n'est envoyé, le contrôle est équivalent.
- **05-05** : le statut conditionnel est levé, et `drapeaux_requis: ["controle_contexte"]` le remplace. Le cas est donc `NON_APPLICABLE` sur v0.4.0 et drapeau éteint, et exécuté sinon. Les drapeaux par tour sont retirés, puisque le mode du harnais les envoie.
- **08-04** : `principes: ["P1"]`, `corrige_par: "selection_v04"`, règle R-8.1 (S-1). Aucun attendu n'a changé.
- **Classement** : PASSE ; ECHEC (compté) ; ECHEC_ATTENDU (`cible_D075`, ou `corrige_par` avec le drapeau éteint), non compté comme régression ; CIBLE_ATTEINTE et PASSE_INATTENDU sont signalés ; NON_APPLICABLE.
- **Observables ajoutés** : `selection_base` et `selection_corrigee` (invariants R-SEL-1), `selection_regles`, `v04_selection_txt` (T-13), `controle_informatif` (A5, P4), `prep_passages` (I-1), et une empreinte par tour (`--empreintes-tours`).
- **Corrections de développement du banc**, avant gel des fichiers, **sans changer aucun attendu du contrat** : (1) `aucun_element` sur une liste absente de l'état valait faux et vaut désormais vrai, ce qui touchait P5-12 ; (2) dans P6-02, j'avais interdit la sous-chaîne « dispo », que contient la clé admise `indisponibilites` : elle est remplacée par « pas dispo » ; (3) échappement de l'expression qui normalise les libellés de version.

### 4.2 Cas par principe (`principes/`, 48 cas, joués drapeaux éteints et allumés)

Les attendus viennent de la SPEC v1.1 §10 et d'ENG-06 v1.1. ZEUS n'a pas transmis de rapport de mission D075-PRINCIPES distinct, et aucun fichier de ce nom n'existe dans le dépôt : j'ai établi la liste à partir de ces deux textes, selon le découpage du mandat.

| Famille | Cas | Contenu |
|---|---|---|
| PRIN-P1 | 13 | S-1 (c), (d) et (b) ; S-4 en exercice et en compréhension, et hors règle ; S-3 sur stats et scores, et hors règle ; restriction non levable (drapeaux, fiche) ; cibles C-2 (levée de refus), C-1 (retour vers une autre compétence), C-6 (tiers) |
| PRIN-P2 | 4 | index de l'état, S-1 (a), réponse elliptique, demande complète sans héritage |
| PRIN-P3 | 4 | retour au diagnostic après un détour (S-4, question restée ouverte) ; retour vers une cible `data` après un détour ; cibles C-3 (réouverture d'un sujet, « Et … ») |
| PRIN-P4 | 4 | T-23 sur le banc ; relance sans reposer la question ; A5 « ne les redemande pas » ; cible C-4 (`disponibilites: []` jugée connue) |
| PRIN-P5 | 18 | T-9a, T-9b (×3), T-9c, T-9d (×2), T-9e (×3), T-10 (×2), T-21, T-22, contrainte qui l'emporte (multitour) ; cibles C-5 (« le week-end », autocorrection, profondeur ponctuelle) |
| PRIN-P6 | 5 | `traces.v04.selection` si et seulement si le drapeau est allumé, et `@3` ; T-13 sans texte ; T-14 réversibilité dans la session ; T-12 ; I-1 |

### 4.3 Résultats (passes finales depuis `f`, `eng/q-v041` `23925e8`)

| Passe | Cas | PASSE | ECHEC compté | ECHEC_ATTENDU | NON_APPLICABLE | Empreinte des résultats |
|---|---|---|---|---|---|---|
| v0.4.0, éteint | 98 | 64 | **0** | 31 | 3 | `adb707e6…3964` |
| v0.4.1, éteint | 98 | 64 | **0** | 31 | 3 | `ecff2f5e…1c81` |
| v0.4.1, `controle_contexte` | 98 | 66 | **0** | 31 | 1 | `15898b7d…aa28` |
| v0.4.1, `selection_v04` | 98 | 87 | **0** | 9 | 2 | `071e6451…defd` |
| **v0.4.1, allumé (les deux)** | 98 | **89** | **0** | **9** (cibles) | 0 | `cd52e9fe…3cd0` |

- **Couche ouverte CONT (50 cas)** : v0.4.0 et v0.4.1 éteints donnent 48 PASSE, 08-04 en ECHEC_ATTENDU (F-1) et 05-05 NON_APPLICABLE. v0.4.1 allumé donne **50/50 PASSE** : 08-04 passe, 05-05 passe, et 11-01 et 11-05 passent sans artefact.
- **Statuts bruts, pour comparaison avec ALP-Q4** : sur les 50 cas CONT, v0.4.0 éteint donne 48 passés, 1 échec (08-04) et 1 non applicable (05-05). C'est le même résultat qu'en ALP-Q4 (05-05 y était « non exécutable »). Le harnais v0.1 historique, rejoué sur v0.4.0, retrouve 48/1/1 et l'empreinte `e0eebc6d…`.
- **Régressions** : **0** dans toutes les passes. La référence est v0.4.0 éteint, et chaque cas PASSE y reste PASSE ou NON_APPLICABLE dans les autres passes.
- **Déterminisme** : les deux exécutions sont identiques.
- Les modes `sans_v04` et `hist_aiguillage_seul` ne servent qu'à l'équivalence. Leurs échecs (contrôles sur `traces.v04`, absente sans extension ; voie terminale sans rédaction) sont **identiques sur les deux candidats**.

**Cas par principe, v0.4.1 allumé** (un cas peut porter plusieurs principes) :

| Principe | Cas | Passés | Échoués comptés | Cibles (échec attendu) |
|---|---|---|---|---|
| P1 | 23 | 18 | 0 | P1-10 (C-2), P1-11 (C-1), P1-13 (C-6), P5-17 (autocorrection), P5-18 (profondeur) |
| P2 | 8 | 8 | 0 | — |
| P3 | 8 | 5 | 0 | P1-11, P3-03 et P3-04 (C-3) |
| P4 | 5 | 4 | 0 | P4-04 (C-4) |
| P5 | 20 | 16 | 0 | P4-04, P5-16 (« le week-end »), P5-17, P5-18 |
| P6 | 6 | 6 | 0 | — |
| **Total distinct** | **48** | **39** | **0** | **9** |

Drapeaux éteints, sur v0.4.0 comme sur v0.4.1 : 16 passés, 30 en échec attendu (21 `corrige_par` et 9 cibles), 2 non applicables, 0 échec compté. Les 21 `corrige_par` passent tous quand le drapeau est allumé.

### 4.4 Équivalence tour par tour (v0.4.0 contre v0.4.1)

L'empreinte par tour porte sur la sortie hors `traces.v04`, la requête au modèle, les appels de compétence, `traces.v04` normalisée et le nœud terminal. 98 cas, 182 tours.

| Profil | Tours identiques | Différences |
|---|---|---|
| éteint ; `eteint_explicite` (v0.4.1) ; `hist_qualification`, `index_memoire`, `propositions_memoire`, `conseil_decider`, `eos_ouvert`, `conserver_texte_synthetique` | 181/182 | P6-04 : `selection_v04: "oui"` donne `drapeau_inconnu` sur v0.4.0 et `drapeau_non_booleen` sur v0.4.1. Les deux refusent l'appel : différence attendue |
| `sans_v04` | 182/182 | — |
| `hist_aiguillage_seul`, `hist_tous` | 181/182 à libellé de version près | La voie terminale de banc écrit `journal.versions.conducteur` (`0.4.0-cand` ou `0.4.1-cand`) **hors** de `traces.v04` (O-3) ; plus P6-04 |
| **allumé** (comparé à v0.4.0 éteint) | 150 tours diffèrent par `traces.v04` seulement ; 32 sur le fond | 29 sont rattachés à une correction tracée du tour (S-1, S-2, S-3 ou S-4). Les 3 autres s'expliquent : P3-01 t3 et P4-04 t2 sont la conséquence d'état d'une correction du tour précédent, et P6-04 est décrit ci-dessus. Un cas historique est touché : **07-05** (« ajoute à mon carnet que je travaille le putting le mardi »), où S-2 pose `habitudes_entrainement` en session, ce qui est conforme ; le cas (aucune écriture durable) passe |
| `controle_contexte` seul | 181 tours diffèrent par `traces.v04` seulement | P6-04 |

### 4.5 Mesures de retrait (D-075 P6)

| Drapeau | Condition | Mesure de cette qualification | Statut |
|---|---|---|---|
| `selection_v04` (ENG-06 §7) | (1) 0 échec S-1 à S-4 et R-5.1, 0 régression | 32 cas S ou R-5.1 : 29 passés, 0 échec compté, 3 cibles hors contrat ; 0 régression | **Remplie sur le banc ouvert** |
| | (2) T-11 publié, chaque tour expliqué | 5/5 expliqués, vérifié indépendamment | **Remplie** |
| | (3) démonstration en recette sans défaut S-1 à S-4 ou R-5.1 | non exécutée (recette) | Ouverte |
| | (4) K-3 tranché par Kris | — | Ouverte |
| `controle_contexte` (conditions §1) | (2) taux de retrait 0 sur les fixtures conformes, 100 % sur les non conformes | banc CONT : 11 tours mémoire, 11 conformes, 0 retrait, 0 retrait non expliqué. Fixtures non conformes : seulement par les tests unitaires AV-1 (rejoués, verts). Aucun cas CONT ne produit de non-conformité par l'entrée | Remplie pour les conformes ; non conformes [V] par les tests unitaires seulement |
| | (3) 05-05 passe sur v0.4.1 allumé | passe | **Remplie** |
| | (4), (5) démonstration ; candidat suivant | — | Ouvertes |
| `aiguillage_seul` | (a) ou (b) | non mesurée (banc AIG hors mandat) | Ouverte |

---

## 5. Niveau 3 : grille livrée

`qualification/evaluation/GRILLE_QUALITE_v1.md` (`b4ae0a6b…6320`) :
- les dix mesures de D-078, chacune avec sa définition, sa méthode de notation (échelle ancrée de 0 à 3 par tour, défauts critiques DC-1 à DC-5, référence figée sous empreinte avant la passe, 3 passes, seconde lecture sur 20 %) et un **seuil proposé pour l'Alpha** ;
- une règle d'agrégation de campagne ;
- 8 profils `SYNTH-G01` à `G08` à préparer (K2-6) ;
- **40 scénarios multitours esquissés** (`SC-01` à `SC-40`, environ 230 tours prévus), sans attendu scellé ; couverture par compétence et par principe publiée ;
- une estimation de coût CAMP-EVAL-01 de 12 à 29 USD, pour une enveloppe de 60.

Aucun appel au modèle n'a été fait. Les seuils de M9 (latence) et M10 (coût) sont à étalonner sur CAMP-INT-01.

---

## 6. Réserves

- **R-1, contrats non gelés.** L'acceptation vaut pour les textes cités en tête (AV-1 v1.1, ENG-06 v1.1, SPEC v1.1), tels qu'ils sont aujourd'hui. K2-1 (Kris) les gèle. Toute modification de contrat ou de code impose une **requalification complète**. Le banc est prêt pour cela : une commande par passe (§9).
- **R-2, autocorrection (R-5.1-a), proposée par ATHÉNA, non consignée.** Le document `preparation/ENG-06/CONFIRMATIONS_ENG-06.md` (ATHÉNA, ENG-06-A, non suivi dans le dépôt [D]) qualifie de défaut de contrat le cas « je joue le jeudi… non pardon, le vendredi », qui donne `[jeudi, vendredi]`. Il demande une correction de code (`VERSION_SELECTION @2`, T-24, T-25) **avant** la qualification. Ce texte n'est ni dans mon mandat ni consigné par ZEUS : je ne l'applique pas comme contrat. Le candidat `bcee7cb7…` **ne réalise pas** R-5.1-a : P5-17 est une cible, et M2-03 donne `[jeudi, vendredi]`. **Si ZEUS adopte R-5.1-a, la présente acceptation ne couvre pas le candidat corrigé** : nouvelle empreinte, requalification complète, et P5-17 passe alors de `cible_D075` à `corrige_par`. Je recommande que ZEUS tranche avant la fusion.
- **R-3, inconnus de recette.** (a) La fusion T3 réelle des clés `indisponibilites` et `habitudes_entrainement` est [I]. Si une clé est rejetée, S-2 retire `disponibilites` sans la remplacer, ce qu'ATHÉNA tient pour un défaut bloquant pour S-2 [D]. Le contrôle de recette est à faire. (b) I-1 en ligne. (c) La qualité textuelle et l'obéissance du modèle, qui relèvent des niveaux 2 et 3.

---

## 7. Écarts et constats, à transmettre (aucun n'est un défaut du code contre le contrat)

- **O-1 (ATHÉNA, R-5.1)** : M2-28 « je ne joue plus le jeudi » est classé contrainte, alors qu'il s'agit d'une fin d'habitude. R3-073 « tous les jours sauf le dimanche » est classé contrainte, alors qu'il s'agit d'une exception dans une habitude. Ce sont des choix du contrat, révisables sur constat (ENG-06 §6).
- **O-2 (ATHÉNA, P1)** : l'autocorrection relève de R-2.
- **O-3 (DEVOS, rapport ENG-06 §5)** : sur la voie terminale `aiguillage_seul`, réservée au banc, la sortie diffère aussi par `journal.versions.conducteur`, **hors** de `traces.v04`. L'équivalence « à `traces.v04` près » est donc exacte sur la voie normale, et exacte à libellé de version près sur la voie de banc. Sans effet pour un joueur.
- **O-4 (ATHÉNA, AV-1 v1.1 §2)** : le texte décrit `selection_v04` comme « S-1 et S-2 » (reprise de la v1), alors que le code et ENG-06 v1.1 réalisent S-1 à S-4. Le texte est à aligner avant le gel.
- **O-5 (DEVOS, documentaire)** : `LISEZMOI_CONDUCTEUR_v0_4_1_cand.md` renvoie à `AVENANT_v0_4_E1_E2_projet.md` (v1), pas à la v1.1.
- **O-6 (DEVOS, lecture)** : S-4 ajoute une condition absente du contrat (pas de remplacement si un autre appel de même capacité existe). Elle est inatteignable, puisque CS l. 181 interdit tout autre appel EOS quand un diagnostic est poursuivi. Aucun effet observé.
- **O-7 (ZEUS)** : `eng/02-v041` part de `c662f5e` et n'inclut pas `c5d85fa` (D-078, paquet K2) : un rebase est à prévoir à la fusion. Sans effet sur le candidat.
- **O-8 (SECURITY, RNB-18.2)** : P6-02 vérifie que `traces.v04.selection` ne contient ni texte du message, ni jour, ni identifiant de question. Elle contient les codes de symptôme du catalogue (`PUT-00`, `PJ-11`), ce qui est admis.
- **Banc AIG** (ATHÉNA [D], confirmé par la lecture du code) : ne pas allumer `selection_v04` au banc AIG tant que la voie terminale ne porte pas `traces.v04.selection`.

---

## 8. Non exécuté, limites, indépendance

- **Non exécuté** : niveaux 2 et 3 en ligne, et tout appel au modèle ; démonstration en recette ; fusion T3 réelle ; fixtures `controle_contexte` non conformes par le banc CONT (couvertes par les tests unitaires seulement) ; mesure de retrait d'`aiguillage_seul` ; CONT-6 (A-5) ; seconde annotation ; voie Claude ; mode exécution du script de reproduction (seul `-Recompter` a été lancé).
- **Méthode** : les attendus viennent des contrats, pas des annonces de DEVOS. J'ai lu le code de sélection pour écrire des messages qui atteignent les règles visées. Les tours de mise en place portent des contrôles de **précondition**, pour qu'un cas ne passe pas à vide.
- **Indépendance fonctionnelle seulement** : même compte Windows que DEVOS ; corpus et banc lisibles par tous les processus du compte. Le banc et la grille sont une couche **ouverte**, lisible par DEVOS. Une qualification réellement aveugle demande un jeu neuf, produit au moment de la recette dans une session dédiée et tenu hors de portée du développement : mécanisme à arrêter avec SECURITY.
- **Incidents** : une commande Node en ligne (`-e`, lecture du candidat) a été refusée par les permissions. Elle n'a pas été rejouée ; j'ai fait la même lecture avec l'outil de recherche. Mon script PowerShell de passes finales avait un défaut : PowerShell ne distingue pas la casse, si bien que `$p` écrasait `$P`. La seconde exécution et 8 comparaisons ont été refaites ; le défaut ne touche ni le banc ni les résultats. Aucune lecture de G:, du laboratoire ni de Hermes ; aucun MCP, aucun réseau. Deux livrables parallèles non suivis (`CONFIRMATIONS_ENG-06.md`, `SEC-NE-18_sortie_v0_4_1.md`) ont été **lus seulement, et non validés**.

---

## 9. Reproduction (PowerShell, extraction neuve `$x` de `eng/q-v041`, Node de référence `$N`)

```
git clone -c core.longpaths=true --no-hardlinks --branch eng/q-v041 C:\NILS\nils-engine $x
# assemblage (dans une seconde extraction, ecriture limitee a candidat\)
& $N --permission --allow-fs-read=$x --allow-fs-write=$x\engine\conducteur\V04_1\candidat $x\engine\conducteur\V04_1\build\assembler_candidat.js $x\engine\conducteur\CONDUCTEUR_28-11\GEL_C5_v0_1_1\export_conducteur_crSYXfMwpLb9zhEN_ea0847e1.json
# tests (ecriture limitee a tests\)
& $N --permission --allow-fs-read=$x --allow-fs-write=$x\engine\conducteur\V04_1\tests $x\engine\conducteur\V04_1\tests\run_tests_hors_ligne.js
# banc CONT, une passe (dossier V04_28-11 | V04_1 ; mode eteint | allume | selection | controle | ...)
& $N --permission --allow-fs-read=$x $x\qualification\nrleg_cont\harnais_cont.js $x --dossier V04_1 --mode allume --cas "$x\qualification\nrleg_cont\ouvert,$x\qualification\nrleg_cont\principes" [--detail] [--empreintes-tours]
# comparaison (reference puis passes ; sorties JSON des passes)
& $N --permission --allow-fs-read=<dossier des sorties> --allow-fs-read=$x $x\qualification\nrleg_cont\comparer_passes.js <ref.json> <passe.json> ...
# verifications independantes
& $N --permission --allow-fs-read=$x $x\qualification\v041\verif_structure.js $x
& $N --permission --allow-fs-read=$x $x\qualification\v041\verif_t1_t11_187.js $x
```
Codes de sortie du harnais : 0 sans échec compté, 1 sinon, 2 en cas d'arrêt d'intégrité (empreinte, condition IF, mode ou dossier hors liste, champ réservé à la couche scellée). Chemins : utiliser les chemins réels ou des noms courts cohérents, car `--allow-fs-read` compare les chemins résolus.

---

## 10. Dépendances et prochaine action proposée

1. **ZEUS** : trancher R-2 (R-5.1-a avant ou après la fusion) ; consigner l'empreinte du script `c4636b62…` (SEC-NE-18 [D]) ; prévoir le rebase sur `c5d85fa` (O-7).
2. **Kris (K2-1)** : gel d'AV-1 v1.1 et d'ENG-06 v1.1, à aligner d'abord sur O-4 ; K-1 à K-3.
3. **ATHÉNA** : O-1, O-4 ; arrêter la liste définitive des cas par principe si elle diffère de §4.2.
4. **DEVOS** : O-5 ; R-5.1-a si ZEUS l'adopte.
5. **QUALYS** : requalification complète de tout nouveau candidat ; en recette, contrôle de la fusion T3 des nouvelles clés, I-1 et conditions de retrait (3) et (4) ; préparation de CAMP-EVAL-01 après K2-5 et K2-6.
