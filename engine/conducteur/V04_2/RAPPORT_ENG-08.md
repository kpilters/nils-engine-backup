# RAPPORT ENG-08 — chiffres citables et traçabilité des sources (candidat v0.4.2-cand)

- **Mission** : ENG-08, mandant ZEUS, GO 3 (développement local), 30/11/2026. **Responsable** : DEVOS.
- **Contrat** : `preparation/ENG-08/CONTRAT_CHIFFRES_CITABLES_v1_1.md` (v1.1, fait foi). K-1 et K-2 accordés ; K-3 ouvert, **non implémenté** (comportement « signalé, pas refusé »).
- **Branche** : `eng/v042`, créée depuis `main` (`c930d7d`). **Aucune fusion.**
- **Commits** : `e38f262` (dossier `engine/conducteur/V04_2/`), `43737e1` (script de reproduction, commit séparé à contrôler par SECURITY), puis le commit de ce rapport.
- **Statut** : **livré pour qualification**. DEVOS ne prononce pas sa recette. Tests de développement : 166/166 verts (Node de référence).
- **Outillage touché (à signaler en tête)** : `outils/reproduire_conducteur_v04.ps1` **seulement** (profil v0.4.2 prévu par le contrat §3 ; voir §6). `outils/campagne*.ps1`, `dialoguer.ps1`, `preparation/K2/campagnes/` : **non touchés** (le §4.3 du contrat, « ce que l'appelant de campagne doit recopier », est une mission distincte, non demandée ici). `V04_1/`, `V04_28-11/`, `contrats/`, `.claude/`, `.gitignore`, `.gitattributes`, `etudes/ATLAS-E02/`, avenant AV-1 v1.2 : non touchés.

## 1. Empreintes

| Objet | SHA-256 |
|---|---|
| **Candidat v0.4.2-cand** `engine/conducteur/V04_2/candidat/workflow_conducteur_v0_4_2_cand.json` (479 789 octets, 51 nœuds) | `78a2e2ae61bbc6335e17ec27159b6b9263b38695ce6a775c39923ae8118cb2d2` |
| `candidat/codes_noeuds_v04.json` | `1cedb9004801a541f2e1de40d159805923c637421a7ac7d5303d2e2f4fda1cf0` |
| Export gelé (entrée de l'assemblage, inchangé) | `792622d81923b5b3cbc1b848db16ac2426ad6560925abd97ea11798906f86394` |
| Candidat v0.4.1 (`V04_1`, inchangé, reproduit) | `715e4388994ddc1e58515fbe54a1faa0cde30b51dca8d66f0c7f1b450ef295ca` |
| Candidat v0.4.0 (`V04_28-11`, inchangé) | `daf83f8b68bd41d53ef5cd5f4d4f62c36302930e3e796cb50ec02e55d0c1a24b` |
| `outils/reproduire_conducteur_v04.ps1` **avant** | `3ab48de3a24197dfd50d3b3ff337eb2f9529b5d5f95fd47972b311756ff02162` |
| `outils/reproduire_conducteur_v04.ps1` **après** (ASCII, 0 octet non ASCII) | `02a2029ba62bacbefd813f3f51a9b9672fe27d0b4b12b58b5a9d8a9639bc6826` |

Manifeste complet (27 fichiers) : `MANIFESTE_SHA256_v0_4_2_cand.txt`. L'assemblage a été relancé trois fois : même empreinte (aucune horloge dans l'assemblage). Node utilisé : `C:\NILS\outils-externes\node-v22.22.3\node.exe` (v22.22.3).

## 2. Préalables

- **P-0** (lignes citées « CAND l. N » vérifiées sur `715e4388…` de `main` `c930d7d`, par `sha256sum` et lecture des lignes) : l. 69 (« Lire l'appel »), 280 (« Sortie »), 293 (« Préparer la rédaction (base) »), 497 (« Valider », contient `arrondiOk`), 510 (« Contrôle du conducteur »), 664 (« Valider la reprise ») : **concordent**. Aucun écart à signaler à ATHÉNA.
- **[I] (b)** voies qui atteignent « v0.4 Validation et restitution » (fait **vérifié** sur les connexions du candidat, test `T-13 bis`) : « Sortie » est le seul prédécesseur de « Mémoire (delta et mesures) », lui-même seul prédécesseur du nœud v0.4. « Sortie » est atteint par la voie directe (« Voie directe ? » vrai), par le refus d'appel (« Appel valide ? » faux) et par la voie normale (« À reprendre ? » faux, après « Valider » ou « Valider la reprise »). **Seul « v0.4 Sortie (terminal) »** (drapeau `aiguillage_seul`, aucune réponse) ne l'atteint pas : pas de trace `chiffres` dans ce cas, par construction. Sur voie directe et sur refus, « Préparer » et/ou « Appels » ne sont pas exécutés : la lecture par `essai` rend `null`, la table est vide ou partielle, la trace est présente (testé).
- **[I] (c)** égalité de « Préparer » avec la préparation effective au second passage : **vérifiée par lecture du code** de « Préparer » (il prend le dernier passage de « Préparer la rédaction » s'il y a eu complément, le premier sinon) ; « Valider » lit ce même nœud (`$('Préparer').first()`), la trace aussi : même lecture, donc mêmes sources. Cas complément testé (`T-13`).
- **[I] (a)** forme réelle de `resultat` pour `data.dossier`, `data.ou_je_perds`, `data.repartition_scores`, `eos.*`, `memoire.lire` : **non levé**. Aucun contrat de ces capacités n'a été consulté et le dépôt n'en porte pas de fixture (seules clés lues par le code gelé : `index_affiche`, `index`, `joueur.index` de `data.dossier`). Le parcours générique ne dépend d'aucune forme ; les tests utilisent des formes **synthétiques** (`T-4 bis`). À lever en recette avec les résultats réels.

## 3. Ce qui est livré, exigence par exigence

Références : `V` = `engine/conducteur/V04_2/`. `chiffres_v04.js` = `V/src/chiffres_v04.js`. Tests dans `V/tests/run_tests_hors_ligne.js` (numéro de ligne du début du test).

| Exigence du contrat | Réalisation (fichier, ligne) | Test (ligne) |
|---|---|---|
| §3 drapeau `chiffres_v04`, faux par défaut, **banc seul** ; `VERSION_DRAPEAUX` `@4` | `src/drapeaux.js` l. 9 (`@4`), 10 (liste fermée à 10), 12 (`BANC_SEUL`) | T-3 (690) ; 535 (liste à 10) ; 350 (`@4`) |
| §3 clé `traces.v04.chiffres` si et seulement si le drapeau est allumé, **dernière clé** | `src/noeuds/n_validation.js` l. 48-55 (après `selection`, `propositions`, `restitution`, `texte_synthetique` ; place réservée avant elle pour `debrief` d'ENG-05) | ordre des clés (898), T-1 (639), T-14 (889) |
| §3 effet sur V-0 : drapeau éteint, sortie identique à `715e4388…` ; aucun appel ajouté ; texte servi, `delta`, décisions identiques même allumé | aucune connexion ajoutée (`T-2`), nœud sans appel | T-1 (639) : 187 tours × 4 variantes + faux explicite ; T-1 bis (658) ; T-2 (670) ; T-5 b (742) ; T-14 (889) |
| §2.1 table des citables : sources, ordre, unité **déclarée** seulement, `citable_declare`, exclusions, dates ISO, plafonds | `chiffres_v04.js` l. 50-98 (exclusions, extraction, parcours générique), l. 100-140 (`calculsDe`, `etatDe`, `historiqueDe`), l. 141-170 (`construireTable`, plafonds 100/300, `tronque`, `n_omis`) | T-4 bis (720), T-9 (801), T-10 (813) |
| §2.1 historique : `message` et `reponse` seulement, jamais `tour_id` ; tour = `tour_id` entier sinon rang négatif | `chiffres_v04.js` l. 131-139 | T-6 (759), T-7 (774) |
| §2.1 (v1.1, C-4) résultats `debrief` par parcours générique, sans règle propre | aucune règle propre ; `competence: 'debrief'` passera par `nombresDeResultat` (l. 74) quand ENG-05 sera livré | non testable à ce stade (TD-17 d'ENG-05) |
| §2.2 chiffres cités : une ligne par occurrence, `rang`, `zone`, `position`, `valeur`, `decimales`, `unite_citee` (liste fermée), `statut`, `sources` (5 au plus), `mode`, `petit`, `indice` ; prédicat recopié de `arrondiOk` | `chiffres_v04.js` l. 173-207 (`rattacher`, `uniteCitee`, `citesDe`) ; recopies l. 15-29 | T-4 (705), cités (964), prédicat (997), recopies (987) |
| §2.3 déclarations `chiffres_utilises` : numérique, `id_citable`, chaîne libre comptée et non recopiée | `chiffres_v04.js` l. 209-225 | T-12 (838) |
| §2.4 comptes ; motif `v04:chiffres:non_rattache` | `chiffres_v04.js` l. 227-240 ; `n_validation.js` l. 59 | T-5 a (732), T-15 (909) |
| §2.5 aucun texte, prénom, identifiant, `session_id`, UUID | par construction (nombres, codes, chemins, positions) | T-8 (785) |
| §2.6 signaler, ne pas refuser ; EC-7 conservé (historique → tour d'origine) | aucun refus ; `source.tour` = tour d'origine | T-6, T-7, T-14 |
| §4 `chiffres_v04.js` pur, sans dépendance, sans horloge, sans réseau ; ne modifie pas ses entrées | module CommonJS ; `faireArrondiOk` (l. 23) | T-11 (825) : sources scannées, entrées gelées, sortie identique octet pour octet |
| §4 `n_validation.js` : lectures par `essai`, `Valider la reprise` sinon `Valider`, exception → `trace_indisponible`, version `nils.conducteur@0.4.2-cand` | `n_validation.js` l. 13 (version), 48-55 | T-13 (854) |
| §4 `assembler_candidat.js`, `verifier_import.js`, chemin du dossier | `V/build/assembler_candidat.js` (module ajouté aux deux listes), `verifier_import.js` (nom du candidat) | assemblage reproductible (§1) |
| §4 manifeste, LISEZMOI, rapport | `MANIFESTE_SHA256_v0_4_2_cand.txt`, `LISEZMOI_CONDUCTEUR_v0_4_2_cand.md`, ce rapport | — |
| §4.1 T-1 à T-15 | voir §4 | voir §4 |
| §4.2 CA-1 à CA-6 | voir §5 | voir §5 |

## 4. Tests de développement (hors ligne, fixtures synthétiques)

Commande : `node tests/run_tests_hors_ligne.js` depuis `V/` (écrit `tests/PREUVES_TESTS_HORS_LIGNE_v0_4_2.{txt,json}`). **Résultat : 166/166 OK, 0 échec, 0 ignoré.**

| Décompte | Valeur |
|---|---|
| Tests hérités de v0.4.1, rejoués dans `V04_2` | **142** (verts) |
| Tests ajoutés par ENG-08 | **24** |
| Total | **166** |
| Les 142 tests de v0.4.1 rejoués sur **`V04_1` inchangé** (extraction de `HEAD`) | **142/142** |
| Les 97 tests de v0.4.0 rejoués sur `V04_28-11` inchangé | **97/97** |

Écarts du fichier de tests par rapport à `V04_1` (CA-1 : libellés de version, chemins, tests ajoutés ; **aucun attendu modifié pour faire passer un test**) : 13 lignes modifiées, toutes de la même nature : l. 1, 8, 41, 345 (libellés, nom du candidat), 254 et 587 (table de normalisation de version `0.4.2-cand` → `0.4.0-cand`, `@4` → `@1`), 350 (`VERSION_DRAPEAUX` `@4`), 535 (liste fermée **10** au lieu de 9 : conséquence directe du contrat), 252 et 586 (le drapeau `chiffres_v04`, inconnu de la v0.4.0, est exclu des combinaisons comparées à la v0.4.0, comme l'ont été `controle_contexte` et `selection_v04`), 607, 608 et 610 (noms des fichiers de preuves, en-tête). La ligne 70 (exception EX-3 (ii)) est restée la ligne 70. Les 24 tests ajoutés sont groupés aux l. 603-1010.

| Test du contrat | Test(s) | Ce qui est prouvé |
|---|---|---|
| T-1 | l. 639, 658 | Nœud « Validation » : drapeau absent ou faux = V04_1 sur 187 tours × 4 variantes (935 comparaisons) aux deux libellés de version près ; faux explicite = absent = les 10 drapeaux faux ; aucune clé `chiffres` ; les trois autres nœuds v0.4 identiques à V04_1 (2 244 comparaisons) |
| T-2 | l. 670 | 51 nœuds, mêmes noms, mêmes connexions, même réglages ; 45 codes gelés identiques ; **voir écart E-1** |
| T-3 | l. 690 | hors banc : `drapeau_banc_seul:chiffres_v04`, éteint, pas de trace ; `'oui'` : `appel_invalide` ; liste de 10 (voir E-2 pour la 11e) |
| T-4 | l. 705, 720 | 2,3 → `competence` / `data.analyse_carte` / `chiffres_citables.K1.ecart`, `coups`, `courant`, `exact` ; 1,89 cité « 1,9 » → `arrondi` ; calcul → `calcul` ; compétence déclarée avant le fait non déclaré ; unités jamais devinées ; passages initial et complément |
| T-5 | l. 732, 742 | (a) 7,3 absent → `non_rattache` + motif ; (b) texte accepté par « Valider » **gelé exécuté tel quel** (prescription voie OpenAI, petit entier) → `non_rattache` avec `indice` / `petit` ; sortie identique hors trace |
| T-6 | l. 759 | tours 3 et 4 ; même valeur dans deux tours, le plus récent d'abord ; rangs -2, -1 |
| T-7 | l. 774 | EC-7 b : `tour_id` 14 → `non_rattache`, alors que « Valider » gelé accepte (divergence publiée) |
| T-8 | l. 785 | 223 sous-chaînes de 4 caractères (mots inventés, prénom, `session_id`, UUID) absentes de la trace |
| T-9 | l. 801 | exclusions, dates ISO (annee, mois, jour), clé hors motif → `*` |
| T-10 | l. 813 | 120 nombres → 100 + `tronque` + `n_omis` ; 300 au total ; ordre stable |
| T-11 | l. 825 | source scannée (aucun accès environnement, horloge, réseau, aléa), entrées gelées, deux exécutions identiques |
| T-12 | l. 838 | quatre formes de déclaration, chaîne libre non recopiée |
| T-13 | l. 854, 877 | complément, reprise, repli, réponse vide, voie directe, refus, exception interne ; voies vers le nœud |
| T-14 | l. 889 | allumé/éteint/faux : sortie de T-1 ; seuls la trace, le motif et `drapeaux.actifs` s'ajoutent |
| T-15 | l. 909 | voir ci-dessous |
| Hors contrat (défensifs) | l. 898, 964, 979, 987, 997 | ordre des clés ; zones, positions, unités, indices ; acceptation du drapeau par « v0.4 Aiguillage » ; recopies à l'identique du code gelé ; prédicat décomposé ≡ `arrondiOk` recopié (4 000 couples) |

### T-15 publié (CA-6) : cohérence avec « Valider », drapeau allumé, 187 tours

Pour chacun des 187 tours (87 tours P2-a + 100 cas R3, entrées de la chaîne gelée réelle jusqu'à « Comprendre et sélectionner », avec historique de tours 11 et 12), 7 variantes de texte sont soumises au **code gelé de « Valider »** ; seules les réponses acceptées (`repondu`) passent au nœud v0.4, drapeau allumé puis éteint.

| Catégorie | Nombre |
|---|---|
| Variantes soumises | 1 309 |
| Servies (acceptées par « Valider ») | 1 122 |
| Refusées par « Valider » (chiffre inventé 7,3 ; non tracées) | 187 |
| Nombres cités dans les textes servis | 2 992 |
| … `rattache` | 1 539 |
| … `non_rattache` | 1 453 |
| non rattachés qui sont `petit` | 459 |
| non rattachés avec `indice` : `prescription` | 948 |
| non rattachés avec `indice` : `trou` | 0 (couvert au test des cités, l. 964) |
| non rattachés avec `indice` : `unite_hors_dossier` | 187 |
| non rattachés par **EC-7 b** (tour_id 11, 12) | 159 |
| non rattachés par **conversion d'unités** (yards → m) | 187 |
| **Non rattachés hors des quatre catégories (échec)** | **0** |
| Sortie du nœud (texte servi, `delta`, `statut`) différente drapeau allumé / éteint | 0 |

(Une même occurrence peut compter dans plusieurs catégories : `petit`, `indice`, EC-7 b et conversion sont comptés indépendamment ; l'échec est « aucune des quatre ».)

## 5. Critères d'acceptation

| CA | Résultat | Preuve |
|---|---|---|
| CA-1 : 142 tests historiques verts dans le nouveau dossier, seuls diffs admis | **Atteint** | 142/142 dans `V04_2` ; 13 lignes de diff, listées en §4 |
| CA-2 : T-1 à T-15 passent, total = 142 + n, 0 échec, 0 ignoré | **Atteint**, sous réserve de l'écart E-1 (T-2) | 166 = 142 + 24 |
| CA-3 : export gelé `792622d8…` inchangé, 45 codes gelés identiques, 51 nœuds | **Atteint** | tests l. 40 et 670 |
| CA-4 : assemblage reproductible, empreinte au manifeste, `V04_1` et `V04_28-11` intacts | **Atteint** pour l'assemblage local ; **reproduction par le profil du script non exécutée** (script réservé à Kris, commit de `main`) | trois assemblages identiques ; `V04_1` : `git status` vide, 142/142 sur extraction de `HEAD` ; `V04_28-11` : 97/97 |
| CA-5 : EX-3 v2 = 0 sur le nouveau code | **Atteint** | `outils/reproduire_conducteur_v04.ps1 -Recompter C:\NILS\nils-engine -Profil v0.4.2` : 65 fichiers `.js`, 148 blocs de code JSON, 32 occurrences sous exception nommée, **0 non exemptée**, `EX-3 : CONFORME` |
| CA-6 : T-15 publié | **Atteint** | tableau ci-dessus ; détail dans `tests/PREUVES_TESTS_HORS_LIGNE_v0_4_2.txt` |

**Banc de continuité `qualification/nrleg_cont/` (v0.3, 106 cas)** : harnais **non modifié** ; essai sur **copies** du harnais en dehors du dépôt (profil v0.4.2 ajouté dans la copie). Je n'ai ouvert aucun fichier de cas ; je n'ai lu que les synthèses du harnais et, pour diagnostiquer un échec, **l'écart imprimé par le harnais pour un seul cas** (`SYNTH-PRIN-P6-01`, couche ouverte), qui y montre une valeur attendue (un libellé de version). Aucun développement n'a été ajusté à partir de corpus de qualification ; à signaler par prudence.
- Modes `eteint`, `eteint_explicite`, `allume` (`controle_contexte` + `selection_v04`), `sans_v04` : synthèse **identique** à v0.4.1 (par exemple `eteint` : 66 PASSE, 0 ECHEC, 37 ECHEC_ATTENDU, 3 NON_APPLICABLE ; `allume` : 96 / 0 / 10 / 0) et empreintes par tour identiques.
- Modes ajoutés dans la copie, `chiffres` et `chiffres_tous` : seule l'empreinte du composant `v04` de chaque tour change (la trace) ; réponse, delta et autres composants identiques.
- **Un contrôle ne s'applique pas à `V04_2` sans mise à jour du banc par QUALYS** : dans `SYNTH-PRIN-P6-01`, un contrôle est conditionné à `dossier = V04_1` ; le harnais l'ignore pour `V04_2` (3 contrôles appliqués → 2). Rendu applicable dans la copie, il échoue sur **un seul écart** : `v04.drapeaux.version` attendu `nils.v04.drapeaux@3`, obtenu `nils.v04.drapeaux@4` (changement imposé par le contrat). Aucune régression de comportement ; **le banc doit recevoir un profil v0.4.2** (empreinte `78a2e2ae…`, drapeau `chiffres_v04`, version `@4`) : action QUALYS, hors de mon périmètre.

## 6. Script de reproduction (SECURITY)

`outils/reproduire_conducteur_v04.ps1` (commit `43737e1`, diff de 16 lignes) :
1. profil `v0.4.2` ajouté à la table `$Profils` : `V04_2`, `workflow_conducteur_v0_4_2_cand.json`, `78a2e2ae…`, `PREUVES_TESTS_HORS_LIGNE_v0_4_2`, **166** tests ; `ValidateSet` étendu ; aide du paramètre ;
2. **`V04_2` ajouté à l'exception EX-3 (ii) des profils `v0.4.0` et `v0.4.1`** (précédent : commit `24ac51c`, D-081, O-9). Sans cela, une fois `V04_2` fusionné, ces deux profils s'arrêteraient au recomptage EX-3 (la ligne 70 du fichier de tests de `V04_2` est une copie de celle de `V04_1`). **Comportement des profils existants avant fusion : inchangé** (le dossier `V04_2` n'existe pas dans leurs extractions). Si SECURITY préfère ne pas toucher aux profils existants, la modification est isolable dans deux lignes.
Vérifié : `-AfficherProfil` des trois profils, `-Recompter`, 0 caractère non ASCII, script analysé sans erreur. **Non exécuté** : le mode `Execution` (Node, clone de `main`) ; il refuse un commit hors `main` et reste à jouer par Kris après fusion.

## 7. Écarts au contrat

- **E-1 (T-2 non satisfaisable à la lettre, lecture v1.1)** : le contrat demande que, dans le candidat commun, « seuls les codes de `v0.4 Validation et restitution` et de `Comprendre et sélectionner` diffèrent de v0.4.1 » (v1 : « seul celui de `v0.4 Validation et restitution` »). Le module `drapeaux.js` (nouveau drapeau, `@4`) est **embarqué dans le code de quatre nœuds** v0.4 ; il est donc impossible que d'autres codes que ceux-là ne changent. Constat : diffèrent `v0.4 Validation et restitution` (attendu), `Comprendre et sélectionner`, `Préparer la rédaction` et `v0.4 Aiguillage`, **et pour ces trois derniers la seule différence est le module `drapeaux.js`** (le test remplace le module par celui de V04_1 et retrouve octet pour octet le code de V04_1). `v0.4 Sortie (terminal)` et les 45 nœuds gelés sont identiques. Le test T-2 (l. 670) vérifie cette lecture exacte. **À trancher par ATHÉNA** (formulation de T-2/TD-2 d'ENG-05 à corriger) ; aucun nœud gelé n'est touché, aucune décision de Kris n'est en jeu.
- **E-2 (liste à 11, `debrief_v04`)** : la liste fermée est à **10** drapeaux à ce stade (le contrat §3 et le tableau §4 : `debrief_v04` est « ajouté par ENG-05 sans nouveau passage de version »). `VERSION_DRAPEAUX` est déjà à `@4`. Le test T-3 vérifie 10, dans l'ordre : les 9 de `@3`, puis `chiffres_v04`. ENG-05 ajoutera `debrief_v04` en onzième position (ordre confirmé par ENG-05 v1.1 §4.1). Aucun doute de lecture, pas d'arrêt.
- **E-3 (version du terminal d'aiguillage)** : le code de `n_aiguillage.js` n'a pas été modifié (hors module `drapeaux.js`) ; la trace du mode terminal `aiguillage_seul` continue de porter `nils.conducteur@0.4.1-cand` dans `traces.v04.version`. Le contrat ne cite la version `0.4.2-cand` que pour « v0.4 Validation et restitution ». À signaler, trivial à aligner si ATHÉNA le souhaite (le code de ce nœud différant déjà, le coût serait nul).
- **E-4 (profil du banc CONT)** : voir §5, action QUALYS.
- **E-5 (copie de travail non exclusive)** : pendant la mission, des fichiers du dépôt ont été modifiés **hors de mon fait** (`BACKLOG.md`, `DECISIONS.md`, `ETAT.md`, `preparation/K2/INTERVENTION_KRIS_05.md`, et un fichier non suivi `preparation/ENG-05/CONTRAT_DEBRIEF_v1_1.md`). Je n'y ai pas touché et ne les ai pas indexés (commits : fichiers nommés). Le contrat ENG-05 v1.1 confirme `@4` à 11 drapeaux, cohérent avec E-2.
- **E-6 (attribution des commits)** : les messages se terminent par `Co-Authored-By: Claude Sonnet 5.5 <noreply@anthropic.com>` (consigne d'attribution de l'environnement, qui correspond au modèle réel) et non `Claude Opus 5.5` comme demandé dans la mission. À corriger par réécriture si ZEUS l'exige.

## 8. Choix de lecture du contrat (révisables, sans effet sur les tests T-1 à T-15)

- `rang` des chiffres cités et des déclarations : **base 1**. `decimales` : nombre de décimales vu par `arrondiOk` (sur la valeur numérique : « 1,0 » → 0).
- `mode` d'un chiffre rattaché : branche jouée contre la **première source listée** (`exact` < `arrondi` < `pourcentage` selon l'ordre de la fonction recopiée).
- `source.champ` des blocs `passages`, `carnet`, `diagnostic`, `epreuve` : le nom du bloc (identique à `source.type`).
- Plafond de 100 entrées : appliqué **par groupe** (chaque résultat, chaque bloc, les calculs, l'état, le message, l'historique), 300 au total ; entrées omises non rattachables (`tronque: true`).
- Dates ISO : trois entrées `annee`, `mois`, `jour` aussi dans les blocs de texte et les chaînes libres ; UUID masqués aussi à l'intérieur d'une chaîne ; chaînes entièrement hexadécimales de 8 caractères ou plus exclues.
- `unite` d'une clé sœur : prise telle quelle si elle respecte `^[A-Za-z0-9_.%°/-]{1,24}$`, sinon `null`.
- Zone `choix` : chaînes ou objets (`libelle`, `question`, `texte`), une ligne par élément, `position` dans les éléments joints par un saut de ligne.
- `unite_citee` : formes singulières et « mètre(s) » rapprochées de leur code (`coup` → `coups`, `mètres` → `m`).
- Indice : priorité `prescription`, puis `trou`, puis `unite_hors_dossier`.

## 9. Points ouverts et limites

1. **Nombres que « Valider » accepte mais que la table ne contient pas** (le contrat limite les sources de compétence à `cc2.resultat`) : nombres présents seulement dans `texte_valide.texte`, dans le `libelle` d'un calcul du conducteur, dans les champs du dossier hors `resultat`, et dans les champs de l'historique autres que `message` et `reponse` (ce dernier cas est voulu : EC-7 b). Un chiffre cité qui ne vient que de l'un des premiers sera `non_rattache` **sans indice** ni `petit` : T-15 le compterait comme échec ; mes fixtures n'en produisent pas. À mesurer en première notation M8 (jointure par QUALYS, hors ligne).
2. [I] (a) non levé (voir §2). [I] effet en ligne d'EC-7 b : inchangé (non mesurable hors ligne).
3. **K-3** (refus avec reprise d'un chiffre personnel non rattaché) : non implémenté, à décider après la première notation M8.
4. **Appelant de campagne (§4.3)** : profil `eval`, anomalie `traces_chiffres_absentes`, recopie du message et `historique_entree.reponse` à 3 000 caractères : **non réalisé** (mission distincte ; revue SECURITY requise, conditions SEC-NE-19).
5. **Avenant AV-1 v1.2** : non modifié (gelé) ; la ligne d'avenant du §7 du contrat est à joindre par ZEUS.
6. **Tests non exécutés** : exécution du script de reproduction en mode `Execution` ; permissions Node (`--permission`) du script ; qualification avec jeton, recette distante, import n8n (hors périmètre).
7. T-15 repose sur des fixtures synthétiques (résultat `data.analyse_carte`, historique de deux tours, sept formes de texte) : il prouve la cohérence sur ces formes, pas sur des conversations réelles.
8. Condition de retrait du drapeau (§3 du contrat) : inchangée, non réalisée.

## 10. Commandes refusées par l'environnement (D-079)

Quatre commandes ont été **refusées**, toutes par **ma propre erreur** (constructions que la mission m'interdisait : un heredoc, deux fois ; `python3 --version` ; `node -e`), glissées par inadvertance dans des commandes par ailleurs utiles. Je ne les ai **ni reformulées ni contournées** ; elles n'étaient pas nécessaires (rien d'attendu n'en dépendait, les commandes utiles ont été relancées sans elles). Aucune commande utile n'a été refusée.

## 11. Reproduction

```
git switch eng/v042
cd engine/conducteur/V04_2
node build/assembler_candidat.js ../CONDUCTEUR_28-11/GEL_C5_v0_1_1/export_conducteur_crSYXfMwpLb9zhEN_ea0847e1.json   # 78a2e2ae…
node tests/run_tests_hors_ligne.js                                                                                     # 166/166
powershell -File outils\reproduire_conducteur_v04.ps1 -Recompter <racine> -Profil v0.4.2                               # EX-3 conforme
```
Node : `C:\NILS\outils-externes\node-v22.22.3\node.exe` (v22.22.3, empreinte recalculée en fin de mission : `780f44f2c53c108bae261ada21a525b4bfe733c020ac85e41bfe94479090ac9b`, conforme).

## 12. Prochaine action proposée

1. SECURITY : avis K-2 sur `traces.v04.chiffres` (valeurs de jeu associées à leur source, banc seulement) ; diff du script (§6) ; E-1.
2. ATHÉNA : trancher E-1 (T-2/TD-2) et E-3 ; point ouvert 9.1.
3. QUALYS : profil v0.4.2 du banc CONT (§5) ; qualification après ENG-05 (candidat commun).
4. ZEUS : mission ENG-05 sur la même branche `eng/v042` (ajout de `debrief_v04` en onzième drapeau, sans changer `@4` ; module `chiffres_v04.js` réutilisable pour TD-17).
