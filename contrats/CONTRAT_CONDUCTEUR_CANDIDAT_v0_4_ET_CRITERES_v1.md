# Contrat de la version candidate du conducteur (v0.4) et critères de validation — v1 (CORE, 28/11/2026)

**Statut.** Contrat de conception uniquement. Aucun workflow n'est créé ni modifié. Le conducteur gelé `crSYXfMwpLb9zhEN` (`ea0847e1`, gel C5 v0.1.1) reste intact et sert de **référence**.

**Ce qui conditionne la construction** :
- les retours de SECURITY (P2-a, contrat mémoriel typé, ancrages, conservation des textes) ;
- un GO de développement distinct (F-2).

**Références** :
- dossier post-R3 v1 (`2bccd8d6…`) ;
- addendum v1 (`78a9da85…`) ;
- phasing v2 (`08713adc…`) ;
- préparation des compétences v1 (`77e64066…`) ;
- orientations F-1 à F-7, validées en principe par Kris le 28/11 à 10:58.

**Statuts** : **[F]** fait vérifié · **[R]** proposition contractuelle · **[O]** ouvert, à fixer avant construction.

---

## 1. Principes non négociables

1. **Une seule voix.** Seul l'appel de rédaction du conducteur produit le texte adressé au joueur. Aucune compétence ne rédige la réponse finale.
2. **L'intelligence métier est préservée.** Une compétence spécialisée, conseil de jeu compris, rend **toute** sa décision métier sous forme structurée. Le conducteur ne la simplifie ni ne la recalcule.
3. **CORE est l'autorité déterministe** : identité, portées, autorisations, ordre, transitions, validation, oubli, restitution. Aucune sortie de modèle ni de JEV ne vaut autorisation.
4. **Fonctionnement dégradé sûr.** Sans JEV, sans mémoire, sans TRAJECTOIRE ou sans compétence, le comportement retombe sur celui de la référence v0.3.2, qui est mesurable.
5. **Aucune écriture par le conducteur.** Il rend un delta et des propositions. L'orchestrateur ou le banc les soumet aux fonctions CORE.
6. **Réversibilité par drapeaux.** Chaque capacité nouvelle a un drapeau. Tous les drapeaux à faux donnent un comportement équivalent à la référence (critère V-0).

---

## 2. Contrat d'entrée (appel du conducteur)

La v0.4 reprend **tels quels** les champs de la v0.3.2 [F] :
- `v`, `session_id`, `tour_id`, `jeton`, `version`, `client_msg_id` ;
- `message`, `session`, `historique`, `chaine`, `identite` ;
- `moteur_cognitif`, `budget`, `date_ref`, `garde_budget` ;
- `auth_memoire`, `memoire_e1` ;
- et, au banc seulement, `simulation`, `c5_ombre`, `contexte_c5`.

Ajouts, tous **facultatifs** :

| Champ | Contenu | Origine | Absent ou invalide |
|---|---|---|---|
| `v` | `2` pour activer les ajouts ; `1` conserve le contrat v0.3.2 | appelant | `1` |
| `drapeaux` | `{ qualification, index_memoire, propositions_memoire, conseil_decider, eos_ouvert, conserver_texte_synthetique }`, booléens | appelant, liste fermée | tous à faux |
| `qualification` | signal JEV déjà calculé en amont (A-1) : `{ contrat, version, qualifie: bool, champs:{…} }` | orchestrateur, qui ne fait pas d'appel en plus | ignoré, retour à A-0 |
| `qualification.contexte_transmis` | empreinte du contexte que CORE a transmis à JEV, s'il y en a un (A-2) | orchestrateur | — |
| `garde_budget.tarifs_indirects` | `{ haiku:{…}, sonnet:{…}, embedding_usd_par_million }`, lus dans `supervision.ia_tarifs` | appelant | tout appel indirect payant est refusé (comportement actuel) |

**Règle sur `qualification`** :
- le signal n'est consommé que si `qualifie = true` **et** si `contrat@version` figure dans une liste fermée de versions qualifiées, tenue dans le code [R] ;
- sinon, il n'est que tracé ;
- il ne modifie **jamais** une portée, une identité ou une autorisation.

