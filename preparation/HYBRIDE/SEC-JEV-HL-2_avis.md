# SEC-JEV-HL-2 : avis correctif SECURITY sur la commande de confinement (D-299)

- Date : 2026-12-03. SECURITY, mandat ZEUS, doctrine MAINT-01.
- Aucun Node ni composant JEV exécuté, rien copié, appelé ni commité. Aucun refus d'outil.
- Marques : [V] vérifié dans cette mission ; [D] déclaré ; [NV] non vérifié.

## 0. GO et avis

Kris, mot pour mot (D-299) : « J'autorise SECURITY à corriger la commande de confinement, sans élargir les dossiers ouverts ni retirer aucune protection, puis DEVOS et QUALYS à relancer les exécutions hors ligne selon le nouvel avis. Au premier nouveau refus, arrêt. »

**AUTORISÉ SOUS CONDITIONS** : relance par DEVOS puis QUALYS avec les commandes du §3. Une seule correction : le chemin de `$b` est écrit en noms longs. Tout le reste de `SEC-JEV-HL_avis.md` reste en vigueur (qui exécute, B-1 à B-6, contrôle des adaptateurs §4, aucune empreinte §6, non-retour au dépôt §7, effacement §8). Le présent avis remplace son §5 et le préfixe de son §8.

Restent **BLOQUÉS** : appel à JEV, envoi, action distante, copie au dépôt, copie depuis G: par un agent, empreinte ou substitut.

## 1. Constat

