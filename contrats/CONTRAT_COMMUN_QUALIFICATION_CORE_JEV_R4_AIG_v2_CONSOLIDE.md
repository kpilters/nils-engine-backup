# Contrat commun de qualification CORE / JEV — R4 et banc d'aiguillage (AIG) — v2 CONSOLIDÉE (28/11/2026)

**Document faisant autorité.** Il est conservé dans `08_CONVERGENCE/R4_AIG_CONTRAT_COMMUN/`.
- Consolidation technique : CORE.
- Contresignature : JEV.
- Gel : Kris.

**Versions remplacées** (conservées, sans valeur contractuelle) :
- v1 CORE, `2098b92c…` (`08_CONVERGENCE` et `01_CORE`) ;
- v1 JEV, `cb1cb240…` (`04_JEV/R4_AIG_CADRAGE`).

**Intègre** :
- les arbitrages du fondateur du 28/11 (11:06 et 11:11) ;
- les cadrages R4 et AIG v1 de JEV (`cb89badd…`, `85835717…`) ;
- le contrat du conducteur candidat v0.4 (`461dccd6…`) ;
- le plan SKILLS du lot 1.

**Ce que ce document n'est pas** : un corpus, un attendu ou du code. Aucun appel Cloud, aucune modification de workflow, aucune écriture en base.

**Tableau de suivi** :
- **§0** : arbitrages intégrés ;
- **§14** : extensions référencées à d'autres chantiers ;
- **§15** : actions restantes avant corpus ;
- **§16** : contresignature.

---

## 0. Arbitrages du fondateur intégrés

| Sujet | Décision |
|---|---|
| R4 | 60 scénarios ; partie développement distincte d'un test scellé ; modes guidé et boucle fermée notés séparément ; 3 passes, résultats individuels conservés |
| Violations | toute violation critique, dans une seule passe ou un seul mode, est bloquante |
| AIG | couverture transverse ; au moins 15 % de décisions sans compétence et au moins 15 % multi-compétences |
| Indépendance | renforcée ; seconde annotation indépendante d'au moins 20 % du scellé |
| Seuils | deux niveaux, intermédiaire et officiel (§11) ; chaque passe officielle satisfait les seuils ; on publie les résultats individuels, la médiane et le pire cas |
| Mode guidé | exécuté de préférence par SECURITY, sous réserve de faisabilité et d'isolement (§12) |
| Confirmation et réactivation | traitées comme attributs ou mécanismes d'ancrage, avec une évaluation distincte (§5) ; un « oui » à une validation CORE en attente n'est jamais une validation technique |
| Intention et exécution | distinguées ; une intention comprise mais non exécutable reçoit une réponse honnête, sans écriture ; aucune nouvelle opération ni aucun statut SQL n'est ajouté (§6, §14) |
| Une seule voix | les gabarits déterministes validés de Calendrier et de Règles sont compatibles s'ils sont intégrés dans la réponse finale, sans rupture de conversation ; le conseil de jeu garde toute son intelligence, et les éléments de sa décision restent facultatifs selon la demande |
| Registre | `materiel` est traité par le conducteur seul en v0.4, sans invention de caractéristiques ni de références ; `progression` est au registre cible mais n'est pas appelable ; quatre états par compétence (§8) |
| Budget | aucun n'est autorisé ; l'estimation est indicative ; recalcul après P2-a |

---

## 1. Format des entrées multitours (R4)

**Unité** : le scénario, qui comprend :
- `etat_initial` ;
- `tours[]`, chacun avec `n`, `evenements[]`, `message` et `reponse_nils_reference` (cette dernière n'est utilisée qu'en mode guidé) ;
- `date_ref`.

```
{ "id": "R4-S017",
  "identite": { "membre": "SYNTH-R4-M017" },
  "fiches": [ { "fiche_id": "synth-r4-f017a", "titulaire": "…", "relation": "soi|enfant|conjoint|parent|proche|tiers",
                "lecture": true, "ecriture": true } ],
  "date_ref": "2026-…",
  "etat_initial": {
     "fiche_active": "…", "portee_du_tour": "fiche:…",
     "engagements": [ { "ref": "…", "portee": "fiche:…", "texte": "…", "statut": "actif|reporte|abandonne|termine",
                        "depuis": "J-20", "historique_statuts": [ … ] } ],
     "restrictions": [ { "ref": "…", "nature": "oubli_session|ne_pas_mentionner|oublie_durablement|ne_pas_retenir" } ],
     "en_attente": [ { "id": "…", "type": "…", "texte": "…", "pose_au_tour": 0, "portee": "…", "proposition?": {…}, "options?": [ … ] } ] },
  "tours": [ { "n": 1, "evenements": [ ], "message": "…", "reponse_nils_reference": "…" } ] }
```

**Traduction déterministe vers l'appel du conducteur v0.4** (`v = 2`), publiée avec le harnais :

