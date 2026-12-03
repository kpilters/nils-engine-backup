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

## 2026-12-03 : adaptateur et banc P0, HYB-L4c (DEVOS, D-299, D-303)

- Avis appliqué : `SEC-JEV-B3_avis.md` §4 et §5 (avec `SEC-JEV-HL-2_avis.md` et `SEC-JEV-HL_avis.md`), outil PowerShell, une commande par appel, préfixe [B2] redéfini pour C-0, C-6 et C-7.
- **Statut : C-7 arrêtée par notre adaptateur, `ARRÊT contrat`, avant le premier cas de P0. Aucun refus (ni `ERR_ACCESS_DENIED`, ni refus d'outil ou du contrôle automatique).**
- **Mention obligatoire : copies non épinglées, intégrité non vérifiée.**

| Commande | Code de sortie | Verdict |
|---|---|---|
| Préalable 1, état Git des fichiers de l'adaptateur | pas d'erreur signalée par l'outil | conforme : aucune sortie |
| Préalable 1, dernier commit sur ces fichiers | pas d'erreur signalée par l'outil | conforme : `6ceaeda` |
| C-0 version de Node | pas d'erreur signalée par l'outil | conforme : `v22.22.3` |
| C-6 copie vers `devos\p0` (9 fichiers nommés) | pas d'erreur signalée par l'outil | passée |
| C-7 `p0.mjs` sous confinement, lecture seule | 1 | **`ARRÊT contrat : section « questions » non reconnue`** |

Comptes P0 : aucun cas exécuté, aucun `[OK]` ni `[KO]`, aucune ligne de synthèse ; compteur d'envois non affiché.

Motif, en termes de notre code (lu dans `assemblage.mjs` et `p0.mjs` du dépôt) :

- L'arrêt vient de `enumerations`, appelée par `verifierIdentite`, elle-même appelée au chargement de `p0.mjs`, avant `verifierNoms` et avant les cas.
- La condition est : la section `questions` d'un contrat n'est ni une liste non vide ni un objet non vide. C'est la « forme supposée » annoncée en commentaire comme non constatée. L'arrêt sans adaptation est le comportement écrit.
- Le message ne nomme pas le contrat en cause (limite de notre diagnostic). Les contrats sont contrôlés dans l'ordre flash, intention, information, conversation.
- Déduit du déroulement, non affiché : les imports se sont chargés, le dossier a été admis, les quatre contrats ont été lus comme objets JSON, la révision du décodeur et la révision et le modèle d'au moins le premier contrat ont passé leur contrôle.
- Non établi : la forme réelle de la section `questions` ; si l'écart vient de notre supposition ou des copies. Aucun contrat n'a été ouvert pour le chercher.

Portée et état :

- Aucune correction, aucun rejeu, aucune modification de code. Ni mesure ni qualification ; T6 et le préalable J-a ne sont pas levés.
- Non exécutés : tous les cas de P0 (dont constructions de requêtes et table), `tests_unitaires.mjs` sous `jevhl\` (exclu), banc E2-0, essai avec paramètres de composition (fichier ni créé ni copié).
- `jevhl\src\` non modifié ; `devos\p0` contient les 9 fichiers copiés ; autres copies laissées en place, effacement non fait. Aucune écriture demandée à Node, aucune coupure réseau technique.
- Fichier du dépôt écrit : ce rapport seul, non commité. Aucune empreinte, aucun chemin de G:, 0 USD, aucun appel ni action distante.
- Suite proposée : QUALYS ne s'arrête pas pour cause de refus, mais sa C-7 aurait la même issue sur les mêmes fichiers (conséquence probable, non vérifiée). ZEUS : mandater, s'il le souhaite, la mise en conformité de la lecture des contrats (constat de la forme par une voie à fixer avec SECURITY) ; toute correction annule B-3 pour les fichiers modifiés.

## 2026-12-03 : adaptateur corrigé et banc P0, HYB-L4d (DEVOS, D-299, D-307)

- Avis appliqué : `SEC-JEV-B3-2_avis.md` §3 à §5 (avec `SEC-JEV-HL-2_avis.md` et `SEC-JEV-HL_avis.md`), outil PowerShell, une commande par appel, préfixe [B2] redéfini pour C-0, C-6 et C-7.
- **Statut : C-7 exécutée jusqu'à sa sortie, P0 48/48 conformes, aucun cas KO. Aucun arrêt de l'adaptateur, aucun refus.**
- **Mention obligatoire : copies non épinglées, intégrité non vérifiée.**

| Commande | Code de sortie | Verdict |
|---|---|---|
| Préalable 1, état Git des fichiers de l'adaptateur | pas d'erreur signalée par l'outil | conforme : aucune sortie |
| Préalable 1, dernier commit sur ces fichiers | pas d'erreur signalée par l'outil | conforme : `520ddc1` |
| C-0 version de Node | pas d'erreur signalée par l'outil | conforme : `v22.22.3` |
| C-6 copie vers `devos\p0` (4 fichiers nommés, écrasement en place) | pas d'erreur signalée par l'outil | passée |
| C-7 `p0.mjs` sous confinement, lecture seule | pas d'erreur signalée par l'outil | passée : 48/48 conformes |

Aucun code de sortie numérique n'a été affiché ; aucune commande n'a été ajoutée pour le relever.

Comptes agrégés affichés par `p0.mjs` :

- cas : 48 ; `[OK]` : 48 ; `[KO]` : 0 (aucun nom ni motif à rapporter) ;
- envois tentés : 0 ;
- fichiers du dossier ignorés : aucun ; fichier de paramètres : absent ;
- le script rappelle : lectures inventées, aucune mesure.

Portée et limites :

- Établi pour ce jour et ce poste : sur les fichiers présents dans `devos\p0`, l'adaptateur au commit `520ddc1` (nos quatre fichiers recopiés) passe le contrôle de forme des contrats et ses 48 cas de P0 sous `--permission`, lecture seule.
- Non établi : identité, provenance et stabilité des copies JEV ; étendue du confinement (écriture, sous-processus) ; aucune coupure réseau technique. Le compte d'envois est celui de la garde de notre script, non une preuve réseau. Ni mesure ni qualification ; le préalable J-a et T6 « sur copies épinglées » ne sont pas levés. DEVOS ne prononce pas sa recette.
- Non exécutés : C-1 à C-5 (hors de ce mandat), `tests_unitaires.mjs` sous `jevhl\` (exclu), banc E2-0, essai avec paramètres de composition (fichier ni créé ni copié).
- `jevhl\src\` non modifié ; les cinq copies JEV de `devos\p0` non recopiées ; rien supprimé ni recréé ; copies laissées en place, effacement non fait. Aucune empreinte ni comparaison, aucun chemin de G:, aucune modification de code.
- Fichier du dépôt écrit : ce rapport seul, non commité. 0 USD, aucun appel, aucune action distante.
- Suite proposée : DEVOS n'ayant rencontré aucun refus, QUALYS peut dérouler sa séquence selon le §4 de `SEC-JEV-B3-2_avis.md`, sur mandat de ZEUS.

## 2026-12-03 : P0 et décodage hors ligne, HYB-L4e (DEVOS, D-310, D-313, D-320)

- Avis appliqué : `SEC-JEV-B3-3_avis.md` §3 puis §4.1 à §4.3, outil PowerShell, une commande par appel, préfixe [B2] redéfini pour D-0 à D-8.
- **Statut : P0 et décodage exécutés jusqu'à leur sortie. Aucun arrêt de notre code, aucun refus.**
- **Mention obligatoire : copies non épinglées, intégrité non vérifiée.**
- **Usage : intégration et non-régression, pas une mesure.**

| Étape | Verdict |
|---|---|
| §3 exemption `model` : Read puis Write du fichier de paramètres hors dépôt, la seule ligne `exemption_modele` passée à `true` | faite |
| §4.1 empreintes de nos cinq fichiers du dépôt | 5 sur 5 conformes aux attendus |
| D-0 version de Node | conforme : `v22.22.3` |
| D-1 copie de nos quatre fichiers vers `devos\p0` (écrasement en place) | passée |
| D-2 P0 sous confinement, lecture seule | passée : 48/48 conformes, 0 `[KO]`, envois tentés 0, fichiers ignorés aucun, fichier de paramètres de composition absent |
| D-3 dossier neuf `devos\dec` | créé |
| D-4 à D-7 copies nommées vers `devos\dec` (quatre modules, décodeur et quatre contrats, deux fichiers de données, paramètres) | passées |
| D-8 décodage sous confinement, lecture seule | exécuté : fichiers ignorés 0, réponses lues 80, envois tentés 0 |

Aucun code de sortie numérique n'a été affiché ; aucune commande n'a été ajoutée pour le relever.

Comptes agrégés du décodage, par famille (20 éléments chacune ; pour les quatre : ok 20, indisponible 0, absent 0, erreurs 0, exceptions 0, hors_enumeration 0, ok_sans_champ 0) :

| Compteur | flash | intention | information | conversation |
|---|---|---|---|---|
| champs_nets | 111 | 85 | 86 | 12 |
| champs_non_nets | 9 | 15 | 14 | 8 |
| valeurs_derivees | 0 | 0 | 0 | 78 |
| champs_absents | 160 | 0 | 0 | 2 |
| hors_contrat | 0 | 0 | 0 | 40 |
| non_decodes | 0 | 0 | 0 | 2 |

Lectures de référence, statuts enregistrés : ok 28, indisponible 4, absent 0, autre 0.

| Groupe | lues | identiques | différentes | source introuvable | source non décodable |
|---|---|---|---|---|---|
| type de référence (identité attendue du décodage) | 14 | 14 | 0 | 0 | 0 |
| autres types (injectés : une différence n'est pas un défaut) | 18 | 6 | 12 | 0 | 0 |

Portée, écarts et limites :

- Établi pour ce jour et ce poste, sur les fichiers présents dans les dossiers d'exécution : P0 conforme, et les 14 lectures du type de référence redonnées à l'identique par le décodage.
- Les compteurs de la famille conversation (valeurs dérivées, hors contrat, champs absents, non décodés) et les 160 champs absents de la famille flash sont rapportés sans jugement : DEVOS ne les a comparés à aucun attendu et n'en a pas cherché la cause.
- L'exemption `model` posée vaut, dans le code, pour toutes les lectures du fichier de référence, quel que soit leur type, et leur nombre n'est pas publié (avis §3). La confirmation du périmètre de D-318 sur ce point reste à ZEUS.
- Les empreintes ne portent que sur nos fichiers du dépôt ; aucune empreinte, taille ni comparaison sur les fichiers JEV ou leurs copies. Le compte d'envois est celui de la garde de nos scripts, non une preuve réseau ; aucune coupure réseau technique ; étendue du confinement (écriture, sous-processus) non éprouvée.
- Ni mesure ni qualification ; le préalable J-a et T6 « sur copies épinglées » ne sont pas levés. DEVOS ne prononce pas sa recette.
- Lecture hors des références nommées par le mandat : `SEC-JEV-HL_avis.md`, avec Read, pour vérifier que les deux noms de données des paramètres figurent parmi les douze fichiers de la copie de Kris (condition du §4). Ils y figurent.
- Non exécutés : §4.4 et §6 (QUALYS), `invariants.mjs`, banc E2-0, `tests_unitaires.mjs`, essai avec paramètres de composition. État Git et branche non contrôlés.
- Copies laissées en place, effacement non fait : `devos\p0`, `devos\dec` (neuf), et les dossiers des missions précédentes. `jevhl\src\` non modifié. Aucun chemin de G:.
- Fichiers écrits : ce rapport (non commité) et le fichier de paramètres hors dépôt (une ligne). 0 USD, aucun appel, aucune action distante.
- Suite proposée : DEVOS n'ayant rencontré aucun refus, QUALYS peut dérouler le §4.4 puis le §6 de l'avis, sur mandat de ZEUS.
