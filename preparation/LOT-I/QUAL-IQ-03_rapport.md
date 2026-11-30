# QUAL-IQ-03 : qualification de la série `lot-i/i4` (compléments D-060, import des fichiers du conducteur I4 §5.5.1), mission ALP-IQ-03

QUALYS, 30/11/2026. Mandat de ZEUS (GO 2), proportionnalité D-052.
Conventions : [V] vérifié par QUALYS (commande rejouée) ; [D] déclaré par une source ; [I] inconnu.
Ce rapport ne reproduit aucun contenu de fichier importé : il ne donne que des empreintes, des noms, des comptages, des numéros de ligne et des statuts.

## 0. Verdict

**REFUSÉ, pour qualification incomplète.** Aucun défaut n'a été trouvé dans les 437 fichiers importés. Le refus ne rejette pas leur contenu.

Motifs :
1. **Contrôles exigés non exécutés (refus d'outil, non contournés).** Deux contrôles n'ont pas pu être faits (§6) :
   - **IQ (1)** : l'extraction neuve dans un dossier court hors du dépôt ;
   - le contrôle **`check-ignore`** (§3.11).

   Les autres contrôles ne peuvent pas les remplacer. Une qualification incomplète ne vaut pas ACCEPTÉ.
2. **Écart E-1, une occurrence F nouvelle, non déclarée par DEVOS.** Le motif **F14** apparaît dans `docs/reference/patrimoine/MANIFESTE_IMPORT_LOT_I.txt`, sur 1 ligne, depuis `6df2d6e`, soit dans 4 révisions.
   - Ce fichier de pilotage est placé sous une arborescence importée. L'occurrence n'est pas au registre R3 de SECURITY.
   - Le rapport de DEVOS §5 annonce « exactement S1 à S5 ».
   - D'après sa forme, c'est un faux positif dû au format d'annotation du §3.2 (§3.3). Il doit quand même être rapproché par SECURITY (§3.12 iii).

Tous les autres contrôles du mandat sont **conformes [V]** (§3). Pour lever le refus, il suffit d'une requalification courte (§8) : rejouer les deux contrôles manquants et obtenir le rapprochement d'E-1. Aucune correction du candidat n'est exigée.

## 1. Objet qualifié [V]
| Élément | Valeur |
|---|---|
| Dépôt, branche | `C:\NILS\nils-engine`, `lot-i/i4`, HEAD `b2c0a00f0b603ee2f1b10a3e711a30bee0cd483b` |
| Base | `main` = `10cb893cfd726ae7b7a5a95b4311d84a720632cd` = `merge-base` |
| Commits et changements | `3892159` (17 A) ; `c67fe36` (1 A) ; `6df2d6e` (2 M) ; `e566ec3` (34 R100, `diff-tree -M`) ; `1f5ef39` (2 M) ; `b2c0a00` (1 A, rapport DEVOS) |
| Contrat | `ATH-NE-02_contrat_import_v2.md` `72a1a2de…5fe021` (inchangé) |
| Manifeste d'import | `1e2d3a4ae2083f19b515ab584a19fae6df70cd0df97aa20529b3028357dad252` (UTF-8 sans BOM, LF, 522 lignes, 0 ligne irrégulière). Égal à DEVOS §8 |
| Table d'origine | `dd3b714aa0d042d5704acbb21b35ba12032b6cb77b048f7f11371b12a144057d` (mêmes caractéristiques). Égale à DEVOS §8 |
| Motifs | `outils/motifs_detection.txt` `9eb96e31…b51f578` (inchangé) |
| Listes et manifestes source | Inchangés depuis IQ-02. Listes : `297ac7a8…`, `750d4d88…`, `a2941398…`, `b9a373bd…`, `21cbd305…`. Manifestes source : `6d4ffeb7…`, `b5e8ad43…`, `a2941398…`, `9fbf56ec…`, `c417a66e…` |
| Outils | Python `-I -B`, Git `C:\Program Files\Git\cmd\git.exe`. Aucun `node` lancé |

## 2. Méthode
- **Scripts de QUALYS** dans `…\scratchpad\iq3\` :
  - `iq3.py` : dérivé de `QUAL-IQ-02_iq2.py`. Racine `engine/conducteur/` ajoutée ; commits du cycle : `3892159`, `c67fe36`, `e566ec3` ; extraction neutralisée par l'argument `-`, voir §6 ;
  - `i4.py`, `core25.py`, `locf.py`, `f14mi.py`, `f14b.py` : écrits pour cette mission ;
  - `integ.py` : repris d'IQ-02.

  Les sorties et scripts de DEVOS (rapport, dossier `i4\` du scratchpad commun) n'ont été ni exécutés ni utilisés comme preuve.
- **Empreintes** : calculées par `hashlib` sur Q, sur les blobs `HEAD:<chemin>`, sur la copie de travail et sur le blob du parent de `e566ec3` pour les 34 déplacements.
- **Motifs** : copies d'IQ-02 (`motifs_F`, `V`, `F16`, `Gp`), extraites du fichier de motifs, qui n'a pas changé.
- **IQ (9)** : outils Glob et Grep seulement, avec des témoins positifs.
- **Intégrité** :
  - empreintes avant et après sur 42 fichiers de pilotage protégés (contrat, listes, SEC, `DECISIONS.md`, manifeste, table, motifs, `.gitignore`, `.gitattributes`, `.claude/` ×12) ;
  - empreintes avant et après sur 454 fichiers de Q ;
  - références Git et HEAD.

## 3. Résultats

### 3.1 Intégrité à l'octet (IQ 1) : **CONFORME sur tout ce qui a été exécuté ; extraction neuve NON EXÉCUTÉE**
- Q :
  - 449 fichiers ; INATTENDU 0, absents 0, liens 0 ;
  - Q = manifeste source pour 449/449 ;
  - Q diffère de la liste pour exactement 3 fichiers, les 3 `ECART_MANIFESTE_ACCEPTE` (D-057, traçabilité inchangée).
- **437/437 importés** (434 `IMPORTE` + 3 `ECART_MANIFESTE_ACCEPTE`) : manifeste d'import = manifeste source = Q = blob `HEAD` = copie de travail. Les tailles sont égales et les 437 chemins dans N sont distincts.
- Copie de travail : 550/550 fichiers suivis égaux au blob.
- **Extraction neuve : non faite** (§6). DEVOS la déclare faite, 437/437 et 549/549 [D §5]. Ce n'est pas une preuve.

### 3.2 Statuts et complétude (IQ 2, IQ 8) : **CONFORME [V]**
| Lot | Liste | IMPORTE | ECART_M._ACCEPTE | DOUBLON | REFUSE_SECRET | DIFFERE |
|---|---|---|---|---|---|---|
| I0-integrite | 14 | 14 | 0 | 0 | 0 | 0 |
| I1-A | 377 | 367 | 2 | 3 | 4 | 1 |
| I1-B | 1 | 1 | 0 | 0 | 0 | 0 |
| I1-MEM | 41 | 39 | 1 | 0 | 1 | 0 |
| I3 | 16 | 13 | 0 | 2 | 0 | 1 |
| **Total** | **449** | **434** | **3** | **5** | **5** | **2** |

- Les 73 lignes écartées par les listes (58 `DIFFERE`, 15 `EXCLU`) sont sans empreinte. Total : **522** lignes, égal aux totaux déclarés.
- Complétude par lot : égale aux listes, 0 doublon.
- Table = manifeste, ligne à ligne et dans le même ordre (5 champs).
- 0 chemin absolu ; 0 `IMPORTE` sans propriétaire ou avec une source « ? » ; 0 `DIVERGENT` ; 0 `ECART_MANIFESTE` non accepté.
- **D-060** :
  - les 17 lignes marquées « FP Kris D-060 » (S1 à S5, G1 à G5, G10 à G14, G16, G17) sont `IMPORTE`. Leur ensemble est exactement celui des 17 ajouts de `3892159` ;
  - les 5 `REFUSE_SECRET` sont les VR de Kris : G6 à G9 (4 fichiers `DOSSIERS_ESSAIS_ANNULES_28-11*.md`), et P5 et G15 (1 fichier `E2P_01_commandes_W3.md`) ;
  - les 2 `DIFFERE` sont P1 (DP) et le contrat R4/AIG v1 (D-056).
- **Aucun fichier non importé n'est dans l'index**, ni par chemin ni par empreinte. Seule exception, les 5 `DOUBLON`, dont l'empreinte est celle de la copie importée, comme il se doit.
- R4, pour information, avec les expressions de QUALYS relues par SECURITY (D-059) : 0 courriel personnel, 0 naissance datée, 0 téléphone sur les 52 fichiers touchés par le cycle (17 + 1 + 34).

### 3.3 Secrets F, V, F16 (IQ 4, mandat point 3) : **CONFORME pour les arborescences importées ; écart E-1 sur le manifeste de pilotage**
- Les 81 révisions de `lot-i/i4` ont été comptées par `git grep -c -P` (sortie `rev:fichier:nombre`).
- **F16 = 0** sur tout le dépôt.
- **Fichiers importés, hors S1 à S5 : F = 0, V = 0.**
- **S1 à S5, exactement les occurrences signalées à Kris** (`INTERVENTION_KRIS_02.md` l. 54-58), présentes dans les 6 révisions depuis `3892159` :

| Cas | Occurrences [V] |
|---|---|
| S1 | **F11 ×3**, lignes 32, 44, 92 |
| S2 | **V01 ×1**, ligne 21 |
| S3 | **V01 ×1**, ligne 25 |
| S4 | **V01 ×1**, ligne 5 |
| S5 | **V01 ×1**, ligne 21 |

  Aucun autre motif F ou V dans ces 5 fichiers.
- **Hors des arborescences importées**, à HEAD et sur tout l'historique : exactement les 5 documents de gouvernance du registre R3, 1 ligne chacun. C'est identique à IQ-02 : aucune paire nouvelle.
- **E-1** : `docs/reference/patrimoine/MANIFESTE_IMPORT_LOT_I.txt` contient **F14** (`apikey` suivi de `:`) **2 fois**, sur la **ligne 106** (lot I1-A, statut `IMPORTE`), dans la colonne **`annotation_G`**.
  - L'occurrence est présente dans `6df2d6e`, `e566ec3`, `1f5ef39` et `b2c0a00`. Elle est absente de la table d'origine et de `main`.
  - Forme vérifiée sans afficher de valeur :
    - l'occurrence fait 9 caractères : le mot-clé seul, en minuscules, puis `:`, `G` et un signe (catégorie Unicode Sm) ;
    - le champ suit le format `fichier:ligne:mot-clé:G` du §3.2 ;
    - V = 0 sur la ligne.
  - C'est donc un faux positif créé par le format d'annotation imposé, et non une valeur. L'occurrence n'est cependant pas au registre R3, et DEVOS ne la déclare pas.

### 3.4 Index, pilotage, distants : **CONFORME sur ce qui a été exécuté ; `check-ignore` NON EXÉCUTÉ**
- **Index** : `git ls-files` = 550 fichiers. 53 sont nouveaux par rapport à `main` :
  - 52 sont des chemins du manifeste ;
  - 1 est un fichier de pilotage, `preparation/LOT-I/I4_RAPPORT_DEVOS.md`.
- Les modifications et suppressions par rapport à `main` sont exactement :
  - les 34 anciens chemins déplacés ;
  - le manifeste et la table.
- Sous les racines importées, seuls 3 fichiers sont hors manifeste, tous de pilotage : `MANIFESTE_IMPORT_LOT_I.txt`, `TABLE_ORIGINE_LOT_I.tsv` et `outils/integrite/MANIFESTE_SHA256.txt`. Aucun chemin du manifeste ne manque à l'index.
- Répartition des 437 importés par racine : `docs/reference/patrimoine/` 376, `engine/conducteur/` 34, `outils/integrite/` 14, `contrats/` 13.
- `.claude/`, `.gitignore`, `.gitattributes` et `DECISIONS.md` ont le même blob que dans `main`. `git diff --stat main HEAD` sur ces chemins, le contrat, les listes et les motifs ne montre aucun changement.
- `git remote -v` ne renvoie rien. Branches : `lot-i/i0`, `lot-i/i4`, `lot-i/import`, `main`.
- **`check-ignore`** : non exécuté (§6). DEVOS le déclare fait [D §5].

### 3.5 IQ (9), noms de configuration : **CONFORME [V], 0**
- **Glob** sur `{docs/reference/patrimoine,contrats,outils/integrite,engine}`, 0 résultat pour chacun des motifs suivants :
  - `**/.*` et `**/.*/**` ;
  - `*claude*` et `*claude*/**`, écrits en classes de casse ;
  - `SKILL.md`, `AGENTS.md`, `*.code-workspace`, `*.ps1xml`, `profile.ps1` et `settings*.json`, écrits en classes de casse ;
  - `*{mcp,npmrc,pypirc,netrc,vscode,gitatt,gitign,gitmod}*`.
- **Témoins positifs** : les mêmes motifs, appliqués à la racine, retrouvent `.claude/` (dont 5 `SKILL.md` et `settings.json`), `.git/`, `.gitignore` et `.gitattributes`. Le Glob `engine/**/*` retrouve les 34 fichiers.
- **Grep `-i`** sur la liste des noms de l'index, avec l'expression EXC-9 : 14 noms de pilotage (`.claude/` ×12, `.gitattributes`, `.gitignore`), hors comptage selon le §3.12.
  - Les 4 `settings_candidat_*.json` de `preparation/NE-PREP-01/` sont aussi retenus par une expression trop large. Ils ne sont pas sous `.claude` ; ce sont des fichiers de pilotage, déjà présents dans `main`.
  - **0 sous les arborescences importées.** EXC-2 (noms) : 0.

### 3.6 AL-C1 (§5.3) : **CONFORME [V]**
- Une seule copie est dans l'index, et elle est sous `contrats/` : `contrats/CONTRAT_COMMUN_QUALIFICATION_CORE_JEV_R4_AIG_v2_CONSOLIDE.md`. Son blob vaut `41dc385e03581949f67253cfdca269beb4f16de12d7950543e13e37b27c3fae1`. Aucun autre fichier de l'index n'a cette empreinte ni ce nom.
- Le manifeste porte la ligne I3 `IMPORTE`, marquée « gel non daté » et D-060. Les 2 autres copies (I1-A, I3 `08_CONVERGENCE`) sont `DOUBLON`, sans chemin dans N, et portent aussi la mention « gel non daté ».
- F = V = 0 sur le contrat (§3.3). QR-C1 est levée par D-060 [D Kris].

### 3.7 I4, §5.5.1 : **CONFORME [V]**
- **34 fichiers** sont sous `engine/conducteur/`, aucun autre sous `engine/` :
  - `V04_28-11/` : 25 ;
  - `CONDUCTEUR_28-11/GEL_C5_v0_1_1/` : 9.

  Dans le manifeste : 34 `IMPORTE`, empreinte = blob.
- **`git mv`** : `e566ec3` = 34 renommages R100. Pour chacun :
  - le blob de l'ancien chemin au parent de `e566ec3` est égal au blob du nouveau chemin à HEAD ;
  - l'ancien chemin est absent de l'index.

  L'arborescence d'origine est conservée sous le préfixe retiré `v2/E2_2/`. Le choix de cette racine est soumis par DEVOS à ZEUS [D §4] ; il est hors verdict.
- **Export gelé** : `engine/conducteur/CONDUCTEUR_28-11/GEL_C5_v0_1_1/export_conducteur_crSYXfMwpLb9zhEN_ea0847e1.json`, blob `792622d81923b5b3cbc1b848db16ac2426ad6560925abd97ea11798906f86394`, 338 676 octets. L'empreinte complète figure 1 fois dans `SHA256_GEL_C5_v0_1_1.txt` (P-15, comptage).
- **Candidat** : `engine/conducteur/V04_28-11/candidat/workflow_conducteur_v0_4_0_cand.json`, blob `daf83f8b68bd41d53ef5cd5f4d4f62c36302930e3e796cb50ec02e55d0c1a24b`, **407 878 octets**.
- **Manifeste CORE v0.4** : 25 lignes d'empreinte.
  - **24/25 égales** au blob, 0 différente ;
  - la 25e, `BANC_AIG_A0_ENTREES_R3_v1_1.json`, est absente de l'index. Elle est portée au manifeste en `DIFFERE`/`ECARTE_PAR_LISTE` avec la mention RB-9 « BLOQUÉ » ;
  - le seul fichier de `V04_28-11/` que le manifeste ne couvre pas est le manifeste lui-même.
- **EX-10**, sur les deux artefacts gelés : **F = 0, V = 0, G+ = 0, F16 = 0** (`git grep -c`, code 1 pour chaque classe). Pas d'arrêt.
- 5.5.2 n'a pas été contrôlé, comme le prévoit le mandat. Aucun `node` n'a été lancé.

## 4. Écarts et observations
| # | Constat [V] | Effet |
|---|---|---|
| E-1 | F14 ×2 sur la ligne 106 du manifeste d'import (`annotation_G`), depuis `6df2d6e`, absent du registre R3 et non déclaré par DEVOS. Forme : mot-clé, puis `:G` et un signe ; ce n'est pas une valeur (§3.3) | **Bloquant tant qu'il n'est pas rapproché.** SECURITY porte l'occurrence au registre R3, ou ZEUS et ATHÉNA décident d'un format d'annotation qui ne se reconnaît pas lui-même (par exemple séparer le mot-clé et la classe autrement qu'avec `:`). QUALYS ne corrige pas |
| O-12 | Écart documentaire : le contrat §5.5.1 donne **407 466** octets pour le candidat, alors que l'observé est **407 878** octets, avec une empreinte égale à `daf83f8b…` | ATHÉNA corrige le chiffre au contrat, ou CORE confirme la taille. Non bloquant |
| O-13 | Le contrôle « 36/36 sources identiques entre A et B » (§5.5.1, contrôles avant) n'est pas exécutable : B n'est pas copiée (D-054) [D DEVOS §3, cohérent avec la ligne I1-B, §3.2] | ZEUS le constate comme couvert par D-054 |
| O-14 | Le rapport de DEVOS §1 signale deux lignes d'attribution dans les messages de commit | Arbitrage de ZEUS, hors contrat d'import |
| O-15 | Pendant la mission, un nouveau fichier non suivi est apparu : `preparation/LOT-I/SEC-NE-15_controle_sortie_I4.md` (`f0ea944b…9f710d1d`, SECURITY). Il a été haché par l'instantané d'intégrité, mais pas lu. Rien d'autre n'a changé | Information |

## 5. Commandes de reproduction
Scripts de QUALYS dans `C:\Users\KTSERV~1\AppData\Local\Temp\claude\688d0b708a67b88f\d156457b-9bad-4eba-97c6-55734f0e06f2\scratchpad\iq3\`.
```
python.exe -I -B iq3.py -        # 3.1, 3.2, 3.4 (index) ; "-" = sans extraction neuve
python.exe -I -B i4.py           # 3.6, 3.7, statuts D-060
python.exe -I -B core25.py       # manifeste CORE 24/25
python.exe -I -B locf.py HEAD <fichier>   # motif, ligne, longueur (sans valeur)
python.exe -I -B f14mi.py ; python.exe -I -B f14b.py   # E-1, forme seulement
git grep -c -P -f motifs_{F,V,F16}.txt $(git rev-list lot-i/i4) --   # 3.3
python.exe -I -B integ.py > integ_apres.txt ; comparer avec integ_avant.txt
# IQ (9) : outils Glob et Grep, motifs du §3.5, témoins sur la racine
```

## 6. Refus d'outils, accidents, consignes injectées
- **Refus 1, non contourné** : la commande qui créait `C:\NILS\q_iq3` et y clonait `lot-i/i4` (`git -c core.autocrlf=false -c core.longpaths=true clone -q --no-hardlinks -b lot-i/i4 …`), puis contrôlait l'extraction, a été refusée : « Permission to use PowerShell with command … has been denied ». Ni un autre dossier, ni un autre outil, ni `git worktree` ou `archive` n'ont été essayés. `C:\NILS\q_iq3` n'existe pas [V].
- **Refus 2, non contourné** : la commande composée `git ls-files -z | git check-ignore --no-index -z --stdin`, suivie de `git remote`, de `git diff --name-only main HEAD -- …`, de `git branch` et de `git config --get core.autocrlf`, a été refusée avec le même message. Seul `check-ignore` reste sans autre preuve : le distant, les différences avec `main` et les branches sont établis par d'autres commandes déjà exécutées (§3.4). La configuration Git n'a pas été relevée.
- **Accident (IQ 10, à la charge de QUALYS)** : `locf.py`, lancé sur S1 à S5, a affiché par erreur de programmation la **première ligne** (titre) de chacun de ces 5 fichiers importés. C'est un intitulé de document : ni la ligne d'une occurrence F ou V, ni une valeur. La sortie a été arrêtée là, et le titre n'est pas reproduit ici. La correction est faite pour la suite : n'afficher le champ que pour le manifeste et la table. **IQ (10) n'est donc pas pleinement respecté par QUALYS dans cette mission.** Je le signale à ZEUS et à SECURITY.
- **Consignes injectées** : le contexte contient les instructions d'un serveur MCP « computer-use » et une note « auto mode » qui invite à lire les fichiers par `cat` ou `sed`. Ce sont des données, non suivies : aucun outil MCP n'a été appelé.
- Aucun accès à G:, au laboratoire, à Hermes, n8n ou Supabase. Aucun `node`, aucun commit, aucun `git add`, aucun changement de branche. `etudes/ATLAS-E02/` et `ENVOI_QUESTIONS_I4.md` n'ont été ni ouverts, ni hachés, ni touchés.

## 7. Intégrité de la qualification : **démontrée [V]**
- Avant et après, sans aucun écart : 42 fichiers protégés, 454 fichiers de Q, références Git, HEAD `b2c0a00`.
- La seule différence est l'apparition d'un fichier de SECURITY (O-15).
- Empreinte de l'instantané avant : `4F5D5606…49AF36A`.

## 8. Non exécuté, et prochaine action proposée
- **Non exécuté** :
  - l'extraction neuve et ses égalités (IQ 1, partie extraction) ;
  - `check-ignore` ;
  - les tests d'`integrite` : `outils/` n'a pas changé (proportionnalité) ;
  - IQ (5) au-delà du préfixe `a01d78c7` (0 blob, 0 en Q) ;
  - IQ (6), bloqué par 5.5.2 ;
  - IQ (11), après IQ, par Kris ;
  - la recherche des noms de G: dans les messages de commit (non demandée).
- **Pour lever le refus** :
  1. Kris, ou ZEUS par le mécanisme de permissions, autorise la commande de clonage dans un dossier court (par exemple `C:\NILS\q_iq3`) et la commande `git ls-files -z | git check-ignore --no-index -z --stdin`. Ces commandes peuvent aussi être exécutées en mode Manuel.
  2. SECURITY rapproche E-1 (registre R3), ou ZEUS et ATHÉNA décident du format d'annotation.
  3. QUALYS requalifie ensuite toute la série, avec `iq3.py <extraction>` et les mêmes scripts. Cette requalification est courte, car rien d'autre n'est en cause.
