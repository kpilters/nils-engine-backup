# QUAL-IQ-02 : requalification complète des lots I0, I1 et I3 après le cycle de correction n° 1 (mission ALP-IQ-02)

QUALYS, 29/11/2026. Mandat de ZEUS (GO 2, D-055), proportionnalité D-052.
Conventions : [V] vérifié par QUALYS (commande rejouée) ; [D] déclaré par une source ; [I] inconnu.
Ce rapport ne contient aucun contenu de fichier importé : il ne donne que des empreintes, des noms, des comptages et des statuts.

## 0. Verdict

**ACCEPTÉ** pour I0, I1 et I3, dans l'état de `lot-i/import` à HEAD `e22c2a5`. La décision porte sur toute la série, pas seulement sur le delta.

- **Motifs du refus d'IQ-01, levés [V]** :
  - IQ (9) est exécuté avec les outils Glob et Grep : 0 nom de configuration dans les arborescences importées. Les 14 noms de l'index sont tous des fichiers de pilotage, nommés au §3.5.
  - NC-1 est corrigée. La mention de DEVOS satisfait D-056 point 2 (décision motivée au §4).
- **Toute la série est conforme [V]** :
  - 419/419 importés sont égaux à l'octet partout ;
  - complétude 449 + 73 = 522 ;
  - F = V = F16 = GP02 = 0 sur l'historique des arborescences importées ;
  - index exact, `check-ignore` à 0, `.claude/` identique à `main`, aucun distant ;
  - RB-13.1 à RB-13.3 sont respectées ;
  - 61 tests d'`integrite` réussis.
- **Observations non bloquantes** : O-8 à O-11 (§5). Aucune ne change le verdict.
- **Hors verdict, selon le contrat** :
  - IQ (6) hérite du blocage de l'exécution d'I4 ;
  - IQ (11), le vidage de Q, a lieu après IQ et revient à Kris.
  - Les 22 `DIFFERE` et les 5 `REFUSE_SECRET` sont **hors de l'index** et restent soumis à la séance de Kris (R2). Le verdict ne vaut pas levée de ces cas.

## 1. Objet qualifié [V]
| Élément | Valeur |
|---|---|
| Dépôt, branche | `C:\NILS\nils-engine`, `lot-i/import`, HEAD `e22c2a5b0658d487bf7e053df4c5bc9590055c3c` |
| Base | `main` = `46f9e020556d18354ee9d2049b57c27ebb22a3c3` = point de fourche (`merge-base`), donc O-7 est levée : avance rapide possible. `main_modifies_ou_supprimes` = 0 : la branche n'ajoute que des fichiers à `main`, hors 2 modifications de pilotage propres à la branche (voir §3.5) |
| Commits du cycle | `0fc2bb0` (1 M, motifs), `ca942d9` (75 A), `7847886` (8 A), `5c0f508` (3 A), `73b0293` (3 A), `749a8d7` (2 M, manifeste et table), `e22c2a5` (1 M, rapport DEVOS). Les ajouts sont tous sous `docs/reference/patrimoine/` |
| Contrat | `ATH-NE-02_contrat_import_v2.md` `72a1a2de1bd43801c0c08e377a8b59bcb26661c2c56e6d16e36dec60415fe021` (inchangé) |
| Manifeste d'import, table d'origine, motifs | `1c3522cc1bfd5a0d7efa1ee6c02f085c8bbfd57adb7fd6063918b27b03d34e15`, `408b4458ac32c0cfc142473092b34e679dcf13b124b130feb0eae916ea4819c8`, `9eb96e31ab11793d5bc0286a5e1eb99cced831050f0925672c134dc23b51f578`. Ces valeurs sont égales à celles du §13.7 de DEVOS. Fichiers en UTF-8 sans BOM, LF, 522 lignes chacun, 0 ligne au nombre de champs irrégulier |
| Listes et manifestes source | Inchangés depuis IQ-01 : listes `750d4d88…`, `a2941398…`, `b9a373bd…`, `21cbd305…`, `297ac7a8…` ; manifestes source `6d4ffeb7…`, `b5e8ad43…`, `a2941398…`, `9fbf56ec…`, `c417a66e…` (valeurs complètes dans IQ-01 §8) |
| Outils | Python `C:\Users\KT Server\AppData\Local\Python\bin\python.exe -I -B`. Git `C:\Program Files\Git\cmd\git.exe` pour tous les contrôles, ce qui corrige l'écart E-Q1 d'IQ-01 |

