# Intervention de Kris n° 3 : préparation de la reproduction locale du conducteur v0.4

Préparée par DEVOS (mission ALP-I4-EXEC-PREP, D-062) le 30/11/2026 ; révisée selon SEC-NE-16 (mission ALP-I4-EXEC-PREP-2), puis adaptée au Node existant de Kris (D-064, mission ALP-I4-EXEC-PREP-4). À exécuter par Kris, **hors de Claude**, dans une fenêtre PowerShell ordinaire. L'étape (a) lance seulement `node --version` (par le script, mode `-ReleverNode`), aucun code du conducteur. L'étape (c) est réservée : elle n'est **pas autorisée** tant que ZEUS ne l'a pas complétée après l'avis de SECURITY.

Rien n'est téléchargé ni installé et rien n'est ajouté au `PATH`. Rien n'est supprimé. Le seul fichier lu dans le dossier de Hermes est le binaire `node.exe` (empreinte et exécution), conformément à D-064.

## (a) Relever l'empreinte et la version du Node existant

Binaire retenu par D-064 : Node.js `v22.22.3`, `C:\Users\KT Server\AppData\Local\hermes\node\node.exe`. Le script de reproduction accepte ce chemin exact et lui seul dans un dossier `hermes` ; il accepte aussi une copie du binaire hors de ce dossier (par exemple `C:\NILS\outils-externes\node-v22.22.3\node.exe`, si Kris choisit cette seconde voie : même relevé, avec le chemin de la copie).

Lancer le mode de relevé (il calcule l'empreinte SHA-256 du binaire, lance `node --version`, affiche chemin, empreinte et version, et s'arrête ; il ne clone rien et ne lit aucun autre fichier) :

```powershell
& "C:\WINDOWS\System32\WindowsPowerShell\v1.0\powershell.exe" -NoProfile -ExecutionPolicy Bypass -File "C:\NILS\nils-engine\outils\reproduire_conducteur_v04.ps1" -ReleverNode -Node 'C:\Users\KT Server\AppData\Local\hermes\node\node.exe'
```

**À donner à ZEUS** (64 caractères, public, peut être recopié) : l'empreinte SHA-256 et la version affichées. Si la version n'est pas `v22.22.3`, ne poursuivez pas et prévenez ZEUS. Cette empreinte sera passée à l'exécution par `-NodeSha256`.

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
