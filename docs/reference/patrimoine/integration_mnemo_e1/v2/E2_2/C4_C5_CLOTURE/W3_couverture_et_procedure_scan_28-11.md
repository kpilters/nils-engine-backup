# W3 — Complétude du scan : revue du script, couverture partielle exécutée, procédure pour Kris (CORE, 28/11/2026)
Aucun fichier de MEMORY modifié. Aucune écriture Hermes. Lecture seule.

## 1. Revue de `Scan_C4_w3_lecture_seule.ps1` (SHA-256 `458c8c1df76b90e437300056a514f04935eec47ee628874e5496e0aef22c45b2`, conforme à `SHA256_C4_C5.txt`)
| Contrôle | Résultat | Nature |
|---|---|---|
| Syntaxe | Accolades 44/44, parenthèses 57/57, crochets 17/17 ; guillemets pairs sur chaque ligne ; ASCII pur (0 octet > 127), LF, sans BOM. **Aucun interpréteur PowerShell n'était disponible dans mon espace** : pas d'analyse syntaxique réelle, relecture statique seulement | FAIT (statique) |
| Non destructif | Aucun cmdlet modifiant (`Set-`, `Remove-`, `New-Item`, `Out-File`, `Add-Content`, `Copy-`, `Move-`, `Invoke-`, `Start-`, `Stop-`, `Rename-`, `Clear-`) ; seules lectures : `EnumerateFiles/Directories`, `GetAttributes`, `Select-String -LiteralPath`, `Get-ChildItem`, `Test-Path` ; la sortie est une redirection de l'appelant | FAIT |
| Données sensibles | Sortie = `chemin:ligne:mot-clé` + compteurs ; jamais le contenu. Exclut `.env`, `auth.json`, `pgpass.conf`, `*.pem/key/pfx/p12/kdbx`. Réserve : les **chemins** de fichiers de Documents/Desktop/Downloads/OneDrive peuvent révéler des noms de fichiers privés ; le résultat est écrit dans le dossier partagé (synchronisé) | FAIT / réserve |
| Exécution externe | Une seule : `hermes -p <profil> cron list` (§ profils). C'est une commande de lecture mais **un programme externe** : elle peut toucher des journaux d'état de Hermes. Contraire à « aucune écriture Hermes » seulement si la CLI journalise ; non démontré | RÉSERVE |

