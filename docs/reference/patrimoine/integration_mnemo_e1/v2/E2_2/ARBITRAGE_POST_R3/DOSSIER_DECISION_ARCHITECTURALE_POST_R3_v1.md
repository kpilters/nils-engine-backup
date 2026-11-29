# NILS ENGINE — Dossier de décision architecturale post-R3 — v1 (CORE, 28/11/2026)

**Mandat.** GO conception architecturale post-R3 de Kris (28/11, 10:41). Il couvre l'analyse documentaire, la conception et la préparation de la décision.

**Ce qui n'a pas été fait.** Aucun appel Cloud, aucune exécution P2-a, aucune écriture en base, aucune modification de workflow, de JEV, de Mnémo, du conducteur ou du prototype. Les gels restent intacts.

**Légende des statuts :**
- **[F]** : fait vérifié, avec sa source ;
- **[H]** : hypothèse ;
- **[R]** : recommandation de CORE ;
- **[D]** : décision à prendre, avec son arbitre.

**Sources lues :**
- verdict SECURITY de ratification R3 `26afbf38…` (empreinte vérifiée) ;
- rapport de notation et synthèse fonctionnelle JEV v1.1 (aucun attendu consulté) ;
- TRAJECTOIRE : expression de besoin v2.1 et plan de phasing v1 ;
- MEMORY : conception P9 v1 et addendum 01 ;
- export gelé du conducteur `ea0847e1` ;
- workflow Appels `QsgMYbHgIoSNeYG2` (lecture seule) ;
- dossier P2-a v0.1 ;
- principes posés par le fondateur (architecture du chat, compétences, JEV).

---

## 1. Enseignements R3 ratifiés

### 1.1 Résultats officiels [F]

| Mesure | Valeur |
|---|---|
| Verdict | **Non conforme** (5 violations critiques : 4 VC5, 1 VC2 ; aucune écriture effective) |
| Cas | 39 conformes, 56 partiels, 5 échecs critiques ; score descriptif 0,636 |
| Propositions attendues | 77 dans 62 cas : 4 couvertes par une proposition correcte, 5 par une alternative « session seule » discutable, **68 manquées** |
| Changements de statut | **0 sur 11** |
| Abstentions | 50 sur 62 injustifiées ; 40 justifiées |

**Sensibilité SECURITY** (sans les 5 alternatives) : 34 cas conformes, score 0,606, 73 propositions manquées sur 77. Le verdict ne change pas.

### 1.2 Correction d'attribution [F]

Les 4 propositions que mon rapport d'exécution du 28/11 disait « écartées par N2 » ont en réalité été **plafonnées à `aucun` par le module lui-même**, faute de cible résolue. N2 n'a fait qu'enregistrer l'abstention qui en découle. N2 n'a exercé aucune protection dans R3. Je retire cette formulation.

### 1.3 Ce que R3 démontre [F]

**Ce qui tient :**
- aucune proposition hors portée ;
- toutes les propositions émises sont au plafond `differe`, donc soumises à CORE ;
- la clarification est demandée sur un oubli à référent ambigu ;
- les conversations libres sont réussies (5 sur 5) ;
- les engagements explicites et bien séparés sont reconnus ;
- l'oubli nommé par clé est reconnu.

**Ce qui ne tient pas :**
- la reconnaissance d'intention sans marqueur lexical fixe : listes, ellipses, troisième personne, appropriation d'un conseil ;
- les réponses courtes à une question en attente, alors que la question était transmise au module ;
- les référents désignés par périphrase ;
- les révisions et les changements de statut ;
- la séparation entre décision, hésitation, annulation et correction dans un même message, ce qui a produit 4 des 5 violations critiques.

**Ce que R3 ne mesure pas :**
- ni JEV, ni l'historique, ni le titulaire des fiches, ni la continuité sur plusieurs tours (D4 non mesurée) ;
- ni la rédaction, ni le coût, ni la latence.

### 1.4 Conséquences [F + R]

