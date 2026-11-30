# QUAL-IQ-06 — Requalification complète de `lot-i/i4-exec` après le refus IQ-05

Mission ALP-IQ-06, mandat de ZEUS du 30/11/2026, GO 2. QUALYS. Scripts d'IQ-05 rejoués sans changement de logique. Seules modifications : l'exclusion du rapport en cours d'écriture (`QUAL-IQ-06_rapport.md` au lieu de `QUAL-IQ-05_rapport.md`) et la constante HEAD.

## Verdict : ACCEPTÉ avec réserves

Le défaut qui avait motivé le refus IQ-05 (un CR isolé ligne 524 dans le manifeste et dans la table) est corrigé. La correction ne change rien d'autre. Toute la série IQ-05 est conforme sur `5982975`, ainsi que les trois contrôles ajoutés.

**Réserve R-1** (traçabilité, ne touche pas le livrable lui-même) : `preparation/LOT-I/I4_RAPPORT_DEVOS.md` §10 cite les empreintes du manifeste (`2c68d701…7019`) et de la table (`82b57bc2…bc47`). Ce sont celles de `eab48b5`, la version qui contient le CR. Ces empreintes sont périmées à HEAD : le manifeste vaut `598f50ac0812700a4378526ec918ae7f3418a3546ee9d3fb5abf3cfd85b5437e` et la table `99b1aec5f6ce7d8ee0184c4e0e3ef537ce75886c7e797d38c424dfce44838d1a`. Le commit `5982975` n'a pas mis ce rapport à jour. Pour lever la réserve, DEVOS ou ZEUS doit noter les empreintes de HEAD, dans le rapport ou dans un nouvel enregistrement. Il faut le faire avant que ces empreintes ne servent de référence.

## Version testée
- Branche `lot-i/i4-exec`, HEAD `598297582d66ffc516aa71277e498727b10f53af`. Un seul parent : `eab48b54…`, ancêtre de HEAD, donc pas de réécriture. `main` et la merge-base valent `64255d2038e055e1d8567cedbc79a7827b0605d4`.
- `5982975` ne modifie que 2 fichiers (MI et TO), avec 1 ligne changée dans chacun.

## Correction `5982975` (vérifiée octet par octet contre `eab48b5`)
| Fichier | Lignes différentes | Nature | CR à HEAD |
|---|---|---|---|
| `MANIFESTE_IMPORT_LOT_I.txt` | 524 seule | retrait de `\r` | 0 (contre 1 à `eab48b5` et 0 sur `main`) |
| `TABLE_ORIGINE_LOT_I.tsv` | 524 seule | retrait de `\r` et ajout de ` ; D-066` aux marquages | 0 (contre 1 à `eab48b5` et 0 sur `main`) |

**Écart entre 523 et 524 lignes** : il n'y a pas de contradiction. Chaque fichier compte 524 sauts de ligne LF, et c'est ce nombre que donne `wc -l`. Le dernier octet est un LF, donc aucune ligne n'est incomplète. Les 524 lignes physiques se décomposent en 1 ligne d'en-tête et 523 lignes de données. IQ-05 donnait les lignes de données, en-tête exclu. Le même calcul donne 523 lignes et 522 lignes de données sur `main`.