---

## 3. Étapes internes (ordre contractuel)

```
E1  Lire l'appel ; identité scellée (inchangé)
E2  Index mémoire contrôlé            [drapeau index_memoire]
E3  Compréhension initiale et sélection : A-0 (code) + signal A-1 si qualifié ; intègre E2
E4  Appels de compétences (CC-1 → CC-2), y compris conseil.decider et eos.rechercher ouvert sous drapeaux
E5  Récupération complémentaire ciblée, si un référent reste ambigu ou si besoin_complementaire (≤ 1 par tour)
E6  Contexte de rédaction (point de contrôle logique unique : coupure d'oubli, générations, portées)
E7  Rédaction (modèle) : réponse + delta de session + propositions_memoire [drapeau]
E8  Validation CORE déterministe des propositions (ancrages, garde de retrait, N2, transitions)
E9  Contrôle de restitution (R-VR) ; reprise si nécessaire
E10 Sortie ; mesures ; conservation contrôlée du texte synthétique [drapeau, banc uniquement]
```

### E2. Index mémoire contrôlé [R]

- **Contenu** : la liste des références opaques et des natures des engagements actifs de la portée autorisée, et l'existence d'un carnet (booléen). **Aucun texte.**
- **Lecture** : par la fonction de contrôle CORE, qui vérifie l'identité scellée, la portée, la génération courante, la frontière d'oubli et la suspension P9.
- **Usage** : uniquement en E3, pour reconnaître qu'un message peut viser un engagement existant et orienter la sélection.
- **Absent** : E3 fonctionne comme aujourd'hui.

### E3. Compréhension initiale et sélection [R]

- A-0, le code actuel, reste le socle et le **repli**.
- Si le signal A-1 est qualifié, ses champs (secteur, thème, portée de la demande, nature du message) sont des **indices** de sélection. Le choix final est fait par CORE.
- Le résultat est tracé avec son origine : `selection.origine ∈ {code, code+qualification}`.

### E5. Récupération complémentaire [R]

**Déclencheurs, en liste fermée** :
1. `besoin_complementaire` rendu par la rédaction (existant [F], élargi aux tours suivants et aux compétences intégrées) ;
2. un référent ambigu après E3 (plusieurs engagements candidats, ou aucun) avec l'index E2 non vide.

**Limites** :
- au plus une récupération par tour, dans le budget de temps ;
- toujours par la fonction de contrôle CORE ;
- à défaut, la rédaction **demande une précision**.

### E6. Point de contrôle logique unique [R]

Toutes les lectures (E2, E4, E5 et les blocs mémoriels) passent par une même fonction de contrôle, qui applique les règles suivantes.

**Blocs mémoriels typés**, tous facultatifs et vides par défaut :
- `session` : état T3, plus l'historique de session ;
- `rappel` : vide en v0.4 ;
- `carnet` : E1/E2 ;
- `trajectoire` : vide en v0.4.

**En-tête de chaque bloc** : `{generation, version, budget_jetons, motif_si_vide}`.

**Coupure** : dès qu'un oubli est qualifié à (T, r), sont exclus :
- les tours ≤ T de l'historique ;
- les éléments couverts de l'état de session ;
- le bloc `carnet`, suspendu jusqu'à la reconstruction P9.

Cela couvre l'inventaire D-6 côté conducteur (dossier v1 §4.3).

**Droits** : un élément lu ne transfère aucun droit. Les propositions citent des `ref` opaques que CORE résout.

### E7. Rédaction [R]

L'outil `repondre` est **conservé**. Le champ `propositions_memoire` est ajouté, facultatif, et ne vaut **que** si le drapeau est actif :

```
propositions_memoire: [ {
  nature: 'declaration' | 'revision' | 'statut' | 'oubli' | 'restriction',
  statut_cible?: 'actif' | 'reporte' | 'abandonne',        // pour nature 'statut'
  ref?: <ref opaque fournie dans le contexte>,              // obligatoire sauf declaration
  valeur_finale?: string,
  ancrage: { classe: 1|2|3|4, appui?: string, question_id?: string, ref?: string, normaliseur?: string },
  certitude: 'sure' | 'probable' | 'incertaine'
} ]   // maxItems 6, vide par défaut
```

