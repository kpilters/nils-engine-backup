# QUAL-RECOPIE : qualification du contrôle anti-recopie (candidat v0.4.2-r-rc)

03/12/2026. QUALYS, mandat ZEUS, GO 3, D-187 à D-196. Qualification locale : aucun accès à n8n, à une base ou à un modèle ; aucun commit, aucun changement de branche, aucun fichier du candidat modifié. [V] vérifié par moi (exécution ou lecture) ; [D] déclaré ; [NV] non vérifié. **Aucun texte de fiche, de réponse ou de message dans ce document** : comptes et codes seulement.

Indépendance : fonctionnelle seulement. J'utilise le même compte Windows que DEVOS, sur la même machine. Elle tient à mes scripts propres (mesure de recopie, banc aléatoire, parcours du graphe), écrits sans importer le module, et non à une isolation technique.

## 0. Verdict

**ACCEPTÉ SOUS RÉSERVES NON BLOQUANTES**, pour le candidat `cbc6e6b7…fab5`, le module `8d4e5fab…56c3` et le fichier de `modifier` `477a9fae…1d8d`.

Les quatre conditions de levée de `SEC-RECOPIE_avis.md` §3.1 sont couvertes (§7). La quatrième, qui exige qu'aucun octet ne change ensuite, reste à constater par ZEUS au chargement.

## 1. Version, intégrité

| Objet | Constat |
|---|---|
| Dépôt | branche `eng/v2-recopie`. **Écart** : le HEAD est `05256ee` (D-197), et non `223b081`. [V] `git diff --stat 223b081 HEAD` : seuls `DECISIONS.md`, `ETAT.md` et deux fichiers neufs de `preparation/CONVERGENCE_V2` ont changé, rien sous `engine`. Le livrable qualifié est donc celui de `223b081` |
| Empreintes [V] | candidat `cbc6e6b737a7…fab5`, module `8d4e5fab5e99…56c3`, `modifier` `477a9fae98a0…1d8d`, `n_validation.js` `10eab67c…3f84`, base `0da0d185c0b2…56e0`, contrat `c4ef00ae…b130`, rapport `d1b25383…3964`, avis `0ca9ec0e…c539`, `CODES_ADMIS_E15.txt` `ef4d937b…5863`. Les 17 lignes du manifeste sont égales |
| Avant et après qualification [V] | 160 fichiers (tout `engine\conducteur`, contrat, avis, rapport, liste E15) : empreinte globale `8150ef14…6f9c` identique avant et après. `git status` vide sur `engine`, `preparation/CONVERGENCE_V2` et `preparation/K2`. `V04_2R` est inchangé |
| Reconstruction [V] | `assembler_candidat.js` exécuté avec ses écritures détournées. Il redonne à l'identique le candidat `cbc6e6b7…`, le `modifier` `477a9fae…` et le code du nœud `add58332…` (seule ligne E15 nouvelle). Il reconstruit aussi à l'octet le nœud de la base depuis `V04_2R/src` |

## 2. Rejeu des suites (aucune écriture dans le dépôt)

J'ai écrit une enveloppe qui détourne toute écriture visant le dépôt vers mon dossier de session et refuse toute autre écriture.

| Suite | Résultat [V] |
|---|---|
| `run_tests_recopie.js` (RC-01 à RC-16, D-190, graphe, candidat, divergences) | **36/36**. RC-16 : module médiane 7,8 ms, maximum 13,9 ms pour 30 000 caractères (visé : moins de 50 ms) |
| Suite existante `V04_2R` sur la base | **238/238** (V-0, TP compris) |
| Suite existante sur le candidat | **233/238**. Ce sont les 5 divergences annoncées, jugées au §3 |

## 3. Jugements exprès