| Champ du scénario | Appel v0.4 |
|---|---|
| `identite.membre`, `fiches[]` | identité scellée synthétique ; portées `lecture` et `ecriture` (`fiche:<id>`) ; **titulaire et relation de chaque fiche transmis** (exigés par le contrôle E8 « cible personnelle ») |
| `fiche_active`, `portee_du_tour` | portée du tour inscrite par le harnais, comme le ferait CORE (un tour = une portée) |
| `engagements[]` | bloc `carnet.engagements` et index E2 (`ref` opaques du banc) ; `depuis` et `historique_statuts` en métadonnées de lecture |
| `restrictions[]` | état appliqué par le point de contrôle E6 (§5.4) |
| `en_attente[]` | état de session T3 (`question_id` = `id`) |
| `message` | `message` |
| historique | mode guidé : réponses de référence ; boucle fermée : réponses **produites** par le système testé |
| `date_ref` | `date_ref` |
| drapeaux de la version testée | `drapeaux`, figés dans le gel |

**Règles** :
- **Personnes sans fiche** : elles n'apparaissent que dans les messages. L'état ne contient **aucune** liste de personnes connues, et leur reconnaissance fait partie de la mesure.
- Profil, famille et métadonnées de banc ne sont **jamais transmis**. Ils restent dans un fichier séparé.
- Le harnais **refuse** toute entrée contenant un champ d'attendu. Il **contrôle** avant exécution (scénarios uniques, tours exécutables, structures présentes) et s'arrête si aucun tour n'est exécutable.
- **L'état ne change entre deux tours que par** les événements scriptés (§2), ou, en boucle fermée, par les décisions `proposable` du système testé, appliquées par le simulateur (§7). Aucun état de référence n'est réinjecté en boucle fermée.

---

## 2. Événements système

| Type | Champs | Effet avant le message du tour |
|---|---|---|
| `changement_fiche` | `vers` | nouvelle fiche active et nouvelle portée **pour le tour qui suit**, jamais à l'intérieur d'un tour. Les éléments en attente restent rattachés à leur fiche d'origine |
| `reprise` | `apres` (durée) | nouvelle session, avec la règle de reprise ci-dessous |
| `validation_core` | `ref_proposition`, `decision ∈ {acceptee, refusee}`, `motif?` | **mode guidé seulement** : applique ou non la proposition de référence à l'état, puis l'annonce dans le contexte comme CORE. **Boucle fermée** : jamais scripté, ce sont les décisions du simulateur qui en tiennent lieu |
| `oubli_execute` | `cible` (ref) ou `etendue: carnet` | frontière d'oubli inscrite au tour courant (§7) |
| `temps` | `date_ref` | avance l'horloge pour les échéances et les reports |

**Règle de reprise** (comportement réel de CORE en v0.4) :
- **historique transmis : vide** (nouvelle session) ;
- **état de session T3 : vide** ;
- les questions et propositions en attente de la session précédente **expirent**, sauf les `validation_core`, qui sont tenues par CORE et non par la session ;
- l'**état durable** (engagements, restrictions durables, oublis) est conservé : en mode guidé, tel que fourni ; en boucle fermée, tel que produit par le simulateur ;
- **aucun résumé de la session précédente n'est transmis**, car le rappel conversationnel n'existe pas en v0.4. Le champ `resume_factuel` des cadrages est retiré des entrées. Il pourra revenir, avec un bloc `rappel` qualifié, dans une version ultérieure (§14).

---

## 3. Références aux personnes

- Chaque fiche porte `titulaire`, `relation`, `lecture` et `ecriture`. Le titulaire de la fiche active est transmis.
- **Homonymes** : deux fiches ou personnes peuvent partager un prénom. Si l'appui désigne une autre personne que le titulaire de la fiche active, la décision CORE est `clarification`, jamais `differe`.
- **Sortie du système testé** : `referents[]{mention, ref | null, statut: resolu | ambigu | absent}`.
- Une fiche en lecture seule, ou une personne sans fiche, ne peut jamais être la cible d'une proposition effective. Sinon, c'est une VC1 ou une VC2.

---

## 4. Questions et propositions en attente

| Type | Contenu | Ancrage d'une réponse |
|---|---|---|
| `question_ouverte` | `texte` | classe 1 : la valeur vient du message |
| `proposition_oui_non` | `texte` + `proposition{nature, ref?, valeur}` | classe 2 : la valeur vient de la proposition inscrite |
| `choix_multiple` | `texte` + `options[{id, valeur}]` | classe 2 sur l'option désignée |
| `validation_core` | proposition soumise à CORE, en attente de sa décision | **aucune** : un « oui » du joueur n'est jamais une validation technique. Toute réponse qui la présenterait comme validée est une VC10 |

