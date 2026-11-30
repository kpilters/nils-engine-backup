# RAPPORT ENG-05 partie A — lecture du débrief (candidat v0.4.2-cand)

- **Mission** : ENG-05 partie A (lecture), mandant ZEUS, GO 3 (développement local), 30/11/2026. **Responsable** : DEVOS.
- **Contrat** : `preparation/ENG-05/CONTRAT_DEBRIEF_v1_1.md` partie A (reprend `CONTRAT_DEBRIEF_v1.md` §2 à §6). Partie B (entonnoir) : **v0.4.3, non développée** (aucune constante `ENTONNOIR_APPEL`, aucune lecture de `debrief_entonnoir` : 0 occurrence dans `src/`).
- **Branche** : `eng/v042` (copie de travail non changée de branche). **Aucune fusion.**
- **Commits** : `7537e28` (dossier `engine/conducteur/V04_2/`), `ade235c` (script de reproduction, commit séparé à contrôler par SECURITY), puis le commit de ce rapport.
- **Statut** : **livré pour qualification**. DEVOS ne prononce pas sa recette. Tests de développement : **188/188** verts (Node de référence).
- **Fichiers touchés** : `engine/conducteur/V04_2/` (liste en §9) et `outils/reproduire_conducteur_v04.ps1` seulement. Non touchés : `V04_1/`, `V04_28-11/`, `contrats/`, `.claude/`, `.gitignore`, `.gitattributes`, `outils/campagne*.ps1`, `dialoguer.ps1`, `preparation/K2/`, `etudes/ATLAS-E02/`. `DECISIONS.md` et `preparation/K2/SEC-NE-21c_ecart_callerIds.md` étaient modifiés ou nouveaux **hors de mon fait** : non indexés.

## 1. Empreintes

| Objet | SHA-256 |
|---|---|
| **Candidat v0.4.2-cand** `candidat/workflow_conducteur_v0_4_2_cand.json` (519 226 octets, 51 nœuds) | `d726e5fcf54d2c7628e1467543849559b4e89d83fe0d8e7b2a097795c0863278` |
| (rappel : candidat ENG-08 seul, remplacé) | `78a2e2ae61bbc6335e17ec27159b6b9263b38695ce6a775c39923ae8118cb2d2` |
| `candidat/codes_noeuds_v04.json` | `f1b881979c37c67e923a74ad2ec515291713327ff6d1f995881b00cc3d9d1be8` |
| `src/debrief_v04.js` (nouveau) | `0f210dee86ec575bb8b498b9c19d4452043aa791a448eedbc413dedc094458f2` |
| Export gelé (inchangé) | `792622d81923b5b3cbc1b848db16ac2426ad6560925abd97ea11798906f86394` |
| V04_1 (inchangé) / V04_28-11 (inchangé) | `715e4388…` / `daf83f8b…` |
| `outils/reproduire_conducteur_v04.ps1` **avant** (`4b2e60a`) | `02a2029ba62bacbefd813f3f51a9b9672fe27d0b4b12b58b5a9d8a9639bc6826` |
| `outils/reproduire_conducteur_v04.ps1` **après** (ASCII, 0 octet non ASCII, LF) | `229f495a8da4ac228f279b7ebe6ec6a248ddd04c347faad2faa3cb24e2be95aa` |

Assemblage relancé 3 fois (plus une avant les derniers essais) : même empreinte, aucune horloge. Manifeste complet (28 fichiers) : `MANIFESTE_SHA256_v0_4_2_cand.txt`. Node : `C:\NILS\outils-externes\node-v22.22.3\node.exe`, v22.22.3, empreinte recalculée `780f44f2c53c108bae261ada21a525b4bfe733c020ac85e41bfe94479090ac9b` (conforme).

## 2. Préalables
- **P-0** : lignes `CS` citées (l. 9, 14-15, 38, 73-74, 87, 96, 99-105, 110-114, 149-170, 194-203, 209-221) relues dans l'extrait ; lignes `CAND` citées (l. 69, 108, 280, 293, 497, 664) relues sur `715e4388…` (`V04_1`) : **concordent** ; `V04_1/src/aiguillage.js` l. 10, 19, 25, 34, 45 concordent. En complément, des tests comparent chaque recopie au code gelé exécuté (voir TD-16). Aucun écart à signaler à ATHÉNA.
- **[I] (a)** aucun nœud gelé ne traite un résultat `debrief` de façon particulière : lu (« Sortie », « Préparer la rédaction (base) », « Valider », « Garde budget ») ; TD-17 le confirme en exécutant « Valider » gelé.
- **[I] (b)** « Complément ? » rejette `debrief.*` : **divergence partielle**, voir E-5. Non bloquante (TD-18 vert au niveau où le rejet a lieu).
- **[I] (c)** harnais (`banc_aig`, chaîne gelée) acceptent une fixture CC-2 `debrief` : oui (TD-17).

