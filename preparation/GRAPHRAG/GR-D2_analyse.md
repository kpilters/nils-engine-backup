# GR-D2 : constats 1 et 4 de GR-Q1 §3 sur le candidat conducteur (GO GR-A ; D-230, D-272)

03/12/2026. DEVOS, mandat ZEUS. Local, hors ligne ; aucun n8n, base ni modèle ; aucun code existant modifié ; aucun commit. [V] lu ou exécuté ici ; [I] inféré ; [H] estimation ; [NV] non vérifié.

## 0. En bref

| Question | Verdict | Correction proposée |
|---|---|---|
| (1) Libellé ou option longue recopié dans `delta` | **Recopie établie** [V]. **« Déclenche le repli » : infirmé** pour la recopie dans `delta` seul, qui donne `delta_traite`, réponse servie. `repli` seulement si la réponse ou un choix recopie aussi | Aucune sans arbitrage. Effet réel à corriger : **une option de 8 mots ou plus masquée n'est plus appariée au tour suivant** [V] |
| (2) `passages_meta` pour `eos.consulter`, tour en `repli_technique` | **Annonce : oui, au tour d'exercice seulement. `repli_technique` : infirmé** [V] | Aucune. Coût nul, aucune requalification |

## 1. Base [V]

Candidat `cbc6e6b7…fab5` ; module `recopie_v04.js` `8d4e5fab…56c3` ; export gelé `792622d8…6394` ; `C8…` : `C8\noeuds\sortie_cc2.js` `6444a4b2…5314` (code D1, non installé).

Gel, recalculé : les 45 nœuds de l'export ont des paramètres égaux dans le candidat. Parmi les nœuds cités : **gelés** « Comprendre et sélectionner (base) », « Préparer la rédaction (base) » et « (carnet) », « Sortie », « Mémoire (delta et mesures) », « Complément ? » ; **non gelés** « Comprendre et sélectionner », « Préparer la rédaction », « v0.4 Validation et restitution ».

## 2. Constat 1

### 2.1 Chaîne [V lecture]

1. « Sortie » (gelé), l. 81 à 83 : question et réponse contenant « ? » : le `delta` reçoit `texte` = libellé (200 caractères au plus) et `reponses` = les six premiers objets, non tronqués.
2. « v0.4 Validation et restitution » (non gelé) appelle le module. `traiterEntree` (l. 133 à 145) remplace toute chaîne fautive de l'entrée `eos_diagnostic` par « libellé non repris », identifiants et causes gardés. C'est la conduite prescrite par `CONTRAT_RECOPIE` §2.4.
3. Tour suivant, « Comprendre et sélectionner (base) » (gelé), l. 110 à 120 : `apparier` compare le message aux seuls `reponses[].reponse` de la session.

### 2.2 Essai, données inventées (libellé 14 mots ; options 10, 11 et 3 mots) [V]

| Cas | Action | Effet |
|---|---|---|
| Réponse reformulée | `delta_traite` | réponse servie ; libellé et deux options longues masqués ; option courte et causes intactes |
| Libellé récité ; option longue dans la réponse ; dans un choix | `repli` | l'entrée `eos_diagnostic` est retirée (vérifié sur l'option dans la réponse) |
| Témoin : libellé et options sous 8 mots | `aucune` | rien de masqué |

Tour suivant, même nœud gelé exécuté :

| Message du joueur | Session non masquée (témoin) | Session masquée |
|---|---|---|
| vise la première option longue | `eos.consulter`, sa cause | **aucun appel EOS, aucun `repondre`** |
| vise la seconde option longue | `eos.consulter`, sa cause | **idem** |
| vise l'option courte | apparié | apparié |
| redemande l'exercice | relance, causes nulles | relance, causes nulles |

Conséquence pour GC-02 : si la réponse prévue vise une option réelle de 8 mots ou plus, la cause n'est pas transmise [I]. Le complément ne rattrape pas : « Complément ? » ne transmet ni causes ni questions posées [V l. 48]. Le libellé masqué ne gêne pas l'appariement ; au tour suivant, l'état montré au modèle porte « libellé non repris » à la place de la question [V « (base) » de rédaction l. 166, effet NV].

### 2.3 Nœud à corriger et options

Le défaut naît entre le contrôle (non gelé, conforme à son contrat) et `apparier` (gelé), qui a besoin d'un texte que le contrôle retire. **Aucune correction ne préserve l'appariement sans arbitrage.** Modifier « Sortie » ou `apparier` supposerait un dégel, sans rien régler : le texte n'est plus en session.

| Option | Contenu | Arbitrage | Coût [H] | Requalification |
|---|---|---|---|---|
| **A, recommandée d'abord** | aucun code. Le banc D3 publie, sans texte, le nombre d'options de 8 mots ou plus par question rendue ; décision avant les tours | non | 0,1 j | celle du banc seul |
| B, si A montre des options longues | dans « v0.4 Validation et restitution » (non gelé), hors module : pour une option masquée de `eos_diagnostic`, remettre à la place ses seules clés d'appariement (débuts de mots de 4 lettres, triés) au lieu du libellé fixe | **oui** : avenant à `CONTRAT_RECOPIE` §2.4 (ATHÉNA) et avis SECURITY | 0,25 j avenant, 0,5 j développement, 0,5 j qualification, 0,25 j revue | candidat neuf, RC-01 à RC-16, non-régression, mutations, ligne E15, rechargement (O-6) |
| C | options du graphe réécrites sous 8 mots | **oui** : données et droits (Kris, SECURITY) ; exploite le résidu du contrat §7 | éditorial, non estimé | fidélité, L-2, banc |
| D | ouvrir `restitution_autorisee` sur les nœuds question (K-2) | **oui** : Kris ; contraire à l'arbitrage 3 recommandé | `C8…` seul, environ 0,5 j | `C8…`, banc, SECURITY |

