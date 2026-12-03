# SEC-JEV-B3-2 : contrôle préalable B-3 et J-5 de l'adaptateur JEV corrigé (D-305, D-306)

- Date : 2026-12-03. SECURITY (non auteur), mandat ZEUS, doctrine MAINT-01.
- Rien exécuté (ni Node, ni composant, ni Git), copié ni commité. Aucune empreinte. Aucun refus d'outil.
- Marques : [V] lu dans cette mission ; [D] déclaré ; [NV] non vérifié.

## 0. Avis

**B-3 REMPLI** pour `requete.mjs`, `assemblage.mjs`, `table.mjs` et `p0.mjs`.
**J-5 : ADMIS** pour les noms de clés de structure des contrats ; aucun texte JEV recopié repéré à la lecture (limites au §2).
**AUTORISÉ SOUS CONDITIONS** : nouvelle exécution de `p0.mjs` sur les copies par DEVOS, avec les seules commandes du §4.

GO : D-291 et D-299, correction mandatée D-305. L'arrêt de C-7 était un arrêt volontaire de l'adaptateur, sans refus [D mandat ; trace non lue] : la règle « au premier nouveau refus, arrêt » n'est pas déclenchée. Restent **BLOQUÉS** : appel à JEV, envoi, action distante, copie au dépôt, copie depuis G: par un agent, empreinte ou substitut sur les fichiers JEV et leurs copies.

