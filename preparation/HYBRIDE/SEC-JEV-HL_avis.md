# SEC-JEV-HL : avis SECURITY préalable à l'exécution hors ligne des composants JEV (D-291)

- Date : 2026-12-03. SECURITY, mandat ZEUS, doctrine MAINT-01.
- Rien exécuté, copié, appelé ni commité. Outils : Read et Write, aucun refus.
- Marques : [V] lu dans cette mission ; [D] déclaré ; [NV] non vérifié.

## 0. GO et avis

GO de Kris (cité par le mandat) : « GO ENGINE/JEV étape 0, 0 USD : développement local de la version de comparaison avec relevé de situation ; après avis SECURITY, exécution hors ligne et sans réseau des composants JEV et de nos adaptateurs sur copies temporaires hors dépôt ; nouvelle version des règles de mesure par QUALYS, cas et attendus inchangés. Aucun appel payant, aucune copie au dépôt, aucune action distante. »

Refus acquis (D-276, D-281) [D mandat] : aucun calcul d'empreinte sur les fichiers JEV de G:, ni sur leurs copies.

| Objet | Avis |
|---|---|
| Développement local des adaptateurs, essais sur lectures inventées par nous | **AUTORISÉ** |
| Exécution de `test_ff.mjs` et `invariants.mjs` sur copies | **AUTORISÉ SOUS CONDITIONS** (§4, §5) |
| Exécution de nos adaptateurs sur les copies (décodeur, contrats, 80 réponses, fixtures) | **AUTORISÉ SOUS CONDITIONS** |
| Exécution de `banc_e2_0.mjs` | **AUTORISÉ SOUS CONDITIONS**, facultative, par QUALYS seul, dans un répertoire jetable (§5) |
| Copie depuis G: par Kris | voie retenue (§3) |
| Copie depuis G: par un agent au moyen d'une commande, d'un script ou d'un programme | **BLOQUÉ** |
| Tout calcul d'empreinte ou substitut d'intégrité sur ces fichiers | **BLOQUÉ** |
| Appel à JEV, envoi, action distante, copie au dépôt | **BLOQUÉ** (hors GO) |

D-291 remplace, pour les seules copies temporaires et l'exécution hors ligne, l'interdit de D-284 et l'avis `SEC-JEV-PASS-4` (lecture seule).

## 1. Composants établis par lecture [V]

