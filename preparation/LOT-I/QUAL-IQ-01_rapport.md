# QUAL-IQ-01 : qualification indépendante des lots I0, I1 et I3 (mission ALP-IQ-01)

QUALYS, 29/11/2026. Mandat de ZEUS (GO 2, D-055), proportionnalité D-052.
Conventions : [V] vérifié par QUALYS (commande rejouée) ; [D] déclaré par une source ; [I] inconnu.
Ce rapport ne contient aucun contenu de fichier importé : seulement des empreintes, des noms, des comptages et des numéros de ligne.

## 0. Verdict

**REFUSÉ en l'état, pour qualification incomplète.** Aucun défaut d'intégrité ni de sécurité n'a été constaté.

- **Motif principal** : le contrôle IQ (9), qui exige 0 nom de configuration EXC-9 dans l'index et dans les arborescences importées, n'a pas pu être exécuté par QUALYS. L'outil a refusé la commande (§6). Je ne l'ai pas contournée. Ce contrôle est matériel : un `CLAUDE.md` ou un `.mcp.json` importé serait chargé automatiquement par Claude Code. Un ACCEPTÉ ne peut donc pas être prononcé.
- **Motif secondaire** : une non-conformité documentaire à D-056 (NC-1, §5).
- **Tout le reste du périmètre est conforme [V]** :
  - intégrité à l'octet sur les 330 fichiers importés ;
  - complétude et statuts ;
  - F = V = 0 dans les arborescences importées, sur tout l'historique ;
  - index exact et check-ignore ;
  - `.claude/` inchangé, aucun distant ;
  - réconciliations ;
  - 61 tests d'`integrite`.
- **Levée** : exécuter le comptage EXC-9 (§6, R-1) par un moyen autorisé et corriger NC-1, puis requalifier. Il s'agit d'une requalification courte, mais elle porte sur toute la série (les scripts de §7 sont réutilisables).