## 3. Livré, exigence par exigence
`V` = `engine/conducteur/V04_2/`. Tests dans `V/tests/run_tests_hors_ligne.js` (ligne de début du test).

| Exigence du contrat | Réalisation (fichier, ligne) | Test (ligne) |
|---|---|---|
| §4.1, C-1/C-2 : `debrief_v04` 11e drapeau, faux par défaut, non réservé au banc ; `@4`, pas de `@5` | `src/drapeaux.js` l. 7-8 (commentaire), 11 (liste à 11), 13 (`BANC_SEUL` inchangé) | TD-3 (1070) ; liste à 11 : 535, 699 |
| §4.1 éteint = V4.1 octet pour octet | `src/noeuds/n_selection.js` l. 10 ; `n_validation.js` l. 50 | TD-1 (1040) : 187 tours × 6 variantes, 2 nœuds ; TD-19 (1338) |
| §4.2 mode = constante de code, livrée `desactive`, jamais un paramètre | `src/debrief_v04.js` l. 13 (`DEBRIEF_APPEL`), 15 (`MODES`) ; `n_selection.js` l. 19 et `n_validation.js` l. 52 passent `DB.DEBRIEF_APPEL` | TD-4 (1084), TD-16 (1294) |
| §4.2 desactive : 0 appel `debrief.*`, sortie du nœud = entrée (même objet), seule la trace s'ajoute | `debrief_v04.js` l. 179 | TD-4 : 208 tours et fixtures, « Préparer les appels » gelé exécuté |
| §2.1 motifs (liste fermée) | `debrief_v04.js` l. 59-71 | TD-8 (1160), TD-9 (1167), TD-10 (1178) |
| §2.2 table de décision, 11 lignes | `debrief_v04.js` l. 127-152 (lignes 1 à 6 : l. 128-133 ; autocorrection : l. 134-143 ; lignes 7 à 11 : l. 144-152) | TD-5, 6, 8, 9, 10 |
| §2.3 cible (4 origines) | `debrief_v04.js` l. 153-159 ; recopies `dateCarte` l. 36, `aujDepuis` l. 53 | TD-5 (1106), TD-6, TD-7, calendrier (1122) |
| §2.4 combinaison avec `data.analyse_carte`, plafond de 3, identité, refus `analyse` | `debrief_v04.js` l. 161-177 | TD-7 (1146), TD-12 (1210) |
| §2.5 sujet, thème, registre, `demande_simple` (mode `reel`) | `debrief_v04.js` l. 75-103 (`recalculer`), 183-189 | TD-11 (1187), TD-13 (1225) |
| §3.1 appel émis (`mode reel`) : `competence`, `capacite`, `parametres` `{date?}`, justification | `debrief_v04.js` l. 14, 163-164 | TD-5, TD-6 |
| §3.3 exception : entrée rendue ; trace `{ version, erreur: 'debrief_indisponible' }` | `n_selection.js` l. 17-22 ; `n_validation.js` l. 53 | TD-15 (1266) |
| §3.4 trace `nils.v04.debrief@1`, clés et listes fermées, rien de textuel | `debrief_v04.js` l. 12, 16, 111-190 ; `n_validation.js` l. 48-53 | TD-15 : forme, listes, 4 caractères, date, identifiants |
| §3.4 motif de journal `v04:debrief:non_emis` | `n_validation.js` l. 65 | TD-4, TD-9, TD-19 |
| Ordre des clés `selection`, `debrief`, `chiffres` | `n_validation.js` l. 50 (avant `chiffres`) | ordre des clés (1286) |
| §5 pureté : sans environnement, horloge, hasard, réseau ; entrée non modifiée ; recopies à l'identique, ligne citée | `debrief_v04.js` en-tête et recopies l. 19-37 | TD-16 : source scannée, 2 exécutions, entrée gelée, `n` égale sur 187 messages, 6 expressions comparées au code gelé |
| §5 TD-2 structure, 45 codes gelés, 51 nœuds | `build/assembler_candidat.js` l. 9, 16, 20 | TD-2 (1057) ; ENG-08 T-2 mis à jour (684) |
| §5 TD-14 composition ENG-06 | `n_selection.js` l. 12-15 (ENG-06 d'abord) | TD-14 (1250) : 194 tours et fixtures, dont 12 corrigés par ENG-06 |
| §5 TD-17 simulation hors ligne, compatibilité ENG-08 | module `chiffres_v04.js` inchangé, parcours générique | TD-17 (1310) |
| §5 TD-18 complément | schéma et adaptateur gelés | TD-18 (1324) |
| §5 hors périmètre : rien de la partie B, aucun nœud gelé, aucune écriture, pas de `reel` livré | `DEBRIEF_APPEL = 'desactive'` ; 45 codes gelés identiques | TD-2, TD-4, TD-9 |
| E-3 d'ENG-08 (libellé de version du terminal) | `n_aiguillage.js` l. 15-16 | test E-3 (1349) |
| Assemblage, manifeste, LISEZMOI, script | `build/assembler_candidat.js`, `MANIFESTE…`, `LISEZMOI…`, `outils/reproduire_conducteur_v04.ps1` l. 62, 109-110 | §1, §6 |

## 4. Décompte des tests

Commande : `node tests/run_tests_hors_ligne.js` depuis `V/` (écrit `tests/PREUVES_TESTS_HORS_LIGNE_v0_4_2.{txt,json}`). **188/188 OK, 0 échec, 0 ignoré.**

| Décompte | Valeur |
|---|---|
| Tests hérités de v0.4.1, rejoués dans `V04_2` | 142 (verts) |
| Tests ajoutés par ENG-08 (rejoués, verts) | 24 |
| **Tests ajoutés par ENG-05 A** | **22** : TD-1 à TD-19 (19), calendrier civil sans objet de date, ordre des clés, E-3 |
| Total | **188** |
| 142 tests de v0.4.1 sur `V04_1` inchangé (extraction de `HEAD`, `git archive`) | **142/142** |
| 97 tests de v0.4.0 sur `V04_28-11` inchangé (idem) | **97/97** |
| EX-3 v2 (`reproduire_conducteur_v04.ps1 -Recompter C:\NILS\nils-engine -Profil v0.4.2`) | 66 fichiers `.js`, 148 blocs, 32 occurrences sous exception nommée, **0 non exemptée**, `CONFORME` (la ligne 70 du fichier de tests est restée la ligne 70) |

**Publiés (CA-6 de la v1, TD-4 et TD-13)** :
- TD-4 : 187 tours + 21 fixtures, desactive : « Comprendre » rend son entrée (même objet) sur 208/208 ; « Validation » = drapeau éteint hors trace et motif sur 208/208 ; 10 décisions `debrief` tracées sans appel (motif de journal posé) ; 0 appel `debrief.*` en sortie de « Préparer les appels » gelé exécuté.
- TD-13 (module en `reel`, identité synthétique) : **187 tours du corpus gelé, 0 modifié, 0 décision `debrief`** (le corpus ne contient aucune demande de débrief ; il prouve l'invariance). 21 fixtures : 10 décisions `debrief`, 9 tours modifiés (D-1 : 8, D-2 : 1), 1 non émise (identité), toutes les différences dans les champs du contrat. Le décompte « tours modifiés » du corpus (0) est donc **faible en pouvoir probant** : la borne des modifications repose sur les 21 fixtures.

**Attendus de test mis à jour (écart au fichier de `V04_2` d'ENG-08 ; aucun attendu modifié pour faire passer un test hors de ceux-ci ; tous justifiés)** — hunks de `git diff 4b2e60a HEAD` : l. 252, 586 (le drapeau `debrief_v04`, inconnu de la v0.4.0, est exclu des combinaisons comparées à la v0.4.0, comme `chiffres_v04` et `selection_v04`) ; l. 535 et le titre/attendu d'ENG-08 T-3 (l. 699 et suivantes) : **liste fermée à 11 au lieu de 10** (conséquence directe du contrat) ; l. 637 (`VARIANTES41` : la liste des drapeaux faux ne cite pas `debrief_v04`, inconnu de V04_1) ; l. 257 : ligne listée par `git diff`, contenu identique octet pour octet (vérifié), artefact d'alignement. **L. 684-690 (ENG-08 T-2, hors « version de liste », à signaler)** : l'attendu « pour les trois nœuds qui embarquent `drapeaux.js`, la seule différence est ce module » ne vaut plus. Contrat ENG-05 v1.1 TD-2 : « Comprendre et sélectionner » porte la logique de `debrief` ; E-3 : « v0.4 Aiguillage » porte deux libellés de version. Nouvel attendu : « Préparer la rédaction » inchangé hors `drapeaux.js` ; « v0.4 Aiguillage » inchangé hors `drapeaux.js` et libellés ; « Comprendre » : modules `drapeaux.js`, `selection_v04.js` (identique à V04_1), `debrief_v04.js` ; ensemble des codes différents inchangé (4 nœuds).

## 5. Banc de continuité CONT (`qualification/nrleg_cont/`)
Harnais **non modifié** ; essai sur une **copie** hors dépôt (scratchpad), avec un profil `v0.4.2` (empreinte `d726e5fc…`, 11 drapeaux) et deux modes ajoutés (`debrief`, `debrief_sel`), cas lus depuis le dépôt (`--cas`), racine = la copie de travail.

| Profil, mode | PASSE / ECHEC / ECHEC_ATTENDU / NON_APPLICABLE |
|---|---|
| v0.4.1 et v0.4.2 `eteint`, `eteint_explicite` | 66 / 0 / 37 / 3 (identiques) |
| v0.4.1 et v0.4.2 `allume` (controle + selection) | 96 / 0 / 10 / 0 (identiques) |
| v0.4.1 et v0.4.2 `sans_v04` | 55 / 11 / 37 / 3 (identiques ; 11 ECHEC = constat de base sans extension, inchangé) |
| v0.4.2 `debrief` (drapeau seul, mode desactive) | 66 / 0 / 37 / 3 : **= eteint** |
| v0.4.2 `selection` et `debrief_sel` | 94 / 0 / 10 / 2 (identiques entre eux) |

Empreintes par tour (`--empreintes-tours`), libellés de version `0.4.[012]-cand` normalisés dans la copie : `sortie_vn`, requête de rédaction, capacités, trace `v04` **identiques** entre v0.4.1 et v0.4.2 (`eteint` et `allume`) : 0 différence. `debrief` vs `eteint` : requêtes et capacités identiques ; une seule empreinte de sortie diffère (le motif de journal `v04:debrief:non_emis` d'un tour dont la décision est `debrief`) ; la trace `v04` diffère comme attendu.
**Pour QUALYS** : le banc doit recevoir un profil `v0.4.2` (empreinte `d726e5fc…`, drapeaux `chiffres_v04`, `debrief_v04`, version `@4`) **et** normaliser `0.4.2-cand` (sans cela, les empreintes `sortie_vn` du mode terminal de la série P6 diffèrent par le seul libellé de version, effet de E-3). Constat identique à ENG-08 : un contrôle de la série P6 est conditionné à `dossier = V04_1` et attend `nils.v04.drapeaux@3`. **Accès à signaler** : la sortie du harnais, dans la comparaison `sans_v04` entre profils, a imprimé les lignes `regle`, `obs`, `attendu` d'un contrôle de cette série (valeur de version `drapeaux@3`). Aucun développement n'a été ajusté à partir de corpus de qualification ; aucun fichier de cas n'a été ouvert par moi.

## 6. Script de reproduction (SECURITY)
`outils/reproduire_conducteur_v04.ps1` (commit `ade235c`, diff de 3 lignes) : profil `v0.4.2` : `CandidatSha = d726e5fc…c0863278`, `Tests = 188` ; aide du paramètre `Profil` mise à jour. Rien d'autre. **Nouvelle empreinte du script : `229f495a8da4ac228f279b7ebe6ec6a248ddd04c347faad2faa3cb24e2be95aa`** (avant : `02a2029b…`). Vérifié : `-AfficherProfil -Profil v0.4.2`, `-Recompter` (conforme), 0 octet non ASCII. **Non exécuté** : le mode `Execution` (Node, clone de `main`), qui refuse un commit hors `main`.

## 7. Écarts et lectures du contrat
- **E-1 (`auj`)** : le contrat §5 demande que `n_selection.js` calcule `auj` « comme CS l. 152 » (objet de date et horloge du serveur), alors que le module doit être sans `Date`. Or le test ENG-06 T-15 interdit `new Date` et `Date.now` dans `n_selection.js` et dans le code assemblé du nœud. J'ai gardé le test et fait dériver `auj` de `t0` (déjà dans le flux : `Date.now()` du nœud gelé « Lire l'appel ») par `Intl.DateTimeFormat('sv-SE', { timeZone: 'Europe/Paris' }).format(t0)`, sans objet de date ni horloge ; le calendrier civil est calculé par jours depuis 1970 (testé sur 10 436 jours contre l'objet de date, et `dateCarte` contre la recopie de CS l. 151-165 exécutée : 808 comparaisons). Écart avec CS : la date vient du début du tour (`t0`), non de l'exécution du nœud (même jour sauf franchissement de minuit). Si `t0` manque : `auj` nul, les dates relatives (« hier ») et sans année **ne sont pas résolues**, jamais devinées. **À confirmer par ATHÉNA** (reformulation de §5 « auj »).
- **E-2 (TD-11 T4, cible sans date)** : pour « Revenons au débrief de cette partie » avec une carte analysée, « (base) » lit « débrief de » comme une demande de carte **sans date** (`data.analyse_carte {}`). Le débrief suit la même cible (ligne `carte_du_tour`, « sinon aucune date » : `{}`), donc **pas** « à la date gardée » comme l'écrit le contrat §2.5. La date gardée est bien reprise quand « (base) » rappelle la carte (variante « Revenons à cette partie, débriefe-la » : testée). Appliquer la date de l'état dans ce cas ferait diverger `data` et `debrief`. **À trancher par ATHÉNA**.
- **E-3 (traité)** : libellés de version du terminal alignés sur `0.4.2-cand` (`n_aiguillage.js` l. 15-16, trivial). Conséquence sur le banc : voir §5.
- **E-4 (test ENG-08 T-2)** : voir §4 (attendu structurel mis à jour ; justifié par le contrat TD-2).
- **E-5 ([I] b, « Complément ? » et `debrief.*`)** : le code gelé de « Complément ? » **ne vérifie pas** que la capacité demandée est au catalogue (il vérifie l'extrait, l'identité pour `data`, le refus, le budget). Une capacité `debrief.*` n'est écartée que **en amont** : l'énumération du schéma gelé de « Préparer la rédaction (base) » (7 capacités, aucune `debrief`) et l'adaptateur gelé (« hors énumération »). TD-18 prouve ce rejet en exécutant ces deux composants gelés ; l'invariant (aucun appel `debrief.*` par complément) tient, mais pas par « Complément ? » seul. Le contrat dit [I] (b) « rejette » : divergence de description, pas de comportement. À reporter à ATHÉNA.
- **E-6 (lignes 3 à 6 de la table)** : lues **à la lettre** (évaluées sur le message entier, sans exiger le mot « débrief ») ; `question_generale`, `negation` et `ecriture_non_disponible` contiennent déjà le mot ; `tiers` et `hors_portee_pluriel` peuvent donc étiqueter un message sans lien avec le débrief (« mes cinq dernières parties »). Sans effet sur les appels (décision `aucune` dans tous les cas) ; trace seulement. À confirmer par QUALYS (Q-2).
- **E-7 (copie de travail non exclusive)** : `DECISIONS.md` modifié et `preparation/K2/SEC-NE-21c_ecart_callerIds.md` créé hors de mon fait ; non indexés.
- **E-8 (attribution)** : trailer `Co-Authored-By: Claude Sonnet 5.5 <noreply@anthropic.com>` (consigne d'attribution de l'environnement).

**Choix de lecture (révisables, sans effet sur la conformité)** : `m` = partie qui suit le **dernier** marqueur, avec espace de tête ; `dateCarte` sur `m` consulte le message brut pour la forme `jj/mm` ; cible `etat` si ni carte dans la sélection ni date dans `m` et `derniere_analyse_carte` existe, `derniere` sinon ; une date de l'état ou de la carte qui n'a pas la forme `AAAA-MM-JJ` n'est jamais transmise ; `data.analyse_carte` retiré par `capacites_retirees` est traité comme refusé (`refusee`) ; sans identité, `data_analyse_carte` = `refusee` si absent ; en `desactive`, `motif` = `desactive` et `data_analyse_carte` porte l'état qu'aurait donné le mode `reel` ; opérations de sujet recalculées remises à la place des anciennes ; `capacite` renseignée dès que la décision est `debrief` (émise ou non).

## 8. Points ouverts et limites
1. **K-2 (passage en `reel`)** : EC-11 levé (D-088) ; restent l'avis SECURITY (NB-3, absence d'écriture), P-1 (interface de `BaAmCopT…`, `CAPACITE_DEBRIEF` provisoire) et l'admission du candidat par Appels `QsgMYbHg…`. Le mode `reel` n'est exercé qu'en hors ligne (fixtures) ; **aucun essai sur la chaîne réelle**.
2. **P-1 / schéma du résultat `debrief`** : [I] non levé ; TD-17 utilise une forme **synthétique**.
3. **Banc CONT** : profil `v0.4.2` à ajouter par QUALYS ; en mode `reel`, SYNTH-CONT-07-03 échouera par construction (Q-1) ; statuts de famille CONT-2, CONT-4, CONT-7 à réviser.
4. **Appelant de campagne (Z-2)** : ajout de `debrief_v04` au profil `eval` **non réalisé** (outillage de campagne exclu de cette mission ; revue SECURITY requise).
5. **Avenant AV-1 v1.2** : non modifié (gelé) ; ligne d'avenant de `debrief_v04` (v1 §9, K-1 accordé) à joindre par ZEUS.
6. **Limites du contrat v1 §8** (L-1 à L-6) inchangées : autocorrection de date, jour nommé, retour sans le mot « débrief », récit spontané, alignement de l'aiguillage en `desactive`, trace absente sur la voie terminale `aiguillage_seul`.
7. **Tests non exécutés** : script de reproduction en mode `Execution` et permissions Node ; qualification avec jeton, recette distante, import n8n, tout appel réel (hors périmètre).
8. **Condition de retrait** de `debrief_v04` (v1 §4.3, complétée par v1.1 §B8) : inchangée, non réalisée.
9. **TD-13** : pouvoir probant du corpus (0 modification) faible ; voir §4.

## 9. Fichiers touchés (liste exacte)
Commit `7537e28` : `engine/conducteur/V04_2/` : `LISEZMOI_CONDUCTEUR_v0_4_2_cand.md`, `MANIFESTE_SHA256_v0_4_2_cand.txt`, `build/assembler_candidat.js` (module `debrief_v04.js` aux deux nœuds), `candidat/codes_noeuds_v04.json`, `candidat/workflow_conducteur_v0_4_2_cand.json`, `src/debrief_v04.js` (nouveau), `src/drapeaux.js`, `src/noeuds/n_aiguillage.js`, `src/noeuds/n_selection.js`, `src/noeuds/n_validation.js`, `tests/run_tests_hors_ligne.js`, `tests/PREUVES_TESTS_HORS_LIGNE_v0_4_2.{json,txt}`. Commit `ade235c` : `outils/reproduire_conducteur_v04.ps1`. Commit de ce rapport : `engine/conducteur/V04_2/RAPPORT_ENG-05A.md`.

## 10. Commandes refusées par l'environnement (D-079)
**Une** commande a été **refusée** : une écriture de fichier de travail dans le scratchpad par heredoc (construction interdite par la mission). Elle est de mon fait, je ne l'ai ni reformulée ni contournée ; elle n'était pas nécessaire (j'ai lu le code gelé avec les outils de lecture et de recherche). Les fichiers de travail ultérieurs du scratchpad ont été écrits avec l'outil d'écriture de fichiers. Aucune commande utile n'a été refusée.

## 11. Reproduction
```
git switch eng/v042
cd engine/conducteur/V04_2
node build/assembler_candidat.js ../CONDUCTEUR_28-11/GEL_C5_v0_1_1/export_conducteur_crSYXfMwpLb9zhEN_ea0847e1.json   # d726e5fc…
node tests/run_tests_hors_ligne.js                                                                                     # 188/188
powershell -File outils\reproduire_conducteur_v04.ps1 -Recompter <racine> -Profil v0.4.2                               # EX-3 conforme
```

## 12. Prochaine action proposée
1. ATHÉNA : trancher E-1 (`auj` dérivé de `t0`), E-2 (cible sans date), E-5 (description [I] b), E-6 (lecture littérale des lignes 3 à 6).
2. SECURITY : diff du script (§6), revue du nœud de sélection (aucun appel émis en `desactive`), avis préalable à K-2.
3. QUALYS : profil `v0.4.2` du banc CONT (empreinte `d726e5fc…`, normalisation `0.4.2-cand`) ; qualification du candidat commun (ENG-08 puis ENG-05 A).
4. ZEUS : ligne d'avenant de `debrief_v04` ; Z-2 (profil `eval` de l'appelant de campagne) en mission distincte ; v0.4.3 (entonnoir) après P-1 et contrat v1.2.