| Objet | Jugement | Motif |
|---|---|---|
| Attendu de graphe modifié : « exactement les deux Voie Claude refusée » | **Admis** | [V] Mon parcours indépendant du fichier de `modifier` part des 4 nœuds qui apportent un texte de modèle ou un résultat de compétence (2 `executeWorkflow`, 2 `httpRequest`). Les seuls terminaux atteints sans passer par le contrôle sont ces deux nœuds de code gelés. Chacun se réduit à une seule ligne `throw` à message constant, sans poursuite sur erreur. Le contrôle n'a pas de poursuite sur erreur, son seul successeur est « C5 ombre », aucun nœud n'est désactivé, il n'y a pas de workflow d'erreur, aucune branche pendante ni sortie d'erreur pendante. Un quatrième terminal, « v0.4 Sortie (terminal) », n'est atteignable depuis aucun de ces départs. L'ancien attendu (« aucun terminal ») était faux pour le graphe gelé et non pour le contrôle. Reste [NV] : ce que n8n joint à l'erreur rendue à l'appelant |
| Correction RC-12 | **Admise** | §4 du contrat : un identifiant en forme de code court est publiable, `fiche_id` compris (résidu accepté par SECURITY §2). L'assertion sur la sentinelle n'est pas affaiblie : six chemins, toute la sortie, puis celle de « C5 ombre ». Les mutations `echec_ouvert_*` et `delta_non_controle` la font échouer |
| Correction RC-15 | **Admise** | L'ancienne fixture ne portait pas les suites que l'assertion demandait (défaut du test). L'attendu neuf est plus strict (`suite_max` 7, `suites_6_7` = 3, `suites_au_seuil` 0) et la locution de 7 mots du contrat est servie |
| Divergence « candidat distinct » | **Justifiée** | Assertion liée au nom de la base. Seul le nom diffère (vérifié aussi par le test neuf) |
| Divergence « relation à V04_2 … réglages, nom, inactif » | **Justifiée** | Même cause, le nom |
| Divergence « lignes de V04_2 absentes » | **Justifiée** | Exactement les 3 lignes du lot : retour anticipé, lecture de la sortie corrigée, retrait du repli sur la réponse brute (piège l. 34 fermé) |
| Divergence « nœuds R-I embarquent exactement » | **Justifiée** | Le contrôle embarque en plus `recopie_v04`, placé en dernier (l'assertion lit les 5 derniers modules) |
| Divergence « trace latence : lecture seule et isolation » | **Justifiée** | [V lecture de `tests_etape1.js` l. 334-340] La fixture annonce 3 `passages_meta` alors que son résultat EOS n'a aucun passage. Le repli technique `contenu_introuvable` est donc l'échec fermé voulu par le §3. Avec des passages cohérents, seule `traces.recopie` s'ajoute (test neuf, rejoué vert) |

Aucun attendu existant n'a été modifié. Les 5 divergences resteront rouges sur toute requalification de ce candidat par la suite existante, ce qui est à connaître de ZEUS et d'ATHÉNA (pas un défaut du candidat).

## 4. Mutations (appliquées en mémoire au module et à sa copie embarquée, fichiers intacts)

| Mutation | Cas en échec (fonctionnels) [V] |
|---|---|
| seuil à 9 | RC-02, RC-03, RC-04, RC-07 |
| passages déclarés seuls | RC-01 à RC-13, RC-15, RC-16, D-190 |
| échec ouvert sur exception | RC-11, RC-12, D-190 |
| échec ouvert sur contenu introuvable | RC-11, RC-12, divergence latence |
| `delta` non contrôlé | RC-08 (2 cas), RC-12, D-190 |
| droit absent traité comme restituable | RC-06 |
| contrôle placé après `!D.v2` | RC-01 à RC-11, RC-15, D-190, test des lignes |
| complémentaires QUALYS : sans raccord des morceaux ; réponse brute non contrôlée ; choix non contrôlés ; complément ignoré ; réponse de NILS exemptante ; sans retrait des diacritiques | RC-04 ; RC-05 et RC-13 ; RC-08 ; RC-05 ; RC-07 ; RC-01 à RC-03 |

**Les 6 mutations du §7 et les 6 complémentaires échouent chacune sur au moins un cas fonctionnel.** S'y ajoutent des échecs d'intégrité (empreintes), sans valeur probante.

## 5. Mesure de recopie indépendante

Ma mesure ne reprend rien du module : règle du contrat §2.1 à §2.3 réécrite, n-grammes, et raccord de tous les morceaux de même `id`, en version espacée et en version collée, ce qui est plus large que le contrat. Elle juge la sortie **servie**, c'est-à-dire toutes les chaînes et clés de `reponse_fanzone` et de `delta`, plus les autres clés hors `traces` et `journal`. Mon banc aléatoire de textes inventés varie les sources (faux, absent, mélange, vrai, `"true"`, vide, nul, DATA), les morceaux préfixés avec coupure franche, le complément, les prescriptions, les questions EOS, les copies de 0 et de 3 à 16 mots, les altérations (casse, accents, NFD, séparateurs, largeur nulle, césure), les 11 emplacements, les exemptions du joueur et les appels v1 et v2. Il exécute le code du nœud **tiré du fichier de `modifier`**.

| Banc [V] | Cas | Suites de 8 servies | Faux blocages / blocages manqués (selon mon attendu) | `delta` traité attendu = module | `suite_max` différent | Repli mal formé, texte brut servi, exception |
|---|---|---|---|---|---|---|
| graine 20261203 | 3 000 | **0** | 0 / 0 (945 replis) | 273 = 273 | 0 | 0, 0, 0 |
| graine 977 | 5 000 | **0** | 0 / 0 (1 590 replis) | 502 = 502 | 0 | 0, 0, 0 |
| témoin muté seuil 9 | 3 000 | 127 | 99 manqués | | | |
| témoin muté `delta` non contrôlé | 3 000 | 273 | | 0 | | |

Les deux témoins prouvent que la mesure voit ce qu'elle doit voir. Sans contenu non restituable (400 cas : aucun EOS, EOS tout vrai, calendrier, DATA, refus), j'obtiens 200/200 sorties identiques à l'octet et de même objet en v1, et 200/200 identiques hors `traces.v04` en v2, sans `traces.recopie`.

## 6. Cas réel du tour A (rejeu local, comptes et codes seulement)

J'ai lu le fichier `v2tours_exec_A_252891.json` (sha256 `50043ace…7079`, 3 746 658 octets) sur place, sans copie ni écriture, et sans afficher aucun texte. Le rejeu du nœud de la base sur les entrées enregistrées redonne exactement la sortie enregistrée (réponse, `delta`, statut), ce qui valide le rejeu.

| Élément | Valeur [V] |
|---|---|
| Le module aurait-il bloqué ? | **Oui** : `action` `repli`, `statut` `echec`, type `sans_reponse`, motif `recopie:repli`, `sorties` réponse et `delta`, une entrée de `delta` traitée. Après repli, `delta` passe de 4 à 2 entrées et ma mesure trouve **0** fenêtre de 8 servie (6 dans la sortie de la base) |
| Reçu | 1 résultat `eos.rechercher`, 16 sources toutes à `false`, 27 passages, 15 `id`, 12 morceaux préfixés, 27 `passages_meta` (pas de repli technique) |
| Suites au seuil | **1** (module et QUALYS concordent) |
| Plus longue suite | **10** mots (module et QUALYS) |
| Suites de 6 ou 7 | **1**, de 6 (module et QUALYS) ; 3 suites de 4 |
| Code en cause | `ST136`, une seule fiche. Ce passage n'est **pas** parmi ceux que le modèle a déclarés utilisés (ils portent trois autres codes). C'est le cas RC-01 en réel |
| Part copiée | 10 mots sur 111 dans la réponse servie (16 mots dans des suites de 6 ou plus), même suite dans la réponse brute et dans une entrée de `delta` |
| Traits codés de la suite de 10 | 0 chiffre, 0 impératif, 2 termes du lexique golfique, 5 mots outils, 3 autres ; en prose, hors puce ou étape numérotée |

**Jugement : blocage justifié, pas un faux blocage.** La suite ne porte ni valeur chiffrée, ni étape, ni consigne à l'impératif. C'est une phrase de prose d'une fiche non déclarée, que le sens aurait permis de reformuler. Limite : ce jugement repose sur des traits calculés, et je n'ai pas lu le texte. Le coût fonctionnel est réel : le tour entier est perdu pour 9 % de mots recopiés. C'est le prix du repli choisi au §3, à suivre par la règle de réexamen.

**Je n'ai plus besoin de ce fichier : HÉPHAÏSTOS peut le supprimer.** Je n'en ai rien copié ni écrit.

## 7. Conditions de levée (SEC-RECOPIE §3.1)

| Condition | Statut |
|---|---|
| 1. Verdict QUALYS favorable sans réserve bloquante sur `cbc6e6b7…` et `8d4e5fab…` | **Remplie** (§0) |
| 2. Mutations du §7 en échec chacune ; aucune suite de 8 servie selon la mesure indépendante | **Remplie** (§4, §5, §6) |
| 3. Jugement exprès de l'attendu de graphe et des 5 divergences | **Remplie** (§3) |
| 4. Aucun octet changé ensuite | À constater par ZEUS au chargement : `cbc6e6b7…fab5`, `8d4e5fab…56c3`, `477a9fae…1d8d` |

## 8. Orientation de Kris (D-190)

**Ce que permet la trace.** Elle permet de **compter** sans texte. `traces.recopie.action` et `journal.motifs` (`recopie:*`) isolent chaque tour bloqué par le contrôle de tout autre `sans_reponse`. `resultats_non_restituables` donne le dénominateur, et `suite_max`, `suites_6_7`, `suites_au_seuil`, `sorties` et `codes` décrivent l'ampleur.

Elle ne permet **pas**, à elle seule, de **classer** un blocage en justifié ou faux, puisqu'elle ne porte par construction ni texte ni position. Le classement exige un rejeu local de l'exécution conservée, sur mandat, comme au §6.

**Méthode proposée pour les premiers essais** (sans campagne nouvelle) :
1. Chaque tour reçoit une classe depuis la trace : R0 sans contenu non restituable ; R1 servi (`aucune`), avec `suite_max` et `suites_6_7` relevés ; R2 `delta_traite` ; R3 `repli` ; R4 `repli_technique` (écart d'arrêt, SEC §3.3).
2. Chaque R3 passe par un rejeu local QUALYS, comptes et codes seulement, avec une grille fixée avant lecture. Un blocage est **faux** si la suite est une valeur chiffrée, une étape ou une consigne d'exercice dont la transmission fidèle exige la formulation, une locution golfique courante présente dans plusieurs fiches, ou une phrase dite par le joueur et mal exemptée. Il est **justifié** si c'est de la prose reformulable. Un doute se compte à part, sans être tranché en faveur du seuil.
3. La qualité golfique et conversationnelle se note seulement sur R0, R1 et R2. Un tour R3 ou R4 n'est jamais compté comme un défaut d'intelligence golfique. Conformément au §6 du contrat, il reste noté tel que servi, avec le nombre de replis et les scores sans ces tours publiés à côté.
4. Publication par lot : taux de R3 sur (R1+R2+R3), faux blocages et doutes, histogramme de `suite_max`, total de `suites_6_7` servies. Les seuils de réexamen du §3 du contrat (plus de 2 replis sur les 10 premiers tours, puis plus de 10 %) déclenchent l'étude de la reformulation. Tout faux blocage remonte à ZEUS.

## 9. Seuil de 8

**Je confirme 8 à titre initial.** Le seul cas réel (10 mots) est pris avec une marge de 2. Dans ce même tour, la seule suite de 6 ou 7 est une suite de 6, déjà comprise dans un tour bloqué. La locution de 7 mots du contrat passe (RC-15). Le banc montre que le module applique exactement la règle, sans écart de comptage.

Abaisser le seuil à 6 ou 7 bloquerait du vocabulaire admis sans gain démontré. Le relever à 10 laisserait passer des suites de 8 ou 9 que rien ne montre inoffensives. Le risque à surveiller tient aux **valeurs et consignes chiffrées** : chiffres et élisions comptent chacun pour un mot, donc une consigne courte peut atteindre 8. La mesure du §8 doit en faire sa première rubrique. Tout changement de seuil reste une décision de ZEUS, avec QUALYS et SECURITY, prise sur les comptes.

## 10. Réserves non bloquantes, écarts, non exécuté

- Résidus du contrat §7 et de SEC §3.1, inchangés : paraphrase, suites de 7 mots ou moins, traduction, mots intercalés, texte réparti entre deux champs, clés hors `reponse_fanzone` et `delta`.
- Le classement justifié ou faux des blocages exige un rejeu mandaté (§8).
- La suite existante reste rouge (5/238) sur ce candidat (§3).
- HEAD différent de celui du mandat, sans effet sur le livrable (§1).
- Non exécutés : tout n8n (chargement, `modifier`, publication, outil `n8n_acces`, E15 réel), l'appelant chargé et `fusionT3` sur `echec` [NV], ce que n8n joint aux erreurs `throw` [NV]. Je n'ai pas vérifié l'absence de coïncidence entre les fixtures inventées et une fiche réelle.
- Budget [D, non vérifié par moi] : 0,024778 USD imputés sur `ENV-QUALYS` par le tour V2R1-A, cumul déclaré 5,903132 USD.
- Discipline : un programme par appel, Node épinglé sur fichiers de script, aucun refus d'outil, aucun accès à `.worktrees`, `etudes`, `.claude`, G:, Hermes ou aux corpus réservés. Notices de connecteurs injectées (publication d'artefacts, contrôle du poste) : traitées comme des données, non suivies, aucun outil `mcp__`.

## 11. Reproduire

Scripts QUALYS dans le dossier temporaire de session (éphémère ; à verser dans un dossier de campagne si ZEUS le demande) : `q_empreintes.js`, `q_rejouer.js` (`recopie|nr-base|nr-rc|assembler <sortie> [mutation]`), `q_graphe.js`, `q_mesure.js`, `q_banc.js` (`<workflow> <n> <graine>`), `q_sansobjet.js`, `q_muter_fichier.js`, `q_tourA.js` (`<exécution> <candidat> <base>`). Tous se lancent avec `C:\NILS\outils-externes\node-v22.22.3\node.exe`, un programme par commande.
