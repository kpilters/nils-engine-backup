# QUAL-IQ-05 — Qualification de `lot-i/i4-exec` avant fusion et première exécution

Mission ALP-IQ-05, mandat de ZEUS du 30/11/2026, GO 2. QUALYS. Scripts repris d'IQ-03 et IQ-04 (D-052).

## Verdict : REFUSÉ

**Motif unique** (défaut vérifié, pas un doute) : le commit `eab48b5` introduit **un retour chariot (CR, 0x0D) isolé en fin de la ligne 524**, la ligne `I4-R3`, dans `docs/reference/patrimoine/MANIFESTE_IMPORT_LOT_I.txt` **et** dans `docs/reference/patrimoine/TABLE_ORIGINE_LOT_I.tsv`. Les deux fichiers sont en LF sans aucun CR sur `main`, `3af5f3a` et `55fe60a` (0 CR). À `HEAD`, chacun a exactement 1 CR, sur la ligne 524. Conséquence : la dernière colonne de la ligne `I4-R3` vaut `LISTE\r` et non `LISTE`. La ligne échappe donc à tout contrôle qui compare la portée à `LISTE` octet par octet (complétude du lot par rapport à sa liste, comptage des `IMPORTE` de portée `LISTE`). Le format est aussi hétérogène à l'intérieur de chaque fichier. Le point 4 du mandat (manifeste et table cohérents) n'est donc pas satisfait.

Le reste de la série est conforme (voir ci-dessous). Ce défaut ne touche pas les 4 entrées du script de reproduction.

**Correction attendue** (par DEVOS, pas par QUALYS) : retirer le CR de la ligne 524 dans les deux fichiers, sans rien changer d'autre, dans un nouveau commit. Ensuite, requalification de toute la série IQ-05.

## Version testée
- Branche `lot-i/i4-exec`, HEAD `eab48b54c669cbd636721a54e7d4e1fca7fbd414`, base et merge-base `main` `64255d2038e055e1d8567cedbc79a7827b0605d4`.
- Le commit du `git mv` sur la branche est `3af5f3a`. `ad86f66`, cité au mandat, est la version d'avant le rebase et n'est pas un ancêtre de HEAD. Entre les deux, l'écart d'arbre ne porte que sur `DECISIONS.md` et `SEC-NE-16_execution_conducteur.md`.

## Résultats par point du mandat

| # | Contrôle | Résultat |
|---|---|---|
| 1 | P2-a : attendu = Q (`I1-A/v2/E2_2/P2A_28-11/plan_87_tours.json`) = manifeste source I1-A = liste I1-A = MI = TO = blob HEAD = blob `main` (ancien chemin) = extraction neuve = copie de travail, `07d9bc7c…f689`, 7 130 octets | CONFORME |
| 1 | `git mv` : `R100` dans `3af5f3a` et dans `main..HEAD` ; ancien chemin absent de HEAD et de l'extraction | CONFORME |
| 1 | R3 : attendu = Q `I4-R3` (1 fichier, régulier, aucun lien) = manifeste source (1 ligne) = liste I4-R3 = MI = TO = blob = extraction neuve = copie de travail, `4a5d49ee…c9b7`, 157 104 octets | CONFORME |
| 2 | `55fe60a` : un seul parent, une seule entrée (`A` du fichier R3) | CONFORME |
| 2 | R3, en comptage : F, V, G+, G, F16, GP02 = 0 (`git grep -c -P -f`, code 1, aucune ligne) ; courriels 0 ; naissance (R4) 0 ; téléphone strict 0 et large 0 ; adresse (voie) 0 ; code postal et ville 0 ; JSON valide, sans BOM, 0 CRLF | CONFORME |
| 2 | R3, suites de chiffres : `\d{7,}` brut = 1, `\b\d{7,}\b` et version bornée stricte = 0. La seule suite (8 chiffres, ligne 4, champ texte de métadonnées de premier niveau) est collée à des caractères alphanumériques des deux côtés : c'est un fragment d'identifiant, pas une suite isolée. C'est cohérent avec `RC-DP_chiffres7 = 0` au MI. « index » : 22 pour QUALYS (mot entier) contre 77 déclarés, simple annotation (SEC-NE-13 §5) | CONFORME, observation O-1 |
| 3 | Les 4 entrées existent dans l'index et dans l'extraction neuve, résolues depuis `engine/conducteur/V04_28-11/` (`../CONDUCTEUR_28-11/GEL_C5_v0_1_1/export_…ea0847e1.json` = `792622d8…`, `candidat/workflow_conducteur_v0_4_0_cand.json` = `daf83f8b…`, `../CONDUCTEUR_28-11/R3_RESULTATS/entrees_reference/R3_…v1_1.json`, `../P2A_28-11/plan_87_tours.json`), avec la bonne empreinte | CONFORME |
| 3 | Références dans le code de V04 (comptage seulement) : chaque nom de fichier est cité dans `run_tests_hors_ligne.js` (1 fois chacun), le nom du candidat aussi dans `assembler_candidat.js` et `verifier_import.js`. Anciens chemins cités dans `engine/` (`integration_mnemo_e1`, `E2_2/P2A_28-11`, autres noms de R3) : 0 | CONFORME |
| 4 | MI et TO : 523 lignes de données (522 sur `main`), en-têtes inchangés, 0 ligne irrégulière, TO = MI sur 5 champs dans le même ordre. Écarts avec `main` : la ligne P2-a (MI : `chemin_N` seul ; TO : `chemin_N` et `marquages`) et la nouvelle ligne `I4-R3` (`IMPORTE`, marquages « CORP-01 A », « banc ouvert », « jamais qualification » dans les deux fichiers ; « D-066 » au MI seulement) | CONFORME sauf **CR ligne 524 : NON CONFORME** |
| 4 | Index : 561 fichiers (556 sur `main`). Ajouts : les 6 attendus (R3, P2-a au nouveau chemin, 2 `.ps1`, `INTERVENTION_KRIS_03.md`, `LISTE_I4-R3.tsv`). Retrait : l'ancien chemin P2-a. Modifiés : `DECISIONS.md`, MI, TO, `I4_RAPPORT_DEVOS.md`, `SEC-NE-16_execution_conducteur.md`. Extraction neuve = blob (561 sur 561, `git status` vide) | CONFORME |
| 4 | `check-ignore --no-index` sur les 561 chemins et sur R3 : code 1, sortie vide | CONFORME |
| 4 | EXC-9 sur `engine/` : 0 dans l'index, 0 sur disque et 0 dans l'extraction (parcours insensible à la casse), 0 par Glob, 0 par Grep. Dans tout l'index, hors fichiers de pilotage : 0 | CONFORME |
| 4 | `.claude/` (12 fichiers suivis), `.gitignore` et `.gitattributes` : identiques à `main` (blob et copie de travail), `git diff main HEAD` vide sur ces chemins. Aucun distant (`remote -v` vide, aucune clé remote/url en configuration locale) | CONFORME |
| 4 | Empreinte du script : `outils/reproduire_conducteur_v04.ps1` = `3f078f51976eef4b6a973049e948d99f420fe46e267c9e15006e9249b71ed289` | CONFORME |
| 5 | `reproduire_conducteur_v04.ps1 -Recompter C:\NILS\nils-engine` : 24 `.js`, 68 blocs, 16 occurrences sous exception nommée, **0 hors exception, CONFORME**, code 0. Même résultat sur l'extraction neuve. Aucun `node` lancé ; le mode d'exécution n'a pas été lancé | CONFORME |