Dossier P : `12_JEV_PASSATION_FACTORY\v1_0\composants_reutilisables\`.

| Fichier | Imports | Lit | Écrit | Réseau, environnement, sous-processus |
|---|---|---|---|---|
| P `qualif_flash_focus.mjs` | aucun | rien | rien | aucun |
| P `oracle_qualification.mjs` | aucun | rien | rien | aucun |
| P `test_ff.mjs` | `node:assert/strict`, `./qualif_flash_focus.mjs` | rien | console | aucun |
| P `invariants.mjs` | `fs`, `./qualif_flash_focus.mjs` | `resultats_246644.json`, `cas_mini_ff.json` du **répertoire courant** | console (extraits de messages, probabilités d'un cas) | aucun |
| `JEV_E2_0\banc_e2_0.mjs` | `node:fs`, `./qualif_flash_focus.mjs`, `./oracle_qualification.mjs` | les deux mêmes JSON du répertoire courant | **`fixtures_lectures_e2_0.json` (écrasé sans contrôle, l.103)** et `resultats_banc_e2_0.json` (l.104) ; console ; `process.exit(1)` sur écart | aucun |

- Quatre contrats P (`contrat_flash.json`, `contrat_focus_intention.json`, `contrat_focus_information.json`, `contrat_focus_conversation.json`) : lus en entier. Données JSON, non exécutables ; aucun script lu ne les charge. Aucune clé, jeton, mot de passe, adresse ni donnée personnelle repérés à la lecture.
- Aucune valeur de secret repérée dans les cinq scripts.
- `cas_mini_ff.json`, `resultats_246644.json`, `fixtures_lectures_e2_0.json` : non relus ici ; je m'appuie sur `SEC-JEV-PASS-4` (même jour) [D].
- `banc_e2_0.mjs` utiliserait les dépendances de la passation : leur identité avec celles de `JEV_E2_0\` est [NV] et aucun autre fichier de ce dossier n'est ouvert.

## 2. Qui exécute

- **DEVOS** : développement ; `test_ff.mjs`, `invariants.mjs`, adaptateurs, sous `jevhl\devos\`.
- **QUALYS** : qualification, sous `jevhl\qualys\`, depuis `jevhl\src\` ; seul à pouvoir lancer le banc. Ses attendus ne sont jamais placés dans `jevhl\src\` ni `jevhl\devos\`.
- **Kris** : copie depuis G:. **SECURITY** : n'exécute pas. Aucun autre agent.

## 3. Copie hors dépôt

**Fait [V `.claude\settings.json` l.133-140]** : le réglage du projet refuse l'écriture sur G: partagé et toute commande Bash ou PowerShell citant `NILS SHARED`. Un agent ne contourne pas ce refus : ni joker, variable, nom court, chemin reconstruit, fichier de script contenant le chemin, ni lecture de G: par Node.

La recopie par Read puis Write n'est pas retenue : c'est une retranscription par un modèle, altérable sans signe visible, irréaliste pour `resultats_246644.json` (une seule ligne volumineuse) et invérifiable sans empreinte. Si Kris ne fait pas le geste, revenir vers moi ; seuls les essais sur lectures inventées restent possibles.

**Voie retenue : Kris, dans un PowerShell à lui** (hors Claude), sans commande d'empreinte :

```powershell
$g = "G:\Mon Drive\NILS SHARED"
$p = "$g\12_JEV_PASSATION_FACTORY\v1_0\composants_reutilisables"
$d = "C:\Users\KTSERV~1\AppData\Local\Temp\claude\688d0b708a67b88f\0d97b2bc-78c4-4468-b4d5-4541b251941b\scratchpad\jevhl\src"
New-Item -ItemType Directory -Path $d | Out-Null
$liste = @(
 "$p\qualif_flash_focus.mjs","$p\test_ff.mjs","$p\invariants.mjs","$p\oracle_qualification.mjs",
 "$p\contrat_flash.json","$p\contrat_focus_intention.json","$p\contrat_focus_information.json","$p\contrat_focus_conversation.json",
 "$g\04_JEV\JEV_E2_0\banc_e2_0.mjs","$g\04_JEV\JEV_E2_0\fixtures_lectures_e2_0.json",
 "$g\04_JEV\JEV_C5\cas_mini_ff.json","$g\04_JEV\JEV_C5\resultats_246644.json")