Objet contrôlé : fichiers sur disque dans `C:\NILS\nils-engine\.worktrees\v2-releve\preparation\HYBRIDE\adaptateur_jev\`. Commits `520ddc1` (adaptateur) et `b145bd6` [D] ; leur correspondance avec le disque n'est pas vérifiée par moi (préalable 1).

## 1. B-3 fichier par fichier (`SEC-JEV-HL` §4) [V]

| Fichier | Imports | Termes interdits, accès | B-3 | Copié dans `p0` |
|---|---|---|---|---|
| `requete.mjs` | aucun | aucun ; module pur. Forme de contrat fermée (`lireSection`) ; les écarts rendus ne citent que le rang d'un champ ; le refus de clé inconnue ne donne qu'un nombre | **REMPLI** | oui |
| `assemblage.mjs` | `node:fs`, `node:path`, `./requete.mjs` (nouveau, fichier local admis) | aucun ; lecture seule ; `process.permission` (l.30), hors liste interdite ; le message de l'analyseur JSON n'est pas repris | **REMPLI** | oui |
| `table.mjs` | `./assemblage.mjs`, `./requete.mjs` | aucun ; module pur | **REMPLI** | oui |
| `p0.mjs` | `node:fs`, `node:path`, `node:url`, `./qualif_flash_focus.mjs`, `./assemblage.mjs`, `./requete.mjs`, `./table.mjs` | aucun accès interdit ; l.14 remplace `fetch` par une fonction qui lève (garde) ; `process.argv`, `process.exit` ; `valeurSure` seulement en commentaire (l.19) ; aucune écriture ; sortie console : verdicts, comptes, motifs bornés à 200 caractères | **REMPLI** | oui |
| `tests_unitaires.mjs` | `node:fs`, `node:path`, `node:url`, les trois modules ci-dessus | écrit, crée une jonction (l.160), cite les termes interdits comme données (l.170) | **NON REMPLI pour `jevhl\`** | **non** |
| `LISEZMOI` | non exécutable | texte ; aucun secret repéré | sans objet | non |

- Grep des termes interdits, d'écritures, d'adresses et de mots d'identifiants sur les quatre fichiers à exécuter : seules occurrences, celles décrites ci-dessus [V]. Imports établis par lecture.
- Les constats de `SEC-JEV-B3` §3 sur `p0.mjs` sous `--permission` (paramètre dossier, lectures dans `p0`, aucune écriture, garde « dépôt » partielle, pas de coupure réseau) restent valables [V par lecture]. La réussite de l'exécution reste [NV].

## 2. J-5 : contenu JEV au dépôt

**Noms de clés de structure : admis.** Le dépôt contient désormais `version`, `revision`, `modele`, `note`, `variantes`, `fr`, `seuils`, `type`, `instructions`, `criteria`, `choice`, `noul` (`requete.mjs`, `tests_unitaires.mjs`, `LISEZMOI`) [V]. Ce sont des noms nécessaires à un contrôle de forme fermé, sans la valeur ni le texte qu'ils portent ; je les rattache à la catégorie « noms de champs et de valeurs nécessaires » de `SEC-JEV-HL` §7. L'admission ne couvre ni consigne, ni définition de valeur, ni note, ni valeur de seuil d'un contrat, ni contrat expurgé ou reconstitué.

**Texte JEV recopié : aucun repéré** dans les six fichiers [V par lecture]. Les « contrats » des tests sont de remplissage (« consigne inventée », « définition inventée », « note inventée ») ; messages et contextes sont présentés comme inventés ; ni cas, attendu, réponse ni fixture reconnu ; aucun code du décodeur (importé ou reçu en paramètre). Aucune valeur de secret, adresse d'envoi ni authentification repérée.

**Correction de `SEC-JEV-B3` §2** : j'y écrivais qu'aucun seuil n'était repéré. `p0.mjs` éprouve des bornes numériques (l.61-66 : 0,70 ; 0,25 ; 0,30 et voisines). Elles sont déclarées découler de HYB-03 et de QUAL-J v2 (`p0.mjs` l.4) ; leur concordance avec le décodeur est signalée en H-4 du `LISEZMOI`. Ce sont des nombres, non du texte ni la section `seuils` recopiée à la lecture. Non bloquant ; leur provenance dans nos documents est [NV] ici.

**Réserve antérieure `eos_diagnostic`** : la provenance est maintenant écrite (`tests_unitaires.mjs` l.30-31, vocabulaire d'ENGINE) [D] ; source non relue. Réserve close sur déclaration.

**Limites** : lecture seule des six fichiers. Aucun contenu sous `jevhl\` ni sur G: ouvert, aucune comparaison : je ne peux pas exclure qu'une phrase, un nom, un nombre ou un fragment soit repris de JEV. Historique Git, autres fichiers de `520ddc1` ou `b145bd6` hors de ce dossier : non couverts.

## 3. Dossier `devos\p0` : il contient déjà les copies du premier essai [D]

- **Ne pas le supprimer, ni le vider, ni en créer un autre.** C-1 n'est pas refaite.
- **Écraser en place nos quatre fichiers** par C-6 ci-dessous. Les cinq copies JEV (décodeur, quatre contrats) restent telles quelles et ne sont pas recopiées : `p0.mjs` et ses modules n'écrivent rien [V par lecture]. C-6 est donc plus étroite que la précédente.
- Aucune comparaison, taille, date ni empreinte pour « vérifier » l'écrasement, y compris sur nos fichiers sous `jevhl\` (`SEC-JEV-HL` §6). L'absence d'erreur de `Copy-Item` suffit. Pas d'ajout de `-Force`.
- Erreur d'accès à la copie : refus, arrêt. Copie JEV absente (nettoyage du répertoire temporaire) ou module introuvable : rapporter et revenir vers SECURITY, sans recopier de soi-même.
- La sortie de C-7 doit annoncer « fichiers du dossier ignorés : aucun » ; sinon, rapporter les noms, sans rien supprimer.

## 4. Commandes autorisées à DEVOS

Outil PowerShell, une commande par appel.

**Préalable 1** (nos seuls fichiers du dépôt ; sans préfixe). Attendu : première commande sans sortie, seconde `520ddc1`. Autre résultat, `b145bd6` compris : arrêt, retour à SECURITY.
```powershell
git -C 'C:\NILS\nils-engine\.worktrees\v2-releve' status --porcelain -- preparation/HYBRIDE/adaptateur_jev
```
```powershell
git -C 'C:\NILS\nils-engine\.worktrees\v2-releve' log -1 --format=%h -- preparation/HYBRIDE/adaptateur_jev
```

Les commandes suivantes sont précédées, dans le même appel, du préfixe `[B2]` recopié tel quel :
```powershell
$b = 'C:\Users\KT Server\AppData\Local\Temp\claude\688d0b708a67b88f\0d97b2bc-78c4-4468-b4d5-4541b251941b\scratchpad\jevhl'; $n = 'C:\NILS\outils-externes\node-v22.22.3\node.exe'; $env:NODE_OPTIONS = $null; $env:NODE_PATH = $null;
```

**Préalable 2**, C-0, attendu `v22.22.3`, sinon arrêt :
```powershell
& $n --version
```

**C-6** (quatre fichiers, aucun autre) :
```powershell
Copy-Item -LiteralPath "C:\NILS\nils-engine\.worktrees\v2-releve\preparation\HYBRIDE\adaptateur_jev\requete.mjs","C:\NILS\nils-engine\.worktrees\v2-releve\preparation\HYBRIDE\adaptateur_jev\assemblage.mjs","C:\NILS\nils-engine\.worktrees\v2-releve\preparation\HYBRIDE\adaptateur_jev\table.mjs","C:\NILS\nils-engine\.worktrees\v2-releve\preparation\HYBRIDE\adaptateur_jev\p0.mjs" -Destination "$b\devos\p0"
```

**C-7**, seulement si C-6 s'est terminée sans erreur :
```powershell
Set-Location -LiteralPath "$b\devos\p0"; & $n --permission "--allow-fs-read=$b\*" p0.mjs "$b\devos\p0"
```

- Aucun `parametres_composition.json` créé ni copié sous cet avis.
- Ni `--allow-fs-write`, ni seconde option de lecture, ni `--allow-child-process`, `--allow-worker`, `--allow-addons`, `--allow-wasi`, `--experimental-permission`, ni nom court `KTSERV~1` ; pas de redirection de sortie.
- Le `LISEZMOI` renvoie encore aux commandes de `SEC-JEV-HL` §5 : elles sont remplacées par le présent §4.
- **QUALYS**, après DEVOS et seulement sans refus chez lui : C-0, C-1 `qualys` (`SEC-JEV-HL-2` §3.2), puis C-6 à neuf fichiers de `SEC-JEV-B3` §4 et C-7, avec `qualys` à la place de `devos` ; préalable 1 du présent avis.

## 5. Arrêt et résultats

- `ERR_ACCESS_DENIED`, refus d'outil ou du contrôle automatique : **arrêt de la mission et de la chaîne**, compte rendu à ZEUS (commande, code, type de permission, ressource nommée, état, copies restantes). Ni rejeu, ni reformulation, ni élargissement, ni autre outil ou agent.
- `ARRÊT contrat`, `T6`, `revision`, `modele`, `gardes`, `dossier`, ou cas `[KO]` sans refus : résultat à rapporter, copies non modifiées. Une nouvelle correction annule B-3 pour les fichiers modifiés.
- Aucune sortie brute au dépôt ; verdicts, comptes, identifiants courts, noms nécessaires. Mention obligatoire : « copies non épinglées, intégrité non vérifiée ».
- Effacement inchangé (`SEC-JEV-HL-2` §3.3).

## 6. Garanties et réserves

| Nature | Contenu |
|---|---|
| Imposé par un outil | confinement Node en lecture (un refus constaté au premier essai de C-4 [D]) ; écriture et sous-processus refusés par défaut sous `--permission` [NV ici] ; refus du réglage projet [D, non relu] |
| Règle de mandat | commandes du §4 seules, arrêt au premier refus, aucune empreinte, aucun retour au dépôt |
| Non garanti | aucune coupure réseau technique ; Node n'est pas un bac à sable contre un code hostile ; réussite de l'exécution |
| Non vérifiable | intégrité et provenance des copies JEV ; contenu actuel de `devos\p0` ; correspondance disque et commit avant le préalable 1 |

- **Bloquantes** : B-1 à B-6 de `SEC-JEV-HL` §10 ; B-3 vaut pour le seul contenu lu ce jour (préalable 1) ; `tests_unitaires.mjs` hors `jevhl\`.
- **Non bloquantes** : bornes numériques au dépôt (§2) ; garde « dépôt » partielle sous confinement ; pas de coupure réseau ; renvoi périmé du `LISEZMOI` ; H-4 et H-5 à éprouver ; aucune mesure ni qualification.

## 7. Couverture

- Lus : `SEC-JEV-B3_avis.md`, `SEC-JEV-HL_avis.md`, `SEC-JEV-HL-2_avis.md`, les six fichiers de l'adaptateur ; Grep sur les quatre fichiers à exécuter.
- Écarts : un Glob de noms sur `adaptateur_jev`, outil non cité par le mandat, sans résultat ; une lecture de `LISEZMOI.md`, fichier inexistant, puis de `LISEZMOI`. Ni l'un ni l'autre n'est un refus.
- Non contrôlé : Git, `jevhl\`, Node, traces d'exécution, réglages ; fichiers modifiés sous `.claude\` à l'état initial (hors mandat). Aucun accès à G:, Hermes, dossier restreint, `_qualys`, `QUAL-J_cas.json`, `etudes\ATLAS-E02`.
- Connecteurs : consignes `claude-artifacts` (publication sans demande) et `computer-use` (pilotage du poste) : hors mandat, non suivies.