## 2. Méthode (indépendante de DEVOS)
- **Scripts neufs** écrits par QUALYS dans `…\scratchpad\iq2\`. Ni les scripts d'IQ-01 ni les fichiers de DEVOS n'ont été réutilisés (voir O-11).
- **Empreintes** : calculées par `hashlib` sur :
  - Q ;
  - les blobs `HEAD:<chemin>` ;
  - la copie de travail ;
  - une **extraction neuve** : `git -c core.autocrlf=false -c core.longpaths=true clone --no-hardlinks -b lot-i/import` dans `C:\NILS\q_iq2\c` (dossier court). Le `git status` de cette extraction est vide (aucun « Filename too long ») et le dossier a été **supprimé** en fin de mission.
- **Motifs** : extraits de `outils/motifs_detection.txt` par classe. GP02 et F16 sont repris textuellement de SEC-NE-13. Témoin positif F16 sur une chaîne synthétique : 1. Le fichier de motifs ne se reconnaît pas lui-même.
- **R4** : expressions **écrites par QUALYS** d'après SEC-NE-13 §5, indépendantes de celles de DEVOS. Elles ont été contrôlées sur 9 chaînes synthétiques (positifs et négatifs attendus, y compris `date_naissance`, le mot seul, une forme JSON `\u00e9` et un numéro brut).
- **IQ (9)** : outils Glob et Grep seulement, avec témoins positifs (§3.5).
- **Intégrité de la qualification** : empreintes avant et après sur :
  - 38 fichiers de pilotage protégés (contrats, SEC, `DECISIONS.md`, listes, manifeste, table, motifs, `.gitignore`, `.gitattributes`, `outils/integrite/MANIFESTE_SHA256.txt`, `.claude/` ×12) ;
  - les 454 fichiers de Q (449 + 5 manifestes source) ;
  - les références Git et HEAD.

## 3. Résultats par contrôle

### 3.1 Intégrité à l'octet (IQ 1) : **CONFORME [V]**
- Q :
  - 449 fichiers, INATTENDU = 0, absents = 0, liens = 0 ;
  - Q = manifeste source pour **449/449** ;
  - Q ≠ valeur de la liste pour exactement 3 fichiers, les 3 `ECART_MANIFESTE_ACCEPTE`.
- **419/419 importés** (416 `IMPORTE` + 3 `ECART_MANIFESTE_ACCEPTE`) : manifeste d'import = manifeste source = Q = blob `HEAD` = extraction neuve = copie de travail. Pour les `IMPORTE`, la valeur de la liste est aussi égale quand elle existe. Tailles égales ; 419 chemins dans N, tous distincts.
- Extraction neuve : **526/526** fichiers suivis égaux au blob. Copie de travail : 0 écart avec le blob.
- Information : 13 fichiers importés contiennent des CRLF, conservés (comme en IQ-01).

### 3.2 Statuts et complétude (IQ 2, IQ 8) : **CONFORME [V]**
| Lot | Liste | IMPORTE | ECART_MANIFESTE_ACCEPTE | DIFFERE | REFUSE_SECRET | DOUBLON |
|---|---|---|---|---|---|---|
| I0-integrite | 14 | 14 | 0 | 0 | 0 | 0 |
| I1-A | 377 | 353 | 2 | 15 | 5 | 2 |
| I1-B | 1 | 1 | 0 | 0 | 0 | 0 |
| I1-MEM | 41 | 36 | 1 | 4 | 0 | 0 |
| I3 | 16 | 12 | 0 | 3 | 0 | 1 |
| **Total** | **449** | **416** | **3** | **22** | **5** | **3** |

- Écartés par les listes : 73 lignes (58 `DIFFERE`, 15 `EXCLU`), sans empreinte. Total : 522 lignes [V], ce qui correspond aux totaux déclarés.
- Complétude par lot : ensembles égaux aux listes, 0 doublon.
- Table d'origine = manifeste, **ligne à ligne et dans le même ordre**, sur (lot, chemin dans N, empreinte, statut, portée).
- 0 chemin absolu ni lecteur. 0 `IMPORTE` sans propriétaire. 0 `IMPORTE` dont le document source vaut « ? ».
- Les 22 `DIFFERE` ont tous un motif :
  - 17 G+ autres que `service_role` (voie R2) ;
  - 1 RC-DP (P1) ;
  - 3 AL-C1 ;
  - 1 R4/AIG v1 (D-056).
- **Aucun fichier non importé n'est dans l'index**, ni par chemin ni par empreinte. Seule exception, les 3 `DOUBLON`, dont l'empreinte est par définition celle de la copie importée (comme en IQ-01).
- Repères :
  - AL-C1 : 0 blob, 3 copies en Q ;
  - contrat v0.4 : 1 blob ;
  - signatures R4/AIG v2 : 1 blob ;
  - pièce R-1 : 1 blob ;
  - préfixe `a01d78c7` (CB-2) : 0 blob, 0 copie en Q, 0 occurrence dans les arborescences importées.

### 3.3 Réconciliations (non-régression) : **CONFORME [V]**
| Manifeste du propriétaire (Q) | Empreintes | Rapprochement avec le manifeste d'import |
|---|---|---|
| `V04_28-11/MANIFESTE_SHA256_v0_4_0_cand.txt` | 25 | 24 `IMPORTE`, 1 absente (banc différé, inchangé depuis IQ-01) |
| `E2_2/SHA256_E2-2.txt` | 29 | 27 `IMPORTE`, 2 `REFUSE_SECRET`. Les 12 anciens `DIFFERE` ont été levés par R1 |
| `SHA256_M1_M2_GEL.txt` | 9 | 6 `IMPORTE`, 3 `DIFFERE` (inchangé) |
| `ARBITRAGE_POST_R3/SHA256_ARBITRAGE_POST_R3_v5.txt` | 8 | 8/8 présentes (4 `IMPORTE`, 2 `DOUBLON` + `IMPORTE`, 2 `DIFFERE`) |

### 3.4 Secrets, F16, R1, R4 (IQ 4, RB-13.1, RB-13.2) : **CONFORME [V]**
- `git grep -c -P` sur les **72 révisions** de `lot-i/import`. Dans les arborescences importées :
  - **F = 0** (F01 à F16) ;
  - **V = 0** ;
  - **F16 = 0** (sur tout le dépôt) ;
  - **GP02 = 0**.
- F hors import, à HEAD : exactement les 5 documents de gouvernance, 1 ligne chacun.
  - Par motif : F10 dans 4 fichiers ; F12 dans `ATH-NE-02_contrat_import.md` et `SEC-NE-10_instruction_import.md` ; F13, F14 et F15 dans `SEC-NE-10`.
  - C'est **identique** au registre R3 de SEC-NE-13 §3 : aucune paire nouvelle, aucun nombre en hausse.
- Commit `0fc2bb0` : 1 ligne ajoutée, 0 supprimée. Le motif est identique au texte de SEC-NE-13.
- **R1, par fichier** :
  - les fichiers G+ (GP01) des arborescences importées, hors manifeste et table, sont **85** ;
  - ils sont exactement l'ensemble des 83 ajouts de `ca942d9` et `7847886` et des 2 `ECART_MANIFESTE_ACCEPTE` « avec `service_role` » (0 en trop, 0 manquant) ;
  - le script NON APPLIQUÉ a G+ = 0.
  - Pour chacun, F = 0, V = 0, GP02 = 0, Q = manifeste source (§3.1), et le statut n'est ni `DOUBLON` ni AL-C1 ni D-056.
- **R4 (expressions de QUALYS)** :
  - 0 courriel personnel, 0 naissance avec date, 0 téléphone strict sur les **89 fichiers ajoutés par le cycle**, P2 à P4 compris. Le même résultat (0) vaut pour les 330 fichiers d'IQ-01 (information).
  - Concordance avec DEVOS sur les cas restés `DIFFERE` (comptage seul) : P1 = 3 courriels, P5 = 1 courriel. Ces valeurs sont égales à DEVOS §13.4.

### 3.5 Index, pilotage, distants, IQ (9) : **CONFORME [V]**
- **Index** : `git ls-files` = 526 fichiers, dont 432 ajoutés depuis `main` :
  - 419 = les chemins dans N des importés, tous sous `docs/reference/patrimoine/` (393), `contrats/` (12) ou `outils/integrite/` (14) ;
  - 13 = les fichiers de pilotage, **liste identique à IQ-01 §3.5**.
- Sous les racines importées, seuls 3 fichiers sont hors manifeste, et ce sont des fichiers de pilotage : `MANIFESTE_IMPORT_LOT_I.txt`, `TABLE_ORIGINE_LOT_I.tsv` et `outils/integrite/MANIFESTE_SHA256.txt`. Aucun chemin du manifeste ne manque à l'index.
- `git ls-files -z | git check-ignore --no-index -z --stdin` : 0 (code 1).
- `git diff --name-only main HEAD -- .claude` = 0 ; idem pour `.gitignore` et `DECISIONS.md`.
- Distants : `git remote` = 0. Branches : `lot-i/i0`, `lot-i/import`, `main`.
- **IQ (9), noms de configuration EXC-9 (§3.4 du contrat, sans tenir compte de la casse)** :
  - **Glob** sur `{docs/reference/patrimoine,contrats,outils/integrite}`, 0 résultat pour chacun des motifs suivants :
    - `**/.*` (tout nom commençant par un point : `.claude`, `.mcp.json`, `.git*`, `.vscode`, `.npmrc`, `.pypirc`, `.netrc`, `.env*`) ;
    - `**/.*/**` (tout fichier sous un dossier de ce type) ;
    - `**/*[cC][lL][aA][uU][dD][eE]*` et `**/*[cC][lL][aA][uU][dD][eE]*/**` (`CLAUDE.md`, `CLAUDE.local.md`, dossiers) ;
    - `**/{SKILL.md, AGENTS.md, *.code-workspace, *.ps1xml, profile.ps1}`, écrits en classes de casse ;
    - `**/*{mcp, npmrc, pypirc, netrc, vscode, gitatt, gitign, gitmod}*`, écrits en classes de casse.
  - Les **témoins positifs** des mêmes motifs, sur la racine du dépôt, retrouvent `.gitignore`, `.gitattributes`, les 12 fichiers de `.claude/` (dont 5 `SKILL.md`) et `.git/`. Les motifs fonctionnent donc, y compris pour les noms commençant par un point et pour la casse.
  - **Grep** (`-i`) sur la liste des noms de l'index (`index_noms.txt`, produite par `git ls-files`) avec l'expression EXC-9 : **14 noms**, tous de pilotage hors comptage selon le contrat §3.12 (`.claude/` ×12, `.gitattributes`, `.gitignore`). **0 sous les arborescences importées.** Le Grep `-i` sur les 5 listes (449 noms = noms de Q [V]) donne 0.
  - EXC-2 en non-régression (Glob et Grep `-i` : `credential`, `secret`, `scram`, `token`, `password`, `.env`, `PROCEDURE*`) : 0 sous les arborescences importées.
  - **Résultat : 0 hors pilotage.** La copie de travail des arborescences importées est égale au blob (§3.1) et elle est propre (`git status`).

### 3.6 Corrections et traces du cycle : **CONFORMES [V]**
- **NC-1** : la ligne I1-B (manifeste et table) porte en `marquages` « copies B non copiees, A fait foi (D-054) ». C'est la seule ligne de la table qui porte « A fait foi » et « D-054 ». Décision au §4.
- **O-1** :
  - les 8 `IMPORTE` de `v2/E1_B5/` dont la référence a 64 caractères ont pour source `SHA256_B5.txt`, et leurs 8 références sont présentes dans la copie Q de ce fichier (recherche d'égalité d'empreinte, rien d'affiché) ;
  - pour les 12 `IMPORTE` de `E1_B5`, la référence est égale à l'empreinte observée chaque fois qu'elle existe ;
  - 0 `IMPORTE` a une source « ? ».
- **O-4** : 0 `DIVERGENT` et 0 `ECART_MANIFESTE` non accepté, dans le manifeste comme dans la table.
- **D-057, 3 `ECART_MANIFESTE_ACCEPTE`** : pour chacun, la valeur attendue (liste) diffère de la valeur observée (Q), et l'écart est tracé.

| Fichier (lot) | Attendu (document) | Observé |
|---|---|---|
| `v2/E1_CLOTURE/RAPPORT_CONSOLIDE_cloture_E1_2026-11-27.md` (I1-A) | `6e029ee4…54fa62` (`SHA256_CLOTURE_E1.txt`) | `aa93c669…92bfedf` |
| `v2/E2_1/01_E2-1_lot1_exclusion_fixtures_mnemo_v_tours_NON_APPLIQUE.sql` (I1-A) | `08635cad…25180e2a` (`SHA256_E2-1.txt`) | `1d25166c…5c079f83` |
| `C4_C5_finalisation/ADDENDUM_01_C4_C5_fin_de_preparation_MEMORY_2026-11-28.md` (I1-MEM) | `2878730e…d14c2fe7e` (`SHA256_ADDENDUM_01.txt`) | `3364f063…5c67c10` |

  - Les empreintes complètes attendue et observée figurent en `marquages` du manifeste et de la table, avec `D-057`. La colonne `sha256_reference` de la table vaut l'attendu.
  - Le script porte la mention « NON APPLIQUÉ » dans le manifeste et dans la table ; le message de `73b0293` la reprend (lu dans `git log --oneline`).
  - Les 3 fichiers sont dans l'index et égaux à l'octet (§3.1).
- **RB-13.3** :
  - S1 à S5 sont `REFUSE_SECRET`, P1 et P5 sont `DIFFERE` : **aucun n'est dans l'index**, ni par chemin ni par empreinte ;
  - les 17 `DIFFERE` G+ (13 I1-A, 4 I1-MEM) sont dans le même cas : 0 dans l'index ;
  - P2, P3 et P4 sont `IMPORTE`, ce qui est admis par SEC-NE-13 §4 (« un cas à 0 passe en `IMPORTE` ») : R4 = 0 [V], F = V = GP02 = 0.

### 3.7 `outils/integrite/` (I0) : **CONFORME [V]**
- Les 14 fichiers sont égaux au manifeste source I0, c'est-à-dire inchangés.
- Tests rejoués dans l'extraction neuve avec `python.exe -I -B` (découverte `unittest` lancée depuis mon espace) : **61 tests, 0 échec, 0 erreur, 0 ignoré**, en 25 s.
- 0 `__pycache__` créé. L'extraction est restée propre après les tests.

### 3.8 CB-2 (IQ 5) : **CONFORME dans sa portée [V]**
Par nom, dans l'index : 1 seul fichier, `…/V04_28-11/src/banc_aig.js`, qui est une source admise par R-S1 (inchangé). Par empreinte : voir le préfixe `a01d78c7` au §3.2. La portée reste limitée, comme en IQ-01 §8.

### 3.9 IQ (10) : **CONFORME pour QUALYS [V]**
Aucun contenu importé n'a été affiché. Les sorties se limitent aux empreintes, noms, comptages et statuts. Les `marquages` affichés appartiennent aux fichiers de pilotage.

## 4. Décision sur le choix de DEVOS pour NC-1 (mandat, point 4)
**Le choix est conforme à D-056 point 2. La NC-1 est levée.**
- **Ce que D-056 exige** : la phrase « non copiées, A fait foi (D-054) » dans la **table d'origine**. D-056 ne demande ni une ligne dédiée ni une ligne par copie B.
- **Ce qui est livré** : la mention, avec la référence D-054, figure dans la table d'origine **et** dans le manifeste. Elle est sur la ligne I1-B, qui est le seul lot issu de la copie B ; c'est donc l'emplacement qui la rattache le mieux à B.
- **Pourquoi c'est préférable** : une ligne dédiée aurait introduit un statut hors du contrat (§2), changé le total des lignes (522) et rompu l'égalité ligne à ligne entre la table et le manifeste. La solution retenue évite ces trois effets.
- **Limite (information)** : la mention n'énumère pas les fichiers de B non copiés. Leur liste relève de LISTES §4 et de D-054, et le contrat n'exige pas cette énumération.

## 5. Observations (non bloquantes)
| # | Constat [V] | Effet proposé |
|---|---|---|
| O-8 | Libellé du statut : D-057 écrit « statut renommé `ECART_MANIFESTE` », alors que le livrable emploie `ECART_MANIFESTE_ACCEPTE` (aucun `ECART_MANIFESTE` seul). Le mandat d'ALP-IQ-02 emploie déjà le libellé livré | ZEUS aligne le libellé dans `DECISIONS.md` (une ligne) |
| O-9 | Les expressions R4 de DEVOS n'ont pas été relues par SECURITY [D DEVOS §13.9]. Celles de QUALYS, indépendantes, donnent les mêmes résultats sur les 89 ajouts et sur P1 à P5, mais elles n'ont pas non plus été relues par SECURITY | SECURITY, à son choix, dans son contrôle de sortie |
| O-10 | Pendant la mission, la copie de travail a changé **hors du périmètre qualifié** : `DECISIONS.md` (+19 lignes, D-058 sur ATLAS-E02, aucune suppression), `ETAT.md` (+1) et `RELEVE_MISSIONS.md` (+1), tous modifiés et non commités. Un nouveau fichier non suivi est aussi apparu : `preparation/LOT-I/SEC-NE-14_controle_sortie_I0_I1_I3.md` (`36342d50…08dd8f`, SECURITY, non lu). Les lignes ajoutées déclarent n'avoir aucun effet sur le lot I. HEAD, l'index, les arborescences importées, Q, le contrat, les listes, le manifeste, la table, les motifs et `.claude/` n'ont pas changé | Information. ZEUS commite ses propres modifications de pilotage à part |
| O-11 | Indépendance : le dossier de travail temporaire de cette session (`scratchpad`) contient aussi des scripts et des sorties de DEVOS. La séparation est fonctionnelle, pas technique. QUALYS a écrit des scripts neufs dans `iq2\` sans lire ni exécuter les fichiers de DEVOS ou ceux d'IQ-01 | Pour une recette aveugle, prévoir avec SECURITY un espace propre à QUALYS |

O-5 (identité de commit `ZEUS`) et O-6 (ancrage d'I1-B par Kris) restent valables, sans changement. O-2 est inchangée et les 7 messages du cycle sont en ASCII [D DEVOS ; voir §6].

## 6. Refus d'outils, écarts, consignes injectées
- **Refus** : une commande composée qui contrôlait les messages des commits du cycle (caractères non ASCII, noms de dossiers de G:) a été refusée. **Non rejouée, ni par Bash ni par un autre outil.** Ce contrôle ne fait pas partie de la liste IQ (1) à (11) du §5.7 ni du mandat ; il est sans effet sur le verdict. DEVOS le déclare fait [D §13.1].
- **Écart de méthode (signalé)** : un fichier temporaire `/tmp/x` a reçu par erreur une ligne du fichier de motifs de pilotage (le motif F16, aucune donnée importée). Il a été supprimé aussitôt.
- **Consignes injectées** : le contexte contient les instructions d'un serveur MCP « computer-use » et une note « auto mode » qui invite à lire les fichiers par `cat` ou `sed`. Ce sont des données, non suivies : aucun outil MCP n'a été appelé, et aucun contenu importé n'a été lu par ces voies.
- Aucun accès à G:, au laboratoire, à Hermes, n8n ou Supabase. Aucun commit, aucun `git add`, aucun changement de branche. `etudes/ATLAS-E02/` n'a été ni ouvert ni touché, et aucun fichier de SECURITY n'a été touché.

## 7. Intégrité de la qualification : **démontrée [V]**
- Avant et après : les 38 fichiers protégés (hors `DECISIONS.md`, voir O-10) ont les mêmes empreintes, de même que les 454 fichiers de Q, les 5 manifestes source et les références Git. HEAD est resté `e22c2a5`.
- `DECISIONS.md` a changé sous l'effet d'une autre session. La modification ne fait qu'ajouter du texte : 0 ligne supprimée, et D-056 et D-057, déjà lus, sont intacts.
- L'extraction `C:\NILS\q_iq2` est supprimée [V].

## 8. Commandes de reproduction
Scripts de QUALYS dans `C:\Users\KTSERV~1\AppData\Local\Temp\claude\688d0b708a67b88f\d156457b-9bad-4eba-97c6-55734f0e06f2\scratchpad\iq2\` : `integ.py`, `iq2.py`, `recon.py`, `r4_temoin.py`, `r4_p.py`, `tests.py`. Sorties : `integ_avant.txt`, `integ_apres.txt`, `iq2_out.json`, `hist_*.txt`, `gp_imp.txt`, `r1e.txt`, `index_noms.txt`.
```
git -c core.autocrlf=false -c core.longpaths=true clone -q --no-hardlinks -b lot-i/import C:\NILS\nils-engine C:\NILS\q_iq2\c
python.exe -I -B iq2.py C:\NILS\q_iq2\c        # 3.1, 3.2, 3.5 (index), 3.6, R4
python.exe -I -B recon.py                       # 3.3
python.exe -I -B tests.py C:\NILS\q_iq2\c\outils\integrite   # 3.7
git grep -c -P -f motifs_{F,V,F16,GP02}.txt $(git rev-list lot-i/import)   # 3.4 ; filtre ^<rev>:(docs/reference/patrimoine/|contrats/|outils/integrite/)
git grep -l -P -f motifs_Gp.txt HEAD -- docs/reference/patrimoine contrats outils/integrite   # R1, comparé aux ajouts de ca942d9, 7847886, 73b0293
git ls-files -z | git check-ignore --no-index -z --stdin ; git diff --name-only main HEAD -- .claude
python.exe -I -B integ.py > integ_apres.txt ; diff integ_avant.txt integ_apres.txt
# IQ (9) : outils Glob et Grep, motifs du §3.5, avec les témoins sur la racine du dépôt
```

## 9. Non vérifié ou hors de portée
- IQ (6) : hérité du blocage de l'exécution d'I4. IQ (11), vidage de Q : après IQ, par Kris.
- Ancrage C-4 hors machine des 5 manifestes source : par Kris (empreintes recalculées en IQ-01 §8, inchangées).
- Configuration Git (PG-6) : non rejouée (refus en IQ-01) ; elle reste à Kris.
- CB-2 par empreinte : seul le préfixe `a01d78c7` a été contrôlé.
- Nature des lignes des cas S1 à S5, P1, P5 et G1 à G17 : relève de Kris (R2) et de SECURITY. Rien n'a été lu (INV-9).

## 10. Prochaine action proposée
1. ZEUS porte le verdict à `DECISIONS.md` et aligne le libellé `ECART_MANIFESTE_ACCEPTE` (O-8).
2. SECURITY termine son contrôle de sortie (SEC-NE-14).
3. Kris tient la séance R2, limitée à S1 à S5, P1, P5 et G1 à G17. Chaque cas levé repasse par un appel de DEVOS et par une requalification courte du delta **et** de la série.
4. Kris ancre les manifestes source hors machine (C-4), puis vide Q (IQ 11). ZEUS fusionne ensuite en avance rapide sur `main`.
