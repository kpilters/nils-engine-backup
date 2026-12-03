# HYB-L4a : exécution hors ligne des composants JEV sur copies (DEVOS)

- Date : 2026-12-03. Mandat ZEUS (D-291, D-292, D-297), doctrine MAINT-01. Avis appliqué : `SEC-JEV-HL_avis.md` §5.
- **Statut : ARRÊTÉ à C-4 sur `ERR_ACCESS_DENIED` (réserve B-6).** C-5 non exécutée.
- **Mention obligatoire : copies non épinglées, intégrité non vérifiée.**
- 0 USD, aucun appel, aucune action distante, rien commité.

## Commandes (outil PowerShell, une par appel, préfixe [B], `<qui>` = `devos`)

| Commande | Code de sortie | Verdict |
|---|---|---|
| C-0 version de Node | pas d'erreur signalée | conforme : `v22.22.3` |
| C-1 création de `t1`, `t2`, `p0` | pas d'erreur signalée | passée |
| C-2 copie vers `t1` (2 fichiers nommés) | pas d'erreur signalée | passée |
| C-3 copie vers `t2` (4 fichiers nommés) | pas d'erreur signalée | passée |
| C-4 `test_ff.mjs` sous confinement | 1 | **refus `ERR_ACCESS_DENIED` (lecture de fichier)** |
| C-5 `invariants.mjs` | non lancée | non exécutée |

## Comptes

- Tests du décodeur : aucun résultat. Invariants : aucun résultat.
- Adaptateurs, banc, C-6 à C-9 : non lancés.

## Constat sur le refus

- L'option `--permission` a été **acceptée** par ce Node (pas d'erreur d'option inconnue) et elle a agi. Le repli `--experimental-permission` n'était donc pas dans son cas et n'a pas été employé.
- Constaté : la lecture refusée est celle du module importé `qualif_flash_focus.mjs` placé dans `devos\t1`, sous le répertoire que l'option devait ouvrir en lecture. Node désigne la ressource refusée par le **nom long** du profil Windows, alors que la commande du §5 ouvre le chemin écrit avec le **nom court** (`KTSERV~1`).
- Hypothèse, non vérifiée : l'écart entre nom court et nom long explique le refus. Le §5 de l'avis avait signalé ce nom court.
- Aucune option élargie, retirée ou reformulée ; aucun autre outil ni autre moyen ; commande non rejouée.

## Ce que le résultat prouve et ne prouve pas

- Prouve, pour ce jour et ce poste : Node épinglé en `v22.22.3` ; option `--permission` acceptée ; la commande C-4 telle qu'écrite au §5 s'arrête sur un refus de lecture au chargement d'un module.
- Ne prouve rien sur le décodeur ni sur les invariants : ni réussite, ni échec, ni défaut des copies.
- Ne prouve pas : l'identité des copies avec les originaux ou avec toute autre version, leur provenance, ni leur stabilité entre copie et exécution. Aucune comparaison ni empreinte n'a été faite.
- Ne prouve pas l'étendue du confinement (écriture, sous-processus) : non éprouvée. Aucune coupure réseau technique.
- Le préalable J-a et T6 « sur copies épinglées » ne sont pas levés.

## État laissé

- Copies en place, non effacées : `jevhl\src\` (copie faite par Kris, déclarée ; non modifiée par cette mission), `jevhl\devos\t1\` (2 fichiers), `jevhl\devos\t2\` (4 fichiers) ; `jevhl\devos\p0\` créé, rien copié dedans.
- Fichier du dépôt écrit : ce rapport seul, non commité. Branche et état Git non contrôlés (hors commandes autorisées).
- Aucune sortie brute, aucun message, consigne, réponse ou code JEV reporté ici.

## Suite proposée

- ZEUS : soumettre le refus à SECURITY, seul à pouvoir réviser les commandes du §5. QUALYS ne devrait pas lancer C-4 avant cette révision : sa commande a la même forme (conséquence probable, non vérifiée).
- Puis nouveau mandat pour C-4 et C-5.
