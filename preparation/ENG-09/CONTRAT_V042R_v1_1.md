# ENG-09 — Contrat du candidat v0.4.2-r, version 1.1 : accord K3 intégré, règles K3-5 (la distance comme indice), transversalité de la compréhension et du fil

- **Mission** : ENG-09 v1.1 (lot C de l'étape 2). **Mandant** : ZEUS, GO 3. **Auteur** : ATHÉNA. **Version 1.1, 30/11/2026.** **Statut** : proposé. La v1 (`preparation/ENG-09/CONTRAT_V042R_v1.md`) **reste en place** et fait foi pour tout ce que cette v1.1 ne remplace pas expressément.
- **Décisions qui font foi** : **D-103** (K3-1 à K3-8 accordés ; deux étapes ; K3-5 ; transversalité ; F5-3, F5-6), D-102, D-101 (« Décider » = spécification à lire), D-100 (cinq maillons, compréhension transversale, concision, C1-c), D-089, D-079.
- **Lu en plus de la v1** : `DECISIONS.md` D-089, D-100 à D-103 ; `preparation/ENG-09/AVENANT_AV1_v1_3_projet.md` ; `preparation/BOUCLE/CAUSES_DLG01_v1.md` ; `qualification/evaluation/QUAL-DLG01_dialogue_kris_v041.md` ; `preparation/F5/ETUDE_GRAND_JEU_v1.md` et `_v1_1.md` ; `preparation/F01-R/extraits/EX-1F_GOLF_INTELLIGENCE.md` ; `contrats/ARCHITECTURE_conversation_commune_v1_copie_2026-11-25.md` (R4, R5, l. 51-53, 76-94, 137-144) ; `contrats/ARCHITECTURE_MODULAIRE_NILS_v1_1_copie_2026-11-25.md` l. 92 ; `preparation/ENG-03/SPEC_CONTINUITE_v1_1.md` R-8 ; extrait CS v0.1.8 l. 76-139, 188 ; `engine/conducteur/V04_2/candidat/workflow_conducteur_v0_4_2_cand.json` (catalogue des symptômes l. 293 et l. 402 ; opération `eos_diagnostic` l. 280 ; énumération `sujet_compris.secteur` l. 293) ; recherche de contenu golfique de putting sous `docs/reference/patrimoine/` (aucun résultat utile, §2.2).
- **Non lu** : `qualification/banc_qr/reserve/` ; rien sous `C:\NILS\restreint\`, ni G:, ni Hermes, ni corpus réservé. Aucune commande, aucun test exécuté.
- **Notation** : [V] vérifié par ATHÉNA dans le fichier cité ; [D] déclaré par la source citée ; [H] hypothèse ; [I] inconnu. **[I-K]** : non établi par une source validée, **à faire valider par Kris sur le fond golfique** (F5-3 : Kris valide le fond, QUALYS la cohérence).

---

## Changements v1 → v1.1

| N° | Endroit (v1) | v1 | v1.1 | Origine |
|---|---|---|---|---|
| C-1 | §11, avenant §2 | K-1 à K-7 ouverts (numérotés K3-1 à K3-8 dans l'avenant) | **Accordés** (D-103). Table de correspondance au §1 | D-103 |
| C-2 | §5.2, « Règle de distance au putting [H] » | moins de 2 m → `PUT-03` ; de 2 à 5 m → `PUT-08` | **Supprimée et remplacée** par les règles RK-1 à RK-8 (§3) : la distance est un **indice** ; les mots du joueur priment ; seule la bande « 3 à 5 m » nommée par le catalogue mène à `PUT-08` ; ailleurs, symptôme générique | K3-5 (D-103) |
| C-3 | §5.2, effet de S-5 | `symptome` : mot du message, sinon générique, sinon distance | Ordre fixé par RK-4 ; conflit mot/distance tracé ; aucune donnée de distance transmise à EOS | K3-5 |
| C-4 | §5.3 | ligne de lecture : fil et message court | + mention, **seulement si** la question EOS du tour a déjà sa réponse dans ce que le joueur a dit (RK-7) | K3-5, D-100, R5 |
| C-5 | §5.1 (maillons 1 et 2) | « vaut pour tous les secteurs et toutes les compétences » (une phrase) | **Garanties transversales TX-1 à TX-6** (§4), testables | D-103 (transversalité) |
| C-6 | §5.1 (maillon 3) | S-5 seule | + proposition **S-6** (relecture tolérante des déclencheurs des autres compétences), **ouverte**, car elle sort du texte de L-4 (§4.3) | D-103, D-100 |
| C-7 | §5.4 | trace `comprehension@1` | `nils.v04.comprehension@2` : + `indice_distance`, `deja_repondue`, `s6` | §3, §4 |
| C-8 | §9 | TC-12 « S-5 avec distance » | TC-12 remplacé par TC-12a à TC-12f ; ajout TC-21 à TC-30 | §3, §4 |
| C-9 | §10 | Q-1 à Q-17 | + Q-18 à Q-21 | §3, §4 |
| C-10 | §13 | lot C : 2,5 j | lot C : 3,0 j (3,5 j avec S-6) | — |

**Aucun changement aux lots L, R, P et B** (v1 §3, §4, §6, §7), ni aux invariants (v1 §2), ni aux drapeaux (v1 §8). **DEVOS peut commencer l'étape 1 (L, R, P) sur la v1.** Le lot C (étape 2) se développe sur la v1.1.

---

## 0. En bref

1. **K3 accordé** : voie R-I, bloc de rédaction, C1-c, fait `fil_technique`, S-5 et `aiguillage@2`, effort `low` au banc (G1), latence non réservée au banc, allumage après rejeu.
2. **K3-5 précisé** : le conducteur **ne diagnostique pas**. Il choisit seulement **l'entrée** de l'arbre EOS (le symptôme). La question qui départage, les réponses attendues et les causes viennent de l'arbre EOS validé, suivi par R-8. La distance d'un putt ne fait que **départager l'entrée** quand le joueur n'a nommé aucun symptôme, et seulement dans la bande que le catalogue nomme lui-même (3 à 5 m → `PUT-08`).
3. **Ce qui reste non établi** est listé au §5 pour Kris (fond golfique) : bandes de distance hors catalogue, contenu des premières questions des arbres `PUT-03` et `PUT-08`, sens de l'erreur comme première variable au putting, comportement d'`eos.consulter` sur `PUT-00`.
4. **Transversalité** : la lecture de l'intention, la réponse courte et le fil technique valent pour tous les secteurs et toutes les questions ouvertes, quelle que soit la compétence. Une seule extension sort du texte accordé de L-4 : S-6, pour la sélection des autres compétences (**ouvert, Kris**).

---

## 1. Accord K3 (D-103) : correspondance et effets

| v1 | Avenant v1.3 | Objet | Décision | Effet dans ce contrat |
|---|---|---|---|---|
| K-1 | K3-1 | Voie R-I (deux renommages, code identique) | **Oui** | v1 §3.1 : R-I seule ; R-M n'est plus à développer |
| K-2 | K3-2 | Texte de `BLOC_TOUR`, valeur `echange`, D0-v2 due même si (a) réussit | **Oui** | v1 §3.2 et §3.5 deviennent la référence |
| K-4 | K3-3 | C1-c, champ `provenance`, drapeau distinct | **Oui** | v1 §4 inchangé |
| K-3 | K3-4 | Fait de session `fil_technique` | **Oui** (avis SECURITY sur le contenu de session toujours requis) | v1 §5.1 ; L-8 de l'avenant |
| K-6 + S-5 | K3-5 | S-5, `aiguillage@2` ; règle de distance à valider | **Oui**, avec la précision de Kris : la distance est un indice | **§3 de cette v1.1** |
| K-5 | K3-6 | Effort `low` au banc, G1, `ENV-BENCH` | **Oui** (G1, banc seulement ; avis SECURITY requis) | v1 §7 inchangé |
| K-7 | K3-7 | `mesures_latence_v04` hors banc | **Oui** | v1 §6 inchangé |
| — | K3-8 | Allumage dans les profils de rejeu, puis de dialogue de Kris après rejeu conforme | **Oui** | v1 §10 : profils de rejeu de QUALYS |

**Cohérence avec l'avenant** [V `AVENANT_AV1_v1_3_projet.md` L-4] : L-4 renvoie à « CONTRAT §5.2 » pour les conditions de S-5. La v1.1 modifie §5.2 **dans le périmètre de L-4** : aucun nouveau code de symptôme, de capacité ni de compétence, aucune nouvelle opération de session. **À consigner par ZEUS** : le renvoi de L-4 se lit « §5.2 de la v1.1 ». Si Kris considère que L-4 a gelé le texte de la v1 §5.2, ce point devient un avenant (**ouvert**, K3-5-a, §5).

---

## 2. Connaissances disponibles pour le diagnostic (putting, petit jeu, grand jeu)

### 2.1 Sources et statut

| # | Connaissance | Source | Statut |
|---|---|---|---|
| S-a | Graphe EOS `kg_*` : 224 nœuds, 707 liens, **putting et petit jeu seulement** | EX-1F §7 (roadmap GI §5) ; architecture modulaire l. 92 (« 224 nœuds validés, 83 exercices ») | [D]. « Validés » est déclaré ; la qualification des contenus EOS (six demandes du 25/11) est sans réponse connue [D EX-1F §5] |
| S-b | Structure de l'arbre : symptôme → question → causes → exercice | F5 v1 §1.2 D2 ; SPEC_CONTINUITE R-8 | [D] / [V] |
| S-c | Forme de la question EOS dans la session : `{ cle: 'eos_diagnostic', texte, reponses (6 au plus), symptome, intention, posees, causes_precedentes, secteur }` | CAND v0.4.2 l. 280 | [V] |
| S-d | Suite du parcours : appariement de la réponse (racines de 4 lettres, mots vides et négations retirés, réponse unique), puis rappel d'`eos.consulter` avec `causes` et `questions_posees` ; relance sans reposer la question | CS l. 107-139 ; SPEC R-8 | [V] |
| S-e | Table lexicale secteur → symptôme : `PUT-15` (trois putts, longs putts), `PUT-17` (dosage), `PUT-03` (« putts courts », « à 1 m », « 1 mètre », « un mètre »), `PUT-16` (lecture), `PUT-00` ; `PJ-01`, `PJ-17`, `PJ-22`, `PJ-11`, `PJ-00` | CS l. 77-85 ; générique par secteur CS l. 188 | [V] code gelé et qualifié |
| S-f | Libellés du catalogue : `PUT-03` « putts courts (1 m) », `PUT-04` « putts en montée courts », `PUT-05` « putts en descente », `PUT-08` « putts de 3-5 m », `PUT-10`, `PUT-15`, `PUT-16`, `PUT-17`, et 14 codes `PJ` | CAND v0.4.2 l. 293 et l. 402 | [V] pour le libellé. Le **contenu des arbres** derrière chaque code est [I] ; leur appartenance à `conseil_fiches` est à vérifier (GJ-0.2b, F5 v1.1 §4) |
| S-g | Entonnoir historique du putting « bien mené » : nombre de putts, dosage, court ou long | conversation commune l. 52 | [D] audit ; **pas une validation GI** |
| S-h | R5 : « une question n'est posée que si une information manque **et** change la réponse, et n'est ni dans le fil, ni dans son profil, ni dans ses cartes » ; exemple de raison : « le conseil diffère selon court ou long » | conversation commune l. 82, l. 141 | [D] contrat conversationnel commun |
| S-i | « Décider » du Conseil, règle 3 : « conseiller quand on est sûr, sinon interroger au plus deux fois » | F5 v1.1 §3.2 (fiche LEGACY 03 l. 16) | [D] ; spécification à lire (D-101) ; deux questions = cible, pas plafond (F5-6, D-103) |
| S-j | Physique de balle (plein swing) : départ surtout donné par la face, courbe par l'écart face/chemin | QUAL-DLG01 §4 ; Kris juge la physique juste (CAUSES §1) | [D] QUALYS et Kris ; **pas une source GI** ; non transposée au putting |
| S-k | Au putting court, Kris attend une question sur le **sens de l'erreur** (gauche, droite, court, long) | QUAL-DLG01 §4 point 2 ; CAUSES §2 ; QR-03 | [D] Kris, évaluation d'un dialogue ; **règle de fond à confirmer** (§5) |
| S-l | Grand jeu : aucune connaissance validée servie ; fiches `conseil_fiches` en production, non validées humainement ; voie S3 adoptée | EX-1F §5, §9 ; F5 ; D-103 F5-1 | [D] |

### 2.2 Ce qui n'existe pas dans le dépôt [V, recherche]

- Aucun document de `docs/reference/patrimoine/`, de `preparation/F01-R/extraits/` ou de `preparation/F5/` ne décrit le **contenu** d'un arbre `PUT-xx` (questions, réponses attendues, causes). Les seules occurrences de `PUT-03` et `PUT-08` sont des codes, des libellés de catalogue et des fixtures synthétiques (`causes: ['C-PUT-1']`, `Q-PUT-A`).
- Aucune source ne fixe de seuil de distance pour passer d'un arbre à l'autre, hors des libellés « 1 m » et « 3-5 m ».

**Conséquence** : toute règle qui irait au-delà de S-e et S-f serait un savoir golfique non validé. La v1.1 n'en code aucune ; elle laisse l'arbre EOS poser la question et liste les règles à valider (§5).

---

## 3. Lot C : règles K3-5 (remplacent la règle de distance de la v1 §5.2)

### 3.1 Principe

**Le code choisit une entrée, EOS diagnostique, le modèle rédige.** La distance est une information du joueur parmi d'autres : elle peut aider à choisir l'entrée quand rien d'autre ne le fait. Elle ne remplace jamais la question qui départage et ne conclut jamais (D-103 K3-5 ; partage des responsabilités GI, EX-1F §4 ; ENG-05 v1.1 §0 point 2).

### 3.2 Règles

| Règle | Contenu | Source | Statut |
|---|---|---|---|
| **RK-1** Indice, jamais diagnostic | La distance n'établit ni cause, ni levier, ni réponse à une question de diagnostic. Elle ne ferme aucune question, ne remplit pas `causes`, n'est écrite dans aucun `fait` et n'est transmise à EOS dans aucun paramètre (`eos.consulter` n'a pas de paramètre de distance [V CS l. 137]) | D-103 K3-5 | décision de Kris |
| **RK-2** Pas de déclencheur | La distance ne déclenche jamais seule un appel. S-5 exige une demande d'aide ou une réponse courte dans un fil (v1 §5.2, condition 5). Elle n'empêche pas non plus un appel | v1 §5.2 ; K3-5 | [V] cohérence |
| **RK-3** Le diagnostic vient de l'arbre | La question qui départage, ses réponses et les causes sont celles qu'EOS rend ; R-8 les suit sans changement. Le conducteur n'ajoute aucune question de golf | S-a, S-b, S-c, S-d | [V] mécanisme ; [D] validation du graphe |
| **RK-4** Choix de l'entrée putting, dans cet ordre | **(a)** Les **mots du joueur** dans le message, par la table CS l. 78-84 recopiée à l'identique (`PUT-15`, `PUT-17`, `PUT-03`, `PUT-16`). **(b)** Sinon, **distance seule** : si toutes les distances citées pour le putt sont comprises entre 3 et 5 m inclus → `PUT-08`. **(c)** Sinon, `PUT-00` (CS l. 80, l. 188). | (a) S-e ; (b) S-f, libellé « putts de 3-5 m » ; (c) S-e | (a) [V] ; (b) [V] libellé, contenu de l'arbre **[I-K]** ; (c) [V] |
| **RK-4 bis** Conflit mot / distance | Si un mot du joueur et une distance pointent vers deux codes différents (« mes putts courts de 4 m »), **le mot l'emporte** ; le conflit est tracé (`indice_distance.conflit: true`). Exemple DLG01 T3, « les putts courts, de 2 à 3 m » → `PUT-03`, comme la lecture de v0.4.1 [V CAUSES §0] | K3-5 (la distance est un indice) | choix d'ATHÉNA, **[I-K]** |
| **RK-5** Hors bandes | Distances entre 1 et 3 m exclus, ou au-delà de 5 m, sans mot de symptôme : aucun code tiré de la distance → `PUT-00`. Une fourchette qui chevauche deux bandes (« entre 1 et 3 m », « 2 à 4 m ») ne choisit rien | §2.2 : aucune source | **[I-K]** |
| **RK-6** Codes non sélectionnés | `PUT-04` (montée), `PUT-05` (descente), `PUT-10` : aucun déclencheur lexical dans CS ; la v0.4.2-r n'en ajoute pas | S-e, S-f | **[I-K]** (règle lexicale à proposer par GI si Kris le veut) |
| **RK-7** Question déjà répondue par le joueur | Si EOS rend une question dont **une seule** réponse attendue s'apparie au message du tour ou à l'un des deux messages précédents du joueur dans le même fil (`apparier`, recopie CS l. 110-114), la ligne de lecture (§3.4) le signale au modèle. Le modèle s'appuie sur cette réponse et ne repose pas la question (règle 3 du bloc, déjà accordée) | S-h (R5) ; D-100 (« aucune question imposée quand les informations suffisent ») ; S-d | [V] mécanisme ; application = choix d'ATHÉNA dans L-4 |
| **RK-8** Arbre sans question | Si `eos.consulter` ne rend aucune question (symptôme générique, arbre épuisé), le conducteur n'en fabrique pas. Le modèle applique les règles 1 et 3 du bloc : il pose au plus la question qui tranche, sinon il donne la piste la plus probable ; si son fond vient de son savoir général, `provenance.fond = savoir_modele` (C1-c) | v1 §3.2, §4 ; S-k | [V] ; **[I]** comportement réel d'`eos.consulter` sur `PUT-00` (QF-G5) |

**Petit jeu** : seule la table CS l. 81-84 s'applique (dont « 50 à 100 m » → `PJ-00`). Aucune règle de distance ajoutée. **Grand jeu** : aucun appel, `couverture_eos: non_couvert` (v1 §5.2, inchangé) jusqu'aux fiches S3 (F5-1).

### 3.3 Texte de remplacement de la v1 §5.2 (effet de S-5)

> Effet : ajout de `{ competence: 'eos', capacite: 'eos.consulter', parametres: { intention: 'sentrainer', symptome, index }, justification: 'v04 : fil technique <secteur>' }`. `symptome` suit **RK-4** : mots du joueur (table recopiée de CS l. 78-84), sinon `PUT-08` si toutes les distances citées sont entre 3 et 5 m inclus, sinon le générique du secteur (`PUT-00`, `PJ-00`). La distance ne change aucun autre paramètre (RK-1). Pour le grand jeu, aucun appel.

### 3.4 Ligne de lecture (complète la v1 §5.3)

Si RK-7 s'applique, la ligne de lecture se termine par :

`[ ; la question EOS a déjà une réponse dans ce qu'il a dit : « <réponse attendue appariée> », ne la repose pas]`

- Le texte entre guillemets est **une réponse attendue rendue par EOS**, jamais un texte du joueur (même règle que la v1 §5.3).
- **[I] D-2 (DEVOS)** : le nœud v0.4 « Préparer la rédaction » peut-il lire le résultat EOS du tour (`$('Appels (initial)')`, comme « v0.4 Validation » pour ENG-08) ? Si non, RK-7 est appliquée dans « Comprendre et sélectionner » sur la question EOS **déjà ouverte** seulement, et la limite LC-2 s'élargit.
- **Limite LC-2** : la question reste enregistrée ouverte par « Sortie » (gelé, CAND l. 280). Elle se ferme au tour suivant par R-8 si le joueur répond, sinon elle reste ouverte (DEF-11, renvoyé à v0.4.3).

### 3.5 Trace `traces.v04.comprehension` (`nils.v04.comprehension@2`)

Champs de la v1 §5.4, plus :

```
indice_distance: { present: bool, bande: 'un_metre'|'1_3m'|'3_5m'|'plus_5m'|'chevauche'|null,
                   source_symptome: 'mot'|'distance'|'generique'|null, conflit: bool },
deja_repondue: { appliquee: bool, source: 'message'|'messages_precedents'|null },
s6: { applique: bool, competences: [<code de compétence>] }     // seulement si S-6 est accordé (§4.3)
```

Aucune valeur numérique de distance, aucun texte, aucun identifiant de question.

### 3.6 Tests hors ligne (remplacent TC-12)

| N° | Cas | Attendu |
|---|---|---|
| TC-12a | Fil putting, « ils partent à 4 m » (aucun mot de symptôme) | `PUT-08`, `source_symptome: distance` |
| TC-12b | « mes putts courts de 4 m » | `PUT-03`, `conflit: true` |
| TC-12c | « les putts courts, de 2 à 3 m » (DLG01 T3) | `PUT-03`, `source_symptome: mot`, bande `chevauche` |
| TC-12d | Fil putting, « entre 1 et 3 mètres » | `PUT-00`, bande `chevauche` |
| TC-12e | Fil putting, « à 8 m » | `PUT-00`, bande `plus_5m` |
| TC-12f | « à 4 m » **sans** demande ni fil | aucun appel (RK-2) |
| TC-21 | RK-7 : question EOS fixture « à gauche / à droite / court / long », message « ils partent à droite » | ligne de lecture avec « à droite » ; aucune donnée du message dans la ligne |
| TC-22 | RK-7 : deux réponses s'apparient | rien ajouté (`apparier` exige une réponse unique) |
| TC-23 | RK-1 : aucun `fait`, aucun `causes`, aucun paramètre ne contient la distance, quel que soit le cas TC-12 | vrai sur toutes les fixtures |

---

## 4. Transversalité de la compréhension et du fil (D-103)

### 4.1 Garanties

| Id | Garantie | Contrôle |
|---|---|---|
| **TX-1** | La lecture v0.4 (tolérance bornée, lexique de demande, message court, `reponse_a`) est calculée **pour tout message**, avant toute règle propre à une compétence, et tracée à chaque tour, qu'une compétence soit appelée ou non | TC-24 |
| **TX-2** | Une réponse courte est rattachée à **la dernière question ouverte, quelle que soit son origine** : `eos_diagnostic` (priorité, R-8), puis `debrief_entonnoir` (v0.4.3), puis `q-<tour>` du modèle, y compris quand cette question porte sur une autre compétence (calendrier, carnet, données) | TC-25 |
| **TX-3** | Le fil technique vaut pour **tous les secteurs** de l'énumération `sujet_compris` (`depart_driver`, `fers`, `bois_hybrides`, `petit_jeu`, `bunker`, `putting`) [V CAND l. 293], qu'EOS les couvre ou non | TC-07, TC-26 |
| **TX-4** | Un tour servi par une autre compétence (`data`, `calendrier`, `memoire`, `debrief`) **ne rompt pas** le fil par lui-même. Seules les ruptures de la v1 §5.1 (maillon 2) et la fermeture du sujet (L-8) le rompent. Un retour explicite au secteur le rétablit par le message | TC-27 |
| **TX-5** | `aiguillage@2` donne `conseil / technique` sur tout fil technique, quel que soit le secteur, si aucune compétence ne fixe le domaine | TC-10, TC-28 |
| **TX-6** | Aucune règle de lot C ne teste un code de compétence ou un secteur en dur, hors de la table recopiée de CS (pour le symptôme) et de la condition 4 de S-5 (secteurs couverts par EOS) | revue de code par QUALYS |

### 4.2 Tests

| N° | Cas | Attendu |
|---|---|---|
| TC-24 | Message sans compétence (« merci, c'est clair ») et message `calendrier` avec faute | `traces.v04.comprehension.lecture` présente aux deux tours |
| TC-25 | Question du modèle « Tu veux celles de ton département ? » (`q-<tour>`), réponse « oui » | `message_court: true`, `reponse_a: question_modele` |
| TC-26 | Fil `fers`, réponse courte « à droite » | fil conservé, `aiguillage@2` technique, aucun appel EOS, `couverture_eos: non_couvert` |
| TC-27 | Fil putting ; « mes stats de putting ? » (data) ; « et comment je corrige ça ? » | fil putting conservé au 3e tour ; S-5 possible |
| TC-28 | Fil `depart_driver` avec faute (« arete les push ») | `conseil / technique` |

### 4.3 S-6 : sélection tolérante des autres compétences (**ouvert, Kris**)

- **Constat** : la tolérance orthographique de la v1 ne profite, pour la **sélection**, qu'à EOS (par S-5). Une faute sur une demande de calendrier ou de données (« prochaine compète », « mes statistques ») n'appelle toujours rien, car « (base) » est gelé et lexical [V CS l. 90-96].
- **Proposition S-6** : si la tolérance a corrigé au moins un mot et que « (base) » n'a pas sélectionné la compétence, réévaluer sur le texte corrigé les **seuls déclencheurs recopiés à l'identique** de CS l. 90-96 (`mentionCal`, `demandeCal`, `contexteCal`, `besoinsData`), avec les mêmes gardes (identité pour `data`, refus actifs ou du tour, plafond de 3 appels, clôture). Aucun nouveau déclencheur, aucun nouveau code.
- **Pourquoi ouvert** : L-4 accorde la tolérance et S-5 ; il ne prévoit pas d'appel d'une autre compétence. S-6 demande une phrase de plus à L-4 (« et S-6 : relecture tolérante des déclencheurs recopiés de CS l. 90-96 »). **Recommandation : oui**, étape 2, même drapeau `comprehension_v04`. Coût : 0,5 jour ; risque de faux positifs mesuré sur le banc CONT (Q-17) et par TC-04 étendu.
- **Sans S-6** : TX-1 à TX-6 tiennent ; la sélection tolérante des autres compétences attend la sélection cible (SPEC §10, C-1 à C-5).

---

## 5. Ce qui reste à valider par Kris (fond golfique) ou à établir

| Id | Point | Source actuelle | Ce qu'il faut | Décideur |
|---|---|---|---|---|
| **K3-5-1** | RK-4 (b) : la bande 3 à 5 m mène à `PUT-08`, et seulement elle | libellé du catalogue (S-f) | confirmation que l'arbre `PUT-08` traite bien un putt raté de 3 à 5 m | **Kris** (F5-3) ; GI si disponible |
| **K3-5-2** | RK-4 bis : le mot du joueur (« courts ») l'emporte sur la distance | choix d'ATHÉNA | accord sur le principe | **Kris** |
| **K3-5-3** | RK-5 : entre 1 et 3 m, et au-delà de 5 m, aucune entrée tirée de la distance (`PUT-00`) | aucune source | soit accord, soit bande et code à fixer (par exemple « 2 m » vers `PUT-03` ou `PUT-08`) | **Kris** |
| **K3-5-4** | Au putting court, la première variable qui départage est le **sens de l'erreur** (gauche, droite, court, long) | S-k (avis de Kris sur DLG01), S-g (audit) | confirmation comme règle de fond ; puis vérifier que la première question de `PUT-03` porte bien sur elle (contenu EOS [I]) | **Kris** ; GI (contenu) |
| **K3-5-5** | RK-6 : montée et descente (`PUT-04`, `PUT-05`) restent non sélectionnées | S-f | accord, ou demande d'une règle lexicale à GI | **Kris** |
| K3-5-6 | `eos.consulter` (`sentrainer`) sur `PUT-00` rend-il une question, ou directement un exercice (ce qui mettrait une prescription avant la question) ? | QF-G5 [I] | constat au premier rejeu (Q-21) ; si exercice direct, ATHÉNA révise S-5 | QUALYS constate ; ATHÉNA |
| K3-5-a | Lecture du renvoi de L-4 à « CONTRAT §5.2 » comme §5.2 de la v1.1 | §1 | consignation | ZEUS ; Kris si désaccord |
| **K3-9** | S-6 (§4.3) | — | une phrase ajoutée à L-4 | **Kris** |

Tant qu'un point **K3-5-1 à K3-5-5** n'est pas validé, la règle correspondante est livrée **telle qu'écrite ici** (elle ne code aucun savoir au-delà des sources) et marquée [I-K] dans le rapport de DEVOS. Un refus de Kris ne change qu'une ligne de table (RK-4 ou RK-5) et les tests TC-12a à TC-12e.

---

## 6. Critères de rejeu ajoutés (QUALYS, complètent la v1 §10)

| # | Mesure | Cible |
|---|---|---|
| Q-18 | Distance seule : aucune réponse ne présente une cause comme établie à partir de la seule distance (annotation, cas « putts de 4 m ratés ») | 100 % |
| Q-19 | RK-7 : quand le joueur a déjà donné le sens de l'erreur, la question EOS qui le demande n'est pas reposée | ≥ 90 % |
| Q-20 | Transversalité : variantes avec faute sur une demande de calendrier ou de données ; avec S-6, même sélection que l'orthographe correcte ; sans S-6, mesure publiée seulement | ≥ 95 % avec S-6 |
| Q-21 | Premier appel S-5 sur `PUT-00` et `PJ-00` : part des résultats qui rendent une question plutôt qu'un exercice (K3-5-6) | publiée ; décision d'ATHÉNA si < 50 % |

---

## 7. Dépendances et effort

- **DEVOS** : étape 1 (L, R, P) sur la v1, sans attendre ; étape 2, lot C sur la v1.1 ; D-2 (§3.4) à lever sans deviner ; lot B inchangé.
- **QUALYS** : Q-18 à Q-21 ; cas de distance et de transversalité dans la part publique du banc QR (la part réservée reste hors de portée de DEVOS) ; revue TX-6.
- **Kris** : K3-5-1 à K3-5-5, K3-9. **GI** : contenu des arbres `PUT-03` et `PUT-08`, QF-G5. **ZEUS** : K3-5-a ; transmission à DEVOS et QUALYS. **SECURITY** : avis K3-4 (déjà requis), S-6 si accordé (nouveaux appels possibles de `data`).
- **Effort du lot C** : 3,0 jours au lieu de 2,5 (RK-4, RK-7, trace `@2`, tests) ; 3,5 jours avec S-6. Total indicatif de v0.4.2-r : environ 8 à 8,5 jours.
