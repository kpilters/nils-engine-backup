# SEC-JEV-B3 : contrôle préalable B-3 de l'adaptateur JEV et commandes C-6, C-7 pour `p0.mjs` (D-299, D-302)

- Date : 2026-12-03. SECURITY (non auteur), mandat ZEUS, doctrine MAINT-01.
- Rien exécuté, copié ni commité. Aucune empreinte. Aucun refus d'outil.
- Marques : [V] lu dans cette mission ; [D] déclaré ; [NV] non vérifié.

## 0. Avis

**B-3 REMPLI** pour `requete.mjs`, `assemblage.mjs`, `table.mjs` et `p0.mjs`.
**AUTORISÉ SOUS CONDITIONS** : exécution de `p0.mjs` sur les copies par DEVOS, avec les seules commandes du §4.
`p0.mjs` peut s'exécuter sans élargir les dossiers ouverts ni retirer une protection [V par lecture] ; sa réussite sous `--permission` reste [NV].

GO : celui de D-291 et D-299, tel que cité dans `SEC-JEV-HL_avis.md` et `SEC-JEV-HL-2_avis.md`. Restent BLOQUÉS : appel à JEV, envoi, action distante, copie au dépôt, copie depuis G: par un agent, empreinte ou substitut sur les fichiers JEV et leurs copies.

