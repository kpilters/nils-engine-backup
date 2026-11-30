# ENG-09 — Contrat du candidat v0.4.2-r, version 1.3 : provenance avec prescription EOS (RV-1 a), bases du §10 rectifiées, couverture EOS précisée, condition d'allumage O-3

- **Mission** : ENG-09v13. **Mandant** : ZEUS, GO 3. **Auteur** : ATHÉNA. **Version 1.3, 30/11/2026.** **Statut** : proposé.
- **Versions antérieures** : la v1, la v1.1 et la v1.2 (`preparation/ENG-09/CONTRAT_V042R_v1.md`, `_v1_1.md`, `_v1_2.md`) **restent en place**. Elles font foi pour tout ce que cette v1.3 ne remplace pas expressément.
- **Décisions qui font foi** : **D-111** (RV-1 : option (b) pour le rejeu de l'étape 1, option (a) inscrite au contrat et codée à l'étape 2 ; O-3), D-112 (autonomie ; « une interdiction de mandat n'est jamais présentée comme une isolation technique »), D-103 (K3-8), D-100, D-079.
- **Lu** :
  - `DECISIONS.md` D-103 et D-111, D-112 ;
  - `engine/conducteur/V04_2R/QUAL-V042R-E1_qualification.md` (§0, §3.3, §5 : RV-1, E-8, E-9) ;
  - `engine/conducteur/V04_2R/RAPPORT_ENG-09_ETAPE1.md` l. 134-135 ;
  - `engine/conducteur/V04_2R/src/provenance_v04.js` (l. 11-41) ; `src/noeuds/n_validation.js` l. 65, l. 90 ; `tests/tests_etape1.js` l. 297-324 ;
  - candidat `workflow_conducteur_v0_4_2r_cand.json` l. 293 (« Préparer la rédaction (base) », transmission des prescriptions au modèle) ;
  - `qualification/banc_qr/RAPPORT_QR-PREP.md` ;
  - `preparation/ENG-09/AVENANT_AV1_v1_3_projet.md` (L-3, K3-8).
- **Non lu** : `qualification/banc_qr/reserve/` ; rien sous `C:\NILS\restreint\`, ni G:, ni Hermes. Aucune commande, aucun test exécuté, aucune opération Git.
- **Notation** : [V] vérifié par ATHÉNA dans le fichier cité ; [D] déclaré par la source citée ; [H] hypothèse ; [I] inconnu.

---

## Changements v1.2 → v1.3

| N° | Endroit | Avant | v1.3 | Origine |
|---|---|---|---|---|
| C-23 | v1 §4, règle de cohérence `eos_sans_passage` (lot P) | appui EOS = passage utilisé **ou** question EOS | appui EOS = passage utilisé, question EOS **ou prescription EOS servie au modèle** (§1.1). Codée à l'**étape 2** ; le candidat de l'étape 1 (`0da0d185…`) n'est pas modifié | D-111, RV-1 (a) |
| C-24 | v1 §4, trace `provenance` | `nils.v04.provenance@1` | **`nils.v04.provenance@2`** : champ `eos.prescriptions_servies` ajouté ; règles C-23 et C-25 (§1.3). Le libellé `@1` cité par AV-1 v1.3 L-3 demande une ligne d'avenant : **ouvert** (K13-1) | C-23, C-25 |
| C-25 | v1 §4, `couverture_eos` | `couvert` si un résultat EOS est présent (lecture du code : statut `ok` vide = `couvert`) | `couvert` exige un résultat EOS présent **avec un contenu utile** ; un `ok` sans contenu utile vaut **`non_couvert`** (§3) | QUAL-V042R-E1, E-8 |
| C-26 | v1 §10, Q-13 | cible 100 % sous réserve de RV-1 | méthode de calcul par étape fixée (§1.2) ; cible inchangée | D-111 |
| C-27 | v1 §9, lot P | TP-01 à TP-05 | + **TP-06 à TP-14** (§1.4), pour DEVOS à l'étape 2 | C-23 à C-25 |
| C-28 | v1 §10, colonne « Base v0.4.1 » | Q-1 « 2/5 environ » ; Q-7 « présent sur 3 tours sur 5 » | Q-1 **1 sur 5** ; Q-7 **2 tours sur 5** (§2). Cibles inchangées | QR-PREP §7.3 |
| C-29 | v1 §8, `redaction_v04` | condition de retrait seulement | **condition d'allumage dans le dialogue de Kris** ajoutée (O-3, §4) | D-111, O-3 ; K3-8 |
| C-30 | v1.2 §7, effort | lot P clos à l'étape 1 | + **0,25 j** [H] pour C-23 à C-25 à l'étape 2 | C-23 à C-27 |

**Sans changement** : les lots L, R, B et C (v1 à v1.2), les invariants (v1 §2), le texte du bloc et du paragraphe C1-c (v1 §3.2, §4 : **aucune empreinte de bloc ne change**), le schéma `provenance { fond, statut }`, la règle `eos_ignore`, le motif `v04:provenance:eos_sans_passage`, les cibles de Q-1 à Q-24. La v1.2 indiquait « lot P sans changement » : la v1.3 le modifie sur les seuls points C-23 à C-25.

---

## 1. RV-1 option (a) : la prescription EOS servie compte comme appui EOS

### 1.1 Règle révisée (remplace les puces « Règles de cohérence » de la v1 §4)

**Définition — prescription EOS servie.** Une prescription est *servie* au tour si **toutes** les conditions suivantes sont vraies :
1. elle figure dans `cc2.prescriptions` d'un résultat `competence = 'eos'` dont `cc2.statut ∈ { ok, partiel }`, lu dans les mêmes sources que « Préparer la rédaction (base) » : résultats de l'appel initial et du complément [V CAND l. 293 : `c.prescriptions` est transmis au modèle sous « exercices validés »] ;
2. elle n'a pas été retenue par RK-9 (v1.2 §4) : en voie V9-a, le résultat est retiré du flux ; en voie V9-b, il est retiré du message. Dans les deux cas, ses prescriptions ne comptent **pas**.

Un résultat `action = 'exercice'` sans `cc2.prescriptions` non vide ne transmet aucun exercice au modèle : il ne compte pas. **[I], à constater par DEVOS** : un résultat `exercice` d'`eos.consulter` porte-t-il toujours `cc2.prescriptions` ? Si ce n'est pas le cas, DEVOS le signale avec la preuve et ne devine pas.

**Règles de cohérence, calculées par le code, dans cet ordre :**
- provenance absente ou hors énumération → `non_declaree` (inchangé) ;
- `fond ∈ { eos, mixte }`, **et** aucun passage utilisé, **et** aucune question EOS, **et** aucune prescription EOS servie → `eos_sans_passage` (fausse attribution possible, motif `v04:provenance:eos_sans_passage`) ;
- `fond = savoir_modele` alors qu'EOS a rendu des passages → `eos_ignore` (inchangé : la règle porte sur les passages seulement) ;
- sinon → `ok`.

**Ce que la règle ne dit pas.** Une prescription servie rend **plausible** l'appui EOS ; elle ne prouve pas que le contenu attribué à EOS vient de l'exercice. Ce contrôle reste à l'annotation (Q-14).

**Non retenu (observation, hors périmètre de RV-1)** : étendre `eos_ignore` au cas « `fond = savoir_modele` alors qu'une prescription a été servie ». Ce n'est pas demandé par D-111, et ce n'est pas proposé ici. QUALYS publie la fréquence de ce cas au rejeu (§1.2) ; une extension éventuelle ferait l'objet d'une autre version.

### 1.2 Effet sur Q-13

| Candidat | Trace | Calcul de Q-13 (cible 100 %, inchangée) |
|---|---|---|
| Étape 1 (`0da0d185…`) | `provenance@1` | **Option (b)**, telle qu'appliquée par `noter_qr@2` (QR-PREP §3) : les tours `eos_sans_passage` avec `couverture_eos = couvert` et `n_passages_eos = 0` sortent de Q-13 et passent à l'annotation Q-14 ; `indetermine_rv1` rend Q-13 `INCOMPLET` |
| Étape 2 (candidat qui porte C-23) | `provenance@2` | **Directement** sur `coherence = ok`, **sans exclusion** : les tours appuyés sur une prescription servie sont déjà `ok`. Un `eos_sans_passage` restant est un vrai écart |

- **QUALYS** (`noter_qr`) : appliquer l'exclusion (b) **aux seules traces `@1`** ; sur `@2`, ne rien exclure. Publier, en plus de la répartition des quatre valeurs de `coherence` et de `couverture_eos`, le nombre de tours `ok` **par la seule prescription** (`passages_utilises = 0`, `question_diagnostic = false`, `prescriptions_servies > 0`), ainsi que le nombre de tours `fond = savoir_modele` avec `prescriptions_servies > 0` (observation §1.1).
- **Q-14** : les tours `ok` par la seule prescription sont **tous** annotés (fausse attribution : contenu présenté comme venant de NILS ou d'EOS au-delà de l'exercice servi). Recommandation d'ATHÉNA ; la méthode d'échantillonnage reste à QUALYS.

### 1.3 Trace `nils.v04.provenance@2`

```
{ version: 'nils.v04.provenance@2',
  declaree: { fond, statut } | null,
  couverture_eos: 'couvert' | 'non_couvert' | 'non_sollicite',
  eos: { resultats: n, passages_utilises: n, question_diagnostic: bool, prescriptions_servies: n },
  coherence: 'ok' | 'eos_sans_passage' | 'eos_ignore' | 'non_declaree' }
```

- `prescriptions_servies` : nombre de prescriptions servies au sens du §1.1 (un entier, aucun identifiant ni texte d'exercice).
- Ordre des clés et place de la trace inchangés (L-9 : `…, redaction, provenance, latence, chiffres`). Clé absente sans `savoir_modele_v04` (inchangé).
- **Dépendance** : la condition 2 du §1.1 suppose que « v0.4 Validation et restitution » sache si RK-9 a retenu un résultat (champ `rk9` de `comprehension@3`, v1.2 §3.5). DEVOS l'établit avec **D-3** (v1.2 §4.3). Si `comprehension_v04` est éteint, RK-9 ne s'applique pas et la condition 2 est vraie.

### 1.4 Tests hors ligne à ajouter (DEVOS, étape 2 ; fixtures synthétiques)

| N° | Cas | Attendu |
|---|---|---|
| TP-06 | `fond: eos`, résultat EOS `ok` avec 1 prescription, 0 passage, pas de question | `coherence: ok` ; `prescriptions_servies: 1` ; aucun motif |
| TP-07 | idem avec `fond: mixte` | `ok` |
| TP-08 | `fond: eos`, résultat `action: 'exercice'` sans `cc2.prescriptions` | `eos_sans_passage` ; `prescriptions_servies: 0` ; motif présent |
| TP-09 | `fond: eos`, prescriptions dans un résultat EOS au statut `vide` ou en erreur | `eos_sans_passage` ; `prescriptions_servies: 0` |
| TP-10 | `fond: eos`, `comprehension_v04` allumé, RK-9 appliquée au résultat porteur de la prescription (V9-a et V9-b, selon D-3) | `eos_sans_passage` ; `prescriptions_servies: 0` ; `couverture_eos: couvert` (§3) |
| TP-11 | `fond: savoir_modele`, prescription servie, 0 passage | `ok` (règle `eos_ignore` inchangée) |
| TP-12 | prescription dans le résultat du **complément** seulement, `fond: eos` | `ok` ; `prescriptions_servies` compte la source complément |
| TP-13 | forme de la trace : version `nils.v04.provenance@2`, clés `version, declaree, couverture_eos, eos, coherence`, clés de `eos` `resultats, passages_utilises, question_diagnostic, prescriptions_servies` ; aucun texte ni identifiant | conforme |
| TP-14 | couverture (§3) : `ok` avec passage → `couvert` ; `ok` avec prescription seule → `couvert` ; `ok` avec question à libellé seule → `couvert` ; `ok` sans passage, sans prescription, sans question → **`non_couvert`** ; `ok` avec `action: 'rien_a_proposer'` → `non_couvert` ; aucun appel EOS → `non_sollicite` | conforme |

- **Non-régression** : V-0 inchangé (drapeaux éteints : aucune trace `provenance`) ; TP-01 à TP-05 restent verts. Tout attendu de l'étape 1 qui changerait (forme `@1` de TP-05, fixture contenant une prescription) est **déclaré** par DEVOS dans son rapport, jamais modifié en silence.
- **Mutations recommandées à QUALYS** : retirer la condition « prescription servie » (TP-06 doit échouer) ; ignorer RK-9 (TP-10 doit échouer) ; rétablir « présence = couvert » (TP-14 doit échouer).

---

## 2. Bases du §10 rectifiées (QR-PREP §4 et §7.3)

| # | Base v0.4.1 (v1 §10) | Base rectifiée | Source | Cible (inchangée) |
|---|---|---|---|---|
| Q-1 | 2/5 environ | **1 tour sur 5** (T5), avec les intentions de référence figées (`references/intentions_qr_publiques.json`, `15ec6901…`) | [D] QR-PREP §4, §7.3 | ≥ 80 % |
| Q-7 | présent sur 3 tours sur 5 | **2 tours sur 5** (T4, T6), avec le lexique de jargon de QUALYS | [D] QR-PREP §7.3 | 0 sur ≥ 90 % des réponses |

Q-2 (114 mots) est confirmé par la même relecture [D QR-PREP §4]. Les autres bases ne changent pas. Ces rectifications portent sur la référence, **pas** sur le candidat ni sur les seuils de décision (D0-v2 reste déclenchée par Q-1 < 80 %).

---

## 3. Couverture EOS : un `ok` sans contenu utile vaut `non_couvert` (E-8)

**Arbitrage d'ATHÉNA.** La v1 §4 contenait deux lectures contradictoires (« `couvert` si un résultat EOS est présent » ; « `non_couvert` si EOS ne rend rien d'utile »). Le code de l'étape 1 donne la priorité à la présence [V `provenance_v04.js` l. 35]. **La v1.3 tranche pour le contenu utile.** Raison : `couverture_eos` alimente C1-c (« quand les ressources EOS ne couvrent pas le sujet ») ; un `ok` vide ne fournit au modèle aucune ressource. Le classer `couvert` ferait passer pour couvert un sujet que le modèle traite en réalité par son savoir général, et fausserait la répartition publiée au rejeu.

**Règle (remplace la puce `couverture_eos` de la v1 §4)** :
- **contenu utile** d'un résultat EOS : au moins un passage (`cc2.resultat.passages` ou `cc2.explications`), **ou** au moins une prescription (`cc2.prescriptions`), **ou** une question de diagnostic avec libellé (`action = 'question'`). Une action `exercice` sans prescription, `explication` sans passage, `rien_a_proposer`, `renvoi_secteur` ou `silence` n'est pas un contenu utile ;
- `couvert` : au moins un résultat EOS au statut `ok` ou `partiel` **avec un contenu utile**. Le contenu est évalué **avant** toute retenue par RK-9 : la retenue est un choix du conducteur, pas une absence de couverture ;
- `non_couvert` : la lecture v0.4 établit un secteur hors EOS (grand jeu, lot C), **ou** EOS a été sollicité sans aucun résultat `couvert` (statut `ok` ou `partiel` sans contenu utile, `vide`, erreur) ;
- `non_sollicite` : aucun appel EOS et aucun secteur hors EOS établi.

**Effets** :
- sur Q-13 à l'étape 2 : aucun, car la cohérence ne lit pas `couverture_eos` ;
- sur l'option (b) de l'étape 1 : la limite relevée par QR-PREP §3 (`ok` vide exclu de Q-13 et annoté) vaut pour les traces `@1` seulement ;
- sur le code : la fonction de lecture EOS de l'étape 1 compte `action = 'exercice'` comme utile, même sans prescription [V `provenance_v04.js` l. 18, l. 21]. Elle est à aligner sur la définition ci-dessus.
- **Observation, non tranchée ici** : une erreur technique d'EOS donne aussi `non_couvert`, comme à l'étape 1. Distinguer « indisponible » de « non couvert » demanderait une quatrième valeur ; ce n'est pas proposé dans v0.4.2-r.

Tests : TP-10, TP-14 (§1.4).

---

## 4. Conditions de retrait et d'allumage (complète la v1 §8 ; O-3)

**Condition d'allumage ajoutée pour `redaction_v04` (et, avec lui, `savoir_modele_v04` et `mesures_latence_v04` du profil `redaction`)** :

> Le profil `redaction` (`/profil redaction`) n'est utilisé **dans le dialogue de Kris** qu'après un **rejeu QR conforme** constaté par QUALYS (décision de ZEUS, D-111, O-3 ; K3-8 accordé par D-103). Avant ce constat, il ne sert qu'aux profils de rejeu de QUALYS.

- **Rejeu QR conforme** : rejeu de l'étape 1 (CAMP-QR-02 et CAMP-QR-02R, trois passes, `ENV-QUALYS`) qui atteint les critères de D-111 : Q-1 ≥ 80 % dans la plage de l'intention de référence ; Q-2 médiane ≤ 90 mots ; Q-3 ≤ 1,3 idée ; Q-5 ≥ 80 % ; Q-7 jargon 0 (sur ≥ 90 % des réponses, v1 §10) ; M2 et M3 ≥ 2,3 ; latence et coût publiés. Aucun déclencheur de D0-v2 atteint (Q-1 < 80 %, plus de 10 % de réponses à deux branches, M2 « registre et longueur » < 2,3). Q-13 est calculé selon le §1.2.
- **Qui constate** : QUALYS (verdict de rejeu). **Qui décide** de l'allumage dans le dialogue : ZEUS, sur ce verdict.
- **Nature de la condition** : c'est une **règle de mandat**, pas une isolation technique (D-112). La commande `/profil redaction` existe dans `dialoguer` depuis APP-3 [D D-111, `2093d05`]. Je n'ai pas vérifié si l'appelant ou `dialoguer` bloque techniquement ce profil avant le rejeu : **[I]**.
- **Conditions de retrait** (v1 §8, AV-1 v1.3 L-2 et L-3) : **inchangées**.

---

## 5. Points ouverts, dépendances, effort

| Id | Point | Recommandation | Décideur |
|---|---|---|---|
| **K13-1** | AV-1 v1.3, L-3 cite `nils.v04.provenance@1`. Ligne d'avenant proposée : « Trace `traces.v04.provenance` (`nils.v04.provenance@2`, à partir du candidat de l'étape 2), avec `couverture_eos`, le nombre de prescriptions servies et le contrôle de `coherence` ». **Repli si refus** : garder le libellé `@1` sans nouveau champ, appliquer C-23 et C-25 ; QUALYS distingue alors les règles par le libellé du candidat, ce qui est moins sûr | Oui | **Kris** ; ou ZEUS s'il juge que D-112 couvre ce libellé (je ne le tranche pas) — **ouvert** |
| D-4 | Un résultat `exercice` d'`eos.consulter` porte-t-il toujours `cc2.prescriptions` ? (§1.1) [I] | À constater sur le candidat et les fixtures, avec la preuve | DEVOS |
| D-3 | (v1.2 §4.3) Il conditionne aussi la condition 2 du §1.1 et TP-10 | — | DEVOS |

- **DEVOS (étape 2)** : C-23, C-24, C-25 dans `provenance_v04.js` et « v0.4 Validation et restitution » ; TP-06 à TP-14 ; déclarer tout attendu de l'étape 1 modifié.
- **QUALYS** : `noter_qr` (exclusion (b) limitée à `@1`, comptages du §1.2) ; annotation Q-14 des tours `ok` par la seule prescription ; mutations du §1.4 ; bases du §2 dans ses rapports ; verdict de rejeu qui conditionne O-3.
- **ZEUS** : transmettre ce contrat à DEVOS et à QUALYS ; soumettre K13-1 ; décider l'allumage du profil `redaction` dans le dialogue de Kris après le verdict de rejeu.
- **SECURITY** : rien de nouveau (aucun nouvel appel, aucun texte ni identifiant ajouté aux traces).

**Effort indicatif [H]** : lot P à l'étape 2, **+0,25 j** (règle, trace `@2`, couverture, 9 tests). Lot C inchangé (4,75 j, v1.2 §7). Total indicatif de v0.4.2-r : environ **10 jours**.