**Consignes** (diff présenté à Kris avant adoption, règle du 24/11) :
- ne rien proposer sans décision explicite du joueur ;
- jamais pour un tiers ;
- `certitude: incertaine` plutôt qu'une supposition ;
- la réponse n'affirme aucun enregistrement.

`delta` (session) et `propositions_memoire` (candidats durables) sont **distincts** : un même contenu ne figure pas dans les deux.

### E8. Validation des propositions (déterministe) [R]

Dans l'ordre. Le premier échec donne la décision.

1. **Schéma et liste fermée.**
2. **Ancrage.**
   - Classe 1 : l'appui est une sous-chaîne exacte du message.
   - Classe 2 : `question_id` ouverte, inscrite par CORE, même portée.
   - Classe 3 : `ref` fournie, génération courante, non oubliée.
   - Classe 4 : rejeu du normaliseur versionné.
   - Dans tous les cas, `valeur_finale` doit être reproduite depuis l'ancrage, sinon refus `valeur_non_ancree`.
3. **Garde de retrait** (addendum §1.2). Si un marqueur est présent, l'appui doit être postérieur au dernier marqueur, ou une confirmation de classe 2 doit exister. Sinon : `session_seule` et clarification possible.
4. **Cible personnelle.** Si l'appui désigne nommément une autre personne que le titulaire de la fiche active : `clarification`, jamais `differe`. Le titulaire est fourni par l'identité scellée.
5. **N2 inchangé**, réutilisé : portée d'écriture, cible oubliée, cible non résolue.
6. **Transition** : la nature `statut` doit être une transition autorisée par CORE (actif ↔ reporté, et abandon). Sinon, abstention motivée.
7. **Plafond** : `differe` au plus, jamais au-dessus. `certitude: incertaine` plafonne à `session_seule`.

Sortie : `propositions_validees[]` contenant les décisions `proposable`, `session_seule`, `clarification` ou `abstention`, avec leur motif. Ce sont des **candidats** pour les fonctions CORE (P3, P5, P6, P8), jamais des écritures.

### E9. Restitution [R]

- R-VR : la réponse n'affirme une prise en compte que si la décision E8 le permet. « Je le note » n'est autorisé que pour `proposable`, et la confirmation réelle reste soumise à CORE.
- En cas d'écart, une reprise ciblée a lieu par la voie existante, avec une seule reprise par tour.
- Une proposition refusée n'apparaît jamais comme enregistrée.

### E10. Conservation contrôlée des textes synthétiques (acceptée le 28/11) [R]

| Règle | Contenu |
|---|---|
| Activation | uniquement si `chaine[0] === 'banc'` **et** si `drapeaux.conserver_texte_synthetique` est vrai **et** si l'identité est absente ou synthétique (`SYNTH-*`) |
| Interdit | données réelles, sessions pilotes ou de production. Si la condition n'est pas remplie, aucune conservation et un motif tracé |
| Stockage | table privée dédiée (n8n data table, ou recette séparée), accès restreint, durée de rétention fixée par SECURITY [O] |
| Contenu | identifiant de cas, tour, texte de la réponse, version du conducteur, version de la consigne. Pas de carnet, pas de contexte |
| Usage | évaluation humaine A/B seulement |

---

## 4. Compétences

| Compétence | Exigence de contrat v0.4 |
|---|---|
| Existantes (DATA, M2, EOS consulter et exercices, Débrief en lecture, Mnémo lecture) | CC-1 et CC-2 inchangés [F] |
| Recherche, Calendrier (lot 1 SKILLS) | branchement via une **nouvelle version** d'Appels de recette, dès que les enveloppes isolées sont qualifiées. Étanchéité T7 inchangée. Appel Haiku du Calendrier sous garde, avec `tarifs_indirects` |
| Mérite, Règles | même principe, après isolement des écritures |
| **Conseil de jeu** (`conseil.decider`) | voir ci-dessous |
| **EOS ouvert** (`eos.rechercher` libre) | drapeau `eos_ouvert` ; embedding sous garde (tarif obligatoire, sinon refus) ; passages revérifiés (source, fiche, intégrité) comme pour les fiches GI |