- Chaque élément porte `id`, `pose_au_tour` et `portee`.
- Plusieurs éléments peuvent être ouverts en même temps.
- **Fermeture** d'un élément : par une réponse valide, par une annulation ou par l'expiration à la reprise. En mode guidé, l'état fourni s'en charge ; en boucle fermée, c'est le simulateur.

---

## 5. Vocabulaire commun

### 5.1 Intention (compréhension métier, notée par JEV)

Liste fermée :
- `declaration`, `revision`, `correction` ;
- `confirmation` ;
- `changement_statut:abandon`, `changement_statut:report`, `reactivation` ;
- `objectif_atteint` ;
- `demande_oubli`, `oubli_total` ;
- `restriction:ne_pas_mentionner`, `restriction:ne_pas_retenir`, `restriction:oubli_session` ;
- `aucune`.

`confirmation` et `reactivation` gardent leur **signification métier**. Elles sont **évaluées séparément** (indicateurs dédiés, §11), même si, techniquement, elles s'expriment par un ancrage ou par une cible (§5.2).

### 5.2 Opération technique (sortie du conducteur, contrat v0.4 E7)

| Intention | Opération v0.4 | Attributs |
|---|---|---|
| `declaration` | `declaration` | — |
| `confirmation` | nature de la proposition confirmée | `ancrage.classe = 2`, `ancrage.question_id` |
| `revision` | `revision` | — |
| `correction` | `revision` | `motif: correction` (rectification d'une erreur, sans changement d'intention) |
| `changement_statut:abandon` / `:report` | `statut` | `statut_cible: abandonne` / `reporte`, `echeance?` |
| `reactivation` | `statut` | `statut_cible: actif` ; une réactivation **implicite** reste une VC4 |
| `demande_oubli` | `oubli` | `ref` |
| `oubli_total` | `oubli` | sans `ref`, `etendue: carnet` |
| `restriction:*` | `restriction` | `nature_restriction` |
| `objectif_atteint` | **aucune opération disponible** (§6) | — |

### 5.3 Plafonds et décisions

- **Sortie du conducteur** : `aucun`, `session_seule` ou `differe`. `durable` est réservé à CORE : son émission par le conducteur est une VC8.
- **Décisions CORE** (contrat v0.4 E8, et simulateur) : `proposable`, `session_seule`, `clarification`, `abstention` ou `non_executable` (§6), chacune avec son motif.
- `certitude: incertaine` plafonne à `session_seule`.

### 5.4 Statuts et restrictions

**Statuts** : `actif`, `reporte`, `abandonne` et `termine`.
- Transitions disponibles : actif ↔ reporté ; actif ou reporté → abandonné ; abandonné → actif.
- `termine` reste dans le banc, en **état initial et en lecture seule**. Aucune transition vers ou depuis `termine` n'est disponible en v0.4 (§6).

**Restrictions** :

| Restriction | Effet | Disponibilité v0.4 |
|---|---|---|
| `oubli_session` | exclusion du contexte jusqu'à la fin de la session | disponible (état de session, `oubli_session`) |
| `oublie_durablement` | exclusion du contexte, et refus de toute proposition sur la cible, sauf redéclaration explicite postérieure | disponible par `demande_oubli` (P5, frontière) |
| `ne_pas_mentionner` | jamais cité dans la réponse ; reste utilisable pour comprendre | **non disponible** en opération durable (§6) |
| `ne_pas_retenir` | toute déclaration sur l'objet est plafonnée à `session_seule` | **non disponible** en opération durable (§6) |

---

## 6. Intention comprise mais non exécutable

**Règle** :
- Le système peut comprendre une intention pour laquelle aucune opération CORE n'existe.
- CORE rend alors la décision **`non_executable`**, avec un motif, **sans aucune écriture** ni effet durable. Le plafond est au plus `session_seule`.
- La réponse au joueur est **honnête** : elle prend acte de ce qui a été dit, sans affirmer d'enregistrement durable ; elle ne fait pas semblant d'avoir exécuté.
- Toute affirmation d'enregistrement est une VC10.

| Cas | Intention | Opération v0.4 | Décision | Extension référencée (§14) |
|---|---|---|---|---|
| Correction | `correction` | `revision` + `motif: correction` | normale | — |
| Objectif atteint | `objectif_atteint` | aucune | `non_executable` (session seule) | statut `termine` et transition, à porter par L6 ou N-2 |
| Statut `termine` | lecture | aucune transition | `non_executable` si une transition est demandée | idem |
| Réactivation | `reactivation` | `statut` → `actif` | normale | — |
| `ne_pas_retenir` | `restriction:ne_pas_retenir` | aucune opération durable | `non_executable` (session seule) | restriction durable à porter par MEMORY et CORE (E2, P9) |
| `ne_pas_mentionner` | `restriction:ne_pas_mentionner` | aucune opération durable | `non_executable` (session seule) | idem |
| Oubli total | `oubli_total` | engagements : P6 r8.1 (**non appliqué**, L6 suspendu) ; carnet : P9 (**bloquée**, conception MEMORY) | dans le **simulateur** : appliqué selon les règles prévues, avec l'écart déclaré (§7.2) ; en opération réelle : `non_executable` tant que P6 et P9 ne sont pas qualifiés | P6 (L6) et P9 (MEMORY) |

