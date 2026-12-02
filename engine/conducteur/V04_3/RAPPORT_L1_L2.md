# V043-L1L2 — Rapport de DEVOS : politique « approfondir ou répondre » (module) et harnais multitours

- **Mission** : V043-L1L2. **Mandant** : ZEUS, GO 3, D-114, D-121. **Date** : 02/12/2026. **Branche** : `eng/v043`. Aucune fusion.
- **Statut de livraison** : livré, **non qualifié**. **Un point arrêté** : le compte des questions au grand jeu (précision P-2), retour à ATHÉNA (§4).
- **Contrat** : `preparation/ENG-05/CONTRAT_DEBRIEF_v1_2.md` (§B4, §B6, §B7, §B9, §B16), v1.1 §B3 à §B4 pour ce qu'il reprend ; `PLAN_V043_v1.md` §2 à §4 ; ENG-09 v1 à v1.3 (contexte).
- **Node** : `C:\NILS\outils-externes\node-v22.22.3\node.exe` (v22.22.3).
- **Notation** : [V] vérifié ; [D] déclaré ; [I] inconnu.

## 1. Notice

`src/approfondir_v04.js` est un module pur (`nils.v04.approfondir@1`). Il n'est **branché sur aucun nœud** : aucun candidat n'est assemblé, aucun comportement ne change.

| Fonction | Rôle |
|---|---|
| `decider(x, opts)` | décision du tour selon §B6.2 : ligne, `decision`, opérations de session, appel EOS de la suite (forme R-8), consigne, compte |
| `evaluerQuestion(e)` | question rendue par la compétence : absente, déjà posée, déjà connue (AR-1), garde et troisième question (AR-3) |
| `issueOuverture(ev)` | `ouvrir` ou `repondre_direct` (AR-0) |
| `compterQuestions(e)` | compte d'un diagnostic (§B7), P-1 au tour de RK-9 ; non lisible au grand jeu |
| `filtreConnu`, `questionDiagnostic`, `lireMotifs`, `apresMarqueur` | briques, exportées pour L4 et les tests |

`poser: true` veut dire « proposable au modèle », pas « enregistrée » (AR-12, lot L4). L'appelant du module fournit ce que L1 ne peut pas établir : la demande d'aide, l'appel d'ouverture (S-5, débrief), les messages précédents **du même fil** (lot C), le message après tolérance v0.4 (`message_lu`), l'état de RK-9.

`tests/harnais_multitours.js` (L2) enchaîne des tours hors ligne : décision, résultat de compétence synthétique, évaluation, delta, fusion T3, historique. Famille technique avec compétence seulement. L'enregistrement de la question y **imite** « Sortie » ; les nœuds ne sont pas exécutés.

## 2. Reproduction et résultats [V]

```
C:\NILS\outils-externes\node-v22.22.3\node.exe C:\NILS\nils-engine\engine\conducteur\V04_3\tests\tests_l1_l2.js
```

Résultat : **34 / 34, 0 échec, 0 ignoré**, code de sortie 0 ; les 15 identifiants exigés sont présents (TA-01 à TA-07, TA-09 à TA-11, TA-16 à TA-19, TA-23). Deux exécutions successives : fichiers de preuves identiques (`.txt` `5b4173e8…`, `.json` `33b20fd6…`).

| Critère (plan §3, L1-L2) | Preuve |
|---|---|
| TA listés, 0 échec, 0 ignoré | `tests/PREUVES_TESTS_HORS_LIGNE_L1_L2.txt` |
| Recopie d'`apparier` identique à CS l. 110-114, ligne citée | module l. 17 (citation) et l. 18-22 ; test qui compare les cinq lignes à l'extrait CS et au code du nœud gelé de l'export |
| Module sans horloge ni réseau | TA-23 : lecture du code (motifs interdits), exécution dans un contexte isolé sans horloge, sans chargeur de modules ni hasard |
| Deux exécutions identiques | TA-23 (entrées gelées), test L2 à six tours, comparaison des fichiers de preuves |

