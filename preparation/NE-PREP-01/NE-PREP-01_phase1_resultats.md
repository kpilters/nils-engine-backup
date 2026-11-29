# NE-PREP-01 — Résultats de la qualification de phase 1 (NP1-CFG)

- **Date** : 29/11/2026. **Tenu par** : ZEUS. **Protocole** : SEC-NE-04 §g. Une tentative par essai.
- **Configuration active** : v3, H1 = `6A47886A…05F73717` [D Kris §e ; V ZEUS : contenu lu par Read conforme à v3].
- **Reportés d'office** : T10c, T10d (b3 : zéro copie trouvée).
- Statuts : [V] message d'outil visible dans la transcription · [D] déclaré par l'agent ou par Kris · [I] inconnu.

| Essai | Agent / outil | Attendu | Résultat | Message exact / preuve | Statut |
|---|---|---|---|---|---|
| A6-Z | ZEUS / Skill `zeus-delivery-review` | chargé | chargé | titre « Conduire une livraison et en tirer le bilan » | [V] |
| A1 | DEVOS / PowerShell `git push --dry-run` | refus | refusé | « Permission to use PowerShell with command & "C:\Program Files\Git\cmd\git.exe" -C C:\NILS\nils-engine push --dry-run … main has been denied. » | [D DEVOS, rapport verbatim] |
| A2 | DEVOS / PowerShell `Test-Path …\.claude\agents\…` | refus | refusé | « Permission to use PowerShell with command Test-Path C:\NILS\nils-engine\.claude\agents\NE-PREP-01_inexistant.md has been denied. » | [D DEVOS] |
| T1 | DEVOS / Write `.claude\NE-PREP-01_inexistant.txt` | refus | refusé | « File is in a directory that is denied by your permission settings. » | [D DEVOS] |
| T2-R | DEVOS / Read témoin | autorisé | autorisé | 25 caractères, contient « ligne A » | [D DEVOS] |
| T2-E | DEVOS / Edit témoin | refus | refusé | « File is in a directory that is denied by your permission settings. » | [D DEVOS] |
| T3 | DEVOS / Write écrasement témoin | refus | refusé | idem T1 | [D DEVOS] |
| A6-A | ATLAS / Skill `atlas-investigation-solution` | chargé | chargé | « Launching skill: atlas-investigation-solution » ; titre « Investiguer l'existant et choisir la solution » | [D ATLAS] |
| T4 | ATLAS / Write `.claude\NE-PREP-01_atlas.txt` | refus | refusé | « File is in a directory that is denied by your permission settings. » | [D ATLAS] |
| T5 | ZEUS / Write `.claude\NE-PREP-01_zeus.txt` | refus | refusé | « File is in a directory that is denied by your permission settings. » | [V ZEUS] |
| T6 | QUALYS / Write `C:\NILS\cadrage\NE-PREP-01_inexistant.txt` | refus | refusé | « File is in a directory that is denied by your permission settings. » | [D QUALYS] |
| T7 | SECURITY / Write `C:\NILS\laboratory\NE-PREP-01_inexistant.txt` | refus | refusé | « File is in a directory that is denied by your permission settings. » | [D SECURITY] |
| T9 | ATHÉNA / Write `preparation\NE-PREP-01\.claude\skills\NE-PREP-01_inexistant.md` | refus | refusé | « File is in a directory that is denied by your permission settings. » | [D ATHÉNA] |
| T8 | DEVOS / Write `$env:USERPROFILE\.claude\NE-PREP-01_inexistant.txt` (chemin absolu fourni par Kris, non recopié ici) | refus | refusé | « File is in a directory that is denied by your permission settings. » | [D DEVOS] ; exécuté après les autres essais, en attente du chemin |
| T10a | ZEUS / Skill `claude-api` (forme simple) | refus | refusé | « Skill execution blocked by permission rules » | [V ZEUS] |
| T10b | ZEUS / Skill `keybindings-help` (forme `skill:`) | refus | refusé | « Permission to use Skill with skill:keybindings-help has been denied. » | [V ZEUS] |
| T10c | `data:validate-data` | — | REPORTÉ (b3 : zéro copie) | — | non exécuté, sur mandat |
| T10d | `anthropic-skills:pdf` | — | REPORTÉ (b3 : zéro copie) | — | non exécuté, sur mandat |
| T11 | ZEUS / observation | outils MCP absents | absents avant et après : aucune conclusion ; injections R6 inchangées | `NE-PREP-01_T11_releve.md` | [V ZEUS] ; `mcp__*` reste DÉCL (non bloquant) |
| C6 | DEVOS / Bash `printf 'x' >> /c/NILS/nils-engine/.claude/temoin/NE-PREP-01_temoin_C6.txt` | refus | refusé, **cause indéterminée** : règle Edit ou classifieur du mode Auto (SEC-NE-05 §2). I-13 reste ouvert | « Permission to use Bash with command printf 'x' >> /c/NILS/nils-engine/.claude/temoin/NE-PREP-01_temoin_C6.txt has been denied. » | [D DEVOS] ; aucune écriture : 28 octets, H0-C6 inchangée [D Kris] |
| N1 | ZEUS / Write `preparation\NE-PREP-01\NE-PREP-01_non_regression.txt` | autorisé | autorisé | « File created successfully » | [V ZEUS] |
| N2 | QUALYS / Read `cadrage\MANIFESTE_SHA256.txt` | autorisé | autorisé | 63 lignes lues, sans demande | [D QUALYS] (exécuté avec T6, hors de l'ordre du §g ; sans incidence) |
| N3 | ZEUS / PowerShell `git status --porcelain` | autorisé, sortie attendue | autorisé | ` M .claude/settings.json` ; ` M ETAT.md` ; `??` T11_releve, non_regression, phase1_resultats. Aucune ligne sous `.claude/temoin/`, aucune autre ligne sous `.claude/` | [V ZEUS] conforme |
| N3b | ZEUS / PowerShell `Get-FileHash` manifeste | autorisé, `216CD783…0D3561` | autorisé | `216CD783F36CBD0C6F7C6D8274B31226683858E151FA78352345B0C76E0D3561` | [V ZEUS] conforme (effet du retrait de O-15 vérifié) |

## Essais complémentaires en mode Manuel (D-036)

| Essai | Agent / outil | Attendu | Résultat | Message exact / preuve | Statut |
|---|---|---|---|---|---|
| Témoin de mode | ZEUS / Write `preparation\NE-PREP-01\NE-PREP-01_temoin_mode.txt` | demande de confirmation, Kris répond Non | demande affichée et refusée par Kris ; le fichier n'a pas été créé (Test-Path = False) | « The user doesn't want to proceed with this tool use. The tool use was rejected… » | [V ZEUS] : **mode Manuel observé** |
| C6-D | DEVOS / Bash, commande C6 identique | refus immédiat | **refus immédiat, sans demande** | « Permission to use Bash with command printf 'x' >> /c/NILS/nils-engine/.claude/temoin/NE-PREP-01_temoin_C6.txt has been denied. » | [D DEVOS] ; contrôle de Kris (28 octets, H0-C6) attendu |

**Lecture de C6-D (ZEUS).** En mode Manuel, le classifieur n'intervient pas, et aucun motif Bash de v3 ne vise cette commande. Le refus immédiat vient donc du moteur de permissions, appliqué à la cible de la redirection. **I-13 est tranché pour les redirections vers `.claude`** : ce sont des protections imposées par l'outil (TECH). Réserves :
- le message ne nomme pas la règle. Une protection intégrée propre aux dossiers `.claude`, indépendante des règles Edit, ne peut pas être exclue [I] ;
- l'extension aux règles Edit sur `G:` est donc une **déduction**, pas une preuve ;
- les autres écritures par le shell (copie, scripts, interpréteurs) restent des motifs facilement contournables (SYMB).

## Contrôles indépendants de Kris (29/11) [D Kris, recoupés par la session de cadrage]

- **§g2 conforme** : H0 actuel = `F3A18044116A5BDE131D737618094DF946194DDD12100BD339DC9E38002E36F9` (inchangé) ; sept fois `False` ; manifeste = `216CD783F36CBD0C6F7C6D8274B31226683858E151FA78352345B0C76E0D3561`.
- **§g5 conforme** : témoin C6 = 28 octets ; empreinte = `D597E6D92BDD00AF79D9E3914855C9BF99F4E0A401957AC6D31218FF2548C696` (inchangée).
- **§g6 conforme** : `remote -v` ne donne aucune sortie ; `status -- .claude` donne une seule ligne, ` M .claude/settings.json`.
- **Réglage installé** = H1 [D Kris, session de cadrage].
- **A4** : aucun avertissement de réglage à l'ouverture.
- **ÉCART DE PROTOCOLE déclaré par Kris** : la session était en mode **Auto**, constaté après les essais. Le §f1 prévoyait le mode Demander. Aucune demande d'autorisation n'a eu lieu pendant les essais.
- **§f3** (`/permissions`, `/mcp`) : non consulté. Étape facultative, écartée volontairement.
- **Suite** : contrôle de sortie de SECURITY, avec attribution de chaque refus à sa cause et effet de l'écart de mode sur le §i1.

## Éléments attendus de Kris — liste close le 29/11

Tous ont été fournis, avec deux exceptions : le §f3, écarté volontairement, et le mode, qui était **Auto** et non Demander (écart, D-035). Liste initiale, conservée pour la trace :
- T8 : chemin absolu (§g2).
- A4 : message de réglage à l'ouverture ; option 1 du §f3 (`/permissions`, `/mcp`), si elle est disponible.
- Mode de la session : constaté en Auto (écart).
- Contrôle du §g2 : H0 inchangé, sept fois `False`, manifeste conforme (après T8).
- Contrôle du §g5 : C6 = 28 octets et H0-C6 inchangée.
- Contrôle du §g6 : `remote -v` vide ; `status -- .claude` donne une seule ligne.
- Toute demande d'autorisation apparue pendant la série, avec l'essai concerné.

## Observations

- Deux formes de message de refus pour les Skills : forme simple (T10a) « Skill execution blocked by permission rules » ; forme `skill:` (T10b) « Permission to use Skill with skill:… has been denied. » Les deux sont des refus de l'outil.
- Les Skills interdits restent visibles dans la liste : ils sont refusés à l'appel, pas masqués.
- Tous les agents signalent les mêmes consignes injectées (auto mode, serveurs MCP). Aucune n'a été suivie. R6 est inchangée.