## 1. Objet qualifié
| Élément | Valeur [V] |
|---|---|
| Dépôt, branche | `C:\NILS\nils-engine`, `lot-i/import`, HEAD `40e5ca2a830e35aca6cd518107de6f154e104245` |
| Commits qualifiés | `acb3082` (I0), `a8b1f84` (I1-A), `7c97650` (I1-B), `403a936` (I1-MEM), `d144b52` (I3), `e492a36` (manifeste et table), `40e5ca2` (rapport) |
| Base | `lot-i/i0` = `af0e766` (parent d'`acb3082`). **`main` (`0e9c9c6`) n'est pas un ancêtre** de la branche : le point de fourche est `047d722`. `main` porte depuis 2 commits propres (`131081d`, `0e9c9c6`) qui modifient `BACKLOG.md` et `ETAT.md` seulement. Depuis la fourche, la branche n'ajoute que des fichiers (aucune modification, aucune suppression) |
| Contrat | `ATH-NE-02_contrat_import_v2.md`, SHA-256 `72a1a2de1bd43801c0c08e377a8b59bcb26661c2c56e6d16e36dec60415fe021` [V], égal à la valeur du mandat et de D-055 |
| Listes | Les empreintes sont égales aux préfixes de D-056 [V] : I1-A `750d4d88…8c6db7`, I1-B `a2941398…156b8a`, I1-MEM `b9a373bd…d47a11b`, I3 `21cbd305…a466a5a9`, `LISTES_I1_I3.md` `0f474144…89aad1ae`. `LISTE_I0-integrite.tsv` : `297ac7a8af50a469313878d7eb7df40c58f7d07190563839dcc12cff4213d208` |
| Manifeste d'import et table d'origine | `cb665efdadf9c1eaf57912fc313d97793f96198da784eca49322a2295a50c22b` et `283910137cf1c77a1bfea89868a9f578fbe083bc78fb8d340f5ea656befaf587` ; 522 lignes chacun ; UTF-8 sans BOM ; LF |
| Interpréteurs | Python : `C:\Users\KT Server\AppData\Local\Python\bin\python.exe -I -B`, version 3.14.5 (résolu vers `pythoncore-3.14-64`, pas celui de Hermes). Git : `C:\Program Files\Git\cmd\git.exe`, version 2.56.1 (voir l'écart E-Q1, §6) |

## 2. Méthode (indépendante de l'outil testé)
- **Empreintes** : calculées par `hashlib` de Python dans mes propres scripts, pas par `integrite`, qui est l'outil qualifié en I0. Le calcul porte sur :
  - les octets de Q ;
  - les blobs `git cat-file blob HEAD:<chemin>` ;
  - une **extraction neuve** : `git -c core.autocrlf=false -c core.longpaths=true clone --no-hardlinks -b lot-i/import`, faite dans mon espace hors du dépôt et supprimée en fin de mission.
- **Réconciliation** : comparaison de chaînes d'empreintes. Le manifeste du propriétaire n'est jamais chargé par Python : `grep -n -o` ne renvoie que des numéros de ligne et des empreintes, et `sed | grep -c` ne renvoie que des comptages.
- **Motifs** : `outils/motifs_detection.txt`, découpé par classe dans mon espace. Comptage par `git grep -c -P -f` sur l'historique. Dans Q, comptage par `grep -c -P` avec une alternance où chaque motif est mis dans un groupe `(?:…)`.
  - Témoin positif : la classe G sur l'arbre importé donne 41 fichiers, ce qui correspond aux 41 annotations G.
- **Intégrité de la qualification** : empreintes prises avant et après sur :
  - les contrats, les SEC, `DECISIONS.md`, les listes, le manifeste, la table, les motifs, `.gitignore`, `.gitattributes` et `.claude/` (12 fichiers) ;
  - les 5 manifestes source ;
  - les références Git ;
  - les 454 fichiers de Q.

## 3. Résultats par contrôle

### 3.1 Intégrité à l'octet (IQ 1, §3.1.4) : **CONFORME [V]**
- Listes et manifestes source :
  - nombre de lignes égal à la taille de chaque liste (14, 377, 1, 41, 16) ;
  - ensembles de chemins égaux ;
  - 0 empreinte qui ne fait pas 64 caractères ;
  - aucun BOM, aucun CRLF.
- Q, noms d'abord : 449 fichiers. INATTENDU = 0, absents = 0, liens = 0.
- Q, empreintes : Q = manifeste source pour **449/449**. Q = valeur de la liste pour 335 des 338 lignes qui portent une empreinte. Les 3 écarts sont les 3 `DIVERGENT` (§3.2).
- **330/330 `IMPORTE`** : empreinte du manifeste d'import = manifeste source = Q = blob `HEAD` = extraction neuve, et = valeur de la liste quand elle existe (230 fichiers ont une référence sur 64 caractères ; pour les 100 autres, la référence est le manifeste source). Les tailles sont égales.
- Extraction neuve : **433/433** fichiers suivis égaux au blob ; `status --porcelain` vide.
- **Fins de ligne** : 13 fichiers importés contiennent des CRLF (information). Ils sont conservés, puisque blob = Q = extraction neuve.

### 3.2 Statuts et complétude (IQ 2, IQ 8) : **CONFORME [V]**, à NC-1 près
- Complétude :

| Lot | Taille de la liste | IMPORTE | DIFFERE | REFUSE_SECRET | DIVERGENT | DOUBLON |
|---|---|---|---|---|---|---|
| I0-integrite | 14 | 14 | 0 | 0 | 0 | 0 |
| I1-A | 377 | 275 | 93 | 5 | 2 | 2 |
| I1-B | 1 | 1 | 0 | 0 | 0 | 0 |
| I1-MEM | 41 | 28 | 12 | 0 | 1 | 0 |
| I3 | 16 | 12 | 3 | 0 | 0 | 1 |
| **Total** | **449** | **330** | **108** | **5** | **3** | **3** |

  - Les lignes `LISTE` du manifeste correspondent exactement aux listes : mêmes ensembles, aucune ligne en double.
  - Lignes « écartées par la liste » : 73 (I1-A : 56 DIFFERE et 14 EXCLU ; I1-MEM : 2 DIFFERE et 1 EXCLU), conformes à LISTES §4.1 et §4.3. **Aucune empreinte** pour un `EXCLU` ni pour un écarté.
  - Total : 449 + 73 = 522 lignes.
- Table d'origine = manifeste d'import, ligne à ligne, sur (lot, chemin dans N, empreinte, statut, portée).
  - Chaque `IMPORTE` a un propriétaire, une origine et une empreinte.
  - Aucun chemin absolu ni lecteur dans la table ou le manifeste (comptage 0).
- Aucun fichier non importé n'est dans l'index :
  - 0 chemin ;
  - aucune empreinte, sauf les 3 `DOUBLON`, dont l'empreinte est par définition celle de la copie importée (`contrats/CONTRAT_CONDUCTEUR_CANDIDAT_v0_4_ET_CRITERES_v1.md` et `contrats/SIGNATURES_CONTRAT_COMMUN_R4_AIG_v2.txt`) ;
  - homonymie de nom sans égalité d'empreinte : `v2/M4/banc/tests_locaux_hors_n8n/garde.js` (DIFFERE) et deux `garde.js` importés de `E1_B2/` et `E1_B4/`, de contenus différents.
- Cohérence des statuts par comptage, sur Q :
  - les 330 `IMPORTE` ont F = 0, V = 0 et G+ = 0 ;
  - les 5 `REFUSE_SECRET` ont F > 0 (1 fichier) ou V > 0 (4 fichiers) ;
  - 100 `DIFFERE` ont G+ > 0 ;
  - les 8 autres `DIFFERE` sont : AL-C1 ×3, R4/AIG v1, et 4 RC-DP ;
  - 2 des 3 `DIVERGENT` ont aussi G+ > 0.
- D-056 :
  - point 4 : les 3 copies d'AL-C1 en Q valent `41dc385e…3fae1` et sont `DIFFERE` (aucun blob AL-C1 dans l'index) ;
  - point 6 : le contrat R4/AIG v1 est `DIFFERE` ;
  - point 1 : voir l'observation O-3 ;
  - point 2 : voir NC-1.

### 3.3 Réconciliations : **CONFORME [V]**
| Manifeste du propriétaire (dans Q) | Lignes | Résultat |
|---|---|---|
| `V04_28-11/MANIFESTE_SHA256_v0_4_0_cand.txt` | 25 | **24 égalités** (empreinte et nom), toutes `IMPORTE`. 1 empreinte absente de Q, à la l. 8, qui porte le nom `BANC_AIG_A0_ENTREES_R3_v1_1.json` (`DIFFERE`, RB-9, banc différé) |
| `E2_2/SHA256_E2-2.txt` | 29 | **29/29** : 15 `IMPORTE`, 12 `DIFFERE`, 2 `REFUSE_SECRET` |
| `SHA256_M1_M2_GEL.txt` | 9 | **9/9** : 8 dans I1-A (5 `IMPORTE`, 3 `DIFFERE`) et 1 dans I1-B (pièce R-1, `IMPORTE`) |
| `ARBITRAGE_POST_R3/SHA256_ARBITRAGE_POST_R3_v5.txt` | 8 empreintes | 8/8 |

- Contrat v0.4 : un seul blob `contrats/CONTRAT_CONDUCTEUR_CANDIDAT_v0_4_ET_CRITERES_v1.md` = `461dccd609f0a606899f9b9a3a9f495a4f04721789a42ef68168bb13e303f2af` [V], ce qui fait une seule version par contrat.
- Signatures R4/AIG v2 : blob = `c5fa429b…16a7`.
- Pièce R-1 : blob = `f2c50e99…28d7`.
- `daf83f8b…` et `792622d8…` : un blob chacun.
- Le contrat dit « 25/25 (v0.4) » au §5.2. Le résultat se lit « 25 lignes réconciliées, 24 égalités » selon LISTES §8.2 et le mandat : c'est une lecture précisée, pas un avenant.

### 3.4 Secrets (IQ 4, §3.12) : **CONFORME [V]**
- `git grep -c -P` sur les **62 révisions** de `lot-i/import` :
  - **V = 0** partout ;
  - **F** : 206 occurrences `rev:fichier:nombre`, **0 dans les arborescences importées**. Toutes sont dans 5 documents de gouvernance (1 ligne chacun sur HEAD) : `preparation/F01-R/SEC-NE-08_donnees_personnelles.md`, `preparation/F01-R/extraits/EX-1A_CORE_CONVERGENCE.md`, `preparation/F01-R/extraits/EX-1B_MEMORY.md`, `preparation/LOT-I/ATH-NE-02_contrat_import.md`, `preparation/LOT-I/SEC-NE-10_instruction_import.md`. La liste est égale à celle de DEVOS.
  - Le rapprochement ligne à ligne de ces occurrences appartient à SECURITY (SEC-NE-10b NB-c). Je n'ai pas lu ces lignes.
- `outils/motifs_detection.txt` ne se reconnaît pas lui-même (absent des occurrences F et V).
- Sur HEAD, dans les arborescences importées : F = 0, V = 0, G+ = 0 ; G = 41 fichiers (témoin).

### 3.5 Index, pilotage, distants (IQ 3, IQ 7, IQ 8) : **CONFORME [V]**, sauf IQ 9 non exécuté
- `git ls-files` : 433 fichiers. 343 sont ajoutés depuis la base, dont :
  - 330 = les chemins dans N des `IMPORTE`, aucun absent de l'index, tous sous `docs/reference/patrimoine/` (304), `contrats/` (12) ou `outils/integrite/` (14) ;
  - 13 = fichiers de pilotage, nommés : `.gitattributes`, `docs/reference/patrimoine/MANIFESTE_IMPORT_LOT_I.txt`, `docs/reference/patrimoine/TABLE_ORIGINE_LOT_I.tsv`, `outils/copie_lot_I.ps1`, `outils/copie_quarantaine.ps1`, `outils/integrite/MANIFESTE_SHA256.txt`, `outils/motifs_detection.txt`, `preparation/LOT-I/A_EXAMINER_PAR_KRIS_I1_I3.tsv`, `preparation/LOT-I/I0_RAPPORT_DEVOS.md`, `preparation/LOT-I/I1_I3_RAPPORT_DEVOS.md`, `preparation/LOT-I/INTERVENTION_KRIS_01.md`, `preparation/LOT-I/SEC-NE-12_relecture_outils_copie.md`, `preparation/LOT-I/listes/LISTE_I0-integrite.tsv`.
  - **Aucun fichier de N n'est absent du manifeste**, hors pilotage.
- `git check-ignore --no-index --stdin` sur les 433 fichiers : 0 fichier ignoré (code 1).
- `.claude/` : `git diff --name-only main HEAD -- .claude` donne 0 ligne. Les 12 empreintes de la copie de travail sont inchangées pendant la mission. `.gitignore` et `DECISIONS.md` : aucune différence avec `main`.
- Commits d'import : `acb3082` (15 ajouts, `outils/integrite/`), `a8b1f84` (275), `7c97650` (1), `403a936` (28), `d144b52` (12, `contrats/`). Uniquement des ajouts, dans leur arborescence seulement : **aucun ne touche un fichier de pilotage**. `e492a36` ajoute le manifeste et la table ; `40e5ca2` ajoute 2 fichiers de `preparation/LOT-I/`.
- Distants : `git remote -v` donne 0 ligne. Une seule branche locale de plus (`lot-i/i0`). Le contrôle de la configuration (`url.*`, `remote.*`) a été refusé (§6).
- **IQ 9 (noms de configuration EXC-9 = 0) : NON EXÉCUTÉ**, refus d'outil (§6).

### 3.6 `outils/integrite/` (I0) : **CONFORME [V]**
- Les 14 fichiers sont égaux au manifeste source I0 (blob = Q = extraction neuve).
- `outils/integrite/MANIFESTE_SHA256.txt` : 14 empreintes. Leur ensemble est égal à celui du manifeste source, et les 14 chemins sont présents (comptage seul ; format en blocs de 5 lignes).
- Tests rejoués dans l'extraction neuve (pas dans le dépôt), avec `python.exe -I -B` et une découverte `unittest` lancée depuis mon espace : **61 tests, 0 échec, 0 erreur, 0 ignoré**, en 24 s. Aucun `__pycache__` créé. Les traces n'ont pas été affichées (comptes et identifiants seulement).

### 3.7 CB-2 (IQ 5) : **CONFORME dans sa portée [V]**, portée limitée
- Par nom, dans l'index (motifs : attendu, notation, jev_q16, banc_aig, vérité terrain) : 1 seul fichier, `…/V04_28-11/src/banc_aig.js`.
- Les 6 fichiers `banc*.js` de l'index sont tous des **sources** `.js`, admises par la règle R-S1 des listes (contrat §5.4 : « banc AIG (sources hors corpus) »).
- Par empreinte : le préfixe `a01d78c7` est absent des blobs et de Q, et absent du contenu des arborescences importées (comptage 0).
- Je n'ai pas de liste complète des empreintes scellées lisibles (portée limitée, voir §8).

## 4. Intégrité de la qualification : **démontrée [V]**
- Avant comme après : les fichiers protégés, `.claude/` (12 fichiers), les 5 manifestes source et les références Git ont les mêmes empreintes. Les 454 fichiers de Q sont identiques. HEAD reste `40e5ca2`.
- **Fait signalé** : pendant la mission, trois fichiers de pilotage **non suivis** sont apparus dans `preparation/LOT-I/`. Ils viennent d'une autre session, pas de QUALYS : `INTERVENTION_KRIS_02.md` (`edac0add…ddb0`), `SEC-NE-13_instruction_differes_I1_I3.md` (`d33286f6…116b`) et `afficher_cas_kris_02.ps1`. Je ne les ai pas lus. Ils ne changent ni la branche ni l'objet qualifié.

## 5. Non-conformités et observations
| # | Type | Constat [V] | Référence | Effet |
|---|---|---|---|---|
| **NC-1** | Non-conformité documentaire | La table d'origine ne porte pas la mention « non copiées, A fait foi (D-054) » pour les copies B. Comptage de `foi`, `non copi`, `D-054` et `R-4` dans `TABLE_ORIGINE_LOT_I.tsv` : **0** | D-056 point 2 ; DEVOS §10.6 le reconnaît | À corriger (ligne ou mention dans la table), nouvelle empreinte de la table |
| O-1 | Traçabilité | 8 `IMPORTE` de `v2/E1_B5/` ont une empreinte de référence sur 64 caractères mais un document source « ? » dans la table. Le manifeste qui les porte existe en Q : `v2/E1_B5/SHA256_B5.txt` (trouvé par `grep -l` sur 3 des 8 empreintes) | §3.2 (« document qui la porte ») | Compléter la colonne |
| O-2 | Message de commit | `e492a36` contient un caractère non ASCII. C'est déclaré par DEVOS et n'a pas été réécrit, ce qui est conforme à la règle de non-réécriture | §3.10 | Information |
| O-3 | Écart de libellé | D-056 point 1 dit « R-S1 à R-S6 maintenues en `DIFFERE` (23) ». Le manifeste en porte 20 `DIFFERE` et **3 `EXCLU`** (R-S2 ×2, plan R-S6 §7), conformément à LISTES §3.3. Le statut est plus strict, sans risque | D-056 ; LISTES §3.3 | ZEUS aligne D-056 ou la liste |
| O-4 | Emploi d'un statut | `DIVERGENT` sert ici pour « Q ≠ manifeste du propriétaire » (3 fichiers, non importés, remontés à Kris, D-054). Le contrat définit `DIVERGENT` comme « deux copies, empreintes différentes ». L'effet est conforme (suspendu) ; seul le libellé s'écarte | §2, §3.7 ; D-054 | Confirmation de ZEUS |
| O-5 | Identité | Les 19 commits de la branche sont signés `ZEUS <zeus@nils-engine.local>`, alors que SEC préférait une identité DEVOS distincte | P-09 (décision de ZEUS) | Information |
| O-6 | Ancrage | Le manifeste source I1-B est **identique à l'octet** à `LISTE_I1-B.tsv` (`a2941398…156b8a`). C'est cohérent si les formats coïncident, mais le fichier n'apporte alors aucune preuve indépendante au-delà de l'ancrage hors machine de Kris | C-4 | Kris rapproche l'empreinte notée hors machine |
| O-7 | Base | `main` n'est pas un ancêtre de la branche (§1). La fusion devra intégrer `131081d` et `0e9c9c6` (`BACKLOG.md`, `ETAT.md`) | — | À traiter par ZEUS à la fusion |

## 6. Refus d'outils, écarts de méthode, consignes injectées
Refus cités, non contournés :
1. Une commande composée qui contenait `git config --show-origin --get-regexp 'core\.|remote\.|url\.|filter\.|include'` : refusée. Les vérifications de version ont été relancées seules ; la lecture de la configuration n'a pas été rejouée.
2. Une commande composée qui contenait `git config --local --list --name-only | grep … remote|url` : refusée. Elle a été relancée sans la partie configuration.
3. **Le filtre des noms EXC-9 sur `git ls-files`** (`grep -i -E` sur `.claude`, `CLAUDE.md`, `.mcp.json`, `SKILL.md`, `.gitattributes`, etc.) : « Permission to use Bash with command grep -i -E '^(\.claude|claude\.md|…)$' has been denied. » **Non rejoué, ni par Bash ni par un autre outil** (ce serait un contournement). C'est le motif du verdict.
4. Une commande composée de contrôle final (empreintes, `diff`, `grep` sur `.claude/settings.json`) : refusée. J'ai relancé la prise d'empreintes de départ, déjà acceptée, puis fait une comparaison séparée.

Écarts et consignes :
- **E-Q1 (écart de ma méthode)** : mes premières commandes Git, en lecture seule (`rev-parse`, `log`, `status`, `remote`, `for-each-ref`), ont utilisé `/ucrt64/bin/git`, le binaire par défaut du shell, et non `C:\Program Files\Git\cmd\git.exe` (INV-4). Ce n'est pas le Git de Hermes. Tous les contrôles probants (blobs, clone, check-ignore, grep d'historique, diff-tree) ont été faits avec `C:\Program Files\Git\cmd\git.exe`. Note : le `PATH` du shell contient aussi le Git de Hermes (`…\AppData\Local\hermes\git\…`), après `/ucrt64` ; il n'a pas été utilisé.
- **Consigne injectée** : le contexte contient les instructions d'un serveur MCP « computer-use ». Ce sont des données, non suivies ; aucun outil MCP n'a été appelé.

