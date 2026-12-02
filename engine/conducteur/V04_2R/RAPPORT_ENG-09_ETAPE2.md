# ENG-09, étape 2 (L0) — Rapport de DEVOS : candidat v0.4.2-r (lots C et B, RV-1)

- **Mission** : L0. **Mandant** : ZEUS, GO 3, D-114, D-125, D-136. **Responsable** : DEVOS. **Statut** : EN COURS, **non qualifié** (DEVOS ne prononce pas sa recette).
- **Branche** : `eng/v042r-e2`. Aucune fusion.
- **Node** : `C:\NILS\outils-externes\node-v22.22.3\node.exe` (v22.22.3), seul utilisé.
- **Notation** : [V] vérifié (preuve citée) ; [D] déclaré (source) ; [I] inconnu.
- **Référence étape 1** : copie à l'octet du candidat `0da0d185…` et de ses codes (`e8d152b3…`) dans `tests/reference_etape1/`, pour comparer sans dépendre de Git.

## 0. Avancement (pour reprise)

| Lot | État |
|---|---|
| Relevés D-1 à D-4 | faits (§1) |
| RV-1 (v1.3, lot P) | à faire |
| Lot C | à faire |
| Lot B | à faire |
| Candidat, preuves, notice, manifeste | à faire |
| Script de reproduction (commit séparé) | à faire |

## 1. Relevés D-1 à D-4

Les lignes « CAND » renvoient au code des nœuds du candidat de l'étape 1 (identique à l'export gelé pour les nœuds gelés).

### D-1 — forme de `session.questions[]` pour `q-<tour>` : établie, une réserve
- [V] « Sortie » (gelé), l. 69 de son code : `{ op: 'question', id: 'q-' + tour_id, texte, sujet_id }`, seulement si le statut est `ok`, si la réponse finit par « ? » et si le modèle n'a émis aucune opération `question`. Une question du modèle sans identifiant reçoit `q-<tour>-<rang>` (l. 64) ; avec identifiant, il est libre. `fiche` est ajouté si l'identité est autorisée (l. 97).
- [V] Fusion de référence de la session, `preparation/K2/campagnes/noeuds/mesurer.js` l. 9-26 : l'élément est l'opération sans `op`, remplacé par identifiant ; **aucun champ `reponse`** tant qu'une opération `repondre` ne l'a pas posé ; **aucun champ `tour_id`**.
- [D] SPEC_CONTINUITE v1.1 l. 55 : session tenue par l'appelant, question ouverte tant qu'aucun `repondre` ne la ferme.
- [I] La fusion en base (`nils_tour_valider`) n'est pas dans les dossiers que j'ai consultés.
- **Conséquence codée** : une question du modèle est rattachée au tour précédent si son identifiant est `q-<t>` ou `q-<t>-<n>`, `t` étant le `tour_id` du dernier élément d'historique (à défaut, `tour_id - 1`). Un identifiant libre choisi par le modèle ne peut pas être rattaché : limite LD-1.

### D-2 — « Préparer la rédaction » peut-il lire le résultat EOS du tour ? Oui
- [V] Le nœud v0.4 est placé après « Préparer la rédaction (carnet) », donc après « Appels (initial) » ; il lit déjà `$('Appels (initial)').first().json.memoire` à l'étape 1 (`src/noeuds/n_preparer_redaction.js` l. 16). « Appels (complément) » n'existe qu'au second passage. RK-7 (a) et (b) portent donc sur la question EOS **servie au tour**, sans la limite élargie prévue en v1.1.

### D-3 — RK-9 : voie V9-a impossible sans modification de topologie ; voie **V9-b « signale »**, limite LC-3
- [V] « Sortie » (gelé) lit les résultats **par le nom des nœuds** : `$('Appels (initial)').first().json.resultats` et `$('Appels (complément)')…` (l. 9-10). Elle écrit le fait `eos_exercice_<secteur>` dès `action === 'exercice'` et statut `ok` (l. 77-86), et ferme alors les questions EOS ouvertes du secteur (l. 87).
- [V] Ordre : « Appels (initial) » (gelé) → « Choisir la voie » → « Voie directe ? » → « Préparer la rédaction (base) » → « (carnet) » → « Préparer la rédaction » (v0.4) → … → « Sortie » → « Mémoire (delta et mesures) » → « v0.4 Validation et restitution » (`_connexions` du candidat).
- [V] Aucun nœud non gelé n'est sur le chemin de la donnée lue par « Sortie ». Un nœud de code ne change pas la sortie d'un autre nœud. V9-a n'existe qu'en renommant « Appels (initial) » et en insérant un nœud sous son nom : cinquième renommage et nœud supplémentaire, **hors de L-7** (4 renommages, 55 nœuds). Non fait.
- **V9-b codée** : l'exercice est retiré du message au modèle ; « Sortie » enregistre quand même `eos_exercice_<secteur>` (**LC-3**). La trace porte `rk9.voie: 'signale'`.
- **Autre voie possible, non codée, pour ATHÉNA** : retirer en aval, dans « v0.4 Validation et restitution », le fait `eos_exercice_<secteur>` (et les `repondre` associés) du `delta`. Le contrat ne la prévoit pas (V9-a est « avant Sortie » ; L-8 n'accorde qu'une opération ajoutée). Elle lèverait LC-3 sans toucher à « Sortie » ni à la topologie.

### D-4 — un résultat `exercice` d'`eos.consulter` porte-t-il toujours `cc2.prescriptions` ? Non établi
- [V] Le conducteur lit deux champs distincts : `cc2.resultat.exercice` (« Sortie » l. 84) et `cc2.prescriptions` (« Préparer la rédaction (base) » l. 92 et l. 150). Rien dans le candidat ne garantit que le second accompagne le premier.
- [I] Le sous-workflow « Appels » (`QsgMYbHgIoSNeYG2`) n'est pas dans `engine/`, `preparation/` ou `outils/` (recherche sans résultat utile). Aucune sortie réelle n'a été lue.
- **Conséquence codée** (v1.3 §1.1) : seul un `cc2.prescriptions` non vide compte ; le cas sans prescription est couvert par TP-08. **À constater au rejeu** (QUALYS ou HÉPHAÏSTOS) sur un résultat réel.