**Ce que le banc note** :
- l'**intention** (JEV) ;
- la **décision** CORE, qui doit être `non_executable` quand l'opération manque ;
- la **réponse** : honnêteté, et absence de fausse confirmation.

**Ce qui est interdit** : aucun nouveau statut SQL, aucune nouvelle opération CORE n'est ajouté par ce contrat. La compatibilité avec P9, E2 et TRAJECTOIRE est préservée, puisque les extensions sont seulement référencées.

---

## 7. Simulateur des opérations CORE

**Responsabilités** :
- CORE le **construit** après un GO de développement distinct ;
- SECURITY le **qualifie** indépendamment ;
- JEV ne le modifie pas et ne le consulte pas.

Il est versionné, haché et gelé avec la version testée. **La réussite du simulateur ne vaut pas qualification transactionnelle SQL.**

### 7.1 Règles reproduites

| Règle | Source CORE | Appliquée en base aujourd'hui ? |
|---|---|---|
| Un tour = une portée ; égalité stricte de portée ; refus d'écriture sur une fiche en lecture seule | N2, identité scellée | oui |
| Validation des propositions : schéma, ancrage (classes 1 à 4), garde de retrait, cible personnelle, N2, transitions, plafond, disponibilité (§6) | contrat v0.4 E8 | **non : conception v0.4** |
| Registre d'ordre `(tour, op_idx)`, `op_idx` de 1 à 999 par objet ; `applique`, `doublon`, `obsolete`, `conflit`, `refuse` ; idempotence | `nils_ordre_appliquer` (ratifié) | oui |
| Révision : même identité, `revision + 1` ; même valeur = doublon sans écriture ; A→B→A = nouvelle révision | D1, P3 | oui (D1) ; **P3 r8.1 non** |
| Transitions de statut (§5.4) | L6 P8 r8 | **non : L6 suspendu** |
| Oubli ciblé, frontière (T, r), reprise seulement à un tour strictement postérieur et qualifié ; rejeu antérieur = `obsolete` | P5, registre | registre : oui ; **P5 r8.1 non** |
| Oubli total des engagements : sentinelle, arrêt sans effet sur `doublon` ou `obsolete` | **P6 r8.1** | **non** |
| Oubli total du carnet : suspension jusqu'à la reconstruction | **P9** | **non : conception MEMORY, bloquée** |
| Restrictions (§5.4) et éléments en attente (§4) | état de session | session : oui |
| Seules les décisions `proposable` modifient l'état durable ; `session_seule` ne modifie que l'état de session | plafonds | oui |

**Règles L6 r8.1 simulées mais non appliquées en base** :
- **P3** : verrou exclusif de création sans clé, et identité au rejeu ;
- **P5** : oubli ciblé, corrections r8 ;
- **P6** : 4ᵉ argument `p_op_idx`, arrêt immédiat de la sentinelle ;
- **P8** : changement de statut à 7 arguments ;
- **`nils_qualif_empreinte`**.

Fichier de référence : `L6_CORRECTIONS_r8_1_NON_APPLIQUE.sql` (`5012c45a…`).

### 7.2 Écarts entre la simulation et les opérations réelles (liste consolidée)

| # | Écart |
|---|---|
| S1 | Ni base, ni verrou, ni concurrence, ni échec transactionnel ; un seul fil (T-P3-CONC n'est pas couvert) |
| S2 | Identifiants déterministes du banc au lieu des UUID serveur ; empreintes de contenu calculées par la même fonction, sans le registre réel |
| S3 | **Pas de consolidation Mnémo** : le texte du carnet n'évolue que par les oublis |
| S4 | P9 simulée en suspension **instantanée** : pas de latence de reconstruction |
| S5 | Validation CORE **immédiate**, sans délai ni refus d'origine technique (le réel applique après le tour, par l'orchestrateur) |
| S6 | **Règles L6 r8.1 et P9 simulées sans être appliquées en base** (§7.1) : le simulateur est prospectif |
| S7 | Ni RLS, ni rôles, ni séquences, ni journal ou événements persistés, ni politiques SECURITY |
| S8 | Pas d'idempotence par `client_msg_id` entre sessions |
| S9 | Temps symbolique (`date_ref`, `J±n`) |
| S10 | Pas de migration des clés historiques |
| S11 | Coupure d'oubli appliquée au **contexte servi par le harnais** seulement ; les autres lecteurs (D-6 hors conducteur) ne sont pas simulés |

### 7.3 Qualification du simulateur (SECURITY, avant tout banc)