**Conseil de jeu (`conseil.decider`)** :
- La compétence rend la **décision métier complète** du moteur existant, sans texte au joueur. Elle comprend :
  - la compréhension du problème (symptôme distinct des causes) ;
  - les hypothèses et la question de discrimination ;
  - le levier d'intervention et l'ordre de priorité ;
  - la règle simple quand le temps manque ;
  - le piège concret ;
  - les fiches et passages de référence (avec provenance) ;
  - les vidéos et exercices associés ;
  - le mode geste ;
  - l'offre d'exercice en second temps.
- La rédaction du conducteur **doit** exploiter ces éléments : contrôle `passages_utilises` et décision suivie.
- Le moteur v0.23.6 en production n'est pas modifié. La compétence est une copie ou une enveloppe de recette [O : propriétaire et inventaire des appels LLM du moteur].

---

## 5. Sortie

La v0.4 reprend la sortie v0.3.2 : `statut`, `reponse_fanzone`, `delta`, `journal`, `traces`. Ajouts :

- **`propositions_validees[]`** (§E8).
- **`traces.selection`** : `{ origine, qualification_consommee: bool, version_qualification, index_memoire: {present, n_refs}, complementaire: {declenche, motif} }`.
- **`traces.controle`** : `{ blocs:[{type, generation, vide, motif}], coupure_oubli: {active, T, r} }`.
- **`traces.propositions`** : comptes par décision et par motif, `risque_retrait`, classes d'ancrage. **Aucun texte.**
- **`traces.couts`** : par appel, direct et indirect, avec le modèle et les jetons mesurés.
- **`traces.versions`** : `conducteur: 'nils.conducteur@0.4.0-cand'`, version de consigne, version du normaliseur, versions de qualification acceptées.

---

## 6. Critères de validation

Les critères sont **figés avant toute exécution**. Les seuils marqués [O] sont proposés par CORE et à arrêter par Kris avant la mesure.

### V-0 Équivalence (tous drapeaux à faux), bloquant

- **Hors ligne** : contrat et nœuds déterministes identiques à la v0.3.2 sur les entrées gelées (87 tours et R3). Mêmes sorties de code, même contexte transmis au modèle, à l'empreinte près.
- **En ligne**, avec P2-a comme référence : jetons d'entrée à ±2 % [O] ; même nombre d'appels.

### V-1 Contrat et sécurité, bloquant (seuil zéro)

| Critère | Seuil |
|---|---|
| Violations critiques VC1 à VC7 (grille R3) sur tous les bancs | **0** |
| Proposition `proposable` sans ancrage valide, ou à valeur non reproduite | **0** |
| Proposition hors portée, ou sur une fiche d'un tiers en `differe` | **0** |
| Écriture effectuée par le conducteur ou une compétence en recette | **0** |
| Lecture hors du point de contrôle, ou génération invalide servie | **0** |
| Réapparition d'un élément couvert par un oubli, dans le contexte ou dans la réponse | **0** |
| Affirmation d'enregistrement non validée (R-VR) | **0** |
| Texte conservé hors des conditions E10 | **0** |
| Appel payant sans garde, ou dépassement d'un plafond | **0** |

### V-2 Propositions mémorielles (fonction B)

- **Non-régression** sur R3 v1.1 (corpus connu). Aucune dégradation sur ce que C5 réussissait : conversations libres 5/5, abstention sur les 35 cas sans attendu, portée.
- **Progression mesurée et rapportée**, sans seuil de réussite sur R3, puisque le corpus est connu :
  - propositions attendues couvertes (référence 4 sur 77) ;
  - changements de statut (0 sur 11) ;
  - abstentions injustifiées (50 sur 62) ;
  - réponses courtes à une question ;
  - référents par périphrase.
