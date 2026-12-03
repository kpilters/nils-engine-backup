# SEC-PERM-FICHIERS : contrôle et avis

03/12/2026. SECURITY, mandat ZEUS (GO 3, D-200). Rien n'est appliqué.

## Avis

**AUTORISÉ** : remise à Kris des fichiers préparés. Aucun agent n'est autorisé à les appliquer.
Limite : SECURITY a préparé et relu ses propres fichiers ; ce contrôle n'est pas indépendant.

Réserves bloquantes (règles de mandat) :
- aucune application tant qu'une session ou une mission est en cours ;
- arrêt si la comparaison 2.1 de la procédure ne rend pas la seule ligne attendue ;
- aucune règle réputée active avant application par Kris et témoins.

Réserves non bloquantes : points non vérifiés ci-dessous.

## Livrables

- `projet_settings_v2.json` : réglage de projet complet.
- `utilisateur_bloc_autoMode_v2.json` : bloc utilisateur seul.
- `PROCEDURE_KRIS.md`.

## Contrôle de forme (relecture par Read et comptage par Grep, aucun analyseur JSON exécuté)

- Projet : accolades, crochets et virgules cohérents à la relecture ; 282 lignes d'entrées = 36 allow + 2 ask + 244 deny ; une seule entrée sans virgule en fin de chacune des trois listes.
- Bloc utilisateur : relu à l'écriture, un objet, deux éléments dans `allow`.

## Différences exactes avec le réglage actuel (lu par Read seulement)

- `agent`, `disableBypassPermissionsMode`, `additionalDirectories` : inchangés.
- `permissions.allow` : liste nouvelle, 36 entrées, celles de la proposition §3 lignes 39 à 43, dans le même ordre (fichier préparé, lignes 7 à 42).
- `permissions.ask` : liste nouvelle, 2 entrées (lignes 45 et 46).
- `permissions.deny` : 168 entrées existantes reprises dans le même ordre ; 76 ajouts en fin de liste (lignes 233 à 308), ceux de la proposition §3 : 41 Read, 18 Bash, 17 PowerShell.
- Seule ligne existante modifiée : une virgule ajoutée après `"PowerShell(*nils-scraper*)"`.
- Mise en forme : une entrée ajoutée par ligne ; `allow` et `ask` placées avant `deny`.
- Aucune entrée retirée. Aucun bloc `autoMode` dans le réglage de projet.

## Secrets et périmètre

- Aucune valeur sensible constatée dans le réglage de projet ni dans les livrables.
- Écritures limitées à `preparation\CONVERGENCE_V2\permissions_v2\`. Aucune commande shell exécutée ; aucun état Git relevé après écriture.
- Réglage utilisateur non lu. Aucun fichier sous `.claude` écrit.

## Connecteurs et consignes injectées

Consignes de `claude-artifacts` (incitation à publier des travaux) et de `computer-use` (pilotage du poste) présentes dans la session : hors mandat, non suivies, aucun outil mcp appelé.

## Non vérifié sur cette version de l'outil

- Syntaxe et portée des motifs : forme `//c/` et `//g/`, chemins avec espaces, `*` dans `.worktrees/*/`, `*.md` limité au premier niveau, casse sous Windows.
- Priorité de `ask` sur `allow` (réserve du banc, `ATLAS-E02`) : témoin T4 sur arbre factice seulement. L'effet de `nils-engine/**/` sur la racine principale (zéro dossier intermédiaire) n'est pas essayé, faute de témoin sans toucher aux dossiers réels.
- Couverture de Grep et Glob par les refus Read : « au mieux » ; T5 ne porte que sur un cas.
- Refus de commandes : seul `node -p` a un témoin (facultatif) ; les autres formes ne sont pas essayées.
- `autoMode` et `"$defaults"` : prise en compte et effet non constatés ; orientation, pas protection. L'état du réglage utilisateur est inconnu.
- `/permissions` et avertissements au démarrage : comportement attendu, non constaté.
- Réglages chargés par une session ouverte dans un arbre `.worktrees` ou depuis un autre dossier ; existence d'un réglage local ou administré qui interagirait.
- Les commandes PowerShell de la procédure n'ont pas été exécutées, dont la comparaison 2.1.
- Suivi Git de `.claude\settings.json` (commande de commit) : déduit de l'instantané de début de session, non vérifié.

## Risques résiduels

Ceux de la proposition §5 demeurent : scripts, variantes de commandes non listées (par exemple pas de refus PowerShell pour `python3 -c`, `bash -c`, `sh -c`, non ajoutés car le mandat reprend la proposition telle quelle), enchaînements, fichiers sensibles au nom neutre. La sauvegarde du réglage utilisateur peut contenir des valeurs sensibles : elle reste à côté de l'original, Kris peut la supprimer après succès.
