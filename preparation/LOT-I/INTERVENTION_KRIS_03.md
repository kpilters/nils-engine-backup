# Intervention de Kris n° 3 : préparation de la reproduction locale du conducteur v0.4

Préparée par DEVOS (mission ALP-I4-EXEC-PREP, D-062) le 30/11/2026 ; révisée selon SEC-NE-16 (mission ALP-I4-EXEC-PREP-2). À exécuter par Kris, **hors de Claude**, dans une fenêtre PowerShell ordinaire. Les étapes (a) et (b) ne lancent ni `node` ni aucun code du conducteur. L'étape (c) est réservée : elle n'est **pas autorisée** tant que ZEUS ne l'a pas complétée après l'avis de SECURITY.

Rien n'est installé et rien n'est ajouté au `PATH`. Rien n'est supprimé.

## (a) Node portable v22.23.5 : téléchargement, vérification, relevé de l'empreinte de `node.exe`

Conditions de SECURITY (SEC-NE-16 §4). Source : `nodejs.org/dist/v22.23.5/` uniquement. Version : `v22.23.5` exactement (celle enregistrée par CORE). **Si cette version n'existe pas sur nodejs.org (erreur 404 au téléchargement), arrêtez-vous et prévenez ZEUS : ne prenez aucune autre version.** Archive : `node-v22.23.5-win-x64.zip`. Cible : `C:\NILS\outils-externes\node-v22.23.5-win-x64\` (hors dépôt, hors G:, hors quarantaine ; le chemin ne doit pas contenir « hermes »). Pas d'installateur, rien dans le `PATH`, ni `npm` ni `npx` (présents dans l'archive mais interdits). Ne lancez pas `node.exe` à cette étape : la version est lue par le script de reproduction.

1. Télécharger dans un dossier **neuf et vide** (il ne doit pas exister avant) :

```powershell
$d = 'C:\NILS\outils-externes\telechargement'
if (Test-Path $d) { 'ARRET : le dossier existe deja, le vider ou en choisir un autre' } else {
  New-Item -ItemType Directory -Path $d | Out-Null
  Invoke-WebRequest -Uri 'https://nodejs.org/dist/v22.23.5/node-v22.23.5-win-x64.zip' -OutFile "$d\node-v22.23.5-win-x64.zip"
  Invoke-WebRequest -Uri 'https://nodejs.org/dist/v22.23.5/SHASUMS256.txt' -OutFile "$d\SHASUMS256.txt"
}
```

Une erreur 404 sur l'un des deux fichiers : **arrêt**, version inexistante, prévenir ZEUS.

2. Comparer l'empreinte de l'archive à la ligne `win-x64.zip` de `SHASUMS256.txt` :

```powershell
$d = 'C:\NILS\outils-externes\telechargement'
$attendu = ((Select-String -LiteralPath "$d\SHASUMS256.txt" -Pattern 'node-v22\.23\.5-win-x64\.zip$').Line -split '\s+')[0].ToLowerInvariant()
$obtenu  = (Get-FileHash -LiteralPath "$d\node-v22.23.5-win-x64.zip" -Algorithm SHA256).Hash.ToLowerInvariant()
"attendu (SHASUMS256.txt) : $attendu"
"obtenu  (Get-FileHash)   : $obtenu"
if ($attendu -eq $obtenu -and $attendu.Length -eq 64) { 'EMPREINTE ZIP : IDENTIQUE' } else { 'EMPREINTE ZIP : DIFFERENTE, NE PAS EXTRAIRE' }
```

3. **Recommandé, non bloquant** : vérifier la signature GPG de `SHASUMS256.txt` (fichier `SHASUMS256.txt.asc` de la même page ; clés des publicateurs listées dans le dépôt `nodejs/node`). Si GPG n'est pas installé ou si vous préférez ne pas le faire, notez « signature non vérifiée » : cela ne bloque pas.

4. Seulement si « IDENTIQUE » : extraire (l'archive contient déjà le dossier `node-v22.23.5-win-x64`), sans installateur et sans modifier le `PATH` :

```powershell
Expand-Archive -LiteralPath 'C:\NILS\outils-externes\telechargement\node-v22.23.5-win-x64.zip' -DestinationPath 'C:\NILS\outils-externes'
Test-Path 'C:\NILS\outils-externes\node-v22.23.5-win-x64\node.exe'
```

5. **Relever l'empreinte de `node.exe`** après l'extraction (le script de reproduction la vérifie avant toute exécution, paramètre `-NodeSha256`) :

```powershell
(Get-FileHash -LiteralPath 'C:\NILS\outils-externes\node-v22.23.5-win-x64\node.exe' -Algorithm SHA256).Hash.ToLowerInvariant()
```

6. **À noter** (64 caractères) et **à donner à ZEUS** : l'empreinte de `node.exe`, avec « empreinte du zip identique » et l'état de la signature (vérifiée ou non vérifiée). Ces empreintes sont publiques et peuvent être recopiées. Si l'étape 2 donne « DIFFERENTE », donnez les deux valeurs et ne poursuivez pas.

## (b) Copie de l'entrée R3 v1.1 en quarantaine (lot I4-R3)

Une seule ligne : `R3_JEV_100_CAS_ENTREES_v1_1.json`, empreinte attendue `4a5d49ee5b0efb51e621eff5ed4dc0c7559c1e41b345d6815bc8100d73ddc9b7`. Source : copie de référence de JEV, `G:\Mon Drive\NILS SHARED\04_JEV\R3_CONDUCTEUR_C5`. Destination : `C:\NILS\quarantaine\LOT-I\I4-R3\`. Lanceur : `outils\copie_lot_I4_R3.ps1` (le lanceur `copie_lot_I.ps1` et les cinq lots existants ne sont pas touchés). La copie dans le dépôt (`engine\conducteur\CONDUCTEUR_28-11\R3_RESULTATS\entrees_reference\`) est faite plus tard par DEVOS, après contrôle et levée de RB-9 (SEC-NE-16 §1) ; elle n'est pas demandée ici.

Condition R2 de SECURITY (comme pour les interventions 1 et 2) : application Claude fermée pendant la copie, aucun `Start-Transcript` actif.

1. **Simulation** (ne copie rien) :

```powershell
& "C:\WINDOWS\System32\WindowsPowerShell\v1.0\powershell.exe" -NoProfile -ExecutionPolicy Bypass -File "C:\NILS\nils-engine\outils\copie_lot_I4_R3.ps1" -Simulation
```

2. **Réel**, seulement si la simulation indique « GLOBAL : aucun ecart » :

```powershell
& "C:\WINDOWS\System32\WindowsPowerShell\v1.0\powershell.exe" -NoProfile -ExecutionPolicy Bypass -File "C:\NILS\nils-engine\outils\copie_lot_I4_R3.ps1"
```

3. **À noter hors du W3** (ne pas recopier à ZEUS) : la ligne « I4-R3 : SHA-256 du manifeste source = … » affichée sous « A NOTER HORS DU W3 ». C'est l'empreinte du manifeste de copie du lot I4-R3, à conserver pour la comparaison ultérieure par ZEUS.
4. Recopier à ZEUS le bloc « RECAPITULATIF A RECOPIER A ZEUS » (et lui seul).

## (c) Exécution (réservé)

*Emplacement réservé. À compléter par ZEUS après l'avis de SECURITY (SEC-NE-16) et la décision de Kris sur EX-5. Tant que ce paragraphe est vide, l'exécution du script `outils\reproduire_conducteur_v04.ps1` n'est pas autorisée.*

<!-- (c) a completer par ZEUS -->