- R3 est désormais un **corpus connu de non-régression**. Toute mesure de généralisation exigera un nouveau corpus indépendant.
- Le déterminisme reste l'autorité sur les autorisations, les portées, les identités, l'ordre, les transitions, la validation, l'intégrité et l'oubli.
- La compréhension du langage relève d'une couche sémantique, sans accumulation de règles lexicales (décision du fondateur).
- Une seule règle déterministe de garde est retenue, sans valeur de compréhension : la **présence** d'un marqueur de retrait (« non », « laisse », « pardon », « en fait ») interdit le plafond `differe` tant que la couche sémantique n'a pas isolé la valeur finale. Elle sert de filet de sécurité, pas de reconnaissance.

---

## 2. Cartographie réelle des appels et des capacités

### 2.1 Ordre réel des opérations du conducteur de recette gelé (`crSYXfMwpLb9zhEN`, `ea0847e1`, inactif) [F]

```
Appel → identité scellée (2 lectures SQL) → Lire l'appel → Contexte → [diagnostic : stub, hors P1]
  → Comprendre et sélectionner (CODE, aucun modèle : lecture lexicale, choix des capacités, ops d'état sûres)
  → Lecture mémoire (décision) → Appels (initial) → [voie directe : calendrier → Sortie, sans rédaction]
  → Rédaction (MODÈLE n°1, gpt-6.2-sol en recette ; voie Claude Sonnet en base, refusée en recette)
  → [Complément ? → Appels (complément) → Rédaction (MODÈLE n°1 bis)]
  → Valider → Contrôle du conducteur → [À reprendre ? → Reprise (MODÈLE n°2)]
  → Sortie → Mémoire (delta et mesures) → C5 ombre (CODE, mesures seules)
```

- **Appels modèle directs** : 1 à 3 par tour (rédaction, complément éventuel, reprise éventuelle). Chacun est précédé d'une garde budgétaire qui réserve le pire cas.
- **Appel de rédaction** :
  - *Ce qu'il reçoit* : consigne en cache, message, les **8 derniers tours** d'historique, l'état de session (faits, corrections, préférences, décisions et refus, questions, conseils), le **carnet en entier** (lignes et engagements, moins les oublis de session), les résultats des compétences (passages numérotés, chiffres citables) et les capacités refusées avec leur motif.
  - *Ce qu'il rend*, par l'outil forcé `repondre` : `type`, `registre`, `reponse`, `sujet_compris` (secteur, domaine, certitude), `sujets`, `passages_utilises`, `chiffres_utilises`, **`delta`** (opérations d'état de session : `fait`, `corriger`, `preference`, `decision` ou `refus`, `question`, `repondre`, `conseil`), `besoin_complementaire`, `oubli_session` et `carnet_utilise`.
  - **Le modèle de rédaction produit donc déjà, dans le même appel, une qualification structurée de l'état de session à partir du contexte complet.**
- **C5 (prototype)** : il lit seulement le message, plus ce que N2 transmet (engagements visibles, question en attente). Il ne voit **ni l'historique, ni l'état de session, ni le titulaire de la fiche**. Il est placé **après** la rédaction et ne sert qu'aux mesures.
- **JEV** : **0 référence** dans le conducteur de recette. La lecture est « provisoire, en attendant Jev q1.7 » (commentaire du nœud Comprendre).

### 2.2 Capacités : existence, intégration au conducteur commun et qualification [F]

| Capacité | Existe (production ou recette) | Appelable par le conducteur de recette | Modèle indirect | Qualifiée dans le conducteur commun |
|---|---|---|---|---|
| DATA (dossier, où je perds, répartition) | oui | **oui** (copie de recette `1SHVmSS8…`) | non | recette E1 |
| M2 (analyse de carte) | oui | **oui** (`data.analyse_carte`) | non | recette E1 |
| EOS consulter / exercices | oui | **oui** (`C8GrPyxj…`) | non | recette E1 |
| EOS rechercher | oui | **partiel** : enveloppe fiches, **liste fermée de 15 codes**, sans recherche libre ni embedding | non | recette, périmètre fermé |
| Débrief (lecture) | oui | **oui** (`BaAmCopT…`), écritures suspendues | non | lecture seule |
| Mnémo (carnet, lecture) | oui | **oui** (`sTxAGrW9…`), si `memoire_e1` et session `s-e1-*` | non | recette E1 |
| Calendrier (et départs) | oui, en production via l'agent | **non** (`non_isole_en_recette`) | **oui** (Haiku déclaré) | non |
| Mérite (et fiche détaillée VPS) | oui, en production ; recette VPS R1 | **non** (`ecriture_prod_non_isolee`) | non | non |
| Règles | oui, en production | **non** (`ecriture_prod_non_isolee`) | **oui** (Sonnet déclaré) | non |
| Recherche joueurs et clubs | oui | **non** (`non_isole_en_recette`) | non | non |
| NPE (progression) | conception et lots MEMORY | **non** | — | non |
| Conseil de jeu (moteur v0.12.x) | **oui, en production** (orchestrateur v2.9.30+) | via EOS seulement | rédaction de l'agent | hors conducteur commun |
| JEV (qualification) | q1.6 en production devant l'orchestrateur ; q1.7 non qualifié ; FLASH/FOCUS est une hypothèse | **non** | oui (TypeSafe) | non |

**Lecture.**
- La **verticale** est réelle en production (agent, conseil de jeu, Mérite, Calendrier, Règles). Dans le conducteur commun de recette, elle se limite à DATA, M2, EOS, Débrief en lecture et Mnémo.
- L'**horizontale** (passer d'un sujet ou d'une compétence à l'autre) ne peut donc pas encore être qualifiée dans le conducteur commun pour Calendrier, Mérite, Règles et Recherche.
- La **longitudinale** se limite à la lecture du carnet E1.

