# Intervention de Kris n° 3 : préparation de la reproduction locale du conducteur v0.4

Préparée par DEVOS (mission ALP-I4-EXEC-PREP, D-062) le 30/11/2026. À exécuter par Kris, **hors de Claude**, dans une fenêtre PowerShell ordinaire. Les étapes (a) et (b) ne lancent ni `node` ni aucun code du conducteur. L'étape (c) est réservée : elle n'est **pas autorisée** tant que ZEUS ne l'a pas complétée après l'avis de SECURITY.

Rien n'est installé et rien n'est ajouté au `PATH`. Rien n'est supprimé.

## (a) Node portable v22.23.5 : téléchargement et vérification

Source : `nodejs.org` uniquement. Version : `v22.23.5` (celle enregistrée par CORE dans `PREUVES_TESTS_HORS_LIGNE_v0_4.json`). Archive : `node-v22.23.5-win-x64.zip`. Cible : `C:\NILS\outils-externes\node-v22.23.5-win-x64\` (le nom du chemin ne doit pas contenir « hermes »).

1. Télécharger les deux fichiers (navigateur ou PowerShell) dans un dossier de dépôt temporaire :

```powershell
$d = 'C:\NILS\outils-externes\telechargement'
New-Item -ItemType Directory -Force -Path $d | Out-Null
Invoke-WebRequest -Uri 'https://nodejs.org/dist/v22.23.5/node-v22.23.5-win-x64.zip' -OutFile "$d\node-v22.23.5-win-x64.zip"
Invoke-WebRequest -Uri 'https://nodejs.org/dist/v22.23.5/SHASUMS256.txt' -OutFile "$d\SHASUMS256.txt"
```

2. Comparer l'empreinte de l'archive à la ligne correspondante de `SHASUMS256.txt` :

```powershell
$d = 'C:\NILS\outils-externes\telechargement'
$attendu = ((Select-String -LiteralPath "$d\SHASUMS256.txt" -Pattern 'node-v22\.23\.5-win-x64\.zip$').Line -split '\s+')[0].ToLowerInvariant()
$obtenu  = (Get-FileHash -LiteralPath "$d\node-v22.23.5-win-x64.zip" -Algorithm SHA256).Hash.ToLowerInvariant()
"attendu (SHASUMS256.txt) : $attendu"
"obtenu  (Get-FileHash)   : $obtenu"
if ($attendu -eq $obtenu -and $attendu.Length -eq 64) { 'EMPREINTE : IDENTIQUE' } else { 'EMPREINTE : DIFFERENTE, NE PAS EXTRAIRE' }
```

3. Seulement si « IDENTIQUE » : extraire dans `C:\NILS\outils-externes\` (l'archive contient déjà le dossier `node-v22.23.5-win-x64`), sans installateur et sans modifier le `PATH` :

```powershell
Expand-Archive -LiteralPath 'C:\NILS\outils-externes\telechargement\node-v22.23.5-win-x64.zip' -DestinationPath 'C:\NILS\outils-externes'
Test-Path 'C:\NILS\outils-externes\node-v22.23.5-win-x64\node.exe'
```

Ne lancez pas `node.exe` à cette étape : la version est lue par le script de reproduction.

4. Réponse attendue pour ZEUS : « (a) : empreinte identique, node.exe présent » ou le constat de différence (les deux empreintes de 64 caractères sont publiques et peuvent être recopiées).

## (b) Copie de l'entrée R3 v1.1 en quarantaine (lot I4-R3)

Une seule ligne : `R3_JEV_100_CAS_ENTREES_v1_1.json`, empreinte attendue `4a5d49ee5b0efb51e621eff5ed4dc0c7559c1e41b345d6815bc8100d73ddc9b7`. Source : copie de référence de JEV, `G:\Mon Drive\NILS SHARED\04_JEV\R3_CONDUCTEUR_C5`. Destination : `C:\NILS\quarantaine\LOT-I\I4-R3\`. Lanceur : `outils\copie_lot_I4_R3.ps1` (le lanceur `copie_lot_I.ps1` et les cinq lots existants ne sont pas touchés). La copie dans le dépôt (`engine\conducteur\CONDUCTEUR_28-11\R3_RESULTATS\entrees_reference\`) est faite plus tard par DEVOS, après contrôle et levée de RB-9 ; elle n'est pas demandée ici.

Condition R2 de SECURITY (comme pour les interventions 1 et 2) : application Claude fermée pendant la copie, aucun `Start-Transcript` actif.

1. Simulation (ne copie rien) :

```powershell
& "C:\WINDOWS\System32\WindowsPowerShell\v1.0\powershell.exe" -NoProfile -ExecutionPolicy Bypass -File "C:\NILS\nils-engine\outils\copie_lot_I4_R3.ps1" -Simulation
```

2. Réel, seulement si la simulation indique « GLOBAL : aucun ecart » :

```powershell
& "C:\WINDOWS\System32\WindowsPowerShell\v1.0\powershell.exe" -NoProfile -ExecutionPolicy Bypass -File "C:\NILS\nils-engine\outils\copie_lot_I4_R3.ps1"
```

3. **À noter hors du W3** (ne pas recopier à ZEUS) : la ligne « I4-R3 : SHA-256 du manifeste source = … » affichée sous « A NOTER HORS DU W3 ». C'est l'empreinte du manifeste de copie du lot I4-R3, à conserver pour la comparaison ultérieure par ZEUS.
4. Recopier à ZEUS le bloc « RECAPITULATIF A RECOPIER A ZEUS » (et lui seul).

## (c) Exécution (réservé)

*Emplacement réservé. À compléter par ZEUS après l'avis de SECURITY (SEC-NE-16) et la décision de Kris sur EX-5. Tant que ce paragraphe est vide, l'exécution du script `outils\reproduire_conducteur_v04.ps1` n'est pas autorisée.*

<!-- (c) a completer par ZEUS -->