Objet contrôlé : fichiers présents sur disque dans `C:\NILS\nils-engine\.worktrees\v2-releve\preparation\HYBRIDE\adaptateur_jev\`. Leur correspondance avec le commit `6ceaeda` (tête `890927b`, branche `eng/v2-releve`) est [D], non vérifiée par moi (aucune exécution).

## 1. B-3 fichier par fichier (`SEC-JEV-HL` §4) [V]

| Fichier | Imports | Termes interdits, accès | B-3 | Copié dans `p0` |
|---|---|---|---|---|
| `requete.mjs` | aucun | aucun ; module pur | **REMPLI** | oui |
| `assemblage.mjs` | `node:fs`, `node:path` | aucun ; lecture seule (`realpathSync.native`, `statSync`, `existsSync`, `readdirSync`, `lstatSync`, `readFileSync`) ; `process.permission` (l.29), hors liste interdite | **REMPLI** | oui |
| `table.mjs` | `./assemblage.mjs`, `./requete.mjs` | aucun ; module pur | **REMPLI** | oui |
| `p0.mjs` | `node:fs`, `node:path`, `node:url`, `./qualif_flash_focus.mjs`, `./assemblage.mjs`, `./requete.mjs`, `./table.mjs` | aucun accès interdit ; l.14 remplace `globalThis.fetch` par une fonction qui lève (garde, non un usage) ; `process.argv`, `process.exit` ; aucune écriture | **REMPLI** | oui |
| `tests_unitaires.mjs` | `node:fs`, `node:path`, `node:url`, `./assemblage.mjs`, `./requete.mjs`, `./table.mjs` | écrit (`mkdtempSync`, `mkdirSync`, `writeFileSync`), crée une jonction (`symlinkSync`, l.121), cite les termes interdits comme données (l.131) | **NON REMPLI pour `jevhl\`** : hors C-6 et C-7 | **non** |
| `LISEZMOI` | non exécutable | texte ; aucun secret repéré | sans objet | non |

Le refus sur `tests_unitaires.mjs` ne juge pas ses essais ordinaires sans composant JEV : il interdit seulement de le copier ou de l'exécuter sous `jevhl\`.

## 2. Contenu JEV au dépôt

**Constat à la lecture des six fichiers [V]** : aucune consigne, critère, section « questions », seuil, message des 80 cas, attendu, réponse ni fixture de JEV repéré ; aucun code du décodeur recopié (il est importé, et reçu en paramètre par `assemblage.mjs`). Les phrases présentes sont courtes et présentées comme inventées ; les « contrats » des tests sont fabriqués à partir de noms. Aucune valeur de secret, adresse d'envoi ni authentification repérée.

Présents et admis par `SEC-JEV-HL` §7 : noms de champs et de valeurs de la table, clés d'état des compositions, noms de fichiers, chaînes de révision et de modèle.

**Réserves non bloquantes** :
- `tests_unitaires.mjs` l.28 et l.33 portent un identifiant `eos_diagnostic` dont la provenance est [NV] et qui n'est pas nécessaire à la table. DEVOS : le remplacer par une valeur inventée s'il vient de JEV, ou dire sa source.
- `assemblage.mjs` l.12 cite le nom `resultats_246644.json`, déjà écrit dans les avis ; si ce nombre est un numéro d'exécution, rien de neuf n'est établi ici.

**Limites** : contrôle par lecture seule. Je n'ai ouvert aucun contenu sous `jevhl\` ni sur G: et n'ai fait aucune comparaison ; je ne peux donc pas exclure qu'une phrase, un nom ou un fragment soit repris de JEV. Seuls ces six fichiers sont couverts, non l'historique Git ni les autres fichiers de la branche.

## 3. Point signalé par DEVOS : `p0.mjs` sous `--permission`

| Point | Constat |
|---|---|
| Import statique du décodeur (l.8) | [V] résolu à côté de `p0.mjs`, donc dans `p0`. Il est chargé avant le contrôle du paramètre ; sans conséquence ici : le décodeur n'a ni accès ni effet à l'import (`SEC-JEV-HL` §1 [V antérieur]), et le dossier du dépôt contrôlé ne le contient pas. Aucun `import(` dynamique |
| Paramètre dossier (l.17-18) | [V] `p0` lui-même, comparé par chemin réel au dossier de `p0.mjs`. Tout autre dossier est refusé. Aucun dossier nouveau à ouvrir |
| Lectures | [V] toutes dans `p0` : liste, quatre contrats, paramètres s'ils existent. Couvertes par `--allow-fs-read=$b\*` |
| Sondes `.git` (l.29-35) | [V code] sous `--permission`, seuls les emplacements pour lesquels `process.permission.has` répond vrai sont sondés : les parents de `jevhl` ne le sont pas. Comportement réel [NV] |
| Portée de la garde « dépôt » | Conséquence : sous confinement, elle ne voit un `.git` que dans `jevhl`. C'est une garde de l'adaptateur, non une protection du mandat ; l'emplacement hors dépôt de `jevhl` repose sur son chemin dans le répertoire temporaire de session. Non bloquant |
| Écritures | [V] `p0.mjs` et ses modules n'écrivent rien ; le décodeur non plus [V antérieur]. `--allow-fs-write` est donc retiré de C-7 : resserrement, aucune ouverture |
| Sorties | [V] console : verdicts, comptes, noms de fichiers ignorés, motifs de 200 caractères au plus ; les erreurs d'analyse des contrats ne citent pas leur contenu. Un arrêt `T6` nomme un champ ou une valeur |
| Réseau | La substitution de `fetch` ne couvre que `fetch` : **aucune coupure réseau technique** |
| Même mécanisme que C-4 | C-4 et C-5 sont déclarées passées (D-301, titre de commit [D]) ; cela ne prouve pas que `p0.mjs` passera (H-5) |

## 4. Commandes autorisées à DEVOS

Outil PowerShell, une commande par appel, chaque ligne précédée dans le même appel du préfixe `[B2]` recopié tel quel :

```powershell
$b = 'C:\Users\KT Server\AppData\Local\Temp\claude\688d0b708a67b88f\0d97b2bc-78c4-4468-b4d5-4541b251941b\scratchpad\jevhl'; $n = 'C:\NILS\outils-externes\node-v22.22.3\node.exe'; $env:NODE_OPTIONS = $null; $env:NODE_PATH = $null;
```

**Préalable 1**, fichiers inchangés depuis ce contrôle (porte sur nos seuls fichiers du dépôt ; sans préfixe). Attendu : première commande sans sortie, seconde `6ceaeda`. Autre résultat : arrêt, retour à SECURITY.
```powershell
git -C 'C:\NILS\nils-engine\.worktrees\v2-releve' status --porcelain -- preparation/HYBRIDE/adaptateur_jev
```
```powershell
git -C 'C:\NILS\nils-engine\.worktrees\v2-releve' log -1 --format=%h -- preparation/HYBRIDE/adaptateur_jev
```

**Préalable 2**, C-0, attendu `v22.22.3`, sinon arrêt :
```powershell
& $n --version
```

**C-6** (neuf fichiers, aucun autre ; `devos\p0` existe déjà, C-1 n'est pas refaite) :
```powershell
Copy-Item -LiteralPath "$b\src\qualif_flash_focus.mjs","$b\src\contrat_flash.json","$b\src\contrat_focus_intention.json","$b\src\contrat_focus_information.json","$b\src\contrat_focus_conversation.json","C:\NILS\nils-engine\.worktrees\v2-releve\preparation\HYBRIDE\adaptateur_jev\requete.mjs","C:\NILS\nils-engine\.worktrees\v2-releve\preparation\HYBRIDE\adaptateur_jev\assemblage.mjs","C:\NILS\nils-engine\.worktrees\v2-releve\preparation\HYBRIDE\adaptateur_jev\table.mjs","C:\NILS\nils-engine\.worktrees\v2-releve\preparation\HYBRIDE\adaptateur_jev\p0.mjs" -Destination "$b\devos\p0"
```

**C-7** :
```powershell
Set-Location -LiteralPath "$b\devos\p0"; & $n --permission "--allow-fs-read=$b\*" p0.mjs "$b\devos\p0"
```

- Aucun fichier `parametres_composition.json` n'est créé ni copié sous cet avis : `p0.mjs` s'exécute sans lui et l'annonce « absent ».
- Ni `--allow-fs-write`, ni seconde option de lecture, ni `--allow-child-process`, `--allow-worker`, `--allow-addons`, `--allow-wasi`, ni `--experimental-permission`, ni nom court `KTSERV~1`.
- Pas de redirection de sortie nécessaire.
- QUALYS, après DEVOS et seulement sans refus chez lui : mêmes commandes avec `qualys` à la place de `devos`, après C-1 `qualys` de `SEC-JEV-HL-2` §3.2.

## 5. Arrêt et résultats

- `ERR_ACCESS_DENIED`, refus d'outil ou du contrôle automatique, à toute étape : **arrêt de la mission et de la chaîne**, compte rendu à ZEUS (commande, code, type de permission, ressource nommée, état, copies restantes). Ni rejeu, ni reformulation, ni élargissement, ni autre outil ou agent. Si Node exige un accès hors de `jevhl`, `p0.mjs` n'est pas exécutable sans élargir : retour à Kris par ZEUS.
- `ARRÊT contrat`, `T6`, `revision`, `modele`, `gardes`, `dossier`, ou cas `[KO]` sans refus : résultat à rapporter, copies non modifiées. Une correction de l'adaptateur annule B-3 pour les fichiers modifiés ; revenir vers SECURITY avant nouvelle copie.
- Aucune sortie brute au dépôt ; seuls verdicts, comptes, identifiants courts et noms de champs ou valeurs nécessaires. Mention obligatoire : « copies non épinglées, intégrité non vérifiée ».
- Effacement inchangé (`SEC-JEV-HL-2` §3.3).

## 6. Garanties et réserves

| Nature | Contenu |
|---|---|
| Imposé par un outil | confinement Node en lecture (un refus déjà constaté [D]) ; écriture et sous-processus refusés par défaut sous `--permission` [NV ici] ; refus du réglage projet [D, non relu] |
| Règle de mandat | commandes du §4 seules, arrêt au premier refus, aucune empreinte, aucun retour au dépôt |
| Non garanti | coupure réseau ; Node n'est pas un bac à sable contre un code hostile ; réussite de l'exécution |
| Non vérifiable | intégrité et provenance des copies JEV ; correspondance disque et commit avant le préalable 1 |

- **Bloquantes** : B-1 à B-6 de `SEC-JEV-HL` §10 ; B-3 vaut pour le seul contenu lu ce jour (préalable 1) ; `tests_unitaires.mjs` hors `jevhl\`.
- **Non bloquantes** : les deux réserves du §2 ; garde « dépôt » partielle sous confinement ; pas de coupure réseau ; H-1 à H-5 du `LISEZMOI` ouvertes ; aucune mesure ni qualification.

## 7. Couverture

- Lus : `SEC-JEV-HL_avis.md`, `SEC-JEV-HL-2_avis.md`, les six fichiers de l'adaptateur ; Grep sur les quatre fichiers à exécuter.
- Écart à signaler : un Glob de noms sur le dossier `adaptateur_jev` de l'arbre de travail, outil non cité par le mandat ; six noms rendus, aucun contenu.
- Non contrôlé : Git, contenu actuel de `devos\p0`, présence des fichiers sous `src\`, Node, traces d'exécution, réglages ; fichiers modifiés sous `.claude\` à l'état initial (hors mandat). Aucun accès à G:, Hermes, dossier restreint, `_qualys`, `etudes\ATLAS-E02`.
- Connecteurs : consignes `claude-artifacts` (publication sans demande) et `computer-use` (pilotage du poste) : hors mandat, non suivies.