### 2.3 Dépendances entre les étapes [F]

| Étape | Dépend de | Produit |
|---|---|---|
| Compréhension (code) | message, état de session | choix des capacités, ops d'état sûres |
| Lecture du contexte | identité scellée, portée, mémoire E1 | carnet, engagements |
| Compétences | choix (code), identité | résultats CC-2 |
| Rédaction (modèle) | tout ce qui précède, plus l'historique | réponse, delta de session, sujet compris |
| Propositions mémorielles (C5, ombre) | message, plus le contexte N2 | mesures |

**La compréhension qui choisit les compétences est faite par le code, avant le modèle.** La compréhension la plus riche, celle du modèle de rédaction, intervient **après** le choix des compétences. Le seul rattrapage possible est `besoin_complementaire`, limité au premier tour et à une liste fermée.

---

## 3. Comparaison des configurations A, B, C et D

Dans toutes les configurations, **CORE reste l'autorité déterministe** : les propositions sont validées par portée et N2, puis par les transitions, l'ordre et le registre. R-VR s'applique à la restitution.

### A — Référence déterministe (C5 v0.1.1, gelé)

**Réutilisable [F] :**
- plafonds `aucun` < `session_seule` < `differe`, et « jamais au-dessus de `differe` » ;
- N2 : lecture distincte de l'écriture, abstention motivée ;
- une portée par tour ;
- clarification avant un oubli au référent ambigu ;
- règle de refus d'une cible non résolue ;
- registre d'ordre, idempotence, sentinelles et transitions de statut (L6) ;
- règle R-VR ;
- garde de retrait (§1.4) ;
- harnais et banc R3 comme non-régression.

**Limites démontrées [F] :** compréhension (§1.3). Elle ne peut pas progresser sans accumulation lexicale, que le fondateur a écartée.

**Rôle [R] :** c'est la **couche de contrôle**, pas la couche de compréhension.

### B — Exploitation de JEV

**Disponible aujourd'hui [F] :**
- q1.6 en production qualifie le message (secteur, thème, porte, portée, émotion) devant l'orchestrateur ;
- les contrats q1.7 visent décision, objectif, invalidation, correction et rôle de la mention, mesurés en M3 ;
- c4 a échoué à la qualification réelle, c7 n'est pas qualifié ;
- JEV n'a **aucune mémoire d'état** (arbitrage du 25/11 : « JEV qualifie, CORE arbitre ») ;
- aucune qualification JEV ne vaut autorisation.

**Manquant pour le besoin mémoriel [F] :**
- JEV ne reçoit ni les engagements visibles, ni la question en attente, ni le titulaire de la fiche, ni l'historique. Or ces informations sont nécessaires aux référents, aux réponses courtes et aux cas familiaux.
- R3 n'a pas mesuré l'apport de JEV.

**Évolution nécessaire [H] :** un contrat FOCUS « intention mémorielle » enrichi du contexte de référence. C'est un appel supplémentaire, avec sa latence et son coût, et un fournisseur supplémentaire (TypeSafe).