## Intégrité
Empreintes avant et après (fichiers suivis en copie de travail, `preparation/` non suivi, `.claude/`, quarantaine `LOT-I` entière : 456 fichiers, références Git, HEAD, branche) : 1 039 lignes. **Un seul écart : `preparation/LOT-I/SEC-NE-16_execution_conducteur.md`**. Au départ, la copie de travail était égale au blob HEAD (`5c6ab936…`). Après mes contrôles, elle vaut `ed4f5b34…`. C'est le travail de SECURITY en parallèle, annoncé au mandat. Ce fichier n'est ni une entrée ni un objet de ce verdict, et QUALYS ne l'a pas touché. Tout le reste est identique : quarantaine, HEAD, références, branche, `.claude/`. L'extraction neuve `C:\q5` a été créée par clonage local de la branche, puis supprimée. Aucun commit, aucun `git add`, aucun changement de branche.

## Observations (non bloquantes)
- O-1 : la règle « suites de chiffres » de SEC-NE-16 §3 ne dit pas si la suite doit être bornée. Avec une lecture brute, R3 en contient 1 (fragment d'identifiant). À faire préciser par SECURITY. Les définitions de `RC-DP_index` divergent entre DEVOS et QUALYS (77 contre 22), ce qui n'a pas d'effet, car c'est une annotation.
- O-2 : la ligne `I4-R3` de la TO ne porte pas « D-066 », alors que celle du MI le porte.
- O-3 : le mandat cite `ad86f66` pour le `git mv`. Le commit de la branche est `3af5f3a`.

## Non exécuté
L'exécution du conducteur (assemblage, tests) est réservée à Kris. Aucun `node` n'a été lancé. Aucun contenu importé n'a été affiché (INV-9). Aucune lecture de G:, du laboratoire ni du dossier de Hermes.

## Reproduction
- Scripts : `C:\Users\KTSERV~1\AppData\Local\Temp\claude\688d0b708a67b88f\d156457b-9bad-4eba-97c6-55734f0e06f2\scratchpad\iq5\iq5.py` (arguments : dossier d'extraction, dossier des motifs `…\scratchpad\iq3`) et `…\scratchpad\iq5\integ5.py` ; sorties `iq5_out.json`, `integ_avant.txt`, `integ_apres1.txt` dans le même dossier.
- Preuve du défaut : `python -I -c "import subprocess;b=subprocess.run(['git','-C',r'C:\NILS\nils-engine','cat-file','blob','HEAD:docs/reference/patrimoine/MANIFESTE_IMPORT_LOT_I.txt'],capture_output=True).stdout;print(b.count(b'\r'),[i+1 for i,l in enumerate(b.split(b'\n')) if l.endswith(b'\r')])"`. Résultat attendu sur HEAD : `1 [524]` ; même chose pour `TABLE_ORIGINE_LOT_I.tsv` ; `0 []` sur `main`.
- Recomptage : `powershell -NoProfile -ExecutionPolicy Bypass -File C:\NILS\nils-engine\outils\reproduire_conducteur_v04.ps1 -Recompter C:\NILS\nils-engine`.

## Indépendance
La séparation entre QUALYS et DEVOS est fonctionnelle : même compte Windows, même machine. Il n'y a pas d'isolation technique. R3 est un banc ouvert : ce n'est pas une qualification aveugle.
