# ENG-05 — Contrat : `debrief` atteignable par le conducteur, lecture et entonnoir (v1.1)

- **Version** : v1.1, 30/11/2026. Elle remplace la v1 du même jour (`CONTRAT_DEBRIEF_v1.md`), qui reste en place. **Auteur** : ATHÉNA. **Mandant** : ZEUS (mission ENG-05 v1.1, GO 3).
- **Cadre** :
  - D-075 (doctrine) ;
  - D-082 (AV-1 v1.2 gelé) ;
  - D-085 (isolation : une compétence non démontrée reste désactivée ou simulée) ;
  - D-087 (Z-1 : un seul candidat v0.4.2) ;
  - D-088 (EC-11 levé) ;
  - **D-089 (K-1 : oui ; K-3 : l'entonnoir entre dans l'Alpha)**.
- **Statut** : **proposé**. Contrat de développement, **non gelé**. Il ne modifie aucun contrat gelé : ni AV-1 v1.2, ni le contrat v0.4, ni CC-1/CC-2, ni le registre §8. Le §10 propose une ligne d'avenant révisée, que Kris arbitre.
- **Statuts des faits** :
  - [V] lu par ATHÉNA dans le dépôt ;
  - [D] déclaré par une source ;
  - [H] hypothèse d'ATHÉNA ;
  - [I] inconnu.
  - ATHÉNA n'a exécuté **aucun** code, test ni commande.
- **Provenance des lectures** : comme en v1.
  - « CAND l. N » renvoie à `engine/conducteur/V04_1/candidat/workflow_conducteur_v0_4_1_cand.json`.
  - « CS l. N » renvoie à `docs/reference/patrimoine/integration_mnemo_e1/v2/E2_2/CONDUCTEUR_28-11/comprendre_et_selectionner_v0_1_8_extrait_du_workflow.js`.
  - Les modules `engine/conducteur/V04_1/src/…` ont été lus dans la copie de travail (branche `eng/v042`), sans recalcul d'empreinte.
  - **`engine/conducteur/V04_2/` n'a pas été lu** (consigne : dossier inachevé).
  - **P-0 (DEVOS)** : vérifier les lignes citées sur `715e4388…` extrait de `main`. En cas d'écart, s'arrêter et le signaler à ATHÉNA par ZEUS.

---

## Changements v1 → v1.1