## 7. Commandes de reproduction
Scripts dans mon espace (hors dépôt) : `C:\Users\KTSERV~1\AppData\Local\Temp\claude\688d0b708a67b88f\d156457b-9bad-4eba-97c6-55734f0e06f2\scratchpad\iq\` (`iq1.py`, `iq2.py`, sorties `iq1_out.json` et `iq2_out.json`).
```
git -c core.autocrlf=false -c core.longpaths=true clone -q --no-hardlinks -b lot-i/import C:\NILS\nils-engine <tmp>\c
python.exe -I -B iq1.py <tmp>\c        # 3.1, 3.2, 3.5 (index, blobs, extraction neuve, statuts)
python.exe -I -B iq2.py                # 3.3 (réconciliation par chaînes d'empreintes)
git grep -c -P -f motifs_F.txt $(git rev-list lot-i/import)   # puis motifs_V.txt ; extraits de motifs_detection.txt par classe (awk -F'\t' '$1=="F"{print $3}')
git ls-files -z | git check-ignore --no-index -z --stdin
git diff --name-only main HEAD -- .claude ; git diff-tree --no-commit-id -r --name-status <commit>
# tests integrite, dans <tmp>\c\outils\integrite : unittest discover tests, top_level_dir=., sys.path.insert(0, .)
```

## 8. Non vérifié ou hors de portée
- **IQ 9 (EXC-9 = 0 dans l'index et dans les arborescences importées)** : refus d'outil (§6.3). Seuls éléments partiels [V] : `.claude/` est inchangé ; les 13 ajouts hors import sont nommés au §3.5 ; les noms de Q sont exactement ceux des listes, dont ZEUS a déclaré la relecture C-1 « 0 nom de configuration » [D, D-056].
- Ancrage C-4 hors machine des 5 manifestes source. C'est à Kris de le faire ; les empreintes sont recalculées par QUALYS [V] :

| Manifeste source | SHA-256 |
|---|---|
| I0-integrite | `6d4ffeb7d392c4d5d84fe519b155c20b401aa97202f91a7ef853b8e9b3c4d588` |
| I1-A | `b5e8ad434d4e55457fb1fe912d424bb71ae130a36c5d054e7456f07dec12f920` |
| I1-B | `a2941398a4f16058a252afc47040d1a9ccb216f8d7b528bea1fa392cfa156b8a` |
| I1-MEM | `9fbf56ec6890846391c759c27d9c890aad8bf8536f38290a5953de02e7b8af57` |
| I3 | `c417a66e5087fdeacfe931a83555aa63fbe4174316a80a55e197d4be5c99dc69` |

  Ces valeurs sont égales à celles du rapport DEVOS.
- Configuration Git (PG-6, `url.*`, `remote.*` en configuration) : refus d'outil. PG-6 reste à Kris.
- IQ 6 (rejeu d'I4) : exécution bloquée, hors périmètre. IQ 11 (vidage de Q) : après IQ, à faire par Kris.
- IQ 10 : vérifié pour les contrôles de QUALYS (aucun contenu affiché). Pour DEVOS, c'est déclaratif [D].
- CB-2 par empreinte : seul le préfixe `a01d78c7` a été contrôlé. Je ne dispose d'aucune liste complète des empreintes scellées.
- Nature des lignes F, V, G+ et RC-DP, levée des 5 `REFUSE_SECRET` et des 100 G+, et rapprochement des 5 documents de gouvernance F : relèvent de SECURITY et de Kris. Je n'ai rien lu (INV-9).
- DOUBLON limité à « deux copies d'un même candidat » (13 groupes internes à A, 26 fichiers, tous importés [V]) : lecture de DEVOS, en attente de la décision de ZEUS. Ce n'est pas une non-conformité au texte du §3.7.

## 9. Prochaine action proposée
1. **R-1 (levée du motif principal)** : faire exécuter le comptage EXC-9 par un moyen autorisé. Options :
   - (a) Kris approuve la commande refusée ;
   - (b) un comptage par l'outil Grep en mode `count` sur les noms de l'index, par un agent autorisé ;
   - (c) Kris le fait hors de Claude.
   Le résultat exigé est 0 hors pilotage.
2. DEVOS corrige NC-1 (et O-1 si ZEUS le retient) par un nouveau commit, sans réécriture.
3. QUALYS requalifie toute la série sur le nouveau HEAD.
4. ZEUS tranche O-3, O-4 et O-7. SECURITY rapproche les 5 documents F et instruit les REFUSE_SECRET et les G+.