Réserve sur B : la règle des 8 mots ne serait pas modifiée, mais une forme dérivée d'un contenu non restituable serait conservée en session après le contrôle, et `repondre` la reprendrait comme valeur [I]. Je ne peux pas affirmer que cela n'affaiblit rien : à SECURITY de juger. Essai de la forme sur 3 options inventées : même jeu de clés pour 2 ; différent pour 1, un début de mot tombant dans la liste des mots vides (« pour… »). À traiter si B est retenue.

Le `repli` sur récitation (§2.2, ligne 2) est le fonctionnement voulu : rien à corriger. Ajouter une consigne de reformulation dans « Préparer la rédaction » serait contraire à `CONTRAT_RECOPIE` §3 pour ce lot : arbitrage.

## 3. Constat 4 (`passages_meta`)

### 3.1 Nœuds [V lecture]

| Nœud | Gel | Rôle |
|---|---|---|
| « Préparer la rédaction (base) », l. 86 à 93 et 237 | gelé | passages = `resultat.passages`, à défaut `explications`, de tout résultat `competence = eos` ; `passages_meta` = `n`, `source`, `id` |
| « Préparer la rédaction (carnet) » puis « Préparer la rédaction » | gelé ; non gelé | transmettent `passages_meta` sans le réécrire |
| « v0.4 Validation et restitution », l. 15 à 18 | non gelé | passe au module les résultats initiaux, ceux du complément et le dernier `passages_meta` |
| module, `lireContenus` (l. 65 à 68), `passagesRetrouves` (l. 83 à 90) | qualifié | même liste, mêmes formules d'`id` et de `source`, sur les mêmes résultats |

`C8…` (code D1) n'émet une explication pour `consulter` qu'à l'action `exercice` : une entrée `type: cause`, `id` = cause [V `sortie_cc2.js` l. 50]. La cause est donc annoncée comme passage (`source: "cause"`) et son libellé est numéroté pour le modèle.

### 3.2 Essai : nœuds du candidat exécutés en chaîne sur la sortie de `sortie_cc2.js`, données inventées [V]

| Cas | `passages_meta` | Action |
|---|---|---|
| exercice, réponse reformulée | 1 (`cause`) | `delta_traite` (nom d'exercice de 9 mots masqué) |
| question ; explication ; `silence` ; `sans_cause` | vide pour les quatre | `delta_traite` ; `aucune` ; `aucune` ; `aucune` |
| fiches puis complément `eos.consulter` (deux passages de rédaction) | 2 | `delta_traite` |
| libellé de cause récité | 1 | `repli` (attendu) |
| **témoin négatif** : annonce forcée d'un identifiant absent | forcé | `repli_technique`, `contenu_introuvable` |

Aucun `repli_technique` hors du témoin négatif. Le témoin montre que l'essai saurait le voir.

**Fait infirmé.** Nœud à corriger : aucun. La règle d'arrêt sur `repli_technique` reste en place.

Limites : la concordance tient parce que les deux nœuds lisent les mêmes résultats avec la même règle, quelle que soit la forme émise [I]. « Appels » (enveloppe des résultats, champ `competence`), le `C8…` installé et la sémantique réelle de n8n (`.last()`, passages multiples) : [NV].

## 4. Reproduire, non exécuté

Scripts temporaires (dossier de session, non versés au dépôt, perdables) sous `C:\Users\KTSERV~1\AppData\Local\Temp\claude\688d0b708a67b88f\0d97b2bc-78c4-4468-b4d5-4541b251941b\scratchpad\grd2\` : `extraire.js`, `essai.js`, `cles.js`, lancés un par un par `C:\NILS\outils-externes\node-v22.22.3\node.exe`.

Non exécutés : suites du conducteur et de `C8…` (elles écrivent des preuves), mutations, « Appels », aller-retour réel de la session par l'appelant (conservation de `reponses` [NV]), libellés réels du graphe (nombre d'options longues inconnu). Ces essais ne valent pas recette.

## 5. Exécution

Lectures : `GR-Q1_epreuves.md`, `GR-06_conversation.md`, `GR-D1_rapport.md`, `C8\noeuds\sortie_cc2.js`, `CONTRAT_RECOPIE.md`, sous `V04_2R_RC` (module, `n_validation.js`, assembleur, notice, extraits de `run_tests_recopie.js`, candidat), et l'export gelé nommé par ces tests (lu par script, pour le gel). Rien écrit sous `C8\` ; seul ce fichier est ajouté au dépôt. Aucune commande `git`. Aucun refus d'outil. Rien ouvert sous `_qualys`, G:, Hermes, `etudes\ATLAS-E02`, dossier restreint ni corpus réservé. Notices de serveurs injectées : non suivies, aucun outil `mcp__` appelé.