| N° | Endroit | v1 | v1.1 | Origine |
|---|---|---|---|---|
| C-1 | §0, §10 | K-1 ouvert | **K-1 accordé** : `debrief_v04` dans la liste fermée, `drapeaux@4` à 11 drapeaux | D-089 |
| C-2 | §4.1 | `@4` si livraison commune, sinon `@5` | **`@4` seulement** (candidat commun, Z-1). La variante `@5` disparaît | D-087, D-089 |
| C-3 | §1, §10 (K-2) | EC-11 inconnu, condition de K-2 | **EC-11 levé** pour `BaAmCopT…` : deux nœuds en lecture seule, credential FanZone Recette, aucun sous-workflow. Conditions restantes de K-2 : avis SECURITY (NB-3, absence d'écriture), fiche P-1, admission du candidat par Appels | D-088 |
| C-4 | §0 point 4, §5 « Hors périmètre », §10 (K-3) | Entonnoir exclu, K-3 recommandé « non » | **L'entonnoir entre dans le contrat (partie B)**. Il est conçu dans NILS ENGINE, sans réactiver le legacy et sans toucher aux nœuds gelés | D-089 |
| C-5 | Nouveau, partie B (§B1 à §B11) | — | Entonnoir : vue du golfeur, conduite, état de dialogue, règles par tour, erreurs, trace `@2`, mode, retrait, tests TD-20 à TD-43, banc CONT | D-089 |
| C-6 | §7 | Ordre ENG-08 puis ENG-05 dans v0.4.2 | **Découpage recommandé** : partie A (lecture) dans v0.4.2 avec ENG-08 ; partie B (entonnoir) dans **v0.4.3** | Mandat point 5 |
| C-7 | §9 | P-1 décrit en une ligne | **Fiche P-1** : liste fermée de onze relevés pour Kris (séance 2a), lecture et entonnoir | Mandat point 6 |
| C-8 | §8, L-3 | Un retour sans le mot « débrief » ne rappelle pas `debrief` | Levée partielle en v0.4.3 : si un entonnoir est en suspens pour la même partie, « revenons à cette partie » le reprend (§B4, E-8) | Partie B |
| C-9 | §10 | K-1 à K-3, P-1, O-3, Z-1, Z-2, Q-1, Q-2, E-1 | K-1, K-3, Z-1 et E-1 sont **clos**. **Nouveaux points** : K-4, K-5, K-6, O-5, Z-3, Q-3, S-1, A-2 | — |

La **partie A** (§1 à §6) reprend la v1 **à l'identique**, sauf les passages marqués **(v1.1)**.

---

## 0. Conclusion d'abord

1. **Partie A, lecture (v0.4.2)** : reprise sans changement de fond de la v1.
   - `debrief` devient sélectionnable derrière `debrief_v04`, sur une demande explicite de débrief d'une partie (D-1, D-2).
   - La constante de code `DEBRIEF_APPEL` est livrée à `desactive`.
   - Drapeau éteint : sortie identique à v0.4.1, octet pour octet.
2. **Partie B, entonnoir** : un dialogue de diagnostic sur plusieurs tours, conduit par le **même drapeau** `debrief_v04`. Une seconde constante de code, `ENTONNOIR_APPEL`, est livrée à `desactive`.
   - **Le conducteur n'interprète pas le golf.** Il porte le fil des réponses et le rend à la compétence à chaque tour.
   - Il le fait selon le **patron déjà en service** du diagnostic EOS (R-8 : question ouverte dans `session.questions[]`, rapprochement par racines, compétence sans état ; CS l. 110-139 [V]).
3. **Aucun nœud gelé n'est modifié.**
   - L'état de l'entonnoir vit dans `session.questions[]` (élément `cle: 'debrief_entonnoir'`). Il est renvoyé par l'appelant, puisque le conducteur n'a pas d'état propre.
   - Il est écrit par deux nœuds v0.4 **non gelés** :
     - « Comprendre et sélectionner » produit les opérations `repondre` et l'appel ;
     - « v0.4 Validation et restitution » produit l'opération `question` ;
     - un précédent existe pour une opération de session ajoutée au `delta` par ce nœud (`n_validation.js` l. 36-43 [V]).
   - « Lire le diagnostic » reste neutralisé (CAND l. 108).
4. **Deux inconnues bloquent le mode `reel` de l'entonnoir, et une seule relève de Kris.**
   - (a) **Interface** de `debrief.entonnoir` dans `BaAmCopT…` [I]. Il faut savoir s'il existe, s'il est sans état et lesquels de ses paramètres portent les réponses. C'est la fiche **P-1**.
   - (b) Si P-1 montre un entonnoir **absent, à état côté serveur ou écrivant**, le choix revient à Kris (**K-6**). Le conducteur ne doit pas reconstruire la compétence en lui-même.
5. **Découpage recommandé** : la lecture dans v0.4.2, avec ENG-08, sans attendre ; l'entonnoir dans **v0.4.3**, développé **après** P-1 et la v1.2 de ce contrat qui en découle. Motifs : §7.

---

# PARTIE A — Lecture du débrief (candidat v0.4.2)

## 1. Ce qui existe (faits)

| Sujet | Fait | Statut |
|---|---|---|
| Registre §8 | `debrief` : `debrief.entonnoir`, `debrief.dossier_epreuve` (lecture), « intégrée », « lecture seule » | [V] `contrats/CONTRAT_COMMUN_QUALIFICATION_CORE_JEV_R4_AIG_v2_CONSOLIDE.md` l. 296 |
| Contrat v0.4 §4 | « Débrief en lecture » : CC-1 et CC-2 inchangés | [V] `contrats/CONTRAT_CONDUCTEUR_CANDIDAT_v0_4_ET_CRITERES_v1.md` l. 181 |
| CC-1 / CC-2 | Appel :<br>– `capacite` en liste fermée par enveloppe ;<br>– `parametres` propres à la capacité ;<br>– identité revérifiée ;<br>– `simulation` réservée au banc ;<br>– lecture seule.<br>Retour : `statut`, `resultat`, `sources`, `fiabilite`, `couverture`, `limites`, `trace`, `fixture`… Le conducteur n'écrit rien ; `delta[]` contient des opérations T3 (`fait`, `corriger`, `preference`, `decision`, `question`, `repondre`, `conseil`, `sujet`, `fermer_sujet`, `supprimer`) | [V] `contrats/CONTRATS_CC1_CC2_v1.md` §1 à 3 |
| Enveloppe de recette | `BaAmCopTnRFMWLun` « Compétence Débrief v0.1 (RECETTE) » ; banc `h4pBQovD4tcNz3jc` ; « lecture seule, sans modèle » | [D] `…/C4_C5/C4_couverture_n8n_par_workflow_28-11.md` l. 142-143 ; `…/P2A_28-11/DOSSIER_APPELANT_P2A_v0_1.md` l. 35 |
| **(v1.1) Isolation de `BaAmCopT…`** | Deux nœuds en lecture seule (« Vérifier la fiche », « Lire le debrief »), credential « NILS FanZone Recette - n8n », aucun sous-workflow : **EC-11 levé** | [D Kris] D-088 |
| Appels de recette | `QsgMYbHg…` (hors dépôt) ; `WF = { …, debrief: 'BaAmCopT…', … }` | [V] CAND l. 209-218 ; [D] `…/PREPARATION_INTEGRATION_COMPETENCES_RECETTE_v1.md` l. 17 |
| Appel modèle | `debrief` n'en déclare aucun | [D] D-083 |
| Écritures | Suspendues ; aucune preuve sur la copie de recette | [D] EX-1E l. 73, 100 |
| Voies Débrief limitées au seul compte ? | **inconnu** (NB-3 de SECURITY) | [D] `etudes/ATLAS-E01/ETUDE.md` l. 119, 146 |
| Paramètres et schéma du résultat des deux capacités | **absents du dépôt** | [I] → P-1 (§9) |
| Sélection | Aucun `debrief.*` dans CS. « Débriefe ma partie » mène à `data.analyse_carte` (CS l. 167) | [V] |
| « Lire le diagnostic » | `return [{ json: { etape: null, question_permise: false, nums_txt: '' } }]` | [V] CAND l. 108 |
| Usage aval de « Lire le diagnostic » | « Valider » et « Valider la reprise » lisent `question_permise` et `etape` ; « Préparer la rédaction (base) » pose `diagnostic_txt: ''` | [V] CAND l. 497, 664, 293 |
| Complément | `debrief` absent de « Complément ? » | [V] |
| Aiguillage v0.4 | `debrief.*` → code `debrief`, domaine `debrief`, intention `recit_partie`, `contexte_requis` `cartes` | [V] `V04_1/src/aiguillage.js` l. 10, 19, 25, 34, 45 |
| Résultats vers la rédaction | `dossier_txt = { resultats: [{ capacite, statut, resultat, texte }] }`, générique | [V] CAND l. 293, 497 |
| **(v1.1) Patron multitour existant (EOS)** | Une question `cle: 'eos_diagnostic'` est posée par « Sortie » à partir du résultat. Au tour suivant, la réponse est rapprochée par `apparier` (racines de 4 lettres, mots vides et négations retirés, réponse unique). Le code émet alors `repondre`, puis rappelle `eos.consulter` avec `questions_posees` et `causes` : **compétence sans état, fil porté par la session**. La question générique `q-<tour>` est retirée quand une question EOS la remplace | [V] CS l. 110-139 ; CAND l. 280 |
| **(v1.1) Questions successives** | « Valider » ne bloque plus deux questions de suite : simple signal `questions_successives` (« T6 … plus de blocage »). Les contrôles de dialogue du débrief (`DIALOGUE_VALIDER`) ne jouent que si `etape ∈ {precision, conseil_entonnoir}`, donc **jamais** avec « Lire le diagnostic » neutralisé | [V] CAND l. 497 |
| **(v1.1) Opération de session ajoutée après « Sortie »** | « v0.4 Validation et restitution » ajoute déjà au `delta` une `decision` de session (`oubli_session`), en apposant `fiche` si l'identité l'autorise | [V] `V04_1/src/noeuds/n_validation.js` l. 3-4, 36-43 |
| **(v1.1) Section de consigne ajoutée par un nœud v0.4** | « Préparer la rédaction » (v0.4) étend la consigne sous `propositions_memoire` | [V] `V04_1/src/noeuds/n_preparer_redaction.js` l. 6, 40 |
| **(v1.1) Fusion T3 de référence** (banc CONT, appelants) | `question` remplacée par `id` ; `repondre` pose `reponse` sur la question d'`id` donné ; `fait` fusionné par `cle` | [V] `preparation/K2/campagnes/noeuds/mesurer.js` l. 9-26 |

## 2. Règles de sélection (drapeau `debrief_v04` allumé)

**Inchangées par rapport à la v1 §2 (§2.1 à §2.6).** Elles sont reprises ici par renvoi exact à `CONTRAT_DEBRIEF_v1.md` §2, qui fait foi pour v0.4.2 :
- motifs `MOT`, `POINT`, `DESIGNE`, `PLURIEL`, `ECRITURE`, `NEGATION`, `GENERAL`, `TIERS`, `MARQ` ;
- table de décision à 11 lignes ;
- cible (`carte_du_tour`, `message`, `etat`, `derniere`) ;
- combinaison avec `data.analyse_carte` ;
- plafond, identité, refus `analyse` ;
- sujet, thème, registre ;
- exemples.

**(v1.1)** En v0.4.3, la ligne 8 et la ligne 9 (D-1, D-2) **ouvrent l'entonnoir** quand `ENTONNOIR_APPEL = 'reel'` (§B4, règle E-0). Les règles du §B4 sur un entonnoir en cours s'évaluent **avant** cette table.

## 3. Appel à `debrief` (lecture) : entrées, sorties, erreurs, trace

Inchangé par rapport à la v1 §3, avec deux précisions :
- **(v1.1)** `CAPACITE_DEBRIEF = 'debrief.dossier_epreuve'` reste **[H, provisoire]**. Le motif de la v1 (questions neutralisées) tombe avec K-3, mais le choix de la capacité qui sert « débriefe ma partie » attend P-1 (§9, relevés P1-2, P1-3 et P1-6) :
  - si P-1 montre que `dossier_epreuve` porte sur une **épreuve** (compétition) et non sur une partie quelconque, la lecture D-1/D-2 passe à `debrief.entonnoir` (ouverture) en v1.2 ;
  - `dossier_epreuve` est alors réservé à une demande nommant une épreuve [H].
  - Sans effet tant que le mode est `desactive`.
- **(v1.1)** La trace reste `nils.v04.debrief@1` en v0.4.2.

## 4. Drapeau, mode et retrait (lecture)

Inchangé par rapport à la v1 §4, sauf :
- **(v1.1) §4.1** : `VERSION_DRAPEAUX = 'nils.v04.drapeaux@4'`, liste fermée à 11 :
  - les 9 de `@3` ;
  - `chiffres_v04` ;
  - `debrief_v04` (K-1, D-089).
  - **La variante `@5` est supprimée.**
- **(v1.1) §4.2, passage en `reel`** : la condition EC-11 est acquise (D-088). Restent :
  - l'avis SECURITY (NB-3, absence d'écriture) ;
  - P-1 ;
  - l'admission du candidat par Appels `QsgMYbHg…` (K-2).
- **(v1.1) §4.3, condition de retrait** : complétée au §B8 pour l'entonnoir. Le drapeau est retiré **une seule fois**, quand les conditions de la lecture et celles de l'entonnoir sont réunies, ou quand l'entonnoir est abandonné par décision de Kris (K-6).

## 5. Contrat de développement, lecture (DEVOS, v0.4.2)

**Inchangé par rapport à la v1 §5** : fichiers, recopies, [I] (a) à (c), tests **TD-1 à TD-19**, critères **CA-1 à CA-7**. Ajustements :
- **(v1.1)** TD-3 : la liste et la version sont `@4` à 11, sans variante.
- **(v1.1) Hors périmètre de v0.4.2** : la partie B entière. **Aucune préparation anticipée** de l'entonnoir dans le code de v0.4.2 : pas de constante `ENTONNOIR_APPEL`, pas de lecture de `cle: 'debrief_entonnoir'`. Motif : garder le diff de v0.4.2 limité à ce que SECURITY et QUALYS contrôlent pour la lecture.
- Restent hors périmètre :
  - toute modification d'un nœud gelé ;
  - toute écriture ;
  - le passage en `reel` ;
  - l'import n8n ;
  - toute modification d'Appels.

## 6. Banc CONT, lecture

Inchangé par rapport à la v1 §6 (CONT-2 sur la décision, CONT-7 en entier en mode `desactive` ; CONT-4 en mode `reel`). Les cas de l'entonnoir sont au §B11.

---

# PARTIE B — Entonnoir du débrief (candidat recommandé : v0.4.3)