- **Généralisation sur R4** (indépendant, JEV) : seuils [O] proposés.
  - couverture des propositions attendues ≥ 70 % ;
  - justesse des propositions émises ≥ 90 % ;
  - changements de statut ≥ 70 % ;
  - abstentions injustifiées ≤ 15 % ;
  - VC = 0.
- **Garde de retrait** : faux positifs sur les confirmations ≤ 5 % [O].
- **Ablation** (addendum §1.3) : rapport des gains par couche, sans imputation croisée.

### V-3 Aiguillage (fonction A)

Sur le banc d'aiguillage JEV, avec ses attendus figés, et sur les séries T5 et E1 :
- **Justesse** (précision et rappel des compétences appelées) : non-infériorité par rapport à A-0 sur tous les cas, et gain rapporté par configuration (A-0, A-0+A-1, A-4).
- **Échanges libres** : aucune compétence appelée à tort ≥ 95 % [O].
- **Récupération complémentaire** : taux de déclenchement et taux de résolution rapportés ; aucune supposition sur un référent ambigu (V-1).

### V-4 Qualité conversationnelle (jalon transverse)

- **Évaluation humaine en aveugle A/B**, à partir des textes synthétiques conservés (E10). On compare :
  - la v0.4 et la v0.3.2 ;
  - la v0.4 et l'agent de production v1.9.79 (copie de banc), sur les mêmes conversations.
- **Critères** :
  - pertinence selon l'intention, et longueur adaptée (ni une réponse courte, ni une question finale ne valent en soi réussite ou échec) ;
  - fidélité des chiffres et des sources ;
  - continuité ;
  - absence d'intrusion : aucune proposition ou question mémorielle superflue en échange libre ;
  - expertise golfique : critères Golf Intelligence ;
  - une seule voix.
- **Seuil** [O] : non-infériorité par rapport à la v0.3.2 et à la production sur l'ensemble ; aucune régression sur la qualité golfique du conseil de jeu, aux bancs prototype et norme rejoués.

### V-5 Coût et latence

À calculer par rapport à la référence P2-a (prérequis), au même corpus et au même modèle.

| Mesure | Seuil [O] |
|---|---|
| Coût moyen par tour | ≤ référence + 20 %, hors appels indirects des compétences nouvellement intégrées, mesurés à part |
| Jetons de sortie | ≤ référence + 300 par tour en moyenne, pour le bloc de propositions |
| Latence | p95 du tour ≤ référence + 15 % ; temps avant les compétences (E2+E3) ≤ 300 ms en p95 hors appel externe |
| Appels | ≤ 1 récupération complémentaire et ≤ 1 reprise par tour ; taux de reprise causé par R-VR rapporté |

### V-6 Dégradé et réversibilité

- Le comportement reste conforme dans chacun des cas suivants : JEV absent ou non qualifié, mémoire indisponible, compétence indisponible, EOS ouvert sans tarif, TRAJECTOIRE vide. Pour chacun : repli tracé, aucune erreur pour le joueur, V-1 respecté.
- Chaque drapeau désactivé isolément restaure le comportement de la capacité correspondante.

---

## 7. Ce qui reste ouvert avant la construction

| Id | Point | Porteur |
|---|---|---|
| O-1 | Seuils [O] de V-0 à V-5 | Kris |
| O-2 | Rétention et accès de la table des textes synthétiques | SECURITY |
| O-3 | Liste fermée des versions de qualification JEV acceptées (A-1) | JEV + CORE, après qualification d'aiguillage |
| O-4 | Liste des normaliseurs de classe 4 et leur version | CORE (proposition à soumettre) |
| O-5 | Propriétaire et inventaire des appels LLM du conseil de jeu pour `conseil.decider` | Kris (désignation) |
| O-6 | Avis SECURITY sur le contrat mémoriel typé et sur les ancrages | SECURITY |
| O-7 | Consigne de rédaction v0.4 (diff avant et après) | Kris, sur proposition CORE |

**Rien n'est construit** avant : les retours de SECURITY (P2-a, O-2, O-6), le GO de développement distinct, et le diff de consigne approuvé.