## Résultats
| # | Contrôle | Résultat |
|---|---|---|
| 1 | P2-a : les 9 valeurs de la chaîne sont égales (Q, manifeste source I1-A, liste I1-A, MI, TO, blob HEAD, blob `main` à l'ancien chemin, extraction neuve, copie de travail) : `07d9bc7c…f689`, 7 130 octets | CONFORME |
| 1 | `git mv` : `R100` dans `3af5f3a` et dans `main..HEAD`. L'ancien chemin est absent de HEAD et de l'extraction | CONFORME |
| 1 | R3 : la chaîne est égale (Q `I4-R3` avec 1 fichier, manifeste source avec 1 ligne, liste, MI, TO, blob, extraction, copie de travail) : `4a5d49ee…c9b7`, 157 104 octets | CONFORME |
| 2 | `55fe60a` : un seul parent (`dc3184a`) et une seule entrée (`A` du fichier R3) | CONFORME |
| 2 | Comptages sur R3 : F, V, G+, G, F16, GP02 = 0 (code 1) ; courriels 0 ; naissance 0 ; téléphone strict et large 0 ; adresse 0 ; code postal et ville 0 ; JSON valide, sans BOM, 0 CRLF. `\d{7,}` brut = 1 (fragment d'identifiant, voir O-1). « index » = 22 (annotation) | CONFORME |
| 3 | Les 4 entrées du script (export `792622d8…`, candidat `daf83f8b…`, R3, P2-a) sont présentes dans l'index, au bon chemin relatif depuis `V04_28-11/` dans l'extraction, avec les bonnes empreintes. Elles sont citées dans `run_tests_hors_ligne.js`. Les anciens chemins sont cités 0 fois dans `engine/` | CONFORME |
| 4 | MI et TO : 523 lignes de données (522 sur `main`), en-têtes inchangés, 0 ligne irrégulière, 0 BOM, **0 CR**. TO = MI sur 5 champs, dans le même ordre. Écarts avec `main` : la ligne P2-a (MI : `chemin_N` ; TO : `chemin_N` et `marquages`) et la nouvelle ligne `I4-R3` | CONFORME |
| 4+ | Ligne `I4-R3`, portée **`LISTE`** à l'octet près dans MI et TO. Statut `IMPORTE`. Marquages : CORP-01 A, banc ouvert, jamais qualification et **D-066 dans les deux fichiers** (O-2 levée) | CONFORME |
| 4+ | Complétude par lot (MI contre la liste et contre le manifeste source de Q) : pour les 6 lots, l'ensemble des lignes de portée `LISTE` est égal à la liste, et la liste est contenue dans le manifeste source. Pour I0, I1-B, I3 et I4-R3, MI = manifeste source. Pour I1-A, 377 lignes `LISTE` plus 70 `ECARTE_PAR_LISTE`, soit 447 ; pour I1-MEM, 41 + 3 = 44. 0 doublon | CONFORME |
| 4+ | Comptage : `IMPORTE` = 435 (434 sur `main`), toutes de portée `LISTE` (le même calcul donnait 434 de portée `LISTE` à `eab48b5`). Portée `LISTE` = 450 = 435 IMPORTE + 3 ECART_MANIFESTE_ACCEPTE + 5 DOUBLON + 5 REFUSE_SECRET + 2 DIFFERE. `ECARTE_PAR_LISTE` = 73. Les 435 `chemin_N` importés sont dans l'index et leur blob a l'empreinte `sha256_observe` | CONFORME |
| 4 | Index : 561 fichiers (556 sur `main`), avec les 6 ajouts attendus, 1 retrait (l'ancien chemin P2-a) et 5 fichiers modifiés (`DECISIONS.md`, MI, TO, `I4_RAPPORT_DEVOS.md`, `SEC-NE-16…`). Extraction neuve = blob pour 561 fichiers sur 561, `git status` vide. Copie de travail = blob, sauf `SEC-NE-16_execution_conducteur.md` (SECURITY, hors objet) | CONFORME |
| 4 | `check-ignore --no-index -v` sur les 561 chemins et sur R3 : code 1, sortie vide | CONFORME |
| 4 | EXC-9 sur `engine/` : 0 dans l'index, 0 sur disque et 0 dans l'extraction. Glob donne 0 sur `engine/` et 0 sur l'extraction (témoin positif à la racine : 7 trouvés). Grep donne 0. Dans tout l'index, hors fichiers de pilotage : 0 | CONFORME |
| 4 | `.claude/` (12 fichiers suivis), `.gitignore` et `.gitattributes` sont identiques à `main` (blob et copie de travail). `git diff main HEAD` est vide sur ces chemins | CONFORME |
| 4 | Aucun distant : `remote -v` est vide et la configuration locale n'a aucune clé remote ni url | CONFORME |
| 4 | Empreintes inchangées depuis IQ-05 : `reproduire_conducteur_v04.ps1` `3f078f51…d289`, `copie_lot_I4_R3.ps1` `6a6f3fab…75d7`, `LISTE_I4-R3.tsv` `2f88d38b…8f18`, `INTERVENTION_KRIS_03.md` `6d1b3178…f393` | CONFORME |
| 5 | `-Recompter C:\NILS\nils-engine` : 24 `.js`, 68 blocs, 16 occurrences sous exception, 0 hors exception, **CONFORME**, code 0. Résultat identique sur l'extraction neuve | CONFORME |

## Intégrité
Mesures avant et après, sur 1 040 lignes : fichiers suivis en copie de travail, `preparation/` non suivi (y compris `QUAL-IQ-05_rapport.md`, d'où une ligne de plus qu'en IQ-05), `.claude/`, quarantaine `LOT-I`, références, HEAD et branche. **0 écart.** `SEC-NE-16_execution_conducteur.md` vaut `ed4f5b34…` aux deux mesures : c'est le travail de SECURITY, que je n'ai pas touché. L'extraction `C:\q6` a été créée par clonage local, puis supprimée. Aucun commit, aucun `git add`, aucun changement de branche.

## Observations (non bloquantes)
- O-1, maintenue : SECURITY doit préciser si les suites de chiffres doivent être bornées. Les définitions de `RC-DP_index` divergent (77 pour DEVOS, 22 pour QUALYS), sans effet.
- O-2 : levée.
- O-3, maintenue : le mandat IQ-05 citait `ad86f66`, alors que le commit sur la branche est `3af5f3a`.

## Non exécuté
Aucun `node` n'a été lancé. Le script de reproduction n'a pas été lancé en mode exécution. Aucun contenu importé n'a été affiché (INV-9). Aucune lecture de G:, du laboratoire ni du dossier de Hermes. Aucun MCP.

## Reproduction
- Scripts : `C:\Users\KTSERV~1\AppData\Local\Temp\claude\688d0b708a67b88f\d156457b-9bad-4eba-97c6-55734f0e06f2\scratchpad\iq6\iq6.py` (arguments : dossier d'extraction et dossier `…\scratchpad\iq3`) et `…\scratchpad\iq6\integ6.py`. Sorties dans le même dossier : `iq6_out.json`, `integ_avant.txt`, `integ_apres1.txt`.
- CR : `python -I -c "import subprocess;b=subprocess.run(['git','-C',r'C:\NILS\nils-engine','cat-file','blob','HEAD:docs/reference/patrimoine/MANIFESTE_IMPORT_LOT_I.txt'],capture_output=True).stdout;print(b.count(b'\r'),b.count(b'\n'),b.endswith(b'\n'))"`. Résultat attendu : `0 524 True`. Même chose pour la table.
- Recomptage : `powershell -NoProfile -ExecutionPolicy Bypass -File C:\NILS\nils-engine\outils\reproduire_conducteur_v04.ps1 -Recompter C:\NILS\nils-engine`.

## Indépendance
La séparation entre QUALYS et DEVOS est fonctionnelle : même compte Windows, même machine, sans isolation technique. R3 est un banc ouvert : ce n'est pas une qualification aveugle.