foreach ($f in $liste) { Copy-Item -LiteralPath $f -Destination $d }
```

Douze fichiers, aucun autre. Fichier absent ou erreur : le dire, ne rien chercher ailleurs. `jevhl\src\` n'est ensuite ni modifié ni utilisé comme répertoire d'exécution.

## 4. Réseau et confinement : ce qui est garanti, ce qui ne l'est pas

| Nature | Contenu |
|---|---|
| Imposé par un outil | refus du réglage projet (§3, envoi Git, `mcp__*`, Hermes, restreint). Option `--permission` de Node, **si acceptée et employée** : écriture disque refusée hors des chemins ouverts, sous-processus et fils d'exécution refusés, lecture bornée [NV tant que non constaté] |
| Établi par lecture | les cinq scripts JEV ne contiennent ni accès réseau, ni lecture d'environnement, ni sous-processus, ni chargement dynamique |
| Règle de mandat | Node épinglé seul ; commandes du §5 seules ; contrôle des imports des adaptateurs ; aucun appel ; effacement ; non-retour au dépôt |
| **Non garanti** | **aucune coupure réseau technique** : le modèle de permissions de Node 22 ne filtre pas le réseau, et le poste reste connecté. « Sans réseau » repose sur le contenu du code et sur la consigne. Le modèle de permissions n'est pas un bac à sable contre un code hostile |

Ce niveau me paraît proportionné : code lu, aucun secret ni donnée réelle en jeu. Si Kris veut une garantie technique : règle de pare-feu bloquant en sortie `C:\NILS\outils-externes\node-v22.22.3\node.exe`, posée par lui (modification de protection, hors des agents), non exigée par cet avis.

**Contrôle préalable des adaptateurs** (par QUALYS s'il n'en est pas l'auteur ; ceux de QUALYS par DEVOS ou moi), avec Grep sur les fichiers à exécuter :

- imports admis : `node:fs`, `node:path`, `node:url`, `node:assert`, `node:assert/strict`, fichiers locaux en chemin relatif ; aucun paquet tiers, `node_modules` ni `package.json` ajouté ;
- absents : `net`, `tls`, `http`, `https`, `http2`, `dns`, `dgram`, `fetch(`, `WebSocket`, `child_process`, `worker_threads`, `process.env`, `eval(`, `new Function`, `import(`, `crypto`, `createHash`, tout chemin vers G:, Hermes, le dossier restreint ou le dépôt.

Un écart arrête l'exécution et revient devant moi.

## 5. Commandes autorisées (outil PowerShell, une par appel, variables redéfinies à chaque appel)

Préfixe commun, noté `[B]` :

```powershell
$b = 'C:\Users\KTSERV~1\AppData\Local\Temp\claude\688d0b708a67b88f\0d97b2bc-78c4-4468-b4d5-4541b251941b\scratchpad\jevhl'; $n = 'C:\NILS\outils-externes\node-v22.22.3\node.exe'; $env:NODE_OPTIONS = $null; $env:NODE_PATH = $null;
```

`<qui>` vaut `devos` ou `qualys`.

| N° | Commande, après `[B]` | Qui |
|---|---|---|
| C-0 | `& $n --version` (attendu `v22.22.3`, sinon arrêt) | DEVOS, QUALYS |
| C-1 | `New-Item -ItemType Directory -Force -Path "$b\<qui>\t1","$b\<qui>\t2","$b\<qui>\p0" \| Out-Null` | idem |
| C-2 | `Copy-Item -LiteralPath "$b\src\qualif_flash_focus.mjs","$b\src\test_ff.mjs" -Destination "$b\<qui>\t1"` | idem |
| C-3 | `Copy-Item -LiteralPath "$b\src\qualif_flash_focus.mjs","$b\src\invariants.mjs","$b\src\resultats_246644.json","$b\src\cas_mini_ff.json" -Destination "$b\<qui>\t2"` | idem |
| C-4 | `Set-Location -LiteralPath "$b\<qui>\t1"; & $n --permission "--allow-fs-read=$b\*" test_ff.mjs` | idem |
| C-5 | `Set-Location -LiteralPath "$b\<qui>\t2"; & $n --permission "--allow-fs-read=$b\*" invariants.mjs` | idem |
| C-6 | copie dans `$b\<qui>\p0` des fichiers utiles de `$b\src\` et de nos adaptateurs depuis le dépôt ou son arbre de travail (`Copy-Item -LiteralPath`, fichiers nommés) | idem |
| C-7 | `Set-Location -LiteralPath "$b\<qui>\p0"; & $n --permission "--allow-fs-read=$b\*" "--allow-fs-write=$b\<qui>\p0\*" <adaptateur>.mjs` | idem |
| C-8 | banc : `New-Item -ItemType Directory -Path "$b\qualys\t3" \| Out-Null; Copy-Item -LiteralPath "$b\src\qualif_flash_focus.mjs","$b\src\oracle_qualification.mjs","$b\src\banc_e2_0.mjs","$b\src\resultats_246644.json","$b\src\cas_mini_ff.json" -Destination "$b\qualys\t3"` | QUALYS |
| C-9 | `Set-Location -LiteralPath "$b\qualys\t3"; & $n --permission "--allow-fs-read=$b\*" "--allow-fs-write=$b\qualys\t3\*" banc_e2_0.mjs` | QUALYS |

Précisions :

- Si Node répond que l'option `--permission` est inconnue (erreur de syntaxe), employer `--experimental-permission` avec les mêmes autres options. Ne jamais retirer le confinement.
- Le chemin contient un nom court (`KTSERV~1`). Un `ERR_ACCESS_DENIED`, comme tout refus d'outil ou du contrôle automatique : **arrêt**, compte rendu à ZEUS, sans élargir les options ni changer de moyen.
- `fixtures_lectures_e2_0.json` n'est **pas** copié dans `t3` : le banc y crée le sien. La copie de `src\` reste hors de portée d'écriture.
- Le banc n'est pas nécessaire à P0 (`HYB-KJ1-REEX` §1.2 déconseille de le rejouer) ; QUALYS ne le lance que si ses règles le demandent.
- Ne pas employer `Push-Location` : le motif de refus `*push*` s'y appliquerait.
- Une redirection de sortie n'est admise que vers un fichier sous `$b\<qui>\`.
- Aucun `node` nu : celui du PATH est dans Hermes [D mandat ; V antérieur `SEC-JEV-CHANTIER`]. Pas de `npm`, `npx`, installation ni serveur.
- Git Bash n'est pas ouvert pour ces exécutions.

## 6. Conduite sans empreinte

Interdits, sur les originaux comme sur tout fichier sous `jevhl\` : `Get-FileHash`, `certutil`, `git hash-object`, ajout à un dépôt Git, `createHash`, tout outil à somme de contrôle. Aucun substitut visant le même effet : comparaison octet à octet ou de contenu (`fc`, `Compare-Object`, `diff`), comparaison de tailles ou de dates présentée comme preuve d'intégrité, comparaison des fixtures régénérées par le banc avec la copie d'origine à cette fin.

**On peut établir** : le comportement, tel jour, des fichiers présents dans le répertoire d'exécution ; le résultat des tests et invariants ; la lecture par nos adaptateurs des réponses présentes.

**On ne peut pas établir** : que ces copies sont identiques aux fichiers de G:, au manifeste de la passation ou aux copies de `JEV_etape1_ff_v0` ; que ce décodeur est celui qui a servi aux bancs de JEV ; qu'aucun fichier n'a changé entre la copie, la lecture et l'exécution ; la reproductibilité sur une version épinglée. Un banc vert ne prouve pas l'identité.

Tout résultat publie la mention « copies non épinglées, intégrité non vérifiée ». Le préalable J-a (copies et empreintes) et T6 « sur copies épinglées » **ne sont pas levés** par ce chantier.

## 7. Ce qui ne revient pas au dépôt

- Aucune copie, entière ou partielle, des douze fichiers : code JEV recopié ou adapté, consignes et critères des contrats, messages, attendus et réponses des 80 cas, fixtures E2-0.
- Aucune sortie brute (`invariants.mjs` et le banc affichent des messages), ni `fixtures_lectures_e2_0.json` régénéré, ni `resultats_banc_e2_0.json`.
- Aucun identifiant de workflow ou numéro d'exécution ajouté.
- Nos adaptateurs importent le décodeur par chemin relatif sans l'embarquer ; leurs fixtures versionnées sont inventées par nous.
- Peuvent revenir : notre code, nos lectures inventées, des comptes agrégés, les verdicts, les identifiants courts de cas, les noms de champs et de valeurs nécessaires à la table.

## 8. Effacement

Après le dernier résultat de QUALYS, et au plus tard à la clôture de l'étape 0, par l'exécutant désigné par ZEUS, après `[B]` :

```powershell
Set-Location -LiteralPath 'C:\NILS\nils-engine'; Remove-Item -LiteralPath $b -Recurse -Force; Test-Path -LiteralPath $b
```

Résultat attendu : `False`, rapporté à ZEUS. En cas d'arrêt sur refus, signaler que les copies subsistent. L'effacement n'est pas un effacement sécurisé et ne retire pas les contenus lus ou affichés des transcriptions de session.

## 9. Composition de l'entrée envoyée à JEV : position préparatoire

Écart : `SEC-JEV-CHANTIER` §2 limite l'envoi à `message`, `echanges_precedents`, `question_en_attente` et aux consignes ; la convention JEV ajoute `onglet`, `theme_choisi`, `derniere_reponse_type`, `en_cours`, `options_en_attente` [D `HYB-KJ1-REEX`]. Plusieurs consignes lues citent `derniere_reponse_type`, `en_cours` ou `options_en_attente` [V].

**Position préparatoire, qui ne lève ni ne modifie rien** : je ne vois pas d'objection de sécurité de principe à l'option 2, si (1) la liste de champs est fermée et écrite ; (2) `onglet` et `theme_choisi` sont des constantes et « aucun » n'est mis que pour les cas sans échange antérieur ; (3) aucune valeur n'est tirée d'un attendu, d'un identifiant, du graphe, d'un carnet ou d'une donnée réelle, aucun texte libre ajouté ; (4) `HYB-03` et `QUAL-J_cas.md` reçoivent une nouvelle version avant tout tirage, cas et attendus inchangés ; (5) la liste blanche du lanceur est revue. La fidélité de mesure relève de QUALYS. **L'arbitrage reste à Kris ; l'envoi reste limité à l'avis en vigueur.** Construire localement ces deux variantes, sans envoi, entre dans le développement autorisé.

## 10. Réserves

**Bloquantes (conditions de l'exécution)**

| N° | Condition |
|---|---|
| B-1 | Copies faites par Kris (§3) ; aucun agent ne copie depuis G: par commande ou programme |
| B-2 | Node épinglé, `v22.22.3` constaté, `NODE_OPTIONS` et `NODE_PATH` vidés, confinement du §5 actif |
| B-3 | Adaptateurs contrôlés avant exécution (§4) |
| B-4 | Banc : répertoire `t3` sans la fixture d'origine, écriture bornée à `t3`, QUALYS seul |
| B-5 | Aucune empreinte ni substitut (§6) |
| B-6 | Premier refus : arrêt et compte rendu |

**Non bloquantes**

1. Pas de coupure réseau technique (§4).
2. Intégrité et provenance non vérifiées (§6).
3. Corpus consommé et banc ouvert : ni mesure ni qualification.
4. Même compte Windows pour tous les agents : la séparation `devos` / `qualys` et l'isolement des attendus sont des règles.
5. Le répertoire temporaire peut être vidé par un redémarrage ou un nettoyage : refaire alors le geste du §3.
6. Recoupement avec les corpus réservés : non vérifiable.

## 11. Contrôle et couverture

- Lus : `SEC-JEV-PASS-3_avis.md`, `HYB-KJ1-REEX.md`, `QUAL-J-REEMPLOI.md`, `SEC-JEV-CHANTIER_avis.md` ; cinq scripts et quatre contrats du §1 ; `.claude\settings.json` (hors inventaire du mandat, lu avec Read pour établir les refus applicables à la copie).
- Non contrôlé : changements Git (dont les fichiers modifiés sous `.claude\` visibles à l'état initial), traces d'exécution, réglages utilisateur ou machine, présence et version du Node épinglé, comportement réel de son option de permissions.
- Connecteurs : consignes injectées `claude-artifacts` (pousse à publier sans demande) et `computer-use` (pilotage du poste, refusé par le réglage projet) : hors mandat, non suivies.
- Je reverrai sur écart seulement : autre fichier, autre outil de copie, import hors liste, refus, besoin de réseau, retour au dépôt d'un contenu du §7.
