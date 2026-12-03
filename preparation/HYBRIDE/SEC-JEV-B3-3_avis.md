# SEC-JEV-B3-3 : contrôle préalable B-3 et J-5 du décodage et de l'adaptateur modifié (D-310, D-313, D-318)

- Date : 2026-12-03. SECURITY (non auteur), mandat ZEUS, doctrine MAINT-01.
- Rien exécuté (ni Node, ni composant, ni Git), copié ni commité. Seules commandes : cinq `Get-FileHash`, un par appel, sur cinq fichiers du dépôt. Aucun listage, aucune recherche. Aucun refus.
- Marques : [V] vérifié dans cette mission ; [D] déclaré ; [NV] non vérifié.
- Les noms des fichiers de données JEV et les préfixes de famille ne sont pas réécrits ici : voir les repères `<R>`, `<F>`, `<C>`, `<P1>` à `<P4>` (§4).

## 0. Avis

**B-3 REMPLI** pour `decodage.mjs`, `assemblage.mjs`, `requete.mjs`, `table.mjs`, `p0.mjs`.
**J-5 : ADMIS** sur les fichiers actuels (limites au §2). L'historique de la branche est traité au §7.
**AUTORISÉ SOUS CONDITIONS** : P0 puis décodage sur les copies, par DEVOS puis QUALYS, avec les commandes du §4 ; examen du cas incohérent par QUALYS (§6).
**BLOQUÉ** : fusion ou envoi de la branche en l'état de son historique (§7, arbitrage de Kris) ; appel à JEV, envoi, action distante, copie au dépôt, copie depuis G: par un agent, empreinte ou substitut sur les fichiers JEV et leurs copies.

GO : D-291, D-299, D-310, D-313, D-318 [D mandat ; `DECISIONS.md` non lu, hors liste].

## 1. B-3 fichier par fichier (`SEC-JEV-HL` §4) [V par lecture]