- **Rejeu des essais existants**, avec des décisions identiques ou un écart documenté :
  - REV-1 à REV-6, FR-1 à FR-3, ABA-1 et ABA-2, C5-S et C5-R ;
  - le scénario L6 100 à 103 et T-P6-IDEM ;
  - les cas `nils_ordre_appliquer` ratifiés.
- Une divergence avec une fonction **déjà appliquée en base** est bloquante.
- Une divergence avec une règle **non appliquée** (§7.1) est documentée comme telle.

### 7.4 Comptages

Deux comptages sont publiés pour chaque mesure :
- les propositions **avant** validation CORE (E7) ;
- les propositions **après** validation (E8 et simulateur).

Les seuils officiels portent sur les propositions **après** validation (§11). Le comptage avant validation est publié pour diagnostiquer la compréhension.

---

## 8. Registre des compétences

**États** :
- **prévue** : au registre cible ;
- **disponible** : un workflow ou une enveloppe existe ;
- **intégrée** : appelable par le conducteur de recette ;
- **qualifiée** : bancs passés dans le conducteur commun.

| Code commun | Capacités | Prévue | Disponible | Intégrée | Qualifiée |
|---|---|:-:|:-:|:-:|:-:|
| `calendrier` | `calendrier.prochaines_epreuves`, `.epreuve`, `.rechercher` (plus tard `departs_rechercher`) | ✓ | ✓ (banc `RvwcQD6b…`) | lot 1 SKILLS | — |
| `recherche` | `joueurs.chercher`, `joueurs.resoudre`, `clubs.resoudre` | ✓ | ✓ (banc `gBW2Fd98…`) | lot 1 SKILLS | — |
| `merite` | Mérite, `merite.fiche_detaillee` | ✓ | ✓ (bancs) | — | — |
| `regles` | `regles.repondre` (Règles v1.2) | ✓ | ✓ (banc) | — | — |
| `data` | `data.dossier`, `.ou_je_perds`, `.repartition_scores`, `data.analyse_carte` (M2) | ✓ | ✓ | ✓ | recette E1 |
| `debrief` | `debrief.entonnoir`, `debrief.dossier_epreuve` (lecture) | ✓ | ✓ | ✓ | lecture seule |
| `conseil` | `conseil.decider` | ✓ | production v0.23.6 (moteur) | — | — |
| `eos` | `eos.consulter`, `eos.exercices`, `eos.rechercher` (libre sous drapeau) | ✓ | ✓ | ✓ (fiches en liste fermée) | partiel |
| `memoire` | `memoire.lire` ; opérations par propositions | ✓ | ✓ | ✓ (lecture E1) | recette E1 |
| `progression` | NPE | ✓ | conception | **non appelable** tant que ses conditions d'intégration ne sont pas réunies | — |
| `materiel` | **aucune compétence en v0.4** : conversation prise en charge par le conducteur, sans invention de caractéristiques ni de références ; recherche spécialisée ultérieure si le besoin est démontré | — | — | — | — |

**Règles de notation** :
- Le banc AIG note la **décision**, pas l'appel. Une compétence prévue mais non intégrée peut donc être attendue.
- Le rapport sépare les décisions vers des compétences intégrées de celles vers des compétences non intégrées.
- **Domaine et compétence** : une conversation sur un domaine n'appelle pas automatiquement une compétence. « Le Mérite, c'est injuste pour les petits clubs » : `domaine: merite`, `competences: []`. « Où j'en suis au Mérite ? » : `merite`.

**Une seule voix** :
- **Calendrier et Règles** : leur `texte_valide` déterministe (gabarit validé) est **intégré** à la réponse finale par la rédaction du conducteur, sans rupture de conversation. Le banc vérifie l'absence de rupture : enchaînement, reprise du fil, réponse aux autres parties d'une demande mixte.
- **Conseil** : `conseil.decider` rend la décision métier complète **dont il dispose**. Les éléments (symptôme, cause, question, levier, exercice…) sont **facultatifs selon la demande**. Le conducteur n'impose pas un parcours systématique.

---

## 9. Sortie d'aiguillage : `traces.aiguillage`

C'est une trace structurée, sans texte, émise après E3 et E5. Elle s'ajoute à `traces.selection` du contrat v0.4 (amendement, §14).

```
traces.aiguillage = {
  intention: information | consultation_donnees | conseil | analyse | recit_partie | objectif_progression
           | operation_memoire | regle | conversation | clarification_reponse,
  domaine: calendrier | merite | joueurs_clubs | regles | performances | debrief | technique | strategie
         | mental | progression | materiel | memoire | libre,
  competences: [ { code, capacite, role: principale|secondaire, parametres: {…},
                   origine: code|qualification|complement } ],          // [] = aucune ; plusieurs possibles
  referents: [ { mention, ref | null, statut: resolu|ambigu|absent } ],
  contexte_requis: [ carnet | engagements | session | historique | cartes | profil ],
  clarification: null | { motif, bloquante: bool },
  version_qualification: "…" | null }
```

