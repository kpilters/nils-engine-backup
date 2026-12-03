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

## 2026-12-03 : relance HYB-L4b (DEVOS, D-299, D-300)

- Avis appliqué : `SEC-JEV-HL-2_avis.md` §3.1, préfixe [B2] redéfini à chaque appel, outil PowerShell, une commande par appel, `<qui>` = `devos`.
- **Statut : C-0, C-4 et C-5 exécutées, aucun refus.** La section ci-dessus reste le constat de la première tentative.
- **Mention obligatoire : copies non épinglées, intégrité non vérifiée.**

| Commande | Code de sortie | Verdict |
|---|---|---|
| C-0 version de Node | pas d'erreur signalée par l'outil | conforme : `v22.22.3` |
| C-4 tests du décodeur sous confinement | pas d'erreur signalée par l'outil | passée : 18 tests annoncés passés, aucun échec affiché |
| C-5 invariants sous confinement | pas d'erreur signalée par l'outil | exécutée jusqu'à sa sortie ; compteurs ci-dessous |

Aucun code de sortie numérique n'a été affiché ; aucune commande n'a été ajoutée pour le relever.

Comptes agrégés de C-5, tels qu'affichés par le script :

- violations de gardes : 0 ;
- cas signalés incohérents : 1 (une incohérence) ;
- valeurs `nb_demandes` qui ne sont pas des chaînes : 0 ;
- cas signalés avec `nb_demandes` absent (lecture non nette) : 2 ;
- série d'extraction de valeur : 20 entrées, 2 avec une valeur retenue, 18 sans valeur.

C-5 n'affiche pas de verdict global. L'incohérence signalée et la répartition de la série d'extraction sont rapportées sans jugement de conformité : DEVOS ne les a comparées à aucun attendu.

Portée et limites :

- Établi pour ce jour et ce poste : avec le chemin écrit en noms longs, les deux scripts se chargent et s'exécutent sous `--permission`. Cela concorde avec l'hypothèse du nom court sur le refus précédent, sans la démontrer à lui seul.
- Non établi : identité, provenance et stabilité des copies ; étendue du confinement (écriture, sous-processus) ; aucune coupure réseau technique. Ni mesure ni qualification ; le préalable J-a et T6 « sur copies épinglées » ne sont pas levés.
- Non exécutés : C-1 à C-3 (déjà faites, non refaites), C-6 à C-9, adaptateurs, banc. État Git non contrôlé.
- Copies laissées en place sous `jevhl\` (`src\` non modifié par cette mission) ; effacement non fait.
- Fichier du dépôt écrit : ce rapport seul, non commité. 0 USD, aucun appel, aucune action distante.
- Suite proposée : QUALYS peut dérouler le §3.2 de l'avis, DEVOS n'ayant rencontré aucun refus.