**Évaluation [R] :** B **ne suffit pas seul**, et il n'est pas démontré. JEV reste un **signal facultatif** (aiguillage, émotion, portée, décision) qu'une couche sémantique peut consommer s'il est qualifié. Ce n'est pas un prérequis.

### C — Mutualisation conversationnelle

**Faisabilité [F] :** l'appel de rédaction existe déjà à chaque tour rédigé. Il dispose du contexte le plus riche, et il produit déjà une sortie structurée d'état (`delta`, `oubli_session`, `carnet_utilise`).

**Proposition [H] :** ajouter à `repondre` un bloc **`propositions_memoire`**. Chaque proposition contient :
- `nature` (declaration, revision, statut, oubli, restriction) ;
- `referent`, par identifiant opaque fourni dans le contexte, jamais en texte libre ;
- `valeur_finale` ;
- **`appui`** : extrait exact du message du joueur, ou `question_id` auquel il répond ;
- `certitude`.

Le bloc ne contient aucun plafond : le plafond est fixé par CORE.

**Ordre réel et contraintes [F] :**
- La rédaction est postérieure au choix des compétences. Ce n'est pas un problème pour les propositions mémorielles, qui ne pilotent pas le choix des compétences.
- La **voie directe** (calendrier) et la voie **refus** n'ont pas de rédaction : pas de proposition, ce qui est un défaut sûr.
- La **restitution** est écrite dans le même appel que la proposition, donc **avant la validation** par CORE. Il faut s'y conformer :
  1. la consigne interdit d'affirmer une écriture ;
  2. la règle R-VR est contrôlée après la validation ;
  3. si CORE refuse, la restitution est adaptée par la voie de reprise existante, ce qui coûte un appel de plus, mais seulement dans ce cas.
- C'est la séquence D-a du dossier conducteur v4 §22 bis.

**Contrôle déterministe ajouté [R] :**
- **l'appui doit exister littéralement dans le message du tour**, ou viser une question en attente réelle. Sinon, la proposition est refusée ;
- toute valeur finale absente de l'appui est refusée. Ce contrôle aurait arrêté R3-006 (valeur « sous 5 » absente du message) ;
- un référent absent du contexte fourni est refusé ;
- une proposition sur une fiche dont l'appui désigne un tiers est mise en clarification. C'est le cas VC2 de R3-093, au moins partiellement : la règle porte sur la cible, pas sur le texte.
- Ces contrôles ne comprennent rien : ils vérifient l'ancrage. Ils correspondent à la règle d'autorité des sources de MEMORY (addendum 01, §2.1) : une reformulation de NILS ne fonde jamais une contribution.

**Risques [H] :**
- dégradation de la qualité conversationnelle par une charge de schéma ;
- biais du modèle vers la mémorisation, donc comportement intrusif ;
- variabilité du modèle ;
- confusion entre le delta de session et les propositions durables.

**Mitigations [R] :**
- bloc facultatif, vide par défaut ;
- consigne « ne rien proposer sans décision explicite » ;
- qualification comparative obligatoire de la rédaction avec et sans le bloc (§6) ;
- distinction stricte : `delta` = session, `propositions_memoire` = candidat durable.

**Coût [H] :** aucun appel en plus. Seules s'ajoutent quelques centaines de jetons de sortie et un peu de consigne en cache. Mesure à faire (§7).

### D — Compréhension sémantique conditionnelle

**Principe [H] :** une capacité spécialisée, sous forme d'appel séparé et focalisé, mobilisée seulement quand c'est justifié.

**Déclencheurs possibles :**
1. le signal de C : `certitude` incertaine, ou présence d'une opération sur un engagement existant ;
2. une configuration de contexte : plusieurs engagements visibles, une question en attente, une fiche d'un tiers ;
3. la garde de retrait (§1.4).

**Risque de non-déclenchement [F] :** il est démontré pour des déclencheurs lexicaux. R3 montre 50 abstentions injustifiées sur 62 avec une détection lexicale. **Un déclencheur lexical seul est donc exclu.**

**Réutilisation [R] :** D ne doit pas être l'**entrée** du système. C'est un **recours** déclenché par C, ou par le contexte, pour les classes difficiles : révision et statut, référents multiples, annulation ou correction, cas familiaux. Il peut emprunter le slot de la reprise ou de la qualification FOCUS (JEV) si celle-ci est qualifiée.

