# QUAL-REPRO-01 : qualification de la correction du script de reproduction (ALP-REPRO-Q1)

QUALYS, 30/11/2026, mandat ZEUS, GO 2. Correction locale ; la qualification du lot I n'est pas rouverte.

## Verdict : ACCEPTÉ

## Candidat
- Branche `lot-i/repro-fix`, HEAD `c80fad8e94b3df9445356e131d1150293bcbce95`, parent direct `1ed9f68`.
- `outils/reproduire_conducteur_v04.ps1` : SHA-256 `f07792727336ffd7c2f327dd16d3da7d6f5de593d76e7310af3bd447a4c0a7f6` (vérifiée ; elle est identique au blob `1b5503bb` de `c80fad8`). L'ancienne version `1ed9f68` a pour empreinte `3f078f51976eef4b…` (vérifiée). Le fichier est en ASCII pur.

## 1. Diff `git diff 1ed9f68 c80fad8` : conforme
Le diff porte sur un seul fichier (+11 -8). Il contient uniquement :
- `@($rr.Hits).Count` aux lignes 236, 238, 465 et 467 (mode `-Recompter` et `Controle-Ex3`) ;
- `@(Chercher-Ex8 ...)` aux lignes 492 et 521 (désignées 490 et 518 dans le mandat ; le décalage vient des lignes insérées) ;
- dans `$R`, les valeurs par défaut `non atteint` pour Ex3, Entrees, Assemblage, Tests, ExitTests et Ex7 ;
- le renseignement progressif : `$R.Ex3` à la ligne 476, `$R.Assemblage` à la ligne 490, `$R.Tests` à la ligne 519.

Le diff ne touche à rien d'autre : motifs et exceptions EX-3 v2, droits `--permission`, manifestes, chemins, `$CheminNodeHermes`, empreintes des entrées, `param()`.

## 2. Rejeu sans Node, sous `Set-StrictMode -Version 2.0` (PowerShell 5.1.26100)
- **Méthode :** `Chercher-Ex8`, `Afficher-Recap`, l'affectation de `$R` et les instructions des lignes 476 et 490 sont extraites du script par AST. Les fichiers de sortie sont synthétiques.
- **Résultat :** 16 PASS, 0 FAIL.
- **Appels comme dans le script :**

| Cas | Forme corrigée `@(Chercher-Ex8 ...)` | Forme ancienne (contre-preuve) |
|---|---|---|
| 0 motif | Count = 0 | PropertyNotFoundException |
| 0 motif, fichiers absents | Count = 0 | PropertyNotFoundException |
| 1 motif | Count = 1 | PropertyNotFoundException (chaîne scalaire) |
| 2 motifs | Count = 2 | Count = 2 |

  Avec la forme corrigée, les branches des lignes 493 et 494 et le `-join` sont corrects dans les quatre cas.
- **`@($rr.Hits).Count` :** correct pour 0, 1 et 2 éléments.
- **Récapitulatif après un arrêt simulé après l'assemblage :** il affiche « EX-3 : avant assemblage CONFORME (…) ; avant tests non atteint », « Assemblage : code de sortie 1 ; empreinte du candidat non atteinte », « Tests : non atteint | code de sortie=non atteint », « EX-7 : non atteint », ainsi que le motif et le statut. Le récapitulatif de l'état initial s'affiche aussi correctement.
- **Lectures sur un résultat de fonction qui pourrait être vide ou `$null` :** aucune autre lecture de `.Count` n'est concernée. `$ecartsEntrees`, `$st0`, `$hors`, `$horsGit`, `$noms`, `$nomsEnv` et les `@(...)` des lignes 528 et 529 sont des tableaux. `$avant` est une table de hachage, et une table vide est bien rendue (Count = 0). `-split` rend toujours un tableau.

## 3. `-Recompter C:\NILS\nils-engine` : CONFORME, code de sortie 0
- Sortie : 24 fichiers .js, 68 blocs, 16 occurrences sous exception, 0 occurrence non exemptée.
- Le nombre de 24 fichiers .js est recompté de façon indépendante par `find`.
- Témoins synthétiques :
  - arbre propre : CONFORME, code 0 ;
  - arbre avec `fetch` : ARRET, code 1 ;
  - périmètre vide : ARRET, code 1.

## Observations (n'empêchent pas l'acceptation, antérieures à la correction, hors périmètre)
- **Ligne 403 :** `($vOut | Select-Object -First 1).ToString()` lève une RuntimeException si Node n'écrit rien sur la sortie standard. Le `catch` l'intercepte : arrêt avec récapitulatif, mais un message générique.
- **Lignes 526 et 527 :** sous StrictMode, `$j.total` et `$j.resultats` lèvent une exception si le JSON de preuves n'a pas ces champs. L'erreur est interceptée, mais le récapitulatif affiche alors « fichier de preuves non lu » alors que le fichier a été lu.

Dans les deux cas l'arrêt est légitime, seul le libellé est imprécis. Une éventuelle reprise relève de ZEUS.

## Intégrité
- Empreintes avant et après identiques :
  - script `f0779272…` ;
  - les 4 entrées : `792622d8…`, `daf83f8b…`, `4a5d49ee…`, `07d9bc7c…` ;
  - empreinte de l'index `engine/conducteur` + `outils` : `cb158ab1…` ;
  - HEAD et branche inchangés.
- **Écart :** `preparation/LOT-I/SEC-NE-16_execution_conducteur.md` est modifié dans la copie de travail. Il l'était déjà à mon premier relevé et était absent de l'instantané initial. Ce n'est pas de mon fait, le fichier est hors candidat et je ne l'ai pas lu. Il est probablement dû au travail de SECURITY en parallèle ; à confirmer par ZEUS.

## Non exécuté
- L'exécution réelle avec Node : interdite par le mandat. Le comportement de bout en bout reste donc à confirmer par la prochaine exécution de Kris.
- Le mode `-ReleverNode`.

## Reproduction
- Scripts et données dans le scratchpad de session (`...\scratchpad\q1_tests.ps1`, `donnees\`, `synth_*`).
- Commande : `powershell.exe -NoProfile -ExecutionPolicy Bypass -File <scratchpad>\q1_tests.ps1 -Script C:\NILS\nils-engine\outils\reproduire_conducteur_v04.ps1 -Work <scratchpad>\donnees`

## Indépendance
La séparation est fonctionnelle : même compte Windows que DEVOS, aucune isolation technique.
