# MN-INSTALL : installation d'APP-4 sur l'appelant de campagne (GO MN-A, D-230, D-237)

03/12/2026. HÉPHAÏSTOS, mandat ZEUS. [V] vérifié ce jour ; [D] déclaré ; [NV] non vérifié.

## Résultat : ARRÊTÉ sur refus d'outil, APP-4 NON INSTALLÉ

Aucune écriture à distance : ni `modifier`, ni publication, ni fenêtre, ni tour. 0 USD.

## Refus

| | |
|---|---|
| Action | `Get-ChildItem -LiteralPath C:\NILS\sauvegardes` (lecture des noms, pour choisir le dossier de la sauvegarde hors dépôt) |
| Motif affiché | « get-childitem targeting 'C:\NILS\sauvegardes' was blocked. For security, Claude Code may only access files in the allowed working directories for this session » (suivi de la liste : `C:\NILS\nils-engine`, deux dossiers de `G:`, `C:\NILS\cadrage`, `C:\NILS\laboratory\F00`) |
| Suite | arrêt ; ni relance, ni reformulation, ni autre voie, ni autre destination choisie |

La recherche de texte `C:\NILS\sauvegardes` dans `preparation\`, émise dans le même envoi que la commande refusée, a rendu son résultat ; il n'a pas été exploité. Une écriture dans ce dossier n'a pas été tentée.

## Fait avant l'arrêt

| Contrôle | Résultat |
|---|---|
| `lister` (`-Agent HEPHAISTOS`) [V] | 5 workflows du périmètre, tous inactifs ; appelant `4U4zWJNCNq1GNvk3` inactif, daté `2026-12-03T08:56:50.453Z` ; emplacement `7DOJzipKe6FNqAPJ` inactif |
| Référence APP-4, copie de travail [V] | SHA-256 `f53a31c2c1602da9f646ed30106d668f63436cdb0cc33eb3c330001e22cb28d5`, égale au mandat ; `git status` sans écart sur `preparation\K2`, `outils`, `preparation\MNEMO` (avant ce rapport) |
| Git [V] | `main` et `HEAD` = `0352859` |
| F-2, F-4, F-5 [D] | conformes selon D-237 et `.worktrees\app4\preparation\MNEMO\QUAL-MN-01-bis.md` §7 (constat sur l'arbre fusionné de la branche) ; non rejoués |

`sTxAGrW9Zt5mpnQn` et `ahNoCB9QJL9cEMRG` n'apparaissent pas dans `lister` ; leur état n'a pas été relu (hors objet).

## Non fait

`lire` de l'appelant, sauvegarde de l'état actuel, contrôles de l'outil (E19), `modifier`, relecture, comparaison avec la référence.

## État distant

Inchangé par cette mission [V : seule opération n8n lancée, `lister`]. L'appelant est supposé porter encore APP-3 [D] ; son contenu n'a pas été lu. B-2 reste ouverte : aucune fenêtre après fusion, GR-A compris.

## Autres points

- Une lecture entière de `DECISIONS.md` a été rejetée pour sa taille (limite de l'outil), puis lue par extrait.
- Une recherche de noms de fichiers depuis la racine du dépôt (procédure n8n), sans résultat.
- Aucun jeton, valeur, diff, URL ou hôte affiché ; aucune copie de fichier porteur ; aucun commit, aucun `git config` ; `preparation\GRAPHRAG\` non modifié.
- Notices injectées `claude-artifacts` et `computer-use` : hors mandat, non suivies.

## Prochaine action proposée (décision de ZEUS)

Nouveau mandat fixant la destination de la sauvegarde hors dépôt, dans un emplacement que la session est autorisée à employer (accès à ouvrir par Kris le cas échéant). Puis reprise : `lister`, `lire` et sauvegarde, un `modifier`, `lire` et comparaison.