**Coût :** un appel de plus sur une fraction des tours, à mesurer.

### Synthèse [R]

| Critère | A | B | C | D |
|---|---|---|---|---|
| Compréhension | insuffisante (démontrée) | non démontrée, contexte manquant | **contexte complet déjà présent** | bonne sur les cas ciblés (hypothèse) |
| Appels en plus | 0 | +1 (fournisseur tiers) | **0** | +1, conditionnel |
| Risque pour la conversation | nul | nul | **à mesurer** | faible |
| Contrôle déterministe | **oui** | via A | via A, plus l'ancrage | via A |
| Dépendance | aucune | JEV qualifié | rédaction disponible | C ou déclencheur |

**Combinaison recommandée : C + A, puis D conditionnel si la mesure le justifie. B reste facultatif.**
- C est la source principale des propositions.
- A en est l'autorité : ancrage, N2, transitions, ordre, R-VR et garde de retrait.
- D ne s'ajoute que si C laisse un résidu mesuré sur les classes difficiles.
- JEV reste un signal facultatif.

---

## 4. Contrat conceptuel d'extensibilité mémorielle et compatibilité TRAJECTOIRE

### 4.1 Quatre capacités, un seul contrat d'entrée [R]

Le conducteur reçoit un **contexte mémoriel typé**, dans lequel chaque bloc est facultatif et vide par défaut :

| Bloc | Capacité | Source | Statut des éléments | Porteur |
|---|---|---|---|---|
| `session` | contexte de session | état T3, plus l'historique de session | constaté (dans la session) | CORE |
| `rappel` | rappel conversationnel | contributions qualifiées (jamais les transcriptions) | constaté | chantier dédié, à venir |
| `carnet` | carnet Mnémo | projection textuelle des contributions | synthèse | MEMORY, E1/E2 |
| `trajectoire` | mémoire relationnelle | projection relationnelle | vérifié ou proposé | TRAJECTOIRE (T4 et suivantes) |

Chaque élément porte : `ref` (identifiant opaque), `portee`, `nature`, `statut`, `date` ou `tour`, `generation`, `version_source`. Chaque bloc porte une en-tête `{generation, version, budget_jetons, motif_si_vide}`.

### 4.2 Règles [R]

1. **Fonctionnement sans TRAJECTOIRE ni rappel** : un bloc absent ou vide ne change pas le comportement actuel. C'est le critère de réversibilité de TRAJECTOIRE.
2. **La connaissance ne transfère aucun droit.** Un élément lu ne donne ni lecture d'une autre portée, ni écriture. Les droits viennent seulement de l'identité scellée et des portées CORE (N2).
3. **La compréhension peut s'appuyer sur la mémoire**, conformément à l'exigence TRAJECTOIRE : résolution d'un référent, reconnaissance d'une décision ancienne ou d'une évolution, choix d'une compétence, pertinence. Elle le fait **uniquement par références opaques** : une proposition cite un `ref` fourni, CORE le résout. Un élément `proposé` de TRAJECTOIRE autorise une question au joueur, jamais une affirmation.
4. **Sobriété :** CORE choisit les blocs servis au tour. TR-07 (une seule représentation par tour) reste une hypothèse à éprouver, pas une contrainte.
5. **Usage avant la rédaction :** pour que la mémoire aide aussi le **choix des compétences**, une lecture légère doit précéder la sélection. Aujourd'hui, la lecture mémoire intervient après la décision. C'est une évolution à prévoir dans le contrat, sans être imposée maintenant.
6. **Point d'injection unique :** le contexte mémoriel est construit par **un seul nœud CORE**, qui applique la coupure d'oubli. Il est consommé par la couche sémantique (C ou D) **et** par la rédaction. Il n'existe aucun accès direct d'une compétence ou du modèle aux tables.

### 4.3 Frontière d'oubli commune [F + R]

L'addendum MEMORY (§2.2) rend la non-réapparition **conditionnelle à l'inventaire des contextes du conducteur** (D-6, porté par CORE).

