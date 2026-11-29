# Avis de coordination CORE — TRAJECTOIRE T2 — v1 (28/11/2026)

**Demande** : Kris, 28/11 à 11:18.

**Documents lus** :
- `10_TRAJECTOIRE/T1_MODELISATION/T1bis_SYNTHESE_DE_CLOTURE_v1.md` ;
- `T1_CIBLE_SQL_ET_STRATEGIE_MIGRATION_v1.md` ;
- `10_TRAJECTOIRE/NOTE_CONVERGENCE_ENGINE_C01_C04_v1.md` ;
- `ERRATUM_02_plan_phasing_environnements.md`.

**Limites de l'avis** : aucune migration, aucune modification de contrat. Seule une lecture de catalogue a été faite sur EOS Recette.

## 0. Avis

**Favorable** à T2 dans le périmètre décrit (deux schémas isolés, données `SYNTH-TRJ`, aucune lecture d'un autre chantier), sous **trois conditions bloquantes** (§6). Aucune n'exige d'évolution de CORE, MEMORY, JEV, C5 ou P9.

Constat catalogue, EOS Recette `obaggzabonueuzgwxmja`, le 28/11, en lecture seule :
- aucun schéma `trajectoire*` ni rôle `trj*` n'existe ;
- 45 rôles et 17 schémas non système ;
- l'extension `pg_cron` est présente, mais **aucune tâche** n'est planifiée.

## 1. Fenêtre d'intervention

**Activité ENGINE sur EOS Recette aujourd'hui [F]** :
- E0 a été exécuté une fois et ne sera pas rejoué ;
- L6 est suspendu ;
- les essais annulés L6 r8.1, le lot 2e et le lot 2a-ter attendent l'avis SECURITY et un GO distinct ;
- P2-a attend SECURITY, puis un GO : il lit seulement `supervision.ia_tarifs` et les comptes de test ;
- les nuits Mnémo (E2, pilote MEMORY) et les qualifications MEMORY se font sous leurs propres GO ;
- aucune exécution ENGINE n'est en cours au moment de cet avis.

**Fenêtre proposée** : un **créneau unique**, en journée, pour les migrations `trj_0001`–`trj_0004` et `trj_lab_0001`, puis le chargeur. Il est annoncé dans `08_CONVERGENCE` **avant** et **après**, avec les empreintes des fichiers.

Pendant ce créneau :
- aucun essai annulé ni aucune application CORE ;
- aucune nuit Mnémo ni aucune exécution du pilote E2 ;
- aucune exécution P2-a ;
- aucun relevé de référence (baseline) CORE ou SECURITY.

**En dehors du créneau** : les exécutions du générateur et des tests T2 ne touchent que `trajectoire` et `trajectoire_lab`. Elles sont compatibles avec les travaux ENGINE, à deux exceptions : pendant une nuit E2, et pendant un relevé de référence. Elles sont annoncées, mais n'ont pas besoin de créneau dédié.

**CORE s'engage** à ne lancer aucune intervention sur EOS Recette pendant un créneau T2 annoncé.

## 2. Absence de conflit avec les qualifications E2 et P9

| Plan | Analyse | Conflit |
|---|---|---|
| Fonctionnel | T2 n'a aucune FK, aucun trigger, aucune vue et aucune fonction vers un autre schéma. L'état mémoriel est simulé dans `trajectoire_lab.etat_memoire`. Il ne lit ni n'écrit les tables E2, P9, C5 ou Mnémo | **aucun** |
| Données | uniquement `SYNTH-TRJ` (UUID v5 listés) ; aucune donnée réelle, aucun accès à R3 | **aucun** |
| Catalogue | les migrations créent **deux schémas et au moins un rôle** (`trj_lab`, et ceux du §4 de la cible). Cela modifie les relevés de référence utilisés par CORE et SECURITY : relevé commun, ACL (`pg_default_acl`), attributs et appartenances des rôles (45 au relevé E0). Ces relevés servent aux essais L6 et à la future baseline B1 du lot 2a-ter | **oui, opérationnel** : de faux écarts apparaîtraient. Traité par la condition C-2 |
| Concurrence | verrous de catalogue de courte durée pendant les migrations | traité par la fenêtre (§1) |
| Coût | aucune branche ; stockage marginal | aucun |

**Conclusion** : il n'y a pas de conflit avec les qualifications E2 et P9, à condition que les relevés de référence tiennent compte des objets TRAJECTOIRE (C-2).

## 3. Correction qualifiée dans les événements d'invalidation (blocage B-3)

**Distinction** :
- un **oubli**, une révocation ou un retrait de consentement interdit la **lecture** d'un contenu. Le motif est `autorisation` : suppression physique de toutes les générations de la portée, dans la transaction de la décision ;
- une **correction** rectifie une valeur fausse, sans retirer le droit de savoir qu'une correction a eu lieu. Les règles du fondateur l'imposent : « une correction ne doit pas effacer sa traçabilité » (25/11), et « une correction explicite plus récente prévaut, quel que soit l'ordre d'arrivée ». Le vocabulaire de TRAJECTOIRE contient d'ailleurs la relation `corrige`, qui suppose que l'élément corrigé subsiste comme historique.

**Arbitrage de CORE (B-3)** :

| Cas | Motif | Effet |
|---|---|---|
| Correction qualifiée ordinaire : valeur, jour, fréquence, erreur de saisie | **`ordinaire`** | la génération `courante` passe à `perimee(ordinaire)` **dans la même transaction** que la décision CORE, donc n'est plus jamais servie ; régénération ; l'élément corrigé est conservé avec le statut `corrigé`, **jamais servi comme fait** (v2.1 §2.4), relié par `corrige` ; l'audit reste possible |
| Correction d'**attribution de personne ou de portée** : une information placée sur la mauvaise fiche ou attribuée à la mauvaise personne (type R3-093) | **`autorisation`** | le contenu n'a jamais été autorisé dans cette portée : suppression physique dans cette portée. Il ne reparaît dans la bonne portée que par une nouvelle déclaration qualifiée |
| Correction accompagnée d'une demande d'oubli (« c'était faux, oublie-le ») | **`autorisation`** | c'est un oubli |

**Conséquence pour T2** : les tests ADD-04 suivent cette table. Le type `correction` de `evenement_memoire` doit porter un sous-type (`valeur` ou `attribution`) ou deux types distincts. C'est un choix interne à TRAJECTOIRE, sans effet sur CORE.

## 4. C-01 et C-04 dans les arbitrages D-1 et D-6

**D-1 (extraits autorisés, CORE + SECURITY), avec C-01** :
- D-1 se décide sur les besoins de P9 (A1), pas sur ceux de TRAJECTOIRE.
- Si D-1 est retenu, les champs demandés par C-01 sont déjà prévus par l'addendum P9 : identifiant opaque stable, portée authentifiée non nulle, nature, tour, rang, génération d'écriture, référence de source.
- CORE ajoute une exigence de **compatibilité de vocabulaire** pour T4 (voir §6, I-1).
- Si D-1 n'est pas retenu, le repli de TRAJECTOIRE est accepté : engagements C5, faits objectifs référencés, conseils gardés, **sans mémoire parallèle**.
- **C-01 est inscrit au dossier D-1 comme consommateur futur.**

**D-6 (inventaire des contextes et lecteurs, CORE + SECURITY), avec C-04** : CORE inscrit la ligne demandée, à valider avec SECURITY lors de l'inventaire hors conducteur :

| Lecteur | Nature | Règle d'oubli |
|---|---|---|
| **Projections dérivées : TRAJECTOIRE, rappel conversationnel** (inexistantes aujourd'hui) | consommateurs dérivés des contributions qualifiées | une projection dont la génération ou la frontière est périmée devient **non consultable dans la même transaction** que la décision CORE. À défaut, repli sur le carnet seulement s'il est lui-même autorisé et valide, sinon fonctionnement sans mémoire durable. Lecture seulement par le **point de contrôle logique** du conducteur (contrat v0.4 E6, blocs `trajectoire` et `rappel`) |

**Effet T4, sans rien changer maintenant** : l'option (d) suppose que les fonctions CORE d'oubli, de correction, de révocation et de droits appellent `trajectoire.generation_perimer`. Ce n'est pas le cas des fonctions L6 r8.1 préparées (non appliquées) ni de la conception P9. Ce sera un **amendement T4** de ces fonctions, à porter par CORE et MEMORY.

## 5. TRAJECTOIRE, futur consommateur dérivé soumis aux règles d'oubli

Inscription par CORE dans ses contrats de référence. Ce sont des mentions, sans modification fonctionnelle :
- **contrat conducteur v0.4, E6** : le bloc `trajectoire` est vide en v0.4. En T4, il sera servi uniquement par `trajectoire_contexte` via le point de contrôle (portée, génération courante, frontière, suspension P9). Il est soumis à la même coupure d'oubli que `carnet` et `session`.
- **contrat commun R4/AIG v2, §14** : TRAJECTOIRE et le rappel sont déjà référencés comme extensions non créées.
- **dossier D-6** : la ligne du §4.

## 6. Incompatibilités avec les contrats CORE retenus

| Id | Point | Gravité | Traitement |
|---|---|---|---|
| I-1 | **Vocabulaire des opérations.** `trajectoire_lab.qualification.operation` (`declaration`, `decision`, `correction`, `confirmation`) et les natures de C-01 (déclaration, confirmation, décision, engagement, fait objectif, conseil donné) mélangent deux axes. Le contrat commun v2 §5 les sépare : l'**opération** (`declaration`, `revision` avec `motif: correction`, `statut`, `oubli`, `restriction`) d'un côté ; l'**ancrage** (`confirmation` = classe 2) et la **classe de source** (addendum P9 §2.1 : déclaration du joueur, confirmation, donnée objective, conseil de NILS) de l'autre | non bloquant en T2, **bloquant en T4** | recommandation : le laboratoire adopte dès T2 les deux axes du contrat commun v2 (`operation` et `classe_source`, `ancrage`), pour que T4 reste un raccordement par vues |
| I-2 | `decision` (q1.7, JEV) n'est **pas** une opération CORE. C'est une qualification d'intention, qui ne vaut jamais autorisation | non bloquant | dans le laboratoire, `decision` est un attribut de qualification, jamais une source d'écriture |
| I-3 | Statut `termine` et transition « objectif atteint » : absents des opérations CORE (contrat commun v2 §6) | non bloquant | `transition_c5` ne simule pas de passage vers `termine` en T2, ou le marque comme hypothèse non exécutable |
| I-4 | Oubli total (`evenement_memoire.oubli_total`) : P6 r8.1 n'est pas appliqué et P9 est bloqué | non bloquant (état simulé) | déclarer dans le rapport G2 qu'il s'agit d'une simulation prospective, comme l'écart S6 du contrat commun |
| I-5 | Rôles et `security definer` : CORE n'a aucun mandat de création de rôle ; la création de `trj_lab` et des rôles de la cible relève du GO TRAJECTOIRE et de la ratification SECURITY (B-1) | condition | C-1 |

**Conditions bloquantes du GO T2** :

| Id | Condition | Porteur |
|---|---|---|
| **C-1** | B-1 levé : baseline ACL de la recette relevée et neuf conditions d'isolation ratifiées par SECURITY, **y compris les rôles créés** | SECURITY |
| **C-2** | Les relevés de référence CORE et SECURITY (relevé commun, ACL, rôles, appartenances, baseline B1 de L6) **excluent explicitement** `trajectoire`, `trajectoire_lab` et les rôles `trj_*`, **ou** sont refaits après le créneau T2. La méthode est à choisir par SECURITY et doit figurer dans la ratification B-1 | SECURITY + CORE |
| **C-3** | Créneau T2 annoncé dans `08_CONVERGENCE` avant et après (empreintes, GO de référence, heure). Aucune intervention CORE ni MEMORY pendant le créneau (§1). Le projet cible est confirmé comme **EOS Recette `obaggzabonueuzgwxmja`**, et non FanZone Recette ni une production | TRAJECTOIRE + CORE |

Le §1 lève B-2 (fenêtre), sous réserve de C-3. Le §3 lève B-3 (correction). B-4 et B-5 restent des sujets T4.