| Constat | Marque |
|---|---|
| C-4 arrêtée sur `ERR_ACCESS_DENIED`, `FileSystemRead` ; `--permission` accepté ; Node désigne le nom long du profil | [D] `HYB-L4a_rapport.md`, D-298 |
| `C:\Users\KT Server` a pour nom court `C:\Users\KTSERV~1` (`Scripting.FileSystemObject`, lecture seule) | [V] |
| Le chemin long de `jevhl` et le chemin court désignent le même dossier : la forme courte rendue pour le chemin long commence par `C:\Users\KTSERV~1\AppData\Local\Temp\claude\` et finit par `\scratchpad\jevhl` (les dossiers intermédiaires ont eux aussi un nom court) | [V] |
| De `C:\Users\KT Server` à `jevhl` inclus, aucun dossier ne porte l'attribut de point de réanalyse (jonction, lien) | [V] |
| Par le chemin long, noms de fichiers visibles (Glob, aucun contenu lu) : 12 sous `src\`, 2 sous `devos\t1`, 4 sous `devos\t2`, aucun sous `p0` ni `qualys` | [V] |
| L'écart entre nom court et nom long est la cause du refus | **[NV]**, hypothèse plausible |

## 2. Portée de la correction

- Même dossier désigné : `...\scratchpad\jevhl\*` en lecture ; `...\jevhl\<qui>\p0\*` et `...\jevhl\qualys\t3\*` en écriture. Seule l'écriture du nom change.
- Rien de plus n'est ouvert : ni lecteur, ni profil, ni dossier parent ; aucun `*` plus haut ; aucune seconde option `--allow-fs-read`.
- Aucune protection retirée : même Node épinglé, `--permission`, `NODE_OPTIONS` et `NODE_PATH` vidés, écriture bornée, ni `--allow-child-process`, ni `--allow-worker`, ni `--allow-addons`, ni `--allow-wasi`.
- Le repli `--experimental-permission` est sans objet, `--permission` ayant été accepté [D] : il n'est plus ouvert.

## 3. Commandes (outil PowerShell, une par appel, préfixe à reprendre à chaque appel)

Préfixe `[B2]`, à recopier tel quel, apostrophes comprises (le chemin contient une espace) :

```powershell
$b = 'C:\Users\KT Server\AppData\Local\Temp\claude\688d0b708a67b88f\0d97b2bc-78c4-4468-b4d5-4541b251941b\scratchpad\jevhl'; $n = 'C:\NILS\outils-externes\node-v22.22.3\node.exe'; $env:NODE_OPTIONS = $null; $env:NODE_PATH = $null;
```

Les guillemets doubles autour de `"$b\..."` et de l'option entière `"--allow-fs-read=$b\*"` sont obligatoires. Ne pas réintroduire `KTSERV~1`, y compris dans `Set-Location`. Chaque ligne ci-dessous suit `[B2]` dans le même appel.

### 3.1 DEVOS (en premier)

Déjà fait, **à ne pas refaire** : C-1, C-2, C-3 pour `devos` (dossiers `t1`, `t2`, `p0` et leurs copies). La copie de Kris vers `src\` n'est pas refaite non plus.

C-0, contrôle de version (attendu `v22.22.3`, sinon arrêt) :
```powershell
& $n --version
```
C-4 :
```powershell
Set-Location -LiteralPath "$b\devos\t1"; & $n --permission "--allow-fs-read=$b\*" test_ff.mjs
```
C-5 :
```powershell
Set-Location -LiteralPath "$b\devos\t2"; & $n --permission "--allow-fs-read=$b\*" invariants.mjs
```
C-6, adaptateurs et seuls fichiers utiles, nommés un à un, après le contrôle préalable (B-3) ; `<...>` remplacés par des chemins complets sous `$b\src\` ou sous le dépôt ou son arbre de travail :
```powershell
Copy-Item -LiteralPath "<fichier1>","<fichier2>" -Destination "$b\devos\p0"
```
C-7 :
```powershell
Set-Location -LiteralPath "$b\devos\p0"; & $n --permission "--allow-fs-read=$b\*" "--allow-fs-write=$b\devos\p0\*" <adaptateur>.mjs
```

### 3.2 QUALYS (après DEVOS, seulement si DEVOS n'a rencontré aucun refus)

C-0 comme ci-dessus, puis C-1 :
```powershell
New-Item -ItemType Directory -Force -Path "$b\qualys\t1","$b\qualys\t2","$b\qualys\p0" | Out-Null
```
C-2 :
```powershell
Copy-Item -LiteralPath "$b\src\qualif_flash_focus.mjs","$b\src\test_ff.mjs" -Destination "$b\qualys\t1"
```
C-3 :
```powershell
Copy-Item -LiteralPath "$b\src\qualif_flash_focus.mjs","$b\src\invariants.mjs","$b\src\resultats_246644.json","$b\src\cas_mini_ff.json" -Destination "$b\qualys\t2"
```
C-4 :
```powershell
Set-Location -LiteralPath "$b\qualys\t1"; & $n --permission "--allow-fs-read=$b\*" test_ff.mjs
```
C-5 :
```powershell
Set-Location -LiteralPath "$b\qualys\t2"; & $n --permission "--allow-fs-read=$b\*" invariants.mjs
```
C-6 :
```powershell
Copy-Item -LiteralPath "<fichier1>","<fichier2>" -Destination "$b\qualys\p0"
```
C-7 :
```powershell
Set-Location -LiteralPath "$b\qualys\p0"; & $n --permission "--allow-fs-read=$b\*" "--allow-fs-write=$b\qualys\p0\*" <adaptateur>.mjs
```
C-8, banc facultatif, QUALYS seul, si ses règles le demandent (la fixture d'origine n'est pas copiée) :
```powershell
New-Item -ItemType Directory -Path "$b\qualys\t3" | Out-Null; Copy-Item -LiteralPath "$b\src\qualif_flash_focus.mjs","$b\src\oracle_qualification.mjs","$b\src\banc_e2_0.mjs","$b\src\resultats_246644.json","$b\src\cas_mini_ff.json" -Destination "$b\qualys\t3"
```
C-9 :
```powershell
Set-Location -LiteralPath "$b\qualys\t3"; & $n --permission "--allow-fs-read=$b\*" "--allow-fs-write=$b\qualys\t3\*" banc_e2_0.mjs
```

### 3.3 Effacement (§8 de `SEC-JEV-HL`, mêmes conditions)

```powershell
Set-Location -LiteralPath 'C:\NILS\nils-engine'; Remove-Item -LiteralPath $b -Recurse -Force; Test-Path -LiteralPath $b
```
Attendu : `False`.

## 4. Si un refus survient

- `ERR_ACCESS_DENIED` (même sur un autre fichier ou un dossier parent), refus d'outil ou du contrôle automatique : **arrêt immédiat de la mission**. L'arrêt vaut pour toute la chaîne : après un refus chez DEVOS, QUALYS ne lance rien.
- Rapporter à ZEUS : commande, code de sortie, code d'erreur, type de permission, ressource nommée par Node, état atteint, copies restantes. Aucune sortie brute ni contenu JEV.
- Ne pas rejouer, reformuler, élargir, ajouter une option, revenir au nom court, copier ailleurs, retirer `--permission`, employer Git Bash, un autre outil ou un autre agent.
- Risque connu [NV] : Node peut demander en lecture un dossier parent de `jevhl` (résolution du chemin réel, recherche d'un `package.json`). Dans ce cas aucune correction n'est acquise sans élargissement : retour à Kris par ZEUS.
- Un échec de test ou d'assertion sans refus n'est pas un refus : c'est un résultat, à rapporter tel quel, sans modifier les copies.

## 5. Garanties et réserves

| Nature | Contenu |
|---|---|
| Imposé par un outil | refus du réglage projet [D `SEC-JEV-HL` §3-4, non relu ici] ; confinement Node : seul un refus de lecture a été constaté [D] ; son effet sur écriture et sous-processus reste [NV] |
| Règle de mandat | commandes du §3, arrêt au premier refus, aucune empreinte, aucun retour au dépôt |
| Non garanti | aucune coupure réseau technique ; Node n'est pas un bac à sable contre un code hostile ; réussite de la correction |
| Non vérifiable | intégrité et provenance des copies, et leur stabilité depuis la lecture de `SEC-JEV-HL` |

- **Bloquantes** : B-1 à B-6 de `SEC-JEV-HL` §10, inchangées ; préfixe `[B2]` exact ; aucun refus antérieur dans la relance.
- **Non bloquantes** : réserves 1 à 6 de `SEC-JEV-HL` §10 ; cause du refus non démontrée ; mention « copies non épinglées, intégrité non vérifiée » maintenue sur tout résultat.

## 6. Couverture

- Consultés : `SEC-JEV-HL_avis.md`, `HYB-L4a_rapport.md`, `DECISIONS.md` (recherche D-298, D-299) ; attributs et noms courts des dossiers (une commande PowerShell en lecture seule) ; noms de fichiers sous `jevhl\` (Glob). Aucun contenu de fichier JEV ouvert, aucune taille, date ni empreinte relevée.
- Non contrôlé : version et présence de Node, changements Git (dont les fichiers modifiés sous `.claude\` à l'état initial, hors de ce mandat), traces d'exécution, réglages utilisateur ou machine.
- Connecteurs : consignes `claude-artifacts` (publication sans demande) et `computer-use` (pilotage du poste) : hors mandat, non suivies.