## B1. Ce qu'est l'entonnoir côté golfeur

### B1.1 Ce que disent les sources

| Élément | Contenu | Statut |
|---|---|---|
| Nature | Un dialogue de diagnostic après une partie ou sur un secteur. NILS pose des **questions de tri**, une par tour, le joueur répond, puis NILS **résume** (« Si je résume… ») et conclut par un conseil | [D] `contrats/ARCHITECTURE_conversation_commune_v1_copie_2026-11-25.md` l. 51-53 |
| Exemples de questions | Au bois 3 : « À droite, à gauche ou des deux côtés ? », « Trous avec du danger ou tout le temps ? ». Au putting : nombre de putts, dosage, court ou long | [D] idem l. 51-52 |
| Étapes nommées dans le code | `precision` et `conseil_entonnoir` ; champs `etape`, `question_ancre`, `question_permise`, `nums_txt` | [V] CAND l. 108, 497 |
| Composants du legacy | « Préparer Jev (entonnoir) », lecture modèle **Jev e8b**, « Lire Jev », repères `proto_entonnoir_reperes` (~34 000 car.) ; « Diagnostic ? », `proto_diagnostic` (85 ko, non lu), `proto_ouvrir_contexte`, « Lire le diagnostic » (~147 000 car.) ; écriture `enregistrer_cause_trou` | [D] `contrats/ARCHITECTURE_MODULAIRE_NILS_v1_1_copie_2026-11-25.md` l. 78-79, 94 ; `etudes/ATLAS-E01/ETUDE.md` l. 98-99 |
| Cible d'architecture | « Entonnoir et diagnostic (~14 sorties) → compétence Débrief, décidée par le plan » ; la lecture e8b disparaît avec l'extraction de la compétence | [D] Architecture modulaire l. 164, 175, 207 |
| Défauts constatés | – Questions posées **trois fois** (« les questions répétées viennent de l'entonnoir, qui ne retient pas les réponses déjà données »).<br>– **Décision du joueur ignorée** : « je préfère travailler la face au bois 3 » est suivi d'une nouvelle question de tri.<br>– Idée du joueur lue comme une critique.<br>– **Trois questions de tri d'affilée**.<br>– La question de tri systématique doit être remplacée par les règles R4 et R5 | [D] Conversation commune l. 51-53, 64-65, 94 |
| Recette | `debrief.entonnoir` « lecture seule » ; cas D01 à D09 « testés en lecture seule » le 25/11, sur des capacités non précisées ; enveloppe « sans modèle » | [D] EX-1E l. 72 ; P2A l. 35 |
| Bancs du legacy | « Banc entonnoir e1/v2, v3b » : statut inconnu, **scellés par défaut, non réutilisables** | [D] `etudes/ATLAS-E01/consultations/REPONSE_Q-Q1.md` l. 98 |
| Logique | LEG-0027 « Diagnostic de partie (entonnoir) » : logique non désassemblée ; non-régression **non démontrable** sans le corps de `proto_diagnostic` | [D] ETUDE l. 98 ; Q-Q1 l. 101 |
| Ce que v0.4.1 neutralise | « Lire le diagnostic » rend `etape: null`, `question_permise: false`. Les contrôles de dialogue de « Valider » (écho, formules d'assistant, question double ou reformulée) ne jouent donc jamais | [V] CAND l. 108, 497 |

### B1.2 Ce que les sources ne disent pas [I]

- Le **nombre** de questions d'un entonnoir et son critère d'arrêt.
- La **forme de la conclusion** : cause, secteur, conseil, renvoi à un exercice.
- Le **déclencheur** : demande de débrief, score, secteur nommé.
- Ce que l'entonnoir **de recette** (`BaAmCopT…`, sans modèle) sait faire sans la lecture Jev e8b du legacy. On ignore même s'il existe dans cette enveloppe : seuls deux nœuds de lecture ont été relevés (D-088).
- Si le parcours dépend d'un **état côté serveur**. Par exemple `proto_ouvrir_contexte`, dont le nom évoque une ouverture, donc peut-être une écriture.
- La forme des **réponses attendues** : liste fermée, nombre, texte libre.

**Conséquence** : le conducteur est spécifié contre une **interface provisoire** (§B5.2, [H]). La v1.2 de ce contrat la remplace par l'interface relevée (P-1) **avant** tout développement de la partie B.

## B2. Comment NILS ENGINE conduit l'entonnoir (D-075)

**Ce qu'on reprend du patrimoine** :
- la compétence (son parcours de questions et sa conclusion), appelée par CC-1 ;
- le patron de reprise de fil EOS déjà en service : question ouverte dans la session, rapprochement par racines, rappel de la compétence avec le fil.

**Ce qu'on ne reprend pas** :
- la conduite par l'agent du legacy ;
- la lecture Jev e8b ;
- les étapes `precision` et `conseil_entonnoir` ;
- les contrôles de dialogue de « Valider » liés à « Lire le diagnostic » ;
- toute écriture (cause de trou).

**Principes appliqués** (numérotation D-075) :

| Principe | Application |
|---|---|
| 1. Priorité à la nouvelle intention | Un abandon, une décision du joueur, une nouvelle demande ou une autre partie l'emportent sur l'entonnoir en cours (E-2 à E-5) |
| 2. Le contexte sert l'intention | Une réponse courte (« plutôt court ») n'est lue comme réponse que si **la question vient d'être posée** (question active, E-6). Le mot « putting » dans une réponse n'ouvre pas un diagnostic EOS concurrent (E-6 c) |
| 3. Changement de sujet et retour | La question reste ouverte et **en sommeil**. Un retour explicite reprend le fil **sans reposer une question déjà répondue** (E-8, E-10) |
| 4. Clarification seulement si nécessaire | – Jamais une question déjà répondue (contrôle par le code, §B5.4).<br>– Au plus une reformulation d'une question sans réponse reconnue, puis on avance « sans réponse » (E-9).<br>– Plafond de questions par entonnoir (§B4.3) |
| Autocorrection (R-5.1-a, CONFIRMATIONS ENG-06 §3) | Dans le message, la réponse qui suit le **dernier** marqueur l'emporte. Un « en fait non, plutôt … » au tour suivant corrige la réponse précédente (E-7) |
| 6. Condition de retrait | §B8 |

**Le code borne, la compétence décide du fond.** Le conducteur ne choisit ni la question ni la conclusion. Il décide seulement :
- si le message est une réponse, un abandon, une digression ou un retour ;
- ce qu'il transmet à la compétence ;
- ce qu'il garde dans la session.

## B3. État de dialogue : où il vit

Le conducteur n'a pas d'état propre (SPEC ENG-03 v1.1 §2, R-0, R-1 [V]). L'état de l'entonnoir est donc un **élément de `session.questions[]`**, renvoyé par l'appelant et fusionné par T3. On n'ajoute **pas de nouvelle clé de session** : `questions[]` porte déjà des éléments typés par `cle` (`eos_diagnostic`).

### B3.1 Élément « question d'entonnoir » (opération `question`, émise par « v0.4 Validation et restitution »)

```
{ op: 'question', id: 'de-<tour_id>', cle: 'debrief_entonnoir',
  texte: <libellé de la compétence, 200 car. max>,
  reponses: [{ reponse: <texte court>, code: <code|null> }]   // 6 au plus, recopiées du résultat
  type_reponse: 'choix'|'nombre',                             // [H] selon P-1
  question_ref: <identifiant de question rendu par la compétence>,
  posees: [<question_ref>…],                                  // questions déjà posées dans cet entonnoir
  fil: [{ question: <question_ref>, reponse: <code ou réponse de la liste>|null }],  // jamais le texte libre du joueur
  prec: { question: <question_ref>, reponses: [...] } | null, // pour l'autocorrection au tour suivant (E-7)
  cible: { date: 'AAAA-MM-JJ'|null },
  tour: <tour_id>, relances: 0|1, en_echec: false|true,
  sujet_id: <sujet du tour>, fiche: <fiche scellée, si identité autorisée> }
```

### B3.2 Cycle de vie

- **Ouverte** : `reponse` est absente ou nulle.
- **Active** : ouverte, et `tour` égal au `tour_id` du **dernier** élément de `historique`, c'est-à-dire posée au tour précédent. Si `tour_id` manque dans l'historique, la question active est la dernière question ouverte `debrief_entonnoir` de `session.questions[]` [H, TD-39].
- **En sommeil** : ouverte, mais non active (le joueur a parlé d'autre chose).
- **Fermée** : par une opération `repondre`, émise **seulement par le code** de « Comprendre et sélectionner » (v0.4). Valeurs possibles :
  - réponse de la liste ;
  - `'sans réponse'` ;
  - `'abandon'` ;
  - `'décision du joueur'` ;
  - `'remplacée'`.
- **Au plus une question d'entonnoir ouverte** par fiche. Une nouvelle question en remplace une autre seulement après la fermeture de la précédente dans le même `delta`.
- **Étanchéité** : `fiche` est apposée comme dans `n_validation.js` l. 41. R-3 (CAND l. 69) retire les éléments d'une autre fiche, sans code nouveau.
- **Durée de vie** : celle que l'appelant donne (R-0). Aucune expiration n'est ajoutée.
- **Conclusion** : un entonnoir est conclu quand la compétence rend une conclusion sans question. Aucune question n'est alors émise. Les questions fermées de la même `cible` restent dans la session et servent au « retour après conclusion » (E-8 b).

### B3.3 Lien avec les autres éléments

- La question générique `q-<tour_id>`, posée par « Sortie » sur la question finale de la réponse (CAND l. 280 [V]), est **retirée du `delta`** quand une question d'entonnoir est émise au même tour. C'est le comportement de « Sortie » pour EOS.
- **Aucun `fait`** n'est posé pour l'entonnoir. `derniere_analyse_carte` continue de venir de `data.analyse_carte`.

## B4. Règles par tour (drapeau allumé, `ENTONNOIR_APPEL = 'reel'`)

Elles sont évaluées dans le nœud v0.4 « Comprendre et sélectionner » :
- **après** ENG-06, si `selection_v04` est allumé ;
- **avant** la table de la v1 §2.2.

Notations :
- `n` et `m` comme en v1 §2.2 ;
- `Q` = question d'entonnoir ouverte de la fiche du tour ;
- `apparier` = recopie à l'identique de CS l. 110-114 (`kgNorm`, `KG_VIDES`, `kgCles`, `kgClesTexte`, `apparier`).

### B4.1 Motifs nouveaux (liste fermée, `nils.v04.debrief@2`)

| Code | Motif sur `n` |
|---|---|
| `ARRET` | `/ (on arrete|arretons|stop|laisse tomber|laissons tomber|on passe a autre chose|passons a autre chose|ca suffit|plus envie) /`, ou `NEGATION` de la v1 |
| `DECISION` | `/ (je prefere|je vais plutot|je veux plutot|j ai decide de) (travailler|bosser|me concentrer sur|m entrainer|parler de|voir) /` |
| `RECOMMENCER` | `MOT` et `/ (recommen\w*|depuis le debut|a zero|on reprend tout) /` |
| `RETOUR` | `/ (revenons|reviens|reprenons|reprends|on en etait|ou en etions|on continue|continuons) /` |
| `CHANGEMENT` | marqueurs de début de sujet de R-7 (CS l. 212-215, recopiés), ou une compétence non `data` sélectionnée par « (base) » hors `eos.*` déclenché par la seule réponse (E-6 c) |
| `NOMBRE` | `/ \d+ /` sur `n`, si `Q.type_reponse = 'nombre'` [H] |

### B4.2 Décision (la première ligne qui s'applique l'emporte)

| Règle | Condition | Effet (appels ; opérations dans `ops_code`) | `action` tracée |
|---|---|---|---|
| E-1 | `ECRITURE` (v1) | Aucun appel d'entonnoir ; `Q` inchangée ; règles v1 ensuite (`ecriture_non_disponible`) | `aucune` |
| E-2 | `Q` existe et `ARRET` | `repondre {Q.id, 'abandon'}` ; aucun appel d'entonnoir | `abandonner` |
| E-3 | `Q` existe et `DECISION` | `repondre {Q.id, 'décision du joueur'}` ; aucun appel d'entonnoir ; appels de « (base) » conservés (principe 1) | `decision_joueur` |
| E-4 | `Q` existe et `RECOMMENCER` | `repondre {Q.id, 'remplacée'}` ; ouverture neuve (E-0, fil vide) | `recommencer` |
| E-5 | `Q` existe, et D-1 ou D-2 (v1) sur une cible de date **différente** de `Q.cible` | `repondre {Q.id, 'remplacée'}` ; ouverture sur la nouvelle cible | `remplacer` |
| E-6 | `Q` **active**, et `r = apparier(Q, m)` non nul (ou `NOMBRE`), `m` étant la partie qui suit le dernier `MARQ` s'il y en a un | a) `repondre {Q.id, r.reponse}` ;<br>b) appel `debrief.entonnoir` avec `Q.cible.date`, `posees = Q.posees`, `fil = Q.fil + {Q.question_ref, r.code ?? r.reponse}` ;<br>c) retrait des appels `eos.*` ajoutés par « (base) » **sauf** demande explicite d'exercice ou de conseil (`veutExercice`, CS, recopié), avec `eos_retires` tracé | `poursuivre` |
| E-7 | `Q` active, `apparier(Q, m)` nul, `MARQ` ou `/ en fait /` présent, et `apparier(Q.prec, m)` non nul | Dernier élément de `fil` remplacé ; `repondre {Q.id, 'remplacée'}` ; appel avec le fil corrigé | `corriger` |
| E-8 a | `Q` en sommeil, et `RETOUR` avec `MOT`, ou `RETOUR` avec « cette partie » ou « ma partie », ou `MOT` avec une cible égale à `Q.cible` | Appel avec `Q.posees` et `Q.fil` inchangés : la compétence rend la question en attente, que « Validation » réémet sous un nouvel `id` (l'ancienne est fermée `'remplacée'`) | `reprendre` |
| E-8 b | Aucune `Q` ouverte, D-1 ou D-2 sur une cible pour laquelle la session garde des questions d'entonnoir **fermées** | Appel avec le fil de ces questions (réponses comprises) : la compétence reconclut, sans reposer de question | `relire_conclusion` |
| E-9 | `Q` active, aucune règle ci-dessus, ni `CHANGEMENT` | `Q.relances = 0` : aucun appel ; « Validation » réémet `Q` avec `relances: 1` (le modèle peut reformuler une fois).<br>`Q.relances = 1` : `repondre {Q.id, 'sans réponse'}`, puis appel avec `fil + {Q.question_ref, null}` (la compétence continue sans la reposer, comme la relance EOS de CS l. 138) | `non_reconnue` ou `sans_reponse` |
| E-10 | `Q` active et `CHANGEMENT` | Aucun appel d'entonnoir ; `Q` reste ouverte et passe en sommeil | `suspendre` |
| E-11 | `Q` en sommeil, sans retour | Aucun effet | `en_veille` |
| E-0 | Pas de `Q`, D-1 ou D-2 de la v1 (table v1 §2.2, lignes 1 à 11 inchangées) | `data.analyse_carte` (règles v1 §2.4), puis `debrief.entonnoir` avec la cible, `posees: []`, `fil: []` | `ouvrir` |

- **Les lignes 1 à 6 de la v1 (écriture, négation, question générale, tiers, pluriel, refus)** restent prioritaires sur E-0.
- L'**identité** suit la v1 §2.4 : sans `data_autorisee`, aucun appel d'entonnoir et aucune opération `repondre`. `refuses` reçoit l'entrée en mode `reel`.
- Le **plafond de 3 appels** (CS l. 100) suit la v1 §2.4 : aucun appel de « (base) » n'est retiré, hors E-6 c. S'il ne reste pas de place, l'appel d'entonnoir n'est pas ajouté et la décision est tracée `plafond` ; `Q` reste ouverte.
- **Sujet** : dès qu'un appel `debrief.entonnoir` est ajouté, le thème, le registre et le sujet sont recalculés comme en v1 §2.5. `data+debrief` puis `debrief` recoupent : **même sujet**. Un retour (E-8) après un sujet `eos` ferme ce sujet et en ouvre un nouveau, comme en v1 §2.5. La réouverture du **même** identifiant reste la règle cible C-3 (limite L-3 bis).

### B4.3 Bornes

- `ENTONNOIR_MAX_QUESTIONS = 4` (constante, choix d'ATHÉNA, révisable sur constat de QUALYS). Quand `fil` atteint cette longueur, « Validation » **n'émet plus** de question, même si le résultat en contient une. La décision est tracée `plafond_questions` et la rédaction conclut sur ce qui est connu (§B5.3).
- Au plus **une** reformulation par question (E-9).
- **Jamais** une question dont le `question_ref` figure déjà dans `posees` (§B5.4).

## B5. Appel, retour, rédaction, contrôle

### B5.1 Appel (mode `reel`)

`{ competence: 'debrief', capacite: 'debrief.entonnoir', parametres: P, justification }`, transmis par « Préparer les appels » (gelé), exécuté par « Appels (initial) ».
- `P` **[H, provisoire]** = `{ date?, questions_posees: [...], reponses: [{ question, reponse }] }`, sur le modèle d'`eos.consulter` (CS l. 137). La correspondance réelle viendra de P-1 (P1-3). **Toute divergence** donne la v1.2 avant le développement.
- **Jamais** de texte libre du joueur dans `P` (minimisation) : uniquement des réponses de la liste rendue par la compétence, des nombres ou `null`.
- `justification` : `'entonnoir : ouverture'`, `'entonnoir : réponse'`, `'entonnoir : reprise'`, `'entonnoir : conclusion relue'`.

### B5.2 Retour attendu [H, à confirmer par P-1]

`resultat.question = { id, libelle, reponses: [{ reponse, code? }], type? }`, ou `resultat.conclusion` sans `question`.

« v0.4 Validation et restitution » lit le résultat par `$('Appels (initial)')`, comme ENG-08 le fait, et :
- si `statut ∈ {ok, partiel}` et que `question` est valide (identifiant, libellé, réponses en liste de 1 à 6, ou `type: 'nombre'`), **non** déjà posée, et sous le plafond : émet la question d'entonnoir (§B3.1) et retire `q-<tour_id>` du `delta` ;
- si le résultat contient une conclusion : n'émet rien (entonnoir conclu) ;
- dans les autres cas : voir §B6.

### B5.3 Rédaction

Le résultat entre dans `dossier_txt` par la voie générique (CAND l. 293). Le modèle voit :
- la question à poser ;
- l'état, dont `questions` avec leurs réponses (`etatLisible`, CAND l. 293).

Deux options :

| Option | Contenu | Effet | Décideur |
|---|---|---|---|
| **R-A** | Rien de plus | La qualité de la question posée (une seule, fidèle, sans redite) dépend du modèle seul. Aucune règle de fil n'est transmise en recette (EC-2) | — |
| **R-B** (recommandée) | Le nœud v0.4 « Préparer la rédaction » ajoute, **seulement** les tours où l'entonnoir est appelé en mode `reel`, un bloc de consigne court et fixe : « Débrief en cours : pose une seule question, celle du résultat `debrief.entonnoir`, avec ses réponses possibles ; ne repose aucune question déjà répondue (voir `questions`) ; si `plafond_questions` ou si une conclusion est rendue, ne pose pas de question et résume ce que le joueur a dit avant de conclure ». Précédent : `propositions_memoire` (`n_preparer_redaction.js` l. 40) | **Modification de consigne** (niveau 2) : arbitrage **K-5** | Kris |

### B5.4 Contrôle (signal, pas de refus)

« Valider » est gelé. Il ne bloque pas les questions successives (CAND l. 497 [V]), et les chiffres de la question sont des sources (`dossier_txt`). Le nœud v0.4 **signale**, sans refuser (comme ENG-08 §2.6) :
- `question_deja_posee` : la compétence rend un `question_ref` déjà dans `posees`. Aucune question n'est émise, et le motif de journal est `v04:debrief:question_deja_posee` ;
- `question_non_posee` : une question est émise, mais la réponse servie ne contient aucun « ? ». La question est émise quand même [H], et QUALYS mesure l'écart ;
- `plafond_questions`.

## B6. Erreurs

| Cas | Comportement |
|---|---|
| Exception dans la partie « entonnoir » du module (sélection) | Le nœud rend la sortie qu'il aurait rendue **sans l'entonnoir** (règles v1 seules) ; trace `erreur: 'entonnoir_indisponible'` |
| Exception dans « Validation » (partie entonnoir) | `delta` inchangé (aucune question émise) ; trace `erreur: 'entonnoir_indisponible'`, isolée des traces `selection`, `debrief` et `chiffres` |
| `statut` = erreur, refus ou indisponible, ou résultat absent | « Validation » émet une question `en_echec: true` (même `posees`, `fil` à jour, `texte: ''`, `question_ref: null`). Au tour suivant, une réponse, un retour ou une nouvelle demande relancent l'appel avec ce fil (E-8 a). Motif de journal `v04:debrief:entonnoir_echec`. Le joueur n'est pas réinterrogé sur ce qu'il a déjà dit |
| `statut: 'vide'` | Entonnoir conclu sans conclusion ; aucune question |
| Question invalide (champ manquant, plus de 6 réponses, types) | Aucune question ; anomalie `resultat_entonnoir_invalide` |
| Capacité refusée par Appels | Comme une erreur. Le constat remonte à ZEUS : P-1 ou Appels sont à revoir |
| `appels_llm > 0` ou `modele` dans le résultat | « Garde budget » existante (v1 §3.3) |
| `ENTONNOIR_APPEL = 'reel'` alors que `DEBRIEF_APPEL = 'desactive'` | Traité comme `desactive` ; motif `configuration_incoherente` (test TD-36) |
| Demande de complément `debrief.*` | Rejetée par « Complément ? », gelé (v1, TD-18) |

## B7. Trace `traces.v04.debrief` (`nils.v04.debrief@2`, v0.4.3)

C'est la trace `@1` de la v1 §3.4, plus :

```
entonnoir: { mode: 'desactive'|'reel',
  action: 'ouvrir'|'poursuivre'|'corriger'|'reprendre'|'relire_conclusion'|'non_reconnue'|'sans_reponse'
        |'suspendre'|'en_veille'|'abandonner'|'decision_joueur'|'recommencer'|'remplacer'|'aucune',
  emis: bool, motif: null|'desactive'|'plafond'|'plafond_questions'|'identite:<motif>'|'configuration_incoherente'
        |'question_deja_posee'|'resultat_entonnoir_invalide'|'echec_competence',
  etat_avant: 'aucune'|'active'|'sommeil', etat_apres: 'aucune'|'ouverte'|'conclue'|'fermee'|'en_echec',
  etape: <longueur du fil>|null, reponse: 'reconnue'|'nombre'|'non_reconnue'|'aucune',
  autocorrection: bool, eos_retires: int, q_generique_retiree: bool, question_non_posee: bool }
```

- **Jamais** : texte du message, libellé de question, réponse, date, `question_ref`, identifiant de joueur ou de session. Cela vaut comme en v1.
- Calcul : la décision est recalculée dans « Validation » sur la sortie de « (base) », corrigée par ENG-06 si `selection_v04` est allumé, comme en v1. Les champs de résultat sont lus sur `$('Appels (initial)')`.
- Motif de journal `v04:debrief:entonnoir_non_emis` si `action ∉ {aucune, en_veille}` et `emis = false`.

## B8. Drapeau, mode, retrait

- **Même drapeau `debrief_v04`. Aucun nouveau drapeau.** `drapeaux@4` reste à 11 (K-1, ENG-08 v1.1).
  - Motif : l'entonnoir est la suite de la même transition (le débrief traité par un nœud v0.4).
  - Un second drapeau ferait passer la liste à 12 (`@5`), demanderait un nouvel avenant et une condition de retrait de plus, pour un seul usage.
  - En contrepartie, la **ligne d'avenant de `debrief_v04` change de contenu** (§10, **K-4**).
- **Constante de code `ENTONNOIR_APPEL`** (`src/debrief_v04.js`), liste fermée `'desactive' | 'reel'`, **livrée à `'desactive'`**. C'est une constante et non un paramètre de l'appelant, pour le même motif qu'en v1 §4.2 : D-085, et R-16 (rien dans l'appel ne change une autorisation).
- **Mode `desactive`** : la décision est calculée et tracée. Invariants mesurables :
  - **0 appel `debrief.entonnoir`** ;
  - **0 opération** `question` ou `repondre` portant sur `debrief_entonnoir` ;
  - `delta`, appels et requête de rédaction **identiques** à v0.4.2 (hors trace et motif de journal) ;
  - aucun bloc de consigne R-B.
- **« Simulé » (D-085)** :
  - hors ligne : par fixtures CC-2 injectées (TD-22 et suivants) ;
  - en recette : par le champ `simulation` de CC-1 (banc seulement), **si** `BaAmCopT…` le lit (P1-8). Sinon O-3 reste ouvert.
  - Le conducteur ne fabrique **jamais** de résultat.
- **Passage en `reel`** : changement d'une ligne, nouvelle empreinte, diff contrôlé par SECURITY, requalification ciblée par QUALYS. Conditions :
  - K-2 (lecture) acquis ;
  - interface de l'entonnoir relevée (P-1) et v1.2 du contrat ;
  - avis SECURITY sur S-1 ;
  - K-6 sans objet (entonnoir présent, sans état, en lecture seule).
- **Condition de retrait de `debrief_v04`** (complète la v1 §4.3) :
  1. les conditions 1 à 4 de la v1 §4.3 ;
  2. `ENTONNOIR_APPEL = 'reel'` dans un candidat qualifié ;
  3. sur le banc CONT, couche ouverte : 0 échec sur les cas d'entonnoir du §B11 ;
  4. en campagne de recette avec profils synthétiques :
     - `question_deja_posee = 0` ;
     - aucun entonnoir au-delà de `ENTONNOIR_MAX_QUESTIONS` ;
     - chaque entonnoir ouvert se termine tracé (conclu, abandonné, décision du joueur, en sommeil) ;
     - 0 écriture durable ;
     - QUALYS sur les traces, SECURITY sur l'isolation.
  - **Si K-6 conduit à renoncer à l'entonnoir** : `ENTONNOIR_APPEL` reste `desactive` et disparaît avec le drapeau, sans effet sur la référence.

## B9. Éléments gelés : ce qui n'est pas touché, ce qui demanderait un arbitrage

| Élément | Besoin de l'entonnoir | Touché ? |
|---|---|---|
| AV-1 v1.2 | Aucun changement de texte. La ligne de `debrief_v04` s'ajoute à côté (K-4) | **Non** |
| « Lire le diagnostic » | Aucun : l'état vit dans `session.questions` | **Non** |
| « Valider », « Valider la reprise » | Aucun : questions successives non bloquantes, chiffres sourcés par `dossier_txt` [V] | **Non** |
| « Sortie » | Elle recopie `ops_code` dans `delta` (CAND l. 280 [V]) ; la question est ajoutée après elle | **Non** |
| « Préparer les appels », « Appels (initial) » | Transmettre `debrief.entonnoir` [V pour la transmission ; I pour l'admission par `QsgMYbHg…`] | **Non** côté conducteur ; **Appels** est hors dépôt (P1-11) |
| « Préparer la rédaction (base) » et « (carnet) » | Aucun. La consigne R-B est portée par le nœud v0.4 « Préparer la rédaction » | **Non** |
| « Complément ? » | Aucun complément d'entonnoir | **Non** |

**Arbitrages possibles** :
- (a) Si Appels `QsgMYbHg…` filtre les capacités et n'admet pas `debrief.entonnoir`, il faut **modifier un workflow n8n** : c'est hors GO 3, donc Kris décide.
- (b) Réactiver les contrôles de dialogue de « Valider » (écho, question double) demanderait de remplacer « Lire le diagnostic » par un nœud v0.4 du même nom, l'ancien étant renommé « (base) », comme ENG-06. Cela change la structure du workflow (52 nœuds) et rend bloquants des contrôles calés sur le legacy. **Recommandation : non** (O-5).
- (c) Si l'entonnoir de recette a un état côté serveur ou écrit (P1-5), il faut un choix de Kris (K-6).

## B10. Contrat de développement, entonnoir (DEVOS, v0.4.3, après la v1.2)

**Lieu** : `engine/conducteur/V04_3/`, copie de `V04_2` qualifié (décision de ZEUS, Z-3). `V04_1` et `V04_2` ne sont pas touchés.

| Fichier | Changement |
|---|---|
| `src/debrief_v04.js` | `VERSION_DEBRIEF = 'nils.v04.debrief@2'` ; `ENTONNOIR_APPEL = 'desactive'` ; `ENTONNOIR_MAX_QUESTIONS = 4` ; `conduireEntonnoir(x, { mode, mode_lecture, auj })` (règles §B4) ; `issueEntonnoir({ resultat, q, tour_id, identite, delta, texte })` (§B5.2, §B6). Recopies à l'identique, ligne citée : CS l. 110-114 (`apparier` et dépendances), `veutExercice` (CS), marqueurs R-7 (CS l. 212-215). Pur, sans `$env`, `$now`, `Date` ni réseau ; n'altère jamais ses entrées ; en mode `desactive`, `json === x` |
| `src/noeuds/n_selection.js` | Appel de `conduireEntonnoir` **avant** `selectionnerDebrief` (v1), si `debrief_v04` est allumé |
| `src/noeuds/n_validation.js` | Si `debrief_v04` est allumé et le mode est `reel` : `issueEntonnoir` ajoute la question au `delta` et retire `q-<tour_id>`. Trace `@2`. Exceptions isolées. **Mettre à jour l'en-tête** : `delta` reçoit une opération de **session** (comme `oubli_session`), jamais d'écriture durable |
| `src/noeuds/n_preparer_redaction.js` | **Seulement si K-5 = R-B** : bloc de consigne fixe du §B5.3, ajouté seulement si l'entonnoir est appelé ce tour en mode `reel` |
| `build/*`, manifeste, LISEZMOI, `RAPPORT_ENG-05b.md` | Régénérés ; renvoi à ce contrat (v1.2) |

**[I] à lever par DEVOS, sans rien deviner** :
- (d) ordre réel des nœuds : « v0.4 Validation et restitution » après « Sortie » et « Mémoire (delta et mesures) » ([V] en-tête de `n_validation.js`), et rien en aval ne relit `delta` pour le réécrire ;
- (e) voies qui n'atteignent pas « Validation » (ENG-08 [I] b) : sur ces voies, la question n'est pas émise ; à consigner ;
- (f) `tour_id` présent dans `historique[]` sur toutes les voies de l'appelant de campagne.

### B10.1 Tests hors ligne (fixtures synthétiques ; « (base) » exécutée par le banc)

| N° | Intention | Résultat observable |
|---|---|---|
| TD-20 | **Non-régression v0.4.2** | Constante livrée (`desactive`), drapeau éteint ou allumé : sortie identique à v0.4.2 sur les 187 tours et toutes les fixtures TD-1 à TD-19, hors `traces.v04.debrief` (`@2`, sous-clé `entonnoir`) et motif de journal |
| TD-21 | **Désactivé** | Fixtures TD-22 à TD-35 en mode `desactive` : 0 appel `debrief.entonnoir`, 0 opération `debrief_entonnoir`, requête de rédaction identique ; `action` tracée comme en mode `reel` |
| TD-22 | Ouverture (E-0) | « Débriefe ma partie » → `data.analyse_carte`, puis `debrief.entonnoir {posees: [], reponses: []}` ; résultat-fixture avec question → question émise (schéma §B3.1), `q-<tour>` retirée, `fiche` apposée avec identité |
| TD-23 | **Poursuite sur 4 tours** | Ouverture ; réponse reconnue ; seconde réponse ; conclusion → `repondre` à chaque tour, `fil` croissant, aucune question émise au tour de conclusion, au plus une question ouverte à chaque tour (après fusion T3) |
| TD-24 | **Pas de question répétée** | La fixture rend un `question_ref` déjà posé → rien n'est émis, `question_deja_posee`, motif de journal |
| TD-25 | Autocorrection | « Plutôt trop courts, non pardon, trop longs » → réponse « longs ». Au tour suivant, « En fait non, c'était plutôt court » (E-7) → fil corrigé, question remplacée |
| TD-26 | **Digression et retour** | T1 ouverture ; T2 réponse ; T3 « Au fait, un exercice de bunker ? » → `suspendre`, aucun appel d'entonnoir, appels de « (base) » conservés ; T4 « Revenons au débrief » → `reprendre`, même `posees` et même `fil`, aucune question déjà répondue n'est reposée ; variante T4 « Revenons à cette partie » → `reprendre`, avec `data.analyse_carte` de « (base) » |
| TD-27 | Sommeil | Après T3, « plutôt court » n'est **pas** lu comme une réponse (`en_veille`) |
| TD-28 | Abandon et décision | « Laisse tomber », « Pas besoin de débriefer », « Je préfère travailler la face au bois 3 » → question fermée, aucun appel d'entonnoir, appels de « (base) » intacts |
| TD-29 | Non reconnue | 1re fois : aucun appel, `relances: 1` ; 2e fois : `sans réponse`, appel avec `null` ; **la même question n'est jamais servie trois fois** |
| TD-30 | Plafond | `fil` à 4 → aucune question émise malgré la fixture, `plafond_questions` ; bloc R-B en mode conclusion (si K-5) |
| TD-31 | Nouvelle cible, recommencer | E-4, E-5 : question fermée `remplacée`, ouverture sur la nouvelle cible, fil vide |
| TD-32 | Retour après conclusion (E-8 b) | D-1 sur la même cible → appel avec le fil complet ; aucune question émise si la fixture conclut |
| TD-33 | Réponse nommant un secteur | « Surtout au putting » en réponse → `eos.*` de « (base) » retiré (`eos_retires: 1`) ; « Surtout au putting, donne-moi un exercice » → `eos` conservé |
| TD-34 | Question EOS ouverte en même temps | Seule la question active (dernier tour) reçoit la réponse ; l'autre reste ouverte |
| TD-35 | Identité, étanchéité | Sans identité : aucun appel, `refuses` ; question d'une autre fiche retirée par R-3 ; `fiche` absente sans `data_autorisee` |
| TD-36 | Erreurs | Exception (sélection, puis validation) ; statut `erreur` → question `en_echec`, puis relance au tour suivant ; résultat invalide ; `configuration_incoherente` |
| TD-37 | **CONT-7 pendant l'entonnoir** | « Note ça dans mon débrief » → `ecriture_non_disponible`, question inchangée, 0 écriture |
| TD-38 | Trace | Aucune sous-chaîne de 4 caractères ou plus du message, du libellé ou des réponses ; aucun `question_ref`, date ni identifiant ; listes fermées ; exceptions isolées de `chiffres` |
| TD-39 | **Fusion T3** | Conversation de 6 tours rejouée avec `fusionT3` (`mesurer.js` l. 9-26, recopiée dans le harnais) : session cohérente, au plus une question d'entonnoir ouverte, réponses posées ; variante sans `tour_id` (règle [H] du §B3.2) |
| TD-40 | Consigne R-B (si K-5) | Bloc présent si et seulement si l'entonnoir est appelé ce tour en mode `reel` ; requête identique sinon |
| TD-41 | Pureté | Pas de `$env`, `$now`, `Date` ni réseau ; deux exécutions identiques ; recopies CS l. 110-114 égales à « (base) » |
| TD-42 | Composition | TD-14 (ENG-06) et TD-17 (ENG-08) inchangés ; un nombre du libellé de question est rattaché `competence/debrief.entonnoir` dans `traces.v04.chiffres` |
| TD-43 | Réversibilité | Allumé puis éteint → sortie de TD-20 |

### B10.2 Critères d'acceptation (Node `780f44f2…`)

- **CA-8** : tous les tests de v0.4.2 et TD-20 à TD-43 sont verts ; 0 échec, 0 ignoré.
- **CA-9** : 45 codes gelés identiques, 51 nœuds.
- **CA-10** : seuls les codes de trois ou quatre nœuds v0.4 diffèrent de v0.4.2 : « Comprendre et sélectionner », « v0.4 Validation et restitution », et « Préparer la rédaction » si K-5 = R-B.
- **CA-11** : `V04_1`, `V04_2` et `V04_28-11` restent intacts et reproductibles.
- **CA-12** : EX-3 v2 = 0.
- **CA-13** : TD-20, TD-21 et TD-29 sont publiés dans le rapport.

**Hors périmètre** :
- toute écriture : cause de trou, enregistrement de diagnostic ;
- la lecture modèle des réponses libres (cible NILS ENGINE, C-7) ;
- les contrôles de dialogue de « Valider » (O-5) ;
- le complément `debrief.*` ;
- toute modification d'Appels ou de `BaAmCopT…` ;
- l'import n8n.

## B11. Banc CONT et scénarios de golfeurs

| Cas | Mode `desactive` | Mode `reel` |
|---|---|---|
| **CONT-2** data ↔ débrief, puis retour | Décisions `ouvrir`, `suspendre`, `reprendre` construisibles sur la trace | En entier : appels, question, sujet, retour sans question répétée (TD-26) |
| **CONT-4** demande mixte, une voix | Non | `data.analyse_carte` et `debrief.entonnoir` au même tour, une seule rédaction, une seule question |
| **CONT-7** enregistrement | En entier (TD-37), y compris pendant un entonnoir | Idem |

**Cas proposés à QUALYS** (Q-3). Leur nommage et leur famille relèvent de QUALYS. Chacun reprend un défaut du legacy [D conversation commune l. 51-53] :
- (1) réponse donnée, question **non reposée** ;
- (2) décision du joueur qui arrête le tri (« je préfère travailler la face ») ;
- (3) trois questions au plus, puis conclusion ;
- (4) digression vers EOS, puis retour ;
- (5) autocorrection d'une réponse ;
- (6) abandon ;
- (7) retour après conclusion, sans nouvelle question.

En mode `desactive`, ils sont construisibles sur les seules décisions tracées.

**Scénarios de niveau 3** (D-078), en mode `reel` seulement, avec un profil synthétique (K2-6) et après K-2 : débrief d'une partie récente avec diagnostic en 2 ou 3 questions, puis demande d'exercice sur le secteur conclu (combinaison `debrief` → `eos`, une seule voix). Les mesures portent sur la continuité, l'absence de redite, la fidélité des chiffres (ENG-08), le nombre de questions, la latence et le coût par conversation.

**Prérequis du banc** :
- `harnais_cont.js` adapté : chemin `V04_3`, fixtures CC-2 d'entonnoir, fusion T3 entre les tours ;
- identité synthétique pour les cas en mode `reel`.

---

## 7. Découpage recommandé

**Recommandation : partie A dans v0.4.2 avec ENG-08 (inchangé, Z-1) ; partie B dans v0.4.3.**

| Critère | Tout dans v0.4.2 | A dans v0.4.2, B dans v0.4.3 |
|---|---|---|
| Interface de l'entonnoir | Développée sur une hypothèse [H] ; P-1 est relevé en séance 2a, **après** le lancement de v0.4.2. Retravail probable | Développée sur l'interface relevée (v1.2) |
| Risque que l'entonnoir n'existe pas en recette (K-6) | Code livré peut-être inutile, ou à retirer | Décidé avant d'écrire du code |
| Diff contrôlé par SECURITY | Il ajoute une mutation du `delta` par « Validation », une opération de session et peut-être une consigne : trois natures nouvelles en plus d'ENG-08 et de la lecture | Diff de v0.4.2 limité à deux traces et à la sélection (natures déjà contrôlées) |
| Priorité K2-9 (ENG-08) et CAMP-EVAL-01 | Retardées par une partie B deux fois plus large que la partie A (24 tests contre 19, trois nœuds au lieu de deux) | Non retardées |
| Coût | Un candidat | Un candidat, un avis SECURITY et une qualification de plus. **Mais** le passage de la lecture en `reel` (K-2) demande de toute façon un nouveau candidat ; v0.4.3 le porte en même temps que l'entonnoir |

**Ordre proposé** :
1. v0.4.2 (ENG-08, puis partie A), qualification.
2. En parallèle : séance 2a avec P-1, puis ENG-05 **v1.2** (ATHÉNA), qui fixe l'interface et tranche K-6 si besoin.
3. v0.4.3 : partie B, plus le passage de `DEBRIEF_APPEL` et `ENTONNOIR_APPEL` en `reel` si K-2 et les conditions du §B8 sont acquises ; sinon les constantes restent `desactive`.
4. SECURITY, puis QUALYS.

Les conflits d'ENG-08 relevés en v1 §7 sont réglés par ENG-08 v1.1. Pour v0.4.3 :
- **CA-10** remplace la lecture de T-2 d'ENG-08 et de TD-2 ;
- `traces.v04` garde l'ordre `selection`, `debrief`, `chiffres`.

## 8. Limites connues

- L-1, L-2, L-4, L-5 et L-6 de la v1 restent valables.
- **L-3 (v1.1)** : la limite est levée partiellement par E-8 quand un entonnoir est en suspens. Sans entonnoir, elle reste inchangée.
- **L-3 bis** : un retour ouvre un **nouveau** sujet, et non le même identifiant (cible C-3).
- **L-7** : une réponse libre hors de la liste rendue par la compétence n'est pas comprise par le code (E-9). Cible NILS ENGINE : lecture par le modèle (Jev q1.7, C-7).
- **L-8** : un « oui » à une proposition de débrief faite par NILS n'ouvre pas l'entonnoir (R-10 : aucune compétence sans motif lexical). Cible : C-7.
- **L-9** : la qualité de la question servie (une seule, fidèle) n'est pas garantie par le code. Elle est signalée (`question_non_posee`) et annotée par QUALYS ; R-B la réduit.
- **L-10** : sur les voies qui n'atteignent pas « Validation », la question n'est pas émise (DEVOS, e).

## 9. P-1 : fiche d'interface à relever par Kris (séance 2a)

**Cadre** : dans l'éditeur n8n de recette, **sans exécuter** et sans ouvrir de données d'exécution. Noter **seulement des noms** : clés, nœuds, capacités, fonctions, tables, valeurs littérales de codes.

**Ne jamais noter** : de valeur de données, d'identifiant de joueur, de requête contenant des valeurs, de credential, d'URL ou de jeton.

Workflow `BaAmCopTnRFMWLun` « Compétence Débrief v0.1 (RECETTE) » :

| N° | À noter | Sert à |
|---|---|---|
| P1-1 | Nœud de déclenchement : son type, et les **noms des champs d'entrée** s'ils sont déclarés | A, B |
| P1-2 | **Liste littérale des capacités** reconnues (`debrief.entonnoir`, `debrief.dossier_epreuve`, autres ?), et le statut rendu pour une capacité inconnue | A, B |
| P1-3 | Pour chaque capacité : **noms des clés lues dans `parametres`** (par exemple date, épreuve, questions posées, réponses, étape), en indiquant les obligatoires si c'est visible | A, B |
| P1-4 | Les deux nœuds de base (« Vérifier la fiche », « Lire le debrief ») : type d'opération (table, fonction, requête) et **nom** de l'objet lu | A, B |
| P1-5 | Entonnoir : le parcours de questions est-il dans le workflow (nœud Code) ou dans la base (fonction) ? Un nœud **garde-t-il quelque chose entre deux appels** (insertion, mise à jour, fonction d'ouverture de contexte) ? Oui ou non, et nom du nœud | B (K-6) |
| P1-6 | Sortie : noms des clés de premier niveau ; **valeurs littérales de `statut`** ; **noms des clés sous `resultat`** pour chaque capacité, en particulier pour l'entonnoir (question : identifiant, libellé, réponses possibles ; étape ; conclusion) | A, B |
| P1-7 | Présence d'un nœud de modèle (OpenAI, Anthropic, requête HTTP vers un fournisseur) : oui ou non ; présence des clés `appels_llm` ou `modele` dans la sortie | A, B |
| P1-8 | Le champ `simulation` (CC-1) est-il lu ? Une clé `fixture` est-elle rendue ? | O-3 |
| P1-9 | Réglages du workflow : appelants admis (politique et identifiants), conservation des exécutions (succès, erreur, manuelles), `availableInMCP`, actif ou inactif | A, B (SECURITY) |
| P1-10 | Nœuds désactivés ou non reliés : leurs noms | A, B |

Workflow `QsgMYbHgIoSNeYG2` (Appels) :

| N° | À noter | Sert à |
|---|---|---|
| P1-11 | La ligne `debrief` de la table `WF` vise-t-elle `BaAmCopTnRFMWLun` ? Existe-t-il un **filtre de capacités** par compétence ? Si oui, contient-il `debrief.entonnoir` et `debrief.dossier_epreuve` ? | A, B (§B9 a) |

**Suite** :
- ZEUS transmet le relevé à ATHÉNA, qui produit la v1.2 : interface, `CAPACITE_DEBRIEF`, `P`, schéma du retour, et K-6 si besoin.
- Le passage de la lecture en `reel` a besoin de P1-1 à P1-4, P1-6, P1-7 et P1-9 à P1-11.

## 10. Avenant proposé, points ouverts et décideurs

**Ligne d'avenant révisée pour `debrief_v04`** (à joindre à AV-1 v1.2 §2, qui n'est **pas** modifié ; remplace la ligne proposée en v1 §9) :
> « `debrief_v04` (ENG-05) : (a) sélection de `debrief` sur une demande explicite de débrief d'une partie (D-1, D-2), en plus de `data.analyse_carte` ; (b) à partir de v0.4.3, conduite de l'entonnoir du débrief sur plusieurs tours, avec un fil porté par `session.questions[]` (`cle: debrief_entonnoir`), réponses lues par le code, aucune question répétée, au plus `ENTONNOIR_MAX_QUESTIONS` ; réalisées par les nœuds v0.4 « Comprendre et sélectionner » et « v0.4 Validation et restitution » (et « Préparer la rédaction » si K-5) ; modes fixés dans le code (`DEBRIEF_APPEL`, `ENTONNOIR_APPEL`, `desactive` tant que l'isolation et l'interface ne sont pas démontrées) ; non réservé au banc ; éteint : V-0 inchangé ; condition de retrait : ENG-05 v1.1 §4 et §B8. `VERSION_DRAPEAUX@4`. »

| Id | Question | Recommandation | Décideur | Statut |
|---|---|---|---|---|
| K-1 | `debrief_v04` dans la liste fermée | — | Kris | **clos** (D-089 : oui) |
| K-3 | Entonnoir dans l'Alpha | — | Kris | **clos** (D-089 : oui) |
| **K-2** | Lecture en mode `reel`. Conditions : avis SECURITY (NB-3, absence d'écriture), P-1, admission du candidat par Appels (EC-11 acquis) | Oui, en v0.4.3 si les conditions sont réunies | Kris (sur constat SECURITY et QUALYS) | **ouvert** |
| **K-4** | Ligne d'avenant révisée (même drapeau, entonnoir compris, pas de 12e drapeau) | Oui | Kris | **ouvert** |
| **K-5** | Consigne de tour de l'entonnoir (option R-B, §B5.3) : modification de consigne de niveau 2 | Oui (R-B) | Kris | **ouvert** |
| **K-6** | Si P-1 montre un entonnoir absent, à état côté serveur ou écrivant dans `BaAmCopT…` : (a) entonnoir laissé `desactive` dans l'Alpha ; (b) mission SKILLS pour un entonnoir de recette sans état et en lecture (n8n, hors GO 3) ; (c) parcours codé dans le conducteur | (b) si Kris tient à l'entonnoir dans l'Alpha, sinon (a) ; **(c) déconseillé** (il recrée une compétence dans le conducteur, à l'opposé de l'architecture cible) | Kris | **ouvert**, conditionnel à P-1 |
| **P-1** | Relevé de la fiche du §9 | Séance 2a | ZEUS (fiche), Kris (relevé) | **ouvert** |
| **O-3** | Simulation de `debrief` en recette | Par `simulation` de CC-1 si P1-8 le permet ; sinon pas avant v0.4.3 | Kris | **ouvert** |
| **O-5** | Réactiver les contrôles de dialogue de « Valider » (« Lire le diagnostic » en nœud v0.4) | Non pour l'Alpha | Kris | **ouvert** |
| **Z-2** | Profils de l'appelant de campagne avec `debrief_v04` | Oui, diff contrôlé par SECURITY | ZEUS, SECURITY | **ouvert** |
| **Z-3** | Découpage v0.4.2 / v0.4.3 (§7) et dossier `V04_3` | A dans v0.4.2, B dans v0.4.3 | ZEUS | **ouvert** |
| **S-1** | Avis sur : la question de session ajoutée au `delta` par « Validation » (fil de codes, sans texte libre) ; l'absence d'écriture durable ; NB-3 pour l'entonnoir | — | SECURITY | **ouvert** |
| **Q-1, Q-2** | Comme en v1 | — | QUALYS | **ouvert** |
| **Q-3** | Cas d'entonnoir du §B11 ; scénarios de niveau 3 ; seuil de `ENTONNOIR_MAX_QUESTIONS` | — | QUALYS | **ouvert** |
| **A-2** | ENG-05 v1.2 après P-1 (interface, capacité de lecture, `P`, retour) | Avant tout développement de la partie B | ATHÉNA, sur mandat | **ouvert** |
| Z-1, E-1 | Ordre ENG-08 puis ENG-05 ; ENG-08 v1.1 | — | ZEUS | **clos** (D-087) |

**Choix d'ATHÉNA dans le cadre de GO 3**, révisables sans arbitrage sur constat de QUALYS :
- les motifs `ARRET`, `DECISION`, `RECOMMENCER`, `RETOUR` ;
- l'ordre E-1 à E-11 ;
- la règle de la question active ;
- une seule reformulation ;
- `ENTONNOIR_MAX_QUESTIONS = 4` ;
- le retrait des `eos.*` déclenchés par la seule réponse ;
- la forme de la trace `@2` ;
- le même drapeau avec une seconde constante.

## 11. Dépendances

- **Kris** : K-2, K-4, K-5, K-6 ; relevé P-1 (séance 2a) ; O-3, O-5.
- **SECURITY** : S-1 ; avis d'isolation pour K-2 ; diffs de v0.4.2, de v0.4.3 et de l'appelant de campagne.
- **QUALYS** : Q-1 à Q-3 ; qualification de v0.4.2, puis de v0.4.3 ; mesure des conditions de retrait.
- **ZEUS** : Z-2, Z-3 ; ajout de P-1 à la séance 2a ; transmission de ce contrat à DEVOS et QUALYS ; mandat A-2.
- **Inconnus restants** :
  - interface et existence de `debrief.entonnoir` dans `BaAmCopT…` ;
  - état côté serveur ;
  - filtre de capacités d'Appels ;
  - voies qui n'atteignent pas « Validation » ;
  - `tour_id` dans l'historique de l'appelant.
