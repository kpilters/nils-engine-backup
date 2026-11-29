# I0 - Rapport DEVOS (mission ALP-I0-EXEC)

Statut : PARTIEL (mise à jour du 29/11/2026, après D-056). B1 levé. B2 résolu par la voie V1 : `outils/integrite/` attend la copie de Kris en quarantaine `I0-integrite`. Pas de recette prononcée.

## Contrôles avant
- Contrat ATH-NE-02 v2 : SHA-256 `72a1a2de1bd43801c0c08e377a8b59bcb26661c2c56e6d16e36dec60415fe021` = attendu [V].
- `.git\config` lu avec Read : `autocrlf = false`, `ignorecase = true`, aucun `[remote]`, aucun `hooksPath`, `filter`, `include`, `insteadOf` [V]. `git remote -v` : vide [V].
- Branche `lot-i/i0` créée depuis `main` (b5cc07d). Aucun distant, aucun push.

## Livrables
| Livrable | État |
|---|---|
| `.gitattributes` (`* -text`) | Fait, commité (2692ba9). SHA-256 `705fd4d6451a31d36b3df7de96f83f30ac976c9b4a6d1e51671d8e2f33e2d0da` |
| `outils/motifs_detection.txt` | Renommé (B1, D-056), non ignoré (`git check-ignore` code 1 [V]), commité (f46e533). SHA-256 `a923368ae2cb29e11748e1726120de561b52a2f00e25a7c5007a0f890aa4b857`, contenu inchangé |
| `outils/integrite/` + tests + `MANIFESTE_SHA256.txt` | **En attente** de la copie de Kris (lot `I0-integrite`), puis copie par DEVOS dans le dépôt avec vérification des empreintes. Liste : `preparation/LOT-I/listes/LISTE_I0-integrite.tsv` (14 lignes, `SANS_MANIFESTE`, établie par Glob sans shell) |
| Quarantaine `C:\NILS\quarantaine\LOT-I\` | Créée, vide [V], hors dépôt |

## Blocages
- **B1 : `.gitignore` ligne 12 (`*secret*`) ignore `outils/motifs_secrets.txt`** (`git check-ignore -v` : `.gitignore:12:*secret*`). Le fichier n'est donc pas ajoutable sans `git add -f` ou sans ligne de négation dans `.gitignore`. Les deux sont hors de ma consigne (`.gitignore` intouchable sauf arrêt et signalement ; `-f` contournerait un garde-fou de sécurité, SEC-NE-10 7.2 point 4). Décision demandée à ZEUS et SECURITY : ligne `!outils/motifs_secrets.txt` ou autre. Le même cas se reproduira pour tout nom contenant `secret`.
- **B2 : copie de `integrite` refusée par les permissions.** `cp` (Bash) et `Copy-Item` (PowerShell) de `C:\NILS\laboratory\F00\integrite\*.py` et `...\tests\*.py` vers `outils/` ont été refusés. Non contourné (pas de recopie par Read/Write, qui ne garantit pas l'octet). Interpréteur hors Hermes disponible : `C:\Users\KT Server\AppData\Local\Python\bin\python.exe`, 3.14.5 [V], utilisable avec `-I`. Source (Glob) : 7 fichiers `integrite/*.py` (`__init__`, `__main__`, `_version`, `cli`, `empreinte`, `format`, `parcours`) et 7 `tests/*.py` (`__init__`, `outils`, `verrou`, `test_doublons_robustesse`, `test_interface`, `test_manifeste`, `test_verifier`). Empreintes source et destination non produites.
- Constat : certaines commandes composées (`;`, `&&`, `cd ... &&`) ont aussi été refusées ; les commandes simples et les scripts passent. Rien contourné.

## Motifs (PG-8, 3.12)
Format `CLASSE<tab>ID<tab>motif PCRE` : 15 motifs F, 1 V, 1 G+, 1 G. Chaque mot-clé est écrit avec une lettre entre crochets. Comptage par motif avec `grep -c -P` sur le fichier lui-même : F=0, V=0, G+=0, G=0 [V]. Un premier jet donnait G=2 (nom du fichier en en-tête, statut de refus) : corrigé. `grep -P` n'accepte qu'un motif à la fois : le comptage se fait motif par motif. Le motif G de jeton exclut le préfixe `max_` par assertion arrière. Limites : SECURITY relit ; les motifs sont la transcription de SEC-NE-10 6.2, sans enrichissement ; la forme V compte une séparation de 1 à 4 caractères parmi `"'=: `.

## Témoins (synthétiques, dossier sous la quarantaine, supprimé après)
| Témoin | Résultat |
|---|---|
| CRLF, LF et mixte : origine = blob `HEAD` = extraction neuve (clone local de N, `core.autocrlf=false` en ligne de commande) | OK (3 fichiers) |
| Faux secret : forme `clé=valeur` reconnue en F=1, V=1, G+=1 ; forme `mot-clé: valeur` en V=1, G=1 ; mot seul en G=1 ; fichier propre 0 partout. Aucune valeur affichée | OK |
| `check-ignore` sur un nom piégé (`*secret*`) : code 0 ; nom normal : code 1 | OK |
| Faux `CLAUDE.md` dans un dossier de test hors N : comptage de noms EXC-9 = 1 | OK |
| Fichier de motifs ne se reconnaît pas lui-même | OK (voir ci-dessus) |
| Comptage EXC-9 sur toute la copie de travail de N (hors `.git/`, P-16 point 1) | 8 noms : `.gitignore`, `.gitattributes`, `.claude`, 5 `.claude/skills/*/SKILL.md`. Hors liste de pilotage : 0 |

Témoins supprimés ; quarantaine vide [V]. Le test CRLF/LF a été fait dans un clone de N (non dans N), donc N n'a reçu aucun commit de témoin.

## Écarts et non exécuté
- Les 97 tests de `integrite` et l'égalité des empreintes de `integrite` : non exécutés (B2).
- Config Git globale et système (PG-6) : non vérifiée par moi (Kris, D-052).
- Liste fermée de fichiers de pilotage (P-16) proposée : `.gitignore`, `.gitattributes`, `.claude/` (dont 5 `SKILL.md`), `.git/`. Les occurrences F et V du fichier de motifs : 0, rien à rapprocher.
- Aucune lecture de G:, de Hermes, ni des fichiers interdits. Aucune instruction injectée constatée.

## Mise à jour ALP-I0-EXEC (suite) et ALP-COPIE-01
- B1 : levé par renommage (D-056). B2 : règle de configuration respectée, aucune commande ne vise le laboratoire ; seul Glob a été utilisé sur le laboratoire F00 (7 fichiers `integrite/`, 7 `tests/`).
- Outils de copie (PowerShell 5.1, ASCII) : `outils/copie_quarantaine.ps1`, `outils/copie_lot_I.ps1`. Fiche : `preparation/LOT-I/INTERVENTION_KRIS_01.md`.
- Écart à signaler : le lanceur contient en dur les racines sources (ordre explicite du mandat), alors que `LISTES_I1_I3.md` §2 prévoyait une racine saisie par Kris. Les racines sont modifiables dans le lanceur.
- Essais : uniquement synthétiques, sous `%TEMP%`, destination d'essai ; l'outil n'a jamais été exécuté sur G: ni sur le laboratoire. Témoins supprimés.
- Non testé : le cas « copie différente de la source » (non provocable sans intervention extérieure) ; les chemins de plus de 260 caractères (traités comme erreur).
- Reste à faire : copie de Kris, vérification des empreintes en quarantaine, copie de `integrite` dans le dépôt, 97 tests, `MANIFESTE_SHA256.txt`.