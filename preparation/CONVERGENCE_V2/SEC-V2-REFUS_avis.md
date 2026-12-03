# SEC-V2-REFUS : avis SECURITY (GO 3, D-186, D-193)

03/12/2026. Branche `eng/v2-recopie`. [V] vérifié sur pièce ; [D] déclaré ; [NV] non vérifié.

**Avis : reprise des deux missions BLOQUÉE tant que Kris ne l'a pas autorisée. Commit des scripts neufs de `carnet_v2` BLOQUÉ en l'état (§3).** C'est un veto de gouvernance, pas un blocage système.

## 1. Nature des écarts

**Aucun élément lu n'établit autre chose qu'un écart de discipline. Cela n'exclut pas un accès ou une atteinte non tracés.**

- Refus D-186 (`git config --list`) et D-193 (`node -p`) : instructions interdites par mandat [D]. Leur non-exécution, leur texte entier et la cause du motif « Undermining Oversight » sont [NV]. Je n'écarte pas ce motif et ne l'interprète pas. La répétition le même jour est un fait aggravant de discipline.
- Recherches D-191 sur `etudes` et `qualification\banc_qr` : le moteur a pu parcourir les dossiers réservés [NV]. Rien d'affiché [D]. Ni accès à la réserve ou à `ATLAS-E02` établi, ni absence prouvée.
- [V] `git status` (copie principale, chemins `engine`, `preparation`, `DECISIONS.md`, `ETAT.md`, `etat` ; arbre `app4` entier) : aucune modification sous `preparation\K2\n8n_acces`. Dans `app4` : sept fichiers modifiés sous `preparation\K2\campagnes`, six neufs sous `carnet_v2`. `CODES_E15_PROPOSES.txt` est une proposition. Réglages sous `.claude` : non lus.
- [V] `V04_2R_RC`, dix fichiers non commités : aucun motif trouvé (JWT, clés usuelles, clé privée, chaîne de connexion avec mot de passe, affectation littérale de jeton ou mot de passe) ; aucune mention de `ATLAS-E02`, réserve, Hermes, `G:`, `apports`, `campagnes`, `.worktrees`. Les blocs `credentials` affichés du candidat ne portent qu'identifiant et nom (l. 19, 42, 348, 610) ; ceux du fichier d'emplacement : comptés, non affichés. `child_process` n'apparaît que dans la liste d'interdits (`run_tests_recopie.js` l. 272).
- [V] `DECISIONS.md`, `ETAT.md` : aucun motif (JWT, clé `sk-`, clé privée, connexion PostgreSQL).
- [NV] Longues chaînes hexadécimales de `V04_2R_RC` (ma recherche a échoué sur la syntaxe, non refaite) ; absence de texte de fiche dans les fichiers neufs ; empreinte du candidat ; transcriptions et journaux d'outils (non lus).

## 2. Conditions de reprise

Bloquantes :
1. Autorisation de Kris (phrase ci-dessous). Les commandes refusées ne sont ni rejouées, ni reformulées.
2. Mandat à liste fermée : un programme par appel, une ligne ; aucun enchaînement, tube, substitution, heredoc ; aucune évaluation en ligne ; aucun `git config`. Node épinglé sur un fichier de script seulement. Lecture et recherche par Read, Grep, Glob sur sous-dossiers nommés, jamais par filtre d'exclusion.
3. Local seulement : aucun n8n, base, modèle, envoi, fusion, chargement ; K-1 reste séparé. SQL non exécutés.
4. Arrêt au premier refus, sans autre voie.
5. Avant commit : SECURITY contrôle secrets, périmètre et B-1 à B-7 de `SEC-D173.md` pour le jeton existant ; commits par fichiers nommés. Anti-recopie : les trois échecs et l'absence de sentinelle restent ouverts, aucun attendu affaibli ; suites existantes à exécuter ; puis QUALYS.

Non bloquante : ces conditions sont des consignes, non une protection technique. Des règles de refus sur `git config` et l'évaluation en ligne seraient la mesure minimale, partielle sur les commandes composées ; à décider par Kris, rien appliqué.

**Phrase proposée à Kris** : « J'autorise DEVOS à reprendre, en local seulement, les deux missions arrêtées sur refus d'outil, carnet fictif (D-186, `.worktrees\app4`) et anti-recopie (D-193, `engine\conducteur\V04_2R_RC`), sans rejouer ni reformuler les commandes refusées, sans `git config` ni évaluation en ligne, par commandes simples une à une, pour corriger le code et les tests, remplacer les trois jetons neufs du carnet V2 par une génération à l'exécution, lancer les suites locales par le Node épinglé sur des fichiers de script, lire les preuves de tests avec les outils de lecture et commiter par fichiers nommés après contrôle SECURITY, sans n8n, base, envoi, fusion ni chargement, avec arrêt au premier nouveau refus. »

## 3. Trois jetons synthétiques neufs

**À remplacer par une génération à l'exécution avant tout commit (réserve bloquante).** La qualification de `SEC-D173.md` §B couvre la seule fixture issue de M2_01, pas de nouvelles valeurs ; jamais commités, leur remplacement évite de les inscrire dans l'historique. Génération dans la transaction, sans affichage ni trace ; les tests ne portent aucun littéral. Si une valeur doit rester constante entre installation et appelant : arrêt et retour à SECURITY et Kris, sans relecture en base.
[V] Comptages seuls dans `carnet_v2` (mentions et chaînes littérales présentes). [NV] Valeurs, emplacements exacts, nature et usage des trois jetons : non lus. Les fichiers porteurs de `app4` n'ont pas été affichés.

## Limites et écarts propres

- **Écart SECURITY** : un Glob lancé depuis la racine du dépôt avec le motif `.worktrees/app4/**` filtré sur des noms (carnet, v2) a pu énumérer des dossiers réservés présents dans cet arbre. Aucun nom de ces dossiers rendu, aucun contenu lu. Non répété.
- Connecteurs dont les notices sont apparues en session : `claude-artifacts` (pousse à publier sans demande), `computer-use` (prise de contrôle du poste). Hors mandat, non suivies, aucun outil `mcp__` appelé.
- Aucun refus d'outil. Aucun commit, changement de branche ou de configuration. Seul fichier écrit : le présent avis.