Un échec pendant le développement : TA-10, causé par ma fixture (le message citait un mot d'une réponse attendue, donc AR-1 filtrait avant AR-3). J'ai changé le mot du message synthétique ; ni l'attendu ni le module n'ont changé.

**Non exécuté** : TA-08, TA-12 à TA-15, TA-20 à TA-22, TA-24 (lot L4) ; V-0 et candidat (rien n'est branché) ; suites de v0.4.0 à v0.4.2-r (aucun fichier existant modifié). Le test à six tours du harnais ne vaut pas TA-24.

Les données sont synthétiques et étiquetées (`tests/fixtures_synthetiques_ta.js`) : réponses attendues sous forme de noms d'animaux, identifiants `Q-SYN-`, causes `C-SYN-`. Les seuls textes golfiques sont une intention de cas du contrat (AR-QR-13, preuve D-1) et les mots de secteur.

## 3. Relevé D-1 : forme de `q-<tour>` [V]

Source : nœud « Sortie » du candidat v0.4.2-r (`0da0d185…`), `jsCode` sha256 `fef96fb9…`, lignes 65, 69, 93 et 97 ; nœud « Lire l'appel », lignes 93 à 111.

```
{ op: 'question', id: 'q-' + (tour_id ?? 'x'), texte: <dernière phrase interrogative, 200 car.>,
  sujet_id: <x.sujet_id>,      // clé supprimée si x.sujet_id est null ou absent (l. 93)
  fiche: <joueur> }            // seulement avec identité autorisée (l. 97) ; retirée à la relecture
```

- **Absents** : `cle`, `secteur`, champ de tour (hors `id`), fil, famille, `reponses`.
- Émise seulement si `statut = ok`, si la réponse **finit** par « ? » et si le delta ne porte aucune autre question (l. 69). Une question EOS la remplace (l. 82).
- `historique[]` garde `tour_id`, `null` si l'appelant ne le donne pas ; 10 éléments au plus.
- **Grand jeu** : le code gelé « Comprendre et sélectionner », exécuté sur l'intention AR-QR-13 sans compétence, ne pose aucun sujet. `sujet_id` vaut `null` dans une session neuve, et **le sujet précédent** (essai : un sujet `calendrier`) sinon.

Preuves exécutables : groupe « D-1 relevé » des tests.

## 4. P-2 : point arrêté, retour à ATHÉNA

**Constat.** P-2 n'est pas lisible de façon sûre avec ce qui existe.

1. **Branche « même `sujet_id` »** (E5 §B7). Sans compétence, `sujet_id` est absent ou hérité d'un sujet sans rapport (§3). Des `q-*` d'un autre propos peuvent le partager.
2. **La bascule de P-2 est mal placée** : elle ne passe au repli que si `sujet_id` manque. Avec un sujet hérité, la clé est présente et fausse.
3. **Repli « `q-*` consécutives du même fil technique »**. La consécutivité se reconstruit (`id` et `historique[].tour_id`, quand l'appelant le fournit). L'appartenance au **même fil** n'est enregistrée ni dans `q-<tour>` ni dans `historique[]`. Le fait `fil_technique` prévu par ENG-09 ne porte que la valeur courante, et le lot C qui calcule le fil (v0.4.2-r, étape 2) n'est pas développé.

**Ce qui est fait en conséquence.** Au grand jeu : `n_questions: null`, `compte_motif: 'p2_non_lisible'`. Aucune garde AR-3 n'y est appliquée ; les `q-<tour>` ne sont pas traitées comme questions du diagnostic. TA-04 (AR-0) et TA-09 à TA-11 (AR-3, sur fixtures EOS et débrief) n'en dépendent pas. AR-QR-13 et AR-QR-20 restent sans couverture par le code.

**Options à arbitrer (ATHÉNA)** : (a) le lot C rend la liste des tours du fil courant (sa lecture « jusqu'à la dernière rupture », ENG-09 v1.2 RK-4 a′) et P-2 compte les `q-<tour_id>` consécutives de cette liste, sans lire `sujet_id` au grand jeu ; sans `tour_id`, compte non lisible. (b) « v0.4 Validation » marque la question au moment où elle est posée (famille, secteur du fil) par une opération de session : extension de K-9, avis SECURITY. Je recommande (a) si aucune opération nouvelle n'est souhaitée.

**P-1** : appliquée au tour même de RK-9 (compte 1, source `modele`). **Aux tours suivants elle n'est pas lisible** : rien dans la session ne dit qu'une `q-<tour>` a été posée sous RK-9. En putting et petit jeu, le compte suit alors `questions_posees` d'EOS et peut laisser passer une question de plus. Même arbitrage que P-2.

## 5. Contestations et ambiguïtés du contrat (ATHÉNA, par ZEUS)

Le module applique le texte tel qu'écrit.

| N° | Constat | Effet |
|---|---|---|
| A-1 | La question `eos_diagnostic` n'a aucun champ de tour : « active » ou « en sommeil » (v1.1 §B3.2) n'est pas lisible pour EOS. Le module tient la dernière question EOS ouverte pour active (R-8 en service) | après `suspendre`, la réponse courte suivante peut être lue comme sa réponse (contraire à l'esprit de TD-27) ; la ligne 10 est inatteignable pour la famille technique |
| A-2 | CHANGEMENT reprend CS l. 214 (`^ (et \|sinon \|…)`) et la ligne 4 précède la ligne 6 (en v1.1, E-6 précédait E-10) | « et … » en tête d'une réponse, même appariée, suspend ; c'est le deuxième tour d'AR-QR-13 |
| A-3 | DIRECT (ligne 3) précède l'appariement | la variante de TD-33 « Surtout au putting, donne-moi un exercice » donne `sortie:directe`, pas `poursuivre` (L7) |
| A-4 | AR-6 : le résultat d'un test est lu comme la réponse « à la question laissée ouverte », mais la ligne 8 ferme la question « ne sait pas » | si aucune autre question n'est ouverte, le résultat annoncé n'est pas rattaché ; TA-16 ne couvre que la question restée ouverte |
| A-5 | Ligne 9 « aucun appel de diagnostic », alors que « (base) » relance EOS et ferme la question quand le joueur redemande un exercice sans répondre (CS l. 125-129) | à trancher avant L4 |
| A-6 | AR-3 (iii) : « impatience » n'a pas de motif propre | le code ne voit que DIRECT, DECISION et les fermetures correspondantes ; le reste revient au modèle |
| A-7 | MARQ contient « plutôt » : « à droite plutôt » ne laisse rien après le marqueur | non apparié par le code (lecture par le modèle) ; AR-1 ne filtre pas non plus |

## 6. Lectures de DEVOS (à confirmer)

1. Ligne 1 : seulement si une question de diagnostic est ouverte. Lignes 2 et 3 : appliquées même sans question ouverte (elles empêchent d'en poser une). Ligne 4 : question active seulement.
2. Choix de la question du tour : débrief posée au dernier tour, sinon dernière question EOS, sinon débrief ouverte (TD-34 et TX-2).
3. « Compétence sans lien » (technique) : toute compétence autre qu'EOS, ou un appel EOS d'un autre secteur. Débrief : v1.1, E-6 c.
4. Ligne 7 en EOS : la « question précédente » est le dernier élément de `posees` ; sa réponse est réécrite et la question courante fermée « remplacée ».
5. AR-1 lit le message après le dernier marqueur d'autocorrection, puis les deux messages précédents (le plus récent d'abord), puis les réponses enregistrées.
6. Plafond de 3 appels, identité, retrait d'appels de « (base) », trace §B11 : lot L4. Débrief : aucun appel construit (interface [H-P1]), `suite` porte le fil.

## 7. Dépendances, limites

- [I] (h) d'E5 §B12 : « Sortie » recopie les réponses telles qu'EOS les rend ; la présence de `causes` dépend de `kg_consulter`. Les fixtures la supposent.
- Tolérance v0.4, fil technique, RK-9 : lot C, non développé.
- **Script de reproduction** : non modifié. Recomptage EX-3 en lecture (`-Recompter` sur le dépôt, quatre profils) [V] : 100 fichiers `.js`, 0 occurrence hors exception, CONFORME. **Aucun changement requis pour L1-L2.** À L3, il faudra un profil v0.4.3 et, si le lanceur hérité (ligne 70) est copié dans `V04_3/tests/run_tests_hors_ligne.js`, ajouter `V04_3` aux `ExceptionII` : non fait. Mon lanceur porte un autre nom (`tests_l1_l2.js`) pour que la copie de L3 n'écrase rien.

## 8. Accès et incidents

Aucun fichier de `qualification/banc_qr/reserve/` ni sortie de campagne réservée ouvert. Aucun appel de modèle, aucun réseau, aucun accès réel, aucun secret. Aucun refus d'outil. Un script de relevé temporaire, en lecture, a été écrit dans le dossier temporaire de session.

## 9. Fichiers touchés (tous neufs)

| Fichier (`engine/conducteur/V04_3/`) | SHA-256 |
|---|---|
| `src/approfondir_v04.js` | `6c1054c5cc6e95a416a2a219e52ded26ce880bf4a0ff0b0edf26ad193294c447` |
| `tests/tests_l1_l2.js` | `5c0723ef8c9d4b05d3e856c71248d9d90d51047cc38de24f257262081b96ab06` |
| `tests/harnais_multitours.js` | `e807c89346f2de6d4252532fe13596f64423dcb66e5a7c18b9eb26247341b5b4` |
| `tests/fixtures_synthetiques_ta.js` | `5b54b5624534070cc1656337ac1f2e59ed65182b8d8693fd584f39de7260987d` |
| `tests/PREUVES_TESTS_HORS_LIGNE_L1_L2.txt` | `5b4173e8ba1ed05f181635dfd17911f5eb0f5f3a878fc05ae25088f5e195d1fc` |
| `tests/PREUVES_TESTS_HORS_LIGNE_L1_L2.json` | `33b20fd6ea31a10c0691caf1525506599f44ca7eaecb599cc829d15543eb877a` |
| `RAPPORT_L1_L2.md` | ce rapport |

**Prochaine action proposée** : ATHÉNA tranche P-2, P-1 (tours suivants), A-1, A-2, A-4 et A-5 avant L4 ; QUALYS qualifie L1-L2 hors ligne.

---

## 10. Reprise V043-L1L2-R (contrat v1.3)

- **Mission** : V043-L1L2-R. **Mandant** : ZEUS, GO 3, D-121, D-122. **Date** : 02/12/2026. **Branche** : `eng/v043`, départ `a107f81`. Aucune fusion.
- **Statut** : livré, **non qualifié**. Aucun point arrêté. Lectures à confirmer au §10.5.
- **Contrat** : `preparation/ENG-05/CONTRAT_DEBRIEF_v1_3.md` (delta sur la v1.2), actions du §5.1.
- **Remplace** dans les §1 à §9 : le point arrêté P-2 (§4), les arbitrages demandés (§5, A-1 à A-7), les résultats (§2) et les empreintes (§9). Les relevés D-1 (§3) restent valables.

### 10.1 Notice

Le module reste pur et **branché sur aucun nœud** (`nils.v04.approfondir@1`).

| Objet | Changement | Contrat |
|---|---|---|
| `marquer(e)` (nouvelle) | marque `diag` des questions du modèle et d'EOS, clôtures `q-<tour>`, relance unique, `clos`, fermeture différée d'une question EOS, reformulation réémise, réémissions | §1.2, §1.3, §1.5, A-1, ligne 10 ter |
| `compterQuestions` | entrée `secteur` ; compte les marques ; `bunker` = `petit_jeu` ; motifs `secteur_absent`, `tour_id_absent` ; plus de `p2_non_lisible` ni de `rk9` | §1.3 |
| `questionDiagnostic`, `decider` | `q-<tour>` marquées ; sommeil EOS ; marqueurs forts ; A-3 ; lignes 3 bis, 10 bis, 10 ter ; liste des décisions inchangée | §2 |
| `evaluerQuestion` | entrée `decision` : motif `sortie` aux quatre décisions de sortie | §2 |
| `apresMarqueur` | « plutôt » final : message entier | A-7 |
| `FERMETURES` | ajout de `répondue` ; la relance de « (base) » compte comme impatience | §1.5, A-5 |
| Harnais | marquage imité, question du modèle (grand jeu), fusion T3 inchangée | §5.1 |

**Entrées** : `decider` reçoit `opts.secteur_message` et `opts.fil` ; `marquer` reçoit `comprehension_v04`, `tour_id`, `session`, `historique`, `delta`, `decision`, `question_id`, `forme`, `rk9`, `fil`, `demande`, `message_court`, `reponse_comprise`, `reponse_servie`, et `fiche` (fournie seulement si l'identité l'autorise).
**Sorties ajoutées à `decider`** : `garde_atteinte`, `troisieme` (`permise` ou `refusee:<motif>` après deux questions), `signaux`, `remplace_appel_eos` (A-4). À la garde, `consigne.conclure` est vrai. Les textes de consigne du §3 ne sont pas codés (L4, K-5).

### 10.2 Reproduction et résultats [V]

```
C:\NILS\outils-externes\node-v22.22.3\node.exe C:\NILS\nils-engine\engine\conducteur\V04_3\tests\tests_l1_l2.js
```

**50 / 50, 0 échec, 0 ignoré**, code 0 ; 30 identifiants exigés sur 30 (ceux du §2, plus TA-25 à TA-39). Deux exécutions successives : preuves `.txt` et `.json` identiques à l'octet (`cmp`). Module sans horloge ni réseau : TA-23.

Au premier passage de la reprise : 49 / 50. L'échec portait sur une séquence **nouvelle** ajoutée par moi dans TA-16 (harnais) : j'attendais un refus de la troisième question après un résultat relu par la ligne 10 bis. A-4 remplace « ne sait pas » par la réponse, la condition (ii) d'AR-3 ne s'applique donc plus. J'ai corrigé cet attendu neuf, non le module (voir L-4).

**Non exécuté** : TA-08, TA-12 à TA-15, TA-20 à TA-22, TA-24 (L4) ; V-0 et candidat ; suites de v0.4.0 à v0.4.2-r ; recomptage EX-3 (script de reproduction non relancé, non modifié).

### 10.3 Attendus de test modifiés

| Test | Avant | Après | Ligne du contrat v1.3 |
|---|---|---|---|
| TA-04 | `n_questions: null`, `p2_non_lisible` | compte lisible (0 sans marque, 2 avec) ; `secteur_absent` ; entrées `fil`, `secteur`, `tour_id` ajoutées | §1.3 (« le motif `p2_non_lisible` est supprimé ») ; §5.1, tests modifiés |
| P-1 | entrée `rk9` de `compterQuestions` | question marquée en session ; marque vérifiée pour chaque `forme`, sauf `echange` ; attendus de compte inchangés | §1.2 (« P-1, au tour de RK-9 ») ; §5.1 |
| TA-16 (harnais) | motif `deja_posee` ; question posée au tour « ne sait pas », troisième refusée | motif `sortie` ; aucune question à ce tour ; séquence 10 bis ajoutée | §2, « Sans nouvelle question à un tour de sortie » ; A-4 ; §5.1 |
| TA-17 | `variante girafe, dis moi juste quoi faire` : `sortie:directe` | en plus : réponse enregistrée, causes transmises | A-3 ; §5.1 |
| TA-19 | cas existants | ajout de `sinon` et du cas `et` en tête (`lecture_modele`) | A-2 ; §5.1 |
| **L2, six tours** (**absent de la liste du §5.1**) | 4e décision `lecture_modele` | `aucune` : la question est en sommeil après la suspension ; entrées inchangées ; titre corrigé (« clôture ») | A-1 (« les lignes 3, 4, 7, 8, 9 […] n'agissent pas ») ; TA-31 |

Les autres attendus antérieurs sont inchangés. La liste des identifiants exigés et l'en-tête du fichier de tests sont complétés.

### 10.4 Listé, non codé

- **L3** : copie de v0.4.2-r vers `V04_3/` ; trace débrief `@2` (TD-44) ; citations CS (CA-14) ; profil v0.4.3 du script de reproduction (§7).
- **L4** (§5.2) : branchement de `marquer` et des réémissions ; retrait de `q-<tour>` quand une question EOS est réémise ; consigne du §3 ; schéma `reponse_comprise` et TA-12 à TA-14 ; AR-12 (`non posée`) ; identité, **plafond de 3 appels (dont celui d'A-2)**, retrait ou remplacement d'appels de « (base) » (A-4) ; trace §B11 (sans `diag.tour`) ; TA-08, TA-15, TA-20 à TA-22, TA-24.
- **[I] à constater en L4 avec preuve** : rien après « v0.4 Validation » ne réécrit le `delta` ; l'appelant conserve `diag` à la fusion ; `tour_id` présent dans l'historique.
- **Lot C de v0.4.2-r** (§6) : sortie en mémoire de `comprehension_v04` (secteur du message, fil, deux messages précédents, message court, `reponse_a`, demande d'aide, appel S-5, état de RK-9) ; « et » en tête ne rompt pas seul le fil (précision d'ENG-09 v1 §5.1, avant L0, D-122).
- **Hors DEVOS** : avis SECURITY S-1, ligne d'avenant K-9, K-5, Q-D.

### 10.5 Lectures de DEVOS et ambiguïtés (ATHÉNA, par ZEUS)

| N° | Point | Lecture codée |
|---|---|---|
| L-1 | `secteur_absent`, `tour_id_absent` quand une compétence compte déjà | au grand jeu : `n: null` ; avec `questions_posees` d'EOS : ce compte reste lu (sans secteur, motif `secteur_absent`, marques non ajoutées). Sinon TA-09 à TA-11 et le « comportement actuel » d'A-1 tombaient |
| L-2 | A-1 (ligne 3 sans effet en sommeil) et A-3 (écrit pour la question active) : demande directe qui apparie une question EOS en sommeil | `sortie:directe`, la fermeture porte la réponse (ligne 6 conservée) ; sans appariement, la question reste en sommeil |
| L-3 | A-4, « diagnostic non fermé par une sortie » : la marque n'a que `clos`, posé aussi par une conclusion | `clos: true` empêche la ligne 10 bis, quelle qu'en soit la cause. **À trancher** |
| L-4 | A-4 écrase « ne sait pas » par la réponse | une troisième question redevient possible. **À confirmer** |
| L-5 | Ligne 10 ter, « au tour suivant » | `differe` repasse à `false` au marquage du tour suivant, appel fait ou non. Si une `q-<tour>` marquée est active à ce tour, elle l'emporte et l'appel différé est perdu. **À confirmer** |
| L-6 | Question EOS lue par le modèle : seconde absence, ou `reponse_comprise` absente | absente = `aucune` ; une reformulation, puis `sans réponse` avec appel différé (AR-4). Une valeur hors liste est traitée comme `autre` (v1.2 §B10), aucun texte libre n'entre en session |
| L-7 | Relance d'une `q-<tour>` | la question et sa reformulation se ferment ensemble. Une absence sans reformulation ne laisse aucune trace : elle n'est pas décomptée comme « première » |
| L-8 | `q-<tour>` marquée `clos` et encore ouverte | n'est plus une question de diagnostic |
| L-9 | Ligne 11 et question en sommeil | une demande d'aide sur un autre secteur nommé, ou quand seule une `q-<tour>` sommeille, atteint la ligne 11 |
| L-10 | Ligne 10, motif `RETOUR` pris à la lettre | « revenons à » un autre secteur, sans question en sommeil de ce secteur, reprend la plus récente |
| L-11 | `question_source` d'une question EOS proposée après une question du modèle comptée | reste `modele` (attendu du test P-1 conservé) ; sens de §B11 à confirmer |
| L-12 | Sortie d'une question de débrief | ne clôt aucune marque technique |
| L-13 | `q-<tour>` marquée active et question EOS en sommeil appariée par le message | le module suit la question active ; « (base) » (R-8) lira la réponse EOS. À contrôler en L4 |

### 10.6 Accès et incidents

Aucun contenu de `qualification/banc_qr/reserve/` ouvert. **À signaler** : une commande de repérage a passé `qualification/banc_qr/*` à `wc -l`, sortie entièrement supprimée (`head -0`) : aucun contenu ni compte affiché, rien utilisé. Elle n'était pas nécessaire et n'a pas été répétée. Aucun appel de modèle, aucun réseau, aucun accès réel, aucun secret, aucun refus d'outil. Aucun contenu golfique inventé : fixtures synthétiques ; les seuls messages golfiques sont des intentions de cas écrites au contrat (AR-QR-13) et des mots de secteur.

### 10.7 Fichiers touchés

| Fichier (`engine/conducteur/V04_3/`) | SHA-256 |
|---|---|
| `src/approfondir_v04.js` | `498b212c47deaf44ac606be2a60e34ee31f979828f71e99c9dc2fb7f206288c3` |
| `tests/tests_l1_l2.js` | `b4768cdf8abde83c77c148d1df3cabc5e2c1bb806318bc059d4f7be3ebf27412` |
| `tests/harnais_multitours.js` | `1d48cfb5f815f3eaa11d0aef075d63894b48ce192bd39f854ffb74f5c31ce159` |
| `tests/fixtures_synthetiques_ta.js` | `bf4b4bec04e960e5ca0b00d174b2af7c609126e40216cb429c95163bd915121c` |
| `tests/PREUVES_TESTS_HORS_LIGNE_L1_L2.txt` | `1fdc4c3668d89ec47d1d82b66baf1b0ad55ce1ab996453a9d9a2908bab7928f3` |
| `tests/PREUVES_TESTS_HORS_LIGNE_L1_L2.json` | `272bc4474da954d7d17358a46b6870ab8b8177896e1786b964fd53e8705a3947` |
| `RAPPORT_L1_L2.md` | ce rapport |

Aucun nœud ni dossier de candidat modifié ; rien dans `qualification/`, `preparation/`, `outils/`.

**Prochaine action proposée** : QUALYS qualifie L1-L2 hors ligne ; ATHÉNA confirme L-3, L-4, L-5 et L-11 avant L4.

---

## 11. Correction V043-L1L2-C1 (cycle n° 1 sur E-1 ; contrat v1.4)

- **Mission** : V043-L1L2-C1. **Mandant** : ZEUS, GO 3, D-123, D-124. **Date** : 02/12/2026. **Branche** : `eng/v043`, départ `a31ffdb`, livraison du code `0183daa`. Aucune fusion.
- **Statut** : livré, **non qualifié**. Le refus de L1 reste applicable jusqu'à la requalification de toute la série (D-123).
- **Contrat** : `preparation/ENG-05/CONTRAT_DEBRIEF_v1_4.md` (proposé), actions du §4. `ENG-09` v1.4 (L0) : non codé.
- **Remplace** les résultats (§10.2) et les empreintes (§10.7). Les lectures L-3, L-4, L-5, L-10 et L-11 du §10.5 sont tranchées par la v1.4.

### 11.1 Cause de E-1

Dans `decider`, quand la question désignée venait du modèle, ou sans question, `questions_posees` recevait les identifiants de **toutes** les questions EOS de la session, sans filtre de secteur ni de clôture. À la ligne 11, le secteur lu pouvait aussi être celui d'une question en sommeil d'un autre secteur. Les tests de la reprise ne mêlaient jamais deux diagnostics au moment de juger une troisième question.

**Correction** : une seule fonction (`lecturesTroisieme`) lit les questions du §1 pour `decider` et `evaluerQuestion` : questions du modèle et EOS marquées du secteur compté, non closes ; chaîne `posees` de la seule question désignée EOS. AR-1 (`reponsesEnregistrees`) est inchangé (R-1).

### 11.2 Notice

Le module reste pur et branché sur aucun nœud (`nils.v04.approfondir@1`).

| Objet | Changement | v1.4 |
|---|---|---|
| `decider` | diagnostic lu pour `troisieme` ; 10 ter avant la ligne 9 sur une « q-<tour> » active ; quatre conditions de 10 ter ; ligne 11 « tout le connu » (`suite.questions_posees`, identifiants et causes au même symptôme) ; retour qui nomme un autre secteur | §1 ; §2 L-5 points 2 à 4 ; L-10 |
| `evaluerQuestion` | mêmes questions lues ; motif `troisieme_refusee:observation` ; `question_source` : `eos` ou `debrief` | §1 ; L-4 ; L-11 |
| `marquer` | pas de clôture par conclusion en attente d'essai ; `diag.observe` ; `differe` jusqu'à l'usage ; `diag.tour` au tour de la lecture ; entrée **nouvelle** `appel` | L-3 ; L-4 ; L-5 point 1 |
| Harnais | passe `suite.questions_posees` à l'évaluation (la question enregistrée garde les paramètres de l'appel) ; passe `appel` au marquage | §4 |

### 11.3 Reproduction et résultats [V]

```
C:\NILS\outils-externes\node-v22.22.3\node.exe C:\NILS\nils-engine\engine\conducteur\V04_3\tests\tests_l1_l2.js
```

- **62 / 62, 0 échec, 0 ignoré**, code 0 ; 37 identifiants exigés sur 37.
- Deux exécutions successives : preuves `.txt` et `.json` et sortie console identiques à l'octet (`cmp`).
- Module sans horloge, réseau, environnement ni dépendance : TA-23.
- **Contre l'ancien code** (module `498b212c…`, nouveaux tests, harnais et fixtures, dans une copie miroir temporaire tirée de `a31ffdb` par `git archive`) : **47 / 62**, 15 échecs : les 3 tests modifiés ci-dessous et les 12 nouveaux (TA-40 à TA-46), dont les deux TA-40 (E-1, lignes 9 et 11 : `refusee:ne_sait_pas` au lieu de `permise`).
- Au premier passage de la correction : 60 / 62. Deux erreurs dans **mes nouveaux** tests, corrigées dans leurs entrées, sans changer d'attendu ni le module : TA-41 grand jeu (tour sans question ni demande, famille non fournie) ; TA-44 harnais (mon deuxième tour valait conclusion et fermait le diagnostic). Après ce passage, une retouche du module (L-3 lit aussi les marques modifiées au tour), puis les deux exécutions ci-dessus.
- Les cas G-05, G-07, G-06, A-07 et C-07 de QUALYS : **non rejoués** ; son script n'a pas été ouvert. TA-40, TA-41, TA-43 et TA-44 couvrent les situations décrites au rapport de qualification, avec mes données.

### 11.4 Attendus antérieurs modifiés

| Test, ligne | Avant | Après | Justification (v1.4) |
|---|---|---|---|
| « P-1 », attendu final | `[ev.n_questions, ev.question_source]` = `[2, 'modele']` | `[2, 'eos']` | §2 L-11 : `question_source` désigne la question proposée ; §4 « Tests modifiés » |
| TA-16 (harnais), séquence 10 bis, attendu | `['10 bis', true, true, true]` (ligne, 2ᵉ posée, 3ᵉ posée, troisième) | `['10 bis', true, false, 'troisieme_refusee:observation', false, 'refusee:observation']` | §2 L-4 : après l'essai, la troisième est refusée, motif `observation` ; §4 |
| TA-16 (harnais), commentaire de cette séquence | « (ii) ne s'applique donc plus » | refus après l'essai | §2 L-4 |
| TA-16 (harnais), ligne ajoutée | néant | `diag.observe` vrai sur la question réécrite | §2 L-4 |
| TA-38, marquage du tour qui suit 10 ter | sans `question_id` | reçoit `question_id` ; attendu `[false, 'variante girafe']` inchangé | §4 « Tests modifiés » ; L-5 point 1 |
| TA-38, assertion ajoutée | néant | marquage sans appel : `differe` reste vrai | L-5 point 1 : `differe` ne tombe plus sans appel |

La ligne `egal(c.session.questions[0].reponse, 'option lama')` et tous les autres attendus antérieurs sont inchangés. Ajouts : TA-40 à TA-46 (12 tests), liste des identifiants exigés, en-tête. Fixtures inchangées.

### 11.5 Lectures de DEVOS et limites (ATHÉNA, par ZEUS)

| N° | Point | Lecture codée, effet |
|---|---|---|
| R-1 | « mêmes questions lues » (§4) | appliqué à la troisième question (titre du §1). AR-1 lit comme avant : chaîne passée par l'appelant et questions du modèle du secteur |
| R-2 | Ligne 11, question EOS fermée `non posée` | non listée dans `suite.questions_posees` (AR-12 : elle n'a pas été posée) |
| R-3 | Ligne 11, « appel sur ce secteur » | tout `eos.consulter` du secteur consomme `differe`, même avec un autre symptôme : la réponse lue ne part alors jamais avec ses causes. **À confirmer** |
| R-4 | `marquer` ne connaissait pas l'appel | entrée `appel` ajoutée ; sans elle, la ligne 11 ne consomme pas `differe` |
| R-5 | Après la ligne 11 avec un **autre** symptôme | paramètres inchangés (lettre), donc la chaîne `posees` de la nouvelle question ne porte pas les questions EOS de l'autre symptôme : aux tours suivants `n` les oublie et peut laisser passer une question de plus. AR-3 les lit toujours par leur marque. **À trancher** |
| R-6 | L-10, « suite : lignes 10 ter à 12 » | seule la ligne 10 est écartée ; les conditions de 10 bis sont inchangées |
| R-7 | L-5 point 3, « demande d'aide » | une demande de débrief n'en est pas une |
| R-8 | Ordre des motifs de refus | `ne_sait_pas`, puis `observation`, `impatience`, `decision` |
| R-9 | « réécrite au tour même » dans `evaluerQuestion` | détectée avec `decision: 'poursuivre'` et `ops_tour` ; L4 doit passer les deux |

Limites : LB-10 (v1.4) se voit au grand jeu (TA-41) : tant que le « ne sait pas » reste la dernière question et son tour dans l'historique, les conclusions ne ferment pas. Sans question ni demande, le compte n'est lu au tour que si l'appelant donne la famille (comportement antérieur). Données synthétiques, aucun modèle exécuté.

### 11.6 Non exécuté, dépendances

- **Non exécuté** : TA-08, TA-12 à TA-15, TA-20 à TA-22, TA-24 (L4) ; V-0 et candidat ; suites de v0.4.0 à v0.4.2-r ; recomptage EX-3.
- **Ajouts à L4** (v1.4 §4) : consigne du §2 (L-4) ; passage de `suite.questions_posees` à l'évaluation et de `appel` à `marquer` (R-4) ; `observe` sans trace ni texte ; `reponse_comprise` lisible au tour 10 ter avec « q-<tour> » active [I].
- **Hors DEVOS** : extension `observe` de K-9 (ZEUS, avis SECURITY S-1, avenant), K-5, Q-D.

### 11.7 Accès

Aucun corpus réservé ni script de qualification ouvert ; aucune commande ne vise `qualification/banc_qr` (seuls `git status` et `git diff --stat`, à l'échelle du dépôt, n'en ont rien affiché). Aucun appel de modèle, réseau, accès réel ou secret. Aucun refus d'outil. Fichier de qualification de QUALYS non modifié (empreinte identique avant et après, `94da2166…`).

### 11.8 Fichiers touchés

| Fichier (`engine/conducteur/V04_3/`) | SHA-256 |
|---|---|
| `src/approfondir_v04.js` | `30ab5c6c8a913c5bdc1ffb3f6d17bfaa2d92c209842aaf20141ffed3a93bbd5d` |
| `tests/tests_l1_l2.js` | `c158fa6cd18b8f4e766fc132a22d341688c159f20045841ac3f57f3245891ed8` |
| `tests/harnais_multitours.js` | `0c15069f58dabb2a7d212b31b262ed763784413a5a51d6c1f76978f22b157ee9` |
| `tests/fixtures_synthetiques_ta.js` (inchangé) | `bf4b4bec04e960e5ca0b00d174b2af7c609126e40216cb429c95163bd915121c` |
| `tests/PREUVES_TESTS_HORS_LIGNE_L1_L2.txt` | `60fb389c924984fe8dc6d4bada79a26cdaebb0d52c70397acc420375239ea6ea` |
| `tests/PREUVES_TESTS_HORS_LIGNE_L1_L2.json` | `fa85fb3be823e57f0d26e3c264979ddb3680912de814e20193f28126f96779b3` |
| `RAPPORT_L1_L2.md` | ce rapport |

**Prochaine action proposée** : QUALYS requalifie toute la série (suite livrée et cas indépendants) ; ATHÉNA confirme R-3 et R-5 avant L4.