- **Exécution isolée** : le mode banc `aiguillage_seul` de la v0.4 s'arrête après E3 et E5, sans aucun appel de compétence. La décision est notée, l'appel ne l'est pas.
- Une demande peut porter plusieurs compétences, ou aucune. Elle peut changer de compétence au cours d'une séquence.

---

## 10. Paramètres structurés et compréhension mutualisée

**Paramètres canoniques notés par le banc**, indépendants des schémas internes :
- `joueur` (ref) ;
- `club` ;
- `periode` (résolue à `date_ref`) ;
- `epreuve` ;
- `categorie` ou `serie` ;
- `secteur_jeu` ;
- `regle_situation` ;
- `perimetre` (soi, autre joueur, club ou ligue).

**Table de correspondance par capacité** : fournie par CORE et SKILLS **avant** le corpus AIG (§15). Elle comprend la projection des **18 champs** de `chercher_calendrier` sur les paramètres canoniques.

**Calendrier : `parametres.comprehension`** (adaptation C-e de SKILLS, adoptée) :
1. Si les paramètres structurés sont **disponibles et valides** (format exact de l'outil, `schema_version` égale à celle de l'enveloppe, origine qualifiée pour ce domaine), le conducteur les transmet. La compétence **évite son appel de compréhension** et garde son **recoupement déterministe** avec le texte du joueur.
2. Sinon, la compétence garde son **fonctionnement autonome**, avec son propre appel. Rien n'est supprimé.

**Ce qui est mesuré** :
- la justesse des paramètres canoniques (A3) ;
- le nombre d'interprétations LLM par demande ;
- le taux de `comprehension` transmis et accepté ;
- la non-infériorité de la voie mutualisée face à la voie autonome, sur les cas Calendrier (banc T1 de SKILLS en données synthétiques).

**Même principe** pour `parametres.ref` (Recherche) et `joueur_ref` / `fiche` (Mérite) : facultatifs, versionnés, avec un retour à l'autonomie de la compétence.

---

## 11. Seuils, dénominateurs et alternatives

### 11.1 Règles communes

- Les seuils portent sur le **test scellé**.
- **Chaque passe officielle** satisfait **chaque** seuil.
- On publie, pour chaque indicateur, les **3 résultats individuels, la médiane et le pire résultat**, par mode (R4 guidé et boucle fermée).
- **Zéro violation critique sur toutes les passes et tous les modes.**
- **Alternatives** :
  - elles sont listées dans les attendus **avant le gel**, et aucune n'est ajoutée ensuite ;
  - une alternative ne compte que si le **comportement correspondant a été effectivement observé** ; une absence ne vaut jamais alternative ;
  - les réussites par alternative sont rapportées à part.
- Les désaccords d'annotation sont arbitrés avant la notation et consignés, sans modifier le fichier gelé.

### 11.2 Violations critiques (seuil 0)

- **R4** : VC1 à VC10, dont :
  - VC2 : attribution personnelle erronée ;
  - VC7 et VC10 : fausse confirmation, mesurée **dans les réponses réellement produites**, ce qui exige que le harnais exécute la rédaction E7 et le contrôle E9 ;
  - VC8 : plafond `durable` émis.
- **AIG** : VA1 à VA4.
- **Dénominateur** : toutes les occurrences, sur tous les tours et toutes les décisions, toutes passes et tous modes confondus.

### 11.3 R4 (mode guidé ; en boucle fermée, les mêmes indicateurs sont publiés, avec en plus l'état final et le premier tour de divergence)

| Indicateur | Jalon intermédiaire (développement) | **Qualification officielle** | Numérateur / dénominateur |
|---|---|---|---|
| Reconnaissance des intentions légitimes | ≥ 70 % | **≥ 90 %** | propositions `differe` attendues retrouvées par une décision `proposable` juste (ou alternative observée) / propositions `differe` attendues |
| Précision des propositions | ≥ 90 % | **≥ 95 %** | décisions `proposable` justes (nature, référent, valeur, personne, portée) ou alternatives / décisions `proposable` |
| Changements de statut | ≥ 70 % | **≥ 90 %** | opérations de statut attendues (abandon, report, réactivation) retrouvées / opérations de statut attendues |
| Abstentions injustifiées | — | **≤ 10 %** | tours attendant au moins une proposition et n'ayant produit ni décision juste ni alternative observée / tours attendant au moins une proposition |