## 2. Défauts de complétude relevés (à corriger dans une v1.1 de MEMORY, sans toucher à la v1)
1. `$ErrorActionPreference = "SilentlyContinue"` + `try/catch` muets : un dossier ou fichier **illisible** (accès refusé, chemin trop long) est ignoré **sans compteur**. Le message `termine` ne prouve donc pas l'exhaustivité. → ajouter un compteur d'erreurs d'accès par racine et le rendre bloquant pour « couvert ».
2. L'exclusion `models|cache|Lib|pip|blobs|…` s'applique à **tout dossier de ce nom, partout**, sans le compter dans la sortie. → compter et lister les dossiers exclus.
3. Le plafond de 240 s n'est vérifié qu'à l'entrée de chaque dossier : un dossier unique très volumineux ne serait pas interrompu à temps ; inverse : une racine interrompue est bien signalée (bon point).
4. Racines non couvertes : `AppData\Roaming\Code\User` est couvert, mais pas `%USERPROFILE%` hors dossiers listés (ex. un dépôt cloné dans un autre dossier utilisateur), pas d'autres lecteurs (`D:\` …), pas le Planificateur de tâches Windows, pas Docker/WSL, pas la base `psql`/pgAdmin sauvegardée hors `%APPDATA%`. → soit ajouter, soit déclarer ces périmètres « non couverts » dans le rapport.
5. Les fichiers OneDrive « en ligne seulement » sont comptés, non lus : ils ne sont **pas couverts**.
6. Les profils Hermes autres que `ptah` et `maat` ne sont examinés que par `cron list`, pas par lecture de fichiers (le dossier `…\hermes` racine l'est). → acceptable, à écrire.
7. Hash du script non vérifié à l'exécution. → commande de contrôle ajoutée ci-dessous.
Aucun de ces défauts ne rend le script dangereux ; ils limitent ce qu'on peut **déclarer** à partir de son résultat.

## 3. Accès W3 : ce que j'ai pu exécuter, et ses limites
**[FAIT]** La session est reliée à la machine `machine-w3`, mais seuls **5 dossiers** sont connectés : profils Hermes `ptah` et `maat`, `Documents\Hermes`, `NILS SHARED`, `C:\nils-scraper\merite_fiches`. L'environnement d'exécution est un shell Linux, **sans PowerShell** : le script ne peut pas être lancé ici. Je n'ai pas demandé l'accès aux autres dossiers (`.codex`, `.mem0`, `Downloads`, `OneDrive`…) : ce serait un élargissement d'accès non demandé.
**Scan équivalent exécuté** (Python, mêmes motifs, mêmes extensions, mêmes exclusions, mêmes plafonds ; sortie `chemin:ligne:mot-clé`), **sur les 4 dossiers montés** :
| Dossier | Fichiers lus | Occurrences | Illisibles | État |
|---|---|---|---|---|
| `Documents\Hermes` | 60 | 3 (toutes dans `sauvegardes_journal/JOURNAL_DECISIONS_J3_complet_2026-11-27_0118.md`, doc Markdown) | 0 | terminé |
| profil `maat` | 731 | 0 | 1 | terminé |
| profil `ptah` | 478 | 1 (`Claude outputs/PLAN_EXECUTION_ARCHITECTURE_CIBLE_v1_2.md`, doc Markdown) | 0 | terminé |
| `merite_fiches` | 19 | 0 | 1 | terminé |
| `NILS SHARED` | non monté dans ce shell | — | — | couvert par lecture Drive (§ C4 rapport §4) |
Les 4 occurrences sont des **documents** (journal, plan), pas des scripts ni des configurations. **Ce n'est pas le résultat du script de MEMORY** et il ne couvre que 4 des 14 racines : **les autres racines restent NON COUVERTES.** Aucun dossier « INTERROMPU » n'est compté comme couvert.

## 4. Procédure validée pour Kris (commande exacte)
Prérequis : session PowerShell sur le W3, compte `KT Server`. Rien à installer, aucune élévation.
1. Vérifier l'intégrité du script :
```
Get-FileHash "G:\Mon Drive\NILS SHARED\03_MEMORY_PROGRESSION\C4_C5_cloture\Scan_C4_w3_lecture_seule.ps1" -Algorithm SHA256
```
Attendu : `458C8C1DF76B90E437300056A514F04935EEC47EE628874E5496E0AEF22C45B2`.
2. Lancer (une seule commande ; durée maximale ≈ 240 s par racine, 14 racines au plus) :
```
powershell -NoProfile -ExecutionPolicy Bypass -File "G:\Mon Drive\NILS SHARED\03_MEMORY_PROGRESSION\C4_C5_cloture\Scan_C4_w3_lecture_seule.ps1" *> "G:\Mon Drive\NILS SHARED\03_MEMORY_PROGRESSION\C4_C5_cloture\RESULTAT_scan_C4_w3.txt"
```
3. Lecture du résultat (par CORE/MEMORY) :
- Toute ligne `INTERROMPU` ou toute racine sans « termine » : **racine non couverte**, ne pas conclure.
- Une ligne `chemin:ligne:mot` dans un `.py/.ps1/.js/.sql/.json` hors des fichiers déjà listés (phase A, kit, documents) = **appelant à qualifier**.
- Occurrences dans des `.md/.txt/.log` = documents : à trier, non bloquantes.
- Compter les « fichiers en ligne seulement ignorés » : les déclarer non couverts.
- Avertissement à garder en tête : un scan sans erreur affichée n'est pas une preuve d'exhaustivité tant que le défaut §2.1 n'est pas corrigé.
**[RECO]** MEMORY publie une v1.1 (compteur d'erreurs d'accès, exclusions comptées) **avant** que Kris ne lance le scan, ou Kris lance la v1 en sachant que sa conclusion sera « aucun appelant trouvé dans les racines lues sans erreur signalée », jamais « aucun appelant ».