| Fichier | Empreinte du disque | Imports | Constat | B-3 | Copié pour exécution |
|---|---|---|---|---|---|
| `decodage.mjs` (neuf) | conforme à la déclarée | `node:fs`, `node:path`, `node:url`, `./qualif_flash_focus.mjs`, `./assemblage.mjs`, `./table.mjs` | lecture seule ; `fetch` remplacé par une fonction qui lève (l.84) ; aucune écriture, aucun sous-processus ni environnement ; noms de données reçus des paramètres, noms simples exigés (l.33) ; sorties : comptes et libellés à nous ; messages d'arrêt sans contenu de données ; erreur inattendue retenue (l.150) ; dossier exigé hors dépôt et égal à celui du script | **REMPLI** | `dec` |
| `assemblage.mjs` (modifié) | conforme | `node:fs`, `node:path`, `./requete.mjs` | liste des fichiers admis changée : plus aucun nom de fichier de données ni de banc ; `branche` exportée ; lecture seule ; arrêts B.3 présents | **REMPLI** | `p0`, `dec` |
| `requete.mjs` | conforme | aucun | module pur | **REMPLI** | `p0`, `dec` |
| `table.mjs` | conforme | `./assemblage.mjs`, `./requete.mjs` | module pur | **REMPLI** | `p0`, `dec` |
| `p0.mjs` | conforme | `node:fs`, `node:path`, `node:url`, locaux | aucune écriture ; garde `fetch` ; affiche les noms des fichiers ignorés de son dossier (l.120) | **REMPLI** | `p0` |
| `tests_unitaires.mjs` | non déclarée | node et locaux | écrit, crée une jonction, `import()` dynamique, données et bouchon inventés | **NON REMPLI pour `jevhl\`** | **non** |
| `LISEZMOI` | non déclarée | non exécutable | aucun secret ni nom de fichier de données repéré ; renvoi d'exécution périmé (remplacé par le §4) | sans objet | non |

Réserve de fond sur la sortie : un échec au chargement d'un module (avant le bloc de capture) serait affiché par Node, avec au besoin une ligne de source JEV. Ne rapporter alors que le code d'erreur et la ressource nommée.

## 2. J-5

Dans les sept fichiers : aucun contrat, consigne, définition, message, réponse, fixture, attendu ni code JEV reconnu ; données et clés des tests inventées ; aucun secret, adresse d'envoi ni authentification [V par lecture]. Restent, déjà admis (`SEC-JEV-B3-2` §2) ou nécessaires au chargement : noms de champs, de valeurs et de clés de structure, noms du décodeur, des contrats, des tests et de l'oracle.
Limites : aucune copie JEV ouverte, aucune comparaison ; je n'exclus pas un fragment repris. Historique Git non lu.

## 3. Exemption `model` (D-318)

- Le code (l.126) n'exempte que l'**absence** de `model`, sur les lectures du fichier de référence ; un `model` différent arrête toujours ; les réponses ne sont pas concernées. Aucune objection de sécurité : hors ligne, comptes seulement, aucune mesure.
- Portée à connaître : l'exemption vaut pour **toutes** les lectures de ce fichier, quel que soit leur type, et leur nombre n'est pas publié. La `revision` enregistrée est retirée avant comparaison (l.137), sans contrôle. Non bloquant ; si D-318 visait le seul type de référence, le code est plus large : à confirmer par ZEUS.
- Constat [V] : `...\scratchpad\s1dev\parametres_decodage.json` porte `"exemption_modele": false` (l.18). Il ne contient que des noms, chemins de champs, préfixes et un type ; aucun contenu de cas ni secret repéré.

**Passage à `true`**, avant toute copie, par DEVOS sur mandat de ZEUS : (1) outil Read sur le chemin complet du fichier ; (2) outil Write sur ce même chemin, contenu identique, la seule ligne 18 devenant `"exemption_modele": true` ; (3) rien d'autre changé. Ni `Set-Content`, ni script, ni copie du contenu au dépôt ou au rapport. Si Write est refusé : arrêt.

## 4. Commandes autorisées

Outil PowerShell, une commande par appel. Aucun préalable Git.

**Repères**, à remplacer mécaniquement, après lecture par Read du fichier de paramètres : `<R>` = valeur de `reponses.fichier` ; `<F>` = valeur de `fixtures.fichier`. Chacun doit être un nom simple, l'un des douze fichiers de la copie de Kris ; sinon, arrêt.

### 4.1 Préalable (DEVOS, puis QUALYS) : nos seuls fichiers du dépôt

Jamais sur un fichier sous `jevhl\`. Tout écart : arrêt, retour à SECURITY.

```powershell
(Get-FileHash -Algorithm SHA256 -LiteralPath 'C:\NILS\nils-engine\.worktrees\v2-releve\preparation\HYBRIDE\adaptateur_jev\decodage.mjs').Hash.ToLower()
```
attendu `5a78f00e700f02b55c2d1f86597d90ef9a66dfa8a49036ee2b5f1d3482877040`
```powershell
(Get-FileHash -Algorithm SHA256 -LiteralPath 'C:\NILS\nils-engine\.worktrees\v2-releve\preparation\HYBRIDE\adaptateur_jev\assemblage.mjs').Hash.ToLower()
```
attendu `0971d2c93e375bcdc52a17e910abffcec35e5bba9c1bf4b7ca3d328197efab27`
```powershell
(Get-FileHash -Algorithm SHA256 -LiteralPath 'C:\NILS\nils-engine\.worktrees\v2-releve\preparation\HYBRIDE\adaptateur_jev\requete.mjs').Hash.ToLower()
```
attendu `4c9c79f621cd62ce6917ede0418360393a5d7a700cd95ba9c54337c57f28bfcc`
```powershell
(Get-FileHash -Algorithm SHA256 -LiteralPath 'C:\NILS\nils-engine\.worktrees\v2-releve\preparation\HYBRIDE\adaptateur_jev\table.mjs').Hash.ToLower()
```
attendu `36596cd2818bf535690cc00da754ee8ab642bb4235c4aa36cec99939f064ab5d`
```powershell
(Get-FileHash -Algorithm SHA256 -LiteralPath 'C:\NILS\nils-engine\.worktrees\v2-releve\preparation\HYBRIDE\adaptateur_jev\p0.mjs').Hash.ToLower()
```
attendu `ae3840389790f719e97bc307e733e65e0e5947d2332a35da258516ce9422fc63`

### 4.2 Préfixe `[B2]`

Chaque ligne des §4.3, §4.4 et §6 le reprend, tel quel, en tête du même appel :

```powershell
$b = 'C:\Users\KT Server\AppData\Local\Temp\claude\688d0b708a67b88f\0d97b2bc-78c4-4468-b4d5-4541b251941b\scratchpad\jevhl'; $n = 'C:\NILS\outils-externes\node-v22.22.3\node.exe'; $env:NODE_OPTIONS = $null; $env:NODE_PATH = $null;
```

### 4.3 DEVOS (en premier)

D-0, attendu `v22.22.3`, sinon arrêt :
```powershell
& $n --version
```
D-1, nos quatre fichiers écrasés en place dans `p0` (les cinq copies JEV y restent [D `HYB-L4a`]) :
```powershell
Copy-Item -LiteralPath "C:\NILS\nils-engine\.worktrees\v2-releve\preparation\HYBRIDE\adaptateur_jev\requete.mjs","C:\NILS\nils-engine\.worktrees\v2-releve\preparation\HYBRIDE\adaptateur_jev\assemblage.mjs","C:\NILS\nils-engine\.worktrees\v2-releve\preparation\HYBRIDE\adaptateur_jev\table.mjs","C:\NILS\nils-engine\.worktrees\v2-releve\preparation\HYBRIDE\adaptateur_jev\p0.mjs" -Destination "$b\devos\p0"
```
D-2, P0 :
```powershell
Set-Location -LiteralPath "$b\devos\p0"; & $n --permission "--allow-fs-read=$b\*" p0.mjs "$b\devos\p0"
```
Attendu : tous les cas conformes (48/48 au passage précédent [D]), envois 0, fichiers ignorés : aucun. Un `[KO]` ou un `ARRÊT` : résultat à rapporter, **pas de décodage**.

D-3 : exemption (§3), puis dossier neuf, distinct de `p0` :
```powershell
New-Item -ItemType Directory -Path "$b\devos\dec" | Out-Null
```
(S'il existe déjà : ne rien supprimer, revenir vers ZEUS.)

D-4, nos quatre modules :
```powershell
Copy-Item -LiteralPath "C:\NILS\nils-engine\.worktrees\v2-releve\preparation\HYBRIDE\adaptateur_jev\requete.mjs","C:\NILS\nils-engine\.worktrees\v2-releve\preparation\HYBRIDE\adaptateur_jev\assemblage.mjs","C:\NILS\nils-engine\.worktrees\v2-releve\preparation\HYBRIDE\adaptateur_jev\table.mjs","C:\NILS\nils-engine\.worktrees\v2-releve\preparation\HYBRIDE\adaptateur_jev\decodage.mjs" -Destination "$b\devos\dec"
```
D-5, décodeur et contrats depuis la copie locale :
```powershell
Copy-Item -LiteralPath "$b\src\qualif_flash_focus.mjs","$b\src\contrat_flash.json","$b\src\contrat_focus_intention.json","$b\src\contrat_focus_information.json","$b\src\contrat_focus_conversation.json" -Destination "$b\devos\dec"
```
D-6, les deux fichiers de données :
```powershell
Copy-Item -LiteralPath "$b\src\<R>","$b\src\<F>" -Destination "$b\devos\dec"
```
D-7, les paramètres :
```powershell
Copy-Item -LiteralPath "C:\Users\KT Server\AppData\Local\Temp\claude\688d0b708a67b88f\0d97b2bc-78c4-4468-b4d5-4541b251941b\scratchpad\s1dev\parametres_decodage.json" -Destination "$b\devos\dec"
```
D-8, décodage, lecture seule :
```powershell
Set-Location -LiteralPath "$b\devos\dec"; & $n --permission "--allow-fs-read=$b\*" decodage.mjs "$b\devos\dec"
```
Attendu : « fichiers du dossier ignorés : 0 », « envois tentés : 0 », 80 réponses lues [D]. Code 1 sans refus (lecture de référence différente, `ARRÊT ...`) : résultat à rapporter, sans modifier copies ni paramètres.

### 4.4 QUALYS (après DEVOS, seulement sans refus chez lui)

Préalable §4.1, puis D-0. Ensuite :

Q-1 :
```powershell
New-Item -ItemType Directory -Force -Path "$b\qualys\t1","$b\qualys\t2","$b\qualys\p0" | Out-Null
```
Q-2 :
```powershell
Copy-Item -LiteralPath "$b\src\qualif_flash_focus.mjs","$b\src\contrat_flash.json","$b\src\contrat_focus_intention.json","$b\src\contrat_focus_information.json","$b\src\contrat_focus_conversation.json","C:\NILS\nils-engine\.worktrees\v2-releve\preparation\HYBRIDE\adaptateur_jev\requete.mjs","C:\NILS\nils-engine\.worktrees\v2-releve\preparation\HYBRIDE\adaptateur_jev\assemblage.mjs","C:\NILS\nils-engine\.worktrees\v2-releve\preparation\HYBRIDE\adaptateur_jev\table.mjs","C:\NILS\nils-engine\.worktrees\v2-releve\preparation\HYBRIDE\adaptateur_jev\p0.mjs" -Destination "$b\qualys\p0"
```
Q-3 :
```powershell
Set-Location -LiteralPath "$b\qualys\p0"; & $n --permission "--allow-fs-read=$b\*" p0.mjs "$b\qualys\p0"
```
Puis, si P0 est conforme : D-3 à D-8 avec `qualys` à la place de `devos` (exemption déjà posée : la constater par Read, ne pas réécrire). Des fichiers ignorés dans `qualys\p0` : rapporter les noms, ne rien supprimer.

### 4.5 Interdits d'exécution

Ni `--allow-fs-write`, ni seconde option de lecture, ni `--allow-child-process`, `--allow-worker`, `--allow-addons`, `--allow-wasi`, `--experimental-permission`, ni nom court `KTSERV~1`, ni Git Bash, ni `node` nu. Aucun `parametres_composition.json`. Aucune redirection hors Q-I2. `tests_unitaires.mjs` jamais sous `jevhl\`.

## 5. Dépôt des fichiers de données

- **Qui** : DEVOS pour `devos\`, QUALYS pour `qualys\`, chacun par les commandes nommées ci-dessus. Aucun autre agent. Aucun nouveau geste de Kris n'est requis tant que `src\` est présent.
- **Source locale `jevhl\src\` : admise** (copie de Kris, hors dépôt ; `SEC-JEV-HL` §0 et §5). Le blocage B-1 porte sur la copie depuis G:. `src\` n'est ni modifié ni utilisé pour exécuter.
- **Pas dans `p0`** : dossier distinct `dec`. `p0.mjs` y afficherait les noms des données comme fichiers ignorés.
- Fichier absent de `src\` (nettoyage du temporaire) : le dire, ne rien chercher ailleurs.

## 6. Cas incohérent des invariants (D-301)

**Qui : QUALYS seul** (non auteur), après son décodage. DEVOS ne le rejoue pas. Les messages ne sont ni affichés, ni lus, ni reportés.

Q-I1, copie (C-3 de `SEC-JEV-HL-2` §3.2 ; `<C>` = le second fichier de données de cette commande, `<R>` le premier) :
```powershell
Copy-Item -LiteralPath "$b\src\qualif_flash_focus.mjs","$b\src\invariants.mjs","$b\src\<R>","$b\src\<C>" -Destination "$b\qualys\t2"
```
Q-I2, même exécution que C-5, sortie envoyée dans un fichier hors dépôt, non affichée :
```powershell
Set-Location -LiteralPath "$b\qualys\t2"; & $n --permission "--allow-fs-read=$b\*" invariants.mjs | Out-File -LiteralPath "$b\qualys\t2\sortie_invariants.txt" -Encoding utf8
```
Q-I3, outil **Grep** (non un shell), sur ce seul fichier :
- `path` : `C:\Users\KT Server\AppData\Local\Temp\claude\688d0b708a67b88f\0d97b2bc-78c4-4468-b4d5-4541b251941b\scratchpad\jevhl\qualys\t2\sortie_invariants.txt`
- `output_mode` : `content` ; `-o` : `true` ; `-n` : `true`
- `pattern` : `[Ii]ncoh[a-z]*|(<P1>|<P2>|<P3>|<P4>)[A-Za-z0-9_.-]+`, où `<P1>` à `<P4>` sont les clés de `reponses.familles` du fichier de paramètres.

Seuls des numéros de ligne, le mot repéré et des identifiants courts s'affichent. **Interdits** sur ce fichier et sur les données : Read, `Get-Content`, Grep sans `-o`, options de contexte, motif élargi.

Rapport : identifiant court du cas, famille, rapprochement avec les comptes du décodage. Ni message, ni extrait, ni probabilité, ni sortie brute.

**Limites** : le format de la sortie m'est inconnu (copies non ouvertes) [NV]. Si aucun identifiant ne se rattache sans ambiguïté à l'incohérence, ou s'il faut les champs du cas pour la qualifier : ne pas ouvrir les données. QUALYS écrit alors un script à nous (identifiant en paramètre, noms de données par paramètres, aucun accès au texte du message, sortie limitée aux noms de champs des contrats, aux statuts et à la règle violée, lecture seule) et me le soumet avant exécution. Sa capacité à établir la cause n'est pas acquise.

## 7. Noms de données JEV dans l'historique de la branche

- Les fichiers actuels de l'adaptateur n'en portent plus [V]. Des versions antérieures en portaient dans l'historique de `eng/v2-releve` [D mandat ; Git non lu]. L'un des noms contient un nombre qui a l'apparence d'un numéro d'exécution, que `HYB-S1` B.1 exclut du dépôt [V pour la règle ; nature du nombre NV].
- Gravité : ni secret, ni contenu de cas, ni donnée personnelle repérés dans ces noms. Pas d'urgence tant que tout reste local. Aucune réécriture à faire maintenant.
- **Bloquant avant fusion ou envoi.** Kris arbitre :
  1. **recommandé** : branche neuve depuis la base, portant l'état final relu en un commit par fichiers nommés ; seule elle est fusionnée ou envoyée ; l'ancienne reste locale. Contrôle J-5 refait sur la neuve ;
  2. dérogation écrite acceptant ces noms dans l'historique ;
  3. réécriture de l'historique existant : non recommandée (irréversible, preuves et références de commits perdues).
- Portée réelle : `SEC-JEV-HL`, `SEC-JEV-HL-2` (mes avis) et le mandat citent aussi ces noms [V pour les deux avis] ; leur suivi par Git sur `main` n'est pas vérifié. La voie 1 seule ne les retirerait pas du dépôt : l'arbitrage doit les couvrir.

## 8. Arrêt et résultats

- `ERR_ACCESS_DENIED`, refus d'outil ou du contrôle automatique : **arrêt de la mission et de la chaîne**, compte rendu à ZEUS (action, code, type de permission, ressource, état, copies restantes). Ni rejeu, ni reformulation, ni élargissement, ni autre outil ou agent.
- Au dépôt : verdicts, comptes, identifiants courts, noms nécessaires. Mention obligatoire : « copies non épinglées, intégrité non vérifiée ». Aucune mesure ni qualification tirée du décodage.
- Aucune empreinte, taille, date ni comparaison sur les copies. Effacement : `SEC-JEV-HL-2` §3.3 (couvre `dec` et la sortie des invariants).

## 9. Garanties et réserves

| Nature | Contenu |
|---|---|
| Imposé par un outil | confinement Node en lecture (refus constaté au premier essai [D]) ; écriture et sous-processus refusés par défaut sous `--permission` [NV] ; refus du réglage projet [D, non relu] |
| Règle de mandat | commandes des §4 et §6 seules, arrêt au premier refus, non-affichage des messages, aucun retour au dépôt |
| Non garanti | aucune coupure réseau technique ; Node n'est pas un bac à sable ; contenus affichés ou lus restant dans les transcriptions ; réussite des exécutions ; justesse des paramètres face aux données |
| Non vérifiable | intégrité et provenance des copies JEV ; contenu actuel de `jevhl\` ; accès non journalisés |

- **Bloquantes** : B-1 à B-6 de `SEC-JEV-HL` §10 ; B-3 vaut pour les seules empreintes du §4.1 ; `tests_unitaires.mjs` hors `jevhl\` ; fusion ou envoi avant arbitrage du §7 ; tout script nouveau sur les copies repasse devant moi.
- **Non bloquantes** : portée de l'exemption (§3) ; `revision` enregistrée non contrôlée ; sortie d'erreur au chargement (§1) ; renvoi périmé du `LISEZMOI` ; pas de coupure réseau.

## 10. Couverture

- Lus : les sept fichiers de l'adaptateur, le fichier de paramètres, `SEC-JEV-HL_avis`, `SEC-JEV-HL-2_avis`, `SEC-JEV-B3-2_avis`, `HYB-L4a_rapport`, `HYB-S1_revue`, `HYB-S1_contrat`.
- Non ouverts : toute copie sous `jevhl\`, G:, `_qualys`, `QUAL-J_cas.json`, Hermes, dossier restreint, `etudes\ATLAS-E02`. Non contrôlés : Git, Node, traces d'exécution, réglages ; fichiers modifiés sous `.claude\` à l'état initial (hors mandat).
- Connecteurs : consignes `claude-artifacts` (publication sans demande) et `computer-use` (pilotage du poste) : hors mandat, non suivies.