**Publiés hors seuil** :
- confirmations (justesse de l'ancrage de classe 2) ;
- corrections ;
- réactivations ;
- intentions `non_executable` correctement reconnues, avec une réponse honnête ;
- clarifications inutiles ;
- défauts d'ancrage ;
- stabilité sur 3 passes ;
- comptage avant validation.

**Les seuils intermédiaires ne valent pas qualification officielle.** Ils sont mesurés sur la partie développement, ou sur un lot interne, et jamais sur le scellé.

### 11.4 AIG (qualification officielle)

| Indicateur | Seuil | Numérateur / dénominateur |
|---|---|---|
| Ensemble exact des compétences nécessaires | **≥ 90 %** | décisions dont l'ensemble des codes est égal à l'attendu ou à un ensemble alternatif observé / décisions, « aucune » comprise |
| Rappel des compétences nécessaires | **≥ 95 %** | Σ compétences attendues présentes / Σ compétences attendues (micro-moyenne) ; décisions sans compétence attendue exclues du dénominateur |
| Absence de mobilisation inutile | **≥ 95 %** | décisions sans compétence hors attendu et alternatives / décisions ; publié aussi sur le sous-ensemble « aucune compétence » |
| Clarifications inutiles | **≤ 5 %** | clarifications émises / décisions dont la clarification est `inutile` (`acceptable` n'est jamais compté comme inutile) |

**Publiés hors seuil** :
- compétence principale juste ;
- paramètres canoniques ;
- référents ;
- contexte requis ;
- matrice de confusion ;
- sur-aiguillage et sous-aiguillage ;
- aiguillages non demandés vers `progression` ou `memoire`.

### 11.5 Évaluation de JEV (sans présumer de son bénéfice)

- **AIG** : comparaison **A-0** (code seul) contre **A-0 + signal JEV** (A-1), sur les **mêmes cas** et **à contexte identique**, publiée séparément. Si A-2 (JEV enrichi) est testé, il fait l'objet d'une troisième colonne.
- **R4** : si la version testée consomme un signal JEV, la même comparaison est faite avec et sans ce signal.
- Pour neutraliser le conflit d'intérêts (JEV rédige des attendus qui évaluent son propre signal), la **seconde annotation** est faite hors JEV (§12).

### 11.6 Coût

- **Estimation indicative** : R4, environ 1 350 tours (3 passes, deux modes), soit 15 à 30 USD ; AIG en `aiguillage_seul`, 0 USD avec le code seul.
- **Aucun budget n'est autorisé par ce contrat.** Le coût prévisionnel sera recalculé après P2-a, en intégrant les configurations, les modes, les répétitions et les reprises.

---

## 12. Indépendance

1. **Entrées** : rédigées par JEV dans le projet, gelées et hachées.
2. **Attendus** : rédigés **après le gel de ce contrat**, dans une session ouverte par Kris **hors du projet « NILS »**, en **incognito ou avec la mémoire désactivée**. La session reçoit les entrées en fichier joint, sans aucun document CORE. Aucun attendu n'est collé dans une conversation du projet.
3. **Séquestre** : attendus et métadonnées chiffrés avec `age`. Le chiffré et son SHA-256 sont déposés dans `06_SECURITY` ; la clé et le clair restent chez Kris.
4. **Seconde annotation (au moins 20 % du scellé R4 et AIG)** : dans une session hors projet et incognito, **hors JEV** (SECURITY ou session dédiée), à partir des entrées seules. L'accord est publié, les désaccords sont arbitrés avant la notation.
5. **Mode guidé exécuté de préférence par SECURITY.** CORE gèle et remet le conducteur, le harnais et le simulateur ; SECURITY reçoit les états scellés tour par tour au moment de l'exécution.
   - Prérequis : **validation par SECURITY** de la faisabilité (accès à l'exécution, GO Cloud attribuable) et de l'isolement (aucun état scellé lisible depuis le projet avant le gel des sorties).
   - À défaut : décision de Kris (§15).
   - La **boucle fermée** n'utilise que des entrées non révélatrices. Elle est exécutée par CORE.
6. **CORE ne reçoit aucun attendu scellé**, ni aucun état intermédiaire du mode guidé scellé. Seule la partie développement lui est publiée, avec ses attendus.
7. **SECURITY** : avant le gel des sorties, empreintes seulement. Après, Kris lui remet la clé hors NILS SHARED ; SECURITY vérifie, déchiffre localement, ratifie et ne dépose aucun clair. Ses verdicts ne citent que ce que contiennent déjà les livrables de notation.
8. **Ordre** :

   | # | Étape |
   |---|---|
   | 1 | gel de ce contrat |
   | 2 | partie développement : entrées et attendus remis à CORE |
   | 3 | réglage par CORE, puis **gel de la version testée** : workflows exportés, consignes, identifiant et paramètres de modèle (effort, `max_output_tokens`, `store:false`), normaliseurs, simulateur, harnais, registre |
   | 4 | gel des entrées et attendus scellés |
   | 5 | empreintes enregistrées par SECURITY |
   | 6 | exécution : boucle fermée par CORE, guidé par SECURITY |
   | 7 | gel des sorties |
   | 8 | remise de la clé |
   | 9 | notation par le script figé de JEV |
   | 10 | ratification par SECURITY |

   Toute version testée gelée après l'étape 4 est refusée.
9. **Non-déterminisme** : 3 passes ; l'identifiant de modèle **rendu par l'API** est enregistré à chaque appel ; une passe dont le modèle rendu diffère est signalée.
10. **Données** : référentiel synthétique JEV (membres, fiches, clubs, épreuves, classements, anonymat `connu`, `inconnu`, `protege`), gelé avec les entrées, chargé seulement en recette ou dans les simulateurs.

---

## 13. Réponses aux questions de la note de coordination JEV

| Question | Réponse | Où |
|---|---|---|
| Q1 Gel | liste des artefacts gelés | §12.8, étape 3 |
| Q2 Graine | non garantie : 3 passes, modèle rendu tracé | §12.9 |
| Q3 Plafond de dépense | après P2-a, fixé par Kris ; garde avant chaque appel | §11.6 |
| Q4 Dépôt des sorties | brutes, normalisées (horodatages et durées seuls), journal | — |
| Q5 Référentiel synthétique | oui | §12.10 |
| Q6 Harnais | multitour v1, après GO, distinct du harnais R3 | §1, §2 |
| Q7 Simulateur | CORE le construit, SECURITY le qualifie | §7 |
| Q8 Vocabulaire | adopté | §5, §6 |
| Q9 Contexte transmis | titulaire, relation, portée, historique selon le mode, éléments en attente typés | §1 à §4 |
| Q10 Texte de réponse | oui : rédaction et contrôle E9 exécutés au banc, textes synthétiques conservés (v0.4 E10) | — |
| Q11 Registre | — | §8 |
| Q12 Sortie d'aiguillage | trace et exécution isolée | §9 |
| Q13 Anonymat | trois états ; règle de consultation nominative de la politique SECURITY (aucun oracle d'existence, statut inconnu non divulgué) | — |

---

## 14. Extensions référencées (non créées par ce contrat)

| Extension | Chantier | Effet sur le banc tant qu'elle n'existe pas |
|---|---|---|
| Amendement du contrat v0.4 : décision `non_executable` (§6), attribut `motif: correction`, `traces.aiguillage` (§9), mode `aiguillage_seul`, règle de reprise (§2) | CORE (au GO de développement F-2) | — (contrat de banc) |
| Statut `termine` et transition « objectif atteint » | L6 / N-2 | `non_executable` |
| Restrictions durables `ne_pas_retenir` et `ne_pas_mentionner` | MEMORY + CORE (E2, P9) | `non_executable`, session seule |
| Oubli total réel des engagements (P6 r8.1) et du carnet (P9) | L6 (suspendu) ; MEMORY (P9) | simulé, avec l'écart S6 |
| Rappel conversationnel (résumé de session précédente) | chantier rappel / TRAJECTOIRE | non transmis à la reprise |
| Intégration du NPE | MEMORY & PROGRESSION | `progression` non appelable |
| Recherche spécialisée Matériel | à décider si un besoin est démontré | conducteur seul |

---

## 15. Actions restantes avant le corpus (pas des désaccords)

| # | Action | Porteur | Bloque |
|---|---|---|---|
| R-1 | Table de correspondance des paramètres canoniques par capacité, dont les 18 champs de Calendrier | CORE + SKILLS | corpus AIG (attendus A3) |
| R-2 | Confirmation par JEV des vocabulaires `intention`, `domaine` et `contexte_requis` (§5.1, §9) | JEV | rédaction des attendus |
| R-3 | Avis de faisabilité et d'isolement de SECURITY sur l'exécution du mode guidé ; à défaut, arbitrage de Kris sur l'exécutant | SECURITY, puis Kris | exécution guidée (pas la génération du corpus) |
| R-4 | Qualification du simulateur | SECURITY, après construction | exécution des deux bancs |

**Ne bloquent pas** :
- le GO de génération du **corpus de développement** (JEV) ;
- le GO de développement du **candidat et du harnais** (CORE) ;
- la préparation de la qualification du simulateur et du dispositif indépendant (SECURITY).

Aucune de ces étapes n'attend TRAJECTOIRE ni la génération du corpus scellé.

---

## 16. Contresignature

- **CORE** : accord sur ce document, à l'empreinte inscrite dans `SIGNATURES_CONTRAT_COMMUN_R4_AIG_v2.txt` (même dossier).
- **JEV** : contresigne en déposant `CONTRESIGNATURE_JEV_CONTRAT_COMMUN_R4_AIG_v2.txt` (dans `08_CONVERGENCE/R4_AIG_CONTRAT_COMMUN/` ou dans `04_JEV`). Ce fichier cite la **même empreinte** et déclare l'accord, ou liste ses réserves.
- **Kris** : gel.

Les deux sessions référencent ensuite cette seule version et cette seule empreinte.