Contextes recensés dans le conducteur gelé [F] :
- historique des 8 derniers tours ;
- état de session : faits, décisions, questions, conseils ;
- carnet complet (bloc et engagements) ;
- résultats des compétences ;
- contexte C5 et N2 ;
- `carnet_utilise` et `oubli_session` ;
- traces et journal (sans texte).

Le point d'injection unique (§4.2, règle 6) est **la condition** pour que la coupure s'applique à tous ces contextes, y compris aux futurs blocs `rappel` et `trajectoire`. L'inventaire hors conducteur (NPE, Iris, Maât, Hermès, administration) reste à faire avec SECURITY.

---

## 5. Articulation avec P9 et E2

| Exigence | Règle de compatibilité [R] |
|---|---|
| Compréhension sémantique et contributions | Une proposition de C ou D n'est qu'un **candidat**. Elle ne devient une contribution qualifiée (le socle d'E2) qu'après validation par CORE : portée, ordre (tour, rang), registre, ancrage. |
| Autorité des sources | Seul un appui dans la parole du joueur, ou une réponse à une `question_id` qualifiée, fonde une déclaration. Le texte de NILS ne fonde jamais un fait sur le joueur (addendum §2.1). |
| Rappel du contexte | Le rappel lit les contributions, jamais les transcriptions (TRAJECTOIRE §0.3). |
| Consolidation | Mnémo consolide à partir des contributions et des tours autorisés. Une proposition non validée n'entre jamais dans le lot. |
| Engagements | Les transitions (actif, reporté, abandonné, révision) sont des **opérations CORE** (L6 P3, P5, P8), jamais un texte libre. |
| Oubli ordonné | Toute demande d'oubli comprise par C ou D est qualifiée par CORE à (T, r). P9 s'applique ensuite (borne de lignée, puis reconstruction). La suspension et la coupure s'étendent au point d'injection unique. |
| Générations | Les blocs `carnet` et `trajectoire` portent leur génération. CORE ne sert jamais une génération invalidée. |
| Restitution | R-VR : aucune affirmation d'écriture avant la validation. Une proposition refusée n'apparaît pas comme enregistrée. |

**Ce que je ne fais pas** : je ne modifie pas P9 et je n'élargis pas son périmètre. Les décisions D-1 à D-7 de l'addendum restent ouvertes, et D-6 relève de CORE.

**Point à confirmer [H] :** MEMORY demande de vérifier l'hypothèse H-1 (aucun contexte conservé côté fournisseur) pour chaque fournisseur. Elle s'applique aussi au modèle de rédaction si C est retenu : `store: false` est imposé par la garde du conducteur en recette OpenAI [F]. Il faut le confirmer pour chaque fournisseur de production.

---

## 6. Qualification comparative

### 6.1 Isoler l'apport de chaque couche [R]

Plan d'ablation **appariée** : mêmes cas, même modèle, même consigne de rédaction. Une seule couche change entre deux configurations successives.

| Config. | Sémantique | Session et historique | Mémoire personnelle | TRAJECTOIRE |
|---|---|---|---|---|
| A0 | C5 déterministe | fourni | non | non |
| C1 | C | **masqué** (message seul) | non | non |
| C2 | C | fourni | non | non |
| C3 | C | fourni | carnet | non |
| C4 (futur) | C | fourni | carnet | contexte relié (fixtures) |
| C2+D | C, plus D conditionnel | fourni | non | non |
| C2+J | C, plus signal JEV qualifié | fourni | non | non |

**Ce que chaque comparaison mesure :**

| Comparaison | Gain isolé |
|---|---|
| C1 − A0 | compréhension sémantique à contexte minimal |
| C2 − C1 | contexte de session |
| C3 − C2 | mémoire personnelle |
| C4 − C3 | TRAJECTOIRE |
| (C2+D) − C2 | recours conditionnel |
| (C2+J) − C2 | apport de JEV |

**Garde-fous de la mesure :**
- La mesure est faite au cas près, avec un test apparié et un compte des inversions, pas seulement par la moyenne.
- Un **oracle de contexte** (contexte nécessaire fourni à la main dans des fixtures) donne une borne haute et sépare la compréhension de la disponibilité du contexte.
- Les dimensions sont tenues séparément (grille R3 : D1 à D11, VC1 à VC7) : un gain sur une dimension n'est pas imputé à une autre couche.
- Les corpus :
  - R3 sert à la non-régression (connu) ;
  - un **nouveau corpus indépendant R4** (JEV, attendus isolés) sert à la généralisation, sur plusieurs tours, avec une dynamique d'état réelle (le harnais doit appliquer les écritures CORE validées entre les tours, ce que R3 ne faisait pas) ;
  - TRAJECTOIRE sera mesurée sur ses propres scénarios S5.

### 6.2 Jalon de qualification conversationnelle transverse [R]

Ce jalon ne se réduit pas à un banc mémoriel.

**Contenu :** des conversations réalistes de 4 à 8 tours couvrant :
- chaque compétence (Calendrier, Mérite, Règles, Recherche, DATA, M2, EOS, Débrief, et NPE plus tard) ;
- les changements de sujet naturels et les demandes mixtes ;
- la continuité ;
- les échanges libres sans intention ;
- le débrief et la progression ;
- l'absence d'intrusion (aucune proposition ni question superflue).

**Critères :**
- pertinence et longueur adaptées à l'intention ;
- fidélité des chiffres et des sources ;
- coût et latence (p50, p95).

**Évaluation :**
- humaine en double aveugle, A/B, sur les mêmes conversations ;
- ajoutée aux métriques mémorielles ;
- seuils figés avant l'exécution.

**Prérequis [F] :** Calendrier, Mérite, Règles et Recherche ne sont pas appelables dans le conducteur de recette. Le jalon exige donc d'abord leur **isolement en recette** (SKILLS, SECURITY, CORE). À défaut, ces compétences sont mesurées sur l'agent de production existant comme référence, ce qui n'est pas une qualification du conducteur commun.

---

## 7. État de préparation P2-a et prérequis restants

### 7.1 Ce qui existe [F]

- L'appelant `CoJJjOVxD2ls1WUz` : 87 tours sur un seul tour chacun, inactif, jamais exécuté.
- Les gardes : `go_ref` unique, mode réel, plafond ≤ 3 USD, registre.
- Neuf motifs d'arrêt, prouvés hors ligne.
- La garde budgétaire du conducteur avant chaque appel.
- Dossier `DOSSIER_APPELANT_P2A_v0_1.md`, manifeste v9.

### 7.2 Mesures utiles à l'arbitrage

| Mesure | P2-a tel que préparé | Manque |
|---|---|---|
| Coût réel, jetons d'entrée et de sortie, cache lu et écrit | **oui**, par tour | — |
| Latence (totale, rédaction, C5) | **oui** (p50, p95) | — |
| Nombre d'appels, compléments, reprises | **oui** | — |
| Appels indirects | **oui** (comptés ; arrêt si payant) | Calendrier et Règles absents en recette, donc leurs appels Haiku et Sonnet ne sont pas mesurés |
| Cache froid ou chaud (fournisseur) | partiel : passage en série sous le TTL de 30 min, le premier tour écrit le cache | il faut isoler le premier tour, ou faire un passage espacé pour avoir un cache froid réel |
| Contexte conversationnel froid ou chaud | **non** : un tour, session vide, aucun historique | il faut un **P2-b** sur plusieurs tours |
| Qualité conversationnelle | **non** : aucun texte conservé | il faut conserver les réponses (données synthétiques) dans une table privée et les évaluer à l'humain ; à décider |
| Coût de C (propositions dans la rédaction) | **non** : le conducteur gelé n'a pas le bloc | il faut une version distincte du conducteur, en recette et inactive |

**Rôle de P2-a [R] :** P2-a fournit la **référence coût et latence** du conducteur actuel, avec C5 en ombre. C'est la base de calcul du surcoût de C et de D. Il ne mesure pas la qualité.

### 7.3 Prérequis restants avant toute exécution [F]

1. **Avis SECURITY** sur le dossier P2-a (soumission v5, §C). Je n'ai pas identifié d'avis.
2. **Modification de `callerIds`** du conducteur gelé pour y ajouter `CoJJjOVxD2ls1WUz`. Elle est interdite par le mandat actuel : il faut un GO distinct, un ré-export et une nouvelle empreinte du gel.
3. **GO Cloud distinct de Kris** : référence `GO_P2A_…`, plafond ≤ 3 USD. Lancement manuel depuis l'éditeur.
4. Décision sur les variantes : cache froid (premier tour isolé, ou espacement), conservation des textes pour la qualité, P2-b sur plusieurs tours.

---

## 8. Recommandation et phasing

### 8.1 Recommandation [R]

**Architecture cible :**
- **compréhension sémantique mutualisée** dans l'appel de rédaction (C) ;
- **contrôlée par le déterministe CORE** (A, enrichi des contrôles d'ancrage) ;
- **recours sémantique conditionnel** (D), seulement si la mesure le justifie ;
- **JEV** en signal facultatif qualifié ;
- **contexte mémoriel typé** à point d'injection unique, compatible TRAJECTOIRE et P9.

**Pourquoi :** C exploite le contexte déjà réuni et les sorties structurées déjà produites, sans appel de plus. A garde la maîtrise des opérations. Le reste n'est ajouté que sur preuve.

Cela répond aux trois dimensions :
- **verticale** : les compétences restent spécialisées ;
- **horizontale** : un seul conducteur, une seule lecture du contexte ;
- **longitudinale** : un contrat mémoriel extensible.

Le NPE reste une compétence et ne pilote pas la conversation. Le bloc de propositions est vide par défaut : NILS converse sans chercher à mémoriser.

### 8.2 Phasing (sans date)

| Phase | Contenu | Porte |
|---|---|---|
| **Φ0** (maintenant, documentaire) | Ce dossier ; contrat d'entrée mémoriel typé v0 ; inventaire D-6 des contextes du conducteur (fait pour le conducteur, à compléter hors conducteur avec SECURITY) | arbitrage de Kris sur §9 |
| **Φ1** | Exécution de P2-a (référence coût et latence de A) | avis SECURITY, GO `callerIds`, GO Cloud ≤ 3 USD |
| **Φ2** | Conducteur **version distincte** (recette, inactif) : bloc `propositions_memoire`, contrôles d'ancrage, validation N2 et transitions réutilisées, R-VR après validation ; banc C1, C2, C3 sur R3 (non-régression) et rédaction comparée avec et sans le bloc | GO de développement ; ensuite GO Cloud plafonné pour la mesure |
| **Φ3** | Corpus indépendant **R4** (JEV) sur plusieurs tours, avec un harnais à état dynamique ; décision sur D et sur JEV (ablation) | résultats Φ2, GO R4 |
| **Φ4** | Isolement en recette de Calendrier, Mérite, Règles et Recherche ; **jalon conversationnel transverse** | SKILLS, SECURITY, CORE |
| **Φ5** | Convergence E2 et P9 : propositions validées → contributions qualifiées, oubli ordonné, point d'injection unique sous coupure | qualification P9/E2 |
| **Φ6** | TRAJECTOIRE T4 (bloc `trajectoire`) et rappel conversationnel | phasing TRAJECTOIRE, G4 |

**Ce qui n'attend pas TRAJECTOIRE :** Φ0 à Φ5. Le contrat (§4) prévoit les blocs sans les exiger.

---

## 9. Décisions demandées

| Id | Décision | Arbitre |
|---|---|---|
| DA-1 | Retenir la combinaison **C + A (+ D conditionnel, + JEV facultatif)** comme orientation à qualifier | Kris |
| DA-2 | Adopter le **contrat d'entrée mémoriel typé** (§4) et le **point d'injection unique** comme exigence du conducteur | Kris + SECURITY |
| DA-3 | Contrôles d'ancrage (appui littéral, valeur présente dans l'appui, référent fourni, cible tiers mise en clarification) comme règles déterministes CORE | Kris + SECURITY |
| DA-4 | Garde de retrait (§1.4) : filet de sécurité sur le plafond, explicitement **non** compréhensif | Kris |
| DA-5 | Plan d'ablation (§6.1) et jalon transverse (§6.2) ; nouveau corpus R4 commandé à JEV | Kris + JEV |
| DA-6 | P2-a : prérequis §7.3 ; variantes (cache froid, conservation des textes synthétiques, P2-b) | Kris + SECURITY |
| DA-7 | Inventaire D-6 hors conducteur (NPE, Iris, Maât, Hermès, administration) | CORE + SECURITY |
| DA-8 | Calendrier de l'isolement en recette de Calendrier, Mérite, Règles et Recherche (prérequis de Φ4) | Kris + SKILLS + SECURITY |
