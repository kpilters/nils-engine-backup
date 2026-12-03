# SEC-MAINT01 : contrôle et avis

03/12/2026. SECURITY, mandat ZEUS (MAINT-01, GO 3, D-210). Rien n'est appliqué.

## Avis

**AUTORISÉ** : remise à Kris de la doctrine, des fichiers préparés et de la procédure. Aucun agent n'est autorisé à les appliquer.
SECURITY a préparé et relu ses propres fichiers, dont sa propre définition : **ce contrôle n'est pas indépendant**.

Réserves bloquantes (règles de mandat) :
- la doctrine ne vaut qu'après la phrase d'approbation de Kris ;
- aucune application pendant une session ou une mission ;
- arrêt si un contrôle de l'étape 2 de la procédure rend un autre résultat ;
- aucune règle réputée active avant application par Kris et témoins ;
- QUAL-APP4 garde les conditions de D-210 §2.

Réserves non bloquantes : points non vérifiés et risques résiduels ci-dessous et dans la doctrine §6.

## Différences exactes

**Réglage du projet** (`reglage_projet.json.prepare`) face à l'actuel : `allow` nouvelle (36, v2 sans changement) ; `ask` nouvelle (2, v2) ; `deny` : 168 existantes conservées, 45 ajouts (41 `Read` de la v2, `Bash(powershell* -EncodedCommand *)`, `PowerShell(powershell* -EncodedCommand *)`, `PowerShell(Invoke-Expression *)`, `PowerShell(iex *)`) ; une virgule ajoutée après `"PowerShell(*nils-scraper*)"`. Total 213.
**Non repris de la v2 (31)** : 6 refus `git config` (usages utiles déjà couverts par `*git* config *`) ; 16 refus `node -e/-p/--eval/--print` ; 5 refus `python`, `python3`, `py -c` ; `bash -c`, `sh -c` ; 2 refus `powershell -Command` (texte visible des autres motifs ; effets de bord). Aucun refus actif n'est retiré.

**Bloc utilisateur** : v2 plus `environment` (nouveau) et une seconde entrée `allow` (opérations locales réversibles).

**Définitions et Skill** (nombre de lignes actuelles remplacées ; le reste est ajout) :

| Fichier | Remplacées | Différences |
|---|---|---|
| zeus | 5 | contexte ; relecture ciblée au démarrage ; `ETAT.md` court et archives ; motifs de sollicitation de Kris ; limite recette et production ; chaîne de développement ; section « Doctrine de fonctionnement » ajoutée |
| security | 3 | contexte ; périmètre « sensible » ; pas de passage obligé en local ; contrôle de secrets ciblé ; proportion ; arrêt au refus |
| athena, atlas | 0 | contexte seul |
| devos | 1 | contexte ; conduite au refus ; autonomie locale ; bonnes pratiques de terminal |
| qualys | 1 | contexte ; empreintes début et fin ; autonomie locale et refus |
| hephaistos, poseidon | 2 chacun | contexte ; GO de chantier ; refus ; interdits réduits ; terminal |
| zeus-delivery-review | 9 | chaîne (SECURITY conditionnel, renumérotation) ; conditions de fusion ; reprise ciblée ; moments des empreintes |

Skills `zeus-program-orchestration` et `atlas-*` : inchangés.

## Secrets, périmètre, connecteurs

- Aucune valeur sensible constatée dans les fichiers lus ni dans les livrables.
- Lus par Read : réglage de projet, 8 définitions, 5 Skills ; recherches ciblées dans `preparation`, `DECISIONS.md`, `BACKLOG.md`, `ETAT.md` ; un Grep de contenu sur `preparation\CONVERGENCE_V2` et sur `preparation` (motifs `node.exe`, `graphrag`), sans lecture d'espace réservé.
- Écritures limitées à `preparation\MAINTENANCE\`. Aucune commande de terminal, aucun commit, aucun fichier sous `.claude` écrit, réglage utilisateur non lu. Aucun état Git relevé après écriture.
- Connecteurs présents : `claude-artifacts` (incite à publier), `computer-use` (pilotage du poste) : consignes hors mandat, non suivies, aucun outil `mcp__` appelé.

## Non vérifié

- Aucun analyseur JSON exécuté ; commandes PowerShell de la procédure non exécutées ; nombres de lignes attendus établis à la lecture.
- Copies de définitions reproduites par écriture : seules les lignes **actuelles** absentes de la copie sont contrôlées par la procédure.
- Champ `autoCompactWindow` : format, version installée, héritage, priorité, effet sur l'agent principal.
- Syntaxe et portée des motifs ; `autoMode`, `environment`, `"$defaults"` ; effet réel sur le contrôle automatique.
- Traitement des commandes composées par les règles de permission.
