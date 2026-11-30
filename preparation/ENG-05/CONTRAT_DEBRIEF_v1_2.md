# ENG-05 — Contrat v1.2 : lecture du débrief (partie A, précisée) et politique « approfondir ou répondre » (partie B, v0.4.3)

- **Version** : v1.2, 30/11/2026. Elle remplace la v1.1 (`CONTRAT_DEBRIEF_v1_1.md`), qui reste en place. **Auteur** : ATHÉNA. **Mandant** : ZEUS (mission ENG-05 v1.2 partie B, GO 3).
- **Cadre** : D-075 (doctrine) ; D-089 (entonnoir dans l'Alpha ; pas de questionnaire ; exploiter le contexte ; savoir quand approfondir et quand répondre ; évaluation multitours avec appels LLM) ; D-090 (quatre manques à corriger en v1.2) ; D-100 (cinq maillons ; « une question de diagnostic à la fois » ; « aucune question imposée quand les informations suffisent ») ; D-101 (« Décider » du Conseil : spécification à lire) ; **D-103** (entonnoir naturel, adaptatif, intelligent, jamais mécanique ; F5-6 : deux questions discriminantes = cible initiale, pas plafond ; transversalité ; réutiliser les connaissances existantes et les intégrer progressivement dans EOS).
- **Statut** : **proposé**, non gelé. Aucun contrat gelé n'est modifié (AV-1 v1.2, contrat v0.4, CC-1/CC-2, registre §8). Les lignes d'avenant nécessaires sont au §B17 ; Kris les arbitre.
- **Base technique** : v0.4.3 se construit sur **v0.4.2-r** (ENG-09 v1 et v1.1 : `redaction_v04`, `savoir_modele_v04`, `comprehension_v04`, champ `forme`, S-5, fait `fil_technique`). C'est une dépendance (§B19).
- **Lu** : v1, v1.1, `CONFIRMATIONS_ENG-05A.md`, `QUAL-V042_qualification.md` (constats) ; `preparation/BOUCLE/CAUSES_DLG01_v1.md` ; `qualification/evaluation/QUAL-DLG01_dialogue_kris_v041.md` ; `preparation/ENG-04/ECARTS_RECETTE_PRODUCTION_v2.md` (B-1, B-2, AC-10) ; `preparation/ENG-09/CONTRAT_V042R_v1.md`, `_v1_1.md`, `AVENANT_AV1_v1_3_projet.md` ; `preparation/F5/ETUDE_GRAND_JEU_v1_1.md` §3 ; `contrats/ARCHITECTURE_conversation_commune_v1_copie_2026-11-25.md` (R1 à R11, l. 51-94, 137-144) ; `preparation/ENG-03/SPEC_CONTINUITE_v1_1.md` (R-8, §10) ; extrait CS v0.1.8 l. 107-139 ; CAND v0.4.2 l. 280.
- **Non lu** : `qualification/banc_qr/reserve/` et les sorties de `CAMP-QR-01R` ; rien sous `C:\NILS\restreint\`, ni G:, ni Hermes, ni corpus réservé. **Le relevé P-1 de Kris n'existe pas encore** : tout ce qui en dépend est marqué **[H-P1]** et isolé au §B13. Aucune commande, aucun test exécuté.
- **Notation** : [V] vérifié par ATHÉNA ; [D] déclaré par la source ; [H] hypothèse ; [I] inconnu ; **[H-P1]** hypothèse qui tombe ou se confirme avec P-1.

---

## Changements v1.1 → v1.2

| N° | Endroit | v1.1 | v1.2 | Origine |
|---|---|---|---|---|
| C-1 | Partie A | renvoi à la v1 | **Précisions P-A1 à P-A7 intégrées** comme lecture de référence (§A1) | CONFIRMATIONS ENG-05A §7 |
| C-2 | §4.2, §B8 | conditions de `reel` : K-2, P-1, SECURITY, Appels | + **B-1 et B-2** : objets lus par `data.analyse_carte` et `debrief` présents en FanZone Recette (§A2, §B14) | ENG-04 v2, AC-10 |
| C-3 | §8 | L-7 (v1.1) = réponse libre non comprise | **Numérotation corrigée** : L-7 = carte gardée non dernière (P-A3, consignée) ; les limites de partie B deviennent LB-1 à LB-6 (§B18) | collision relevée par ATHÉNA |
| C-4 | Option `@2` d'E-6 | ouverte | **Tranchée** (choix d'ATHÉNA, GO 3) : lignes 4 à 6 conditionnées à `MOT` ou `POINT` dans la trace `@2` (§A3) | CONFIRMATIONS §4 ; QUAL-V042 Q-2 |
| C-5 | Partie B entière | entonnoir du débrief ; ouverture automatique (E-0) ; questions venant de la compétence ; 4 questions au plus | **Politique générique « approfondir ou répondre »**, commune à la technique et au débrief ; ouverture seulement si une variable inconnue départage des leviers ; filtre de ce qui est déjà connu ; cible de deux questions, troisième si elle a de la valeur ; réponses libres ; sorties naturelles ; conclusion par le levier | D-089, D-090, D-100, D-103 |
| C-6 | §B4.2 E-0, E-9 | ouverture d'office ; réponse non reconnue reformulée puis « sans réponse » | E-0 remplacée par AR-0 ; E-9 remplacée par AR-4 (lecture par le code, puis par le modèle) | D-103 (« le joueur peut répondre librement ») |
| C-7 | §B5.4 | question émise même si la réponse servie n'en contient pas [H] | **La décision du modèle prime** : une question non posée n'est pas enregistrée comme ouverte (AR-12) | D-089 (« savoir quand répondre ») |
| C-8 | §B10.1 | TD-20 à TD-43 | TD-20 à TD-43 révisés + **TA-01 à TA-24** (famille technique) | — |
| C-9 | §B11 | sept cas de défauts du legacy | **Évaluation multitours avec appels LLM** : 16 cas proposés à QUALYS, 12 mesures (§B15) | D-089 Q-3, D-090 (4) |
| C-10 | Découpage | partie B entière après P-1 | **B-T (technique) indépendante de P-1**, développable dès v0.4.2-r qualifiée ; **B-D (débrief)** après P-1 (§B13, §B19) | mandat |

---

## 0. Conclusion d'abord

1. **Partie A** : inchangée sur le fond. Elle intègre les précisions P-A1 à P-A7 et ajoute B-1 et B-2 aux conditions du mode `reel`.
2. **Partie B = une seule politique de dialogue**, qui décide à chaque tour s'il faut **approfondir** (poser une question qui départage) ou **répondre** (conseiller, conclure, accompagner). Elle sert le diagnostic technique (EOS aujourd'hui, fiches grand jeu demain) et le débrief.
3. **Elle part de ce que NILS sait déjà** : le message, la conversation, les réponses données, la session, la mémoire du joueur, ses données de jeu quand elles existent, les connaissances EOS. Une question n'est posée que si elle **départage réellement** des hypothèses aux leviers différents, et si sa réponse n'est pas déjà connue.
4. **Trois niveaux, une seule voix** :
   - le **code** borne (déjà connu, déjà posé, compte, sorties) ;
   - la **compétence** propose la question qui départage ou conclut (arbre EOS, entonnoir du débrief) ; le conducteur n'invente aucune question de golf ;
   - le **modèle** choisit de la poser ou de répondre, et le déclare (`forme`). Le code enregistre ce qui a **réellement** été fait.
5. **Cible : deux questions par diagnostic**, une seule si elle suffit, une troisième si elle a une valeur démontrable (§B4, AR-3). Une garde technique empêche les boucles ; ce n'est pas un objectif.
6. **Découpage** : la famille technique (B-T) ne dépend pas de P-1 et peut être développée dès que v0.4.2-r est qualifiée. Le débrief (B-D) reste spécifié contre une interface **[H-P1]**.

---

# PARTIE A — Lecture du débrief (v0.4.2, fusionnée)

La partie A de la v1.1 (renvoyant à la v1 §2 à §6) reste la référence, avec les précisions suivantes.

## A1. Précisions intégrées (lecture de référence, sans changement de code)

| N° | Endroit | Texte qui fait foi |
|---|---|---|
| P-A1 | v1 §5, `n_selection.js` | `auj` est la date de Paris (`AAAA-MM-JJ`) de l'instant `t0` du flux, sans lire d'horloge (`Intl.DateTimeFormat` sur `t0`). Ni `Date`, ni `Date.now`, ni `$now`. Sans `t0` fini, `auj = null` : « hier » et les dates sans année ne sont pas résolues |
| P-A2 | v1 §2.5, TD-11 T4, §6 CONT-2 | Le débrief suit **la cible de « (base) »** : date gardée seulement si « (base) » rappelle la carte (`retourCarte`) ; sinon dernière carte sans date (« débrief de… » lu comme demande de carte, CS l. 167) |
| P-A3 | v1 §8 | **L-7** : carte gardée non dernière, puis « revenons au débrief de cette partie » → la dernière carte est analysée et le débrief la suit. Correction possible par ENG-06 : **ouverte** (ZEUS) |
| P-A4 | v1 §1, §3.3, §5 (b) ; v1.1 §B6 | Aucune demande de complément `debrief.*` n'aboutit : exclue par l'énumération gelée du schéma de rédaction, rejetée par l'adaptateur gelé. L'invariant tient tant que cette énumération ne contient aucune capacité `debrief` |
| P-A5 | v1 §3.4 | Le `motif` d'une décision `aucune` désigne la première ligne applicable de la table ; seuls `ecriture_non_disponible`, `negation`, `question_generale`, `autocorrection`, `sans_cible` impliquent le mot « débrief ». Voir §A3 pour `@2` |
| P-A6 | v1 TD-2 ; ENG-08 T-2 ; v1.1 CA-10 | La logique ne change que dans les nœuds nommés ; les autres codes v0.4 peuvent différer par `drapeaux.js` embarqué et par les libellés de version du candidat (« v0.4 Aiguillage »). Vaut pour CA-10 en v0.4.3 |
| P-A7 | v1 CA-6 | `RAPPORT_ENG-05A.md` accepté pour la partie A |

**Constat de QUALYS à reprendre en v0.4.3** (QUAL-V042 R-1) : CA-7 exige que chaque recopie de CS cite sa ligne source ; `dateRappel` (CS l. 170) et l'aide `fait` sont réécrits sans citation. DEVOS les cite en v0.4.3 (critère CA-14, §B12).

## A2. Conditions du mode `reel` de la lecture (complète v1.1 §4.2)

Le passage de `DEBRIEF_APPEL` en `reel` exige, en plus de K-2 (avis SECURITY NB-3, P-1, admission par Appels) :
- **B-1** : `public.nils_analyse_carte(uuid, date)` et `analytics.analyse_carte_niveau1(uuid, date)` présents en FanZone Recette, car la cible du débrief vient de `data.analyse_carte` (P-A2) [D ENG-04 v2 §1] ;
- **B-2** : les objets `proto_*` effectivement appelés par `BaAmCopT…` (rattachement par les noms seulement [H] : `debrief.dossier_epreuve` ↔ `proto_dossier_epreuve`) présents en recette, **si** P-1 (P1-4, complété par AC-1 : P1-12, P1-13) montre que l'enveloppe les appelle [D ENG-04 v2 §1].
- Voie de levée : AC-1 à AC-6 d'ENG-04 v2 (script qualifié présenté à Kris avant toute application, D-103), ou voie simulée (D-085).

## A3. Option `@2` d'E-6 : tranchée

Dans la trace `nils.v04.debrief@2` (v0.4.3), les lignes 4 (`TIERS`), 5 (`PLURIEL`) et 6 (refus) de la table v1 §2.2 ne s'appliquent que si `MOT` ou `POINT` est présent dans `n`. Sinon le motif est `aucun_motif`. **Aucun appel ne change** (décision `aucune` dans les deux cas). Motif : QUALYS doit pouvoir compter les demandes de débrief sans relire chaque message (QUAL-V042 Q-2). Test : TD-44.

---

# PARTIE B — Politique « approfondir ou répondre » (v0.4.3)

## B0. Ce qui est demandé, et d'où

| Id | Exigence | Source |
|---|---|---|
| EX-1 | Jamais un questionnaire systématique ou rigide ; naturel, adaptatif, intelligent, jamais mécanique | D-089 ; D-103 |
| EX-2 | Exploiter le contexte et ce qui est connu pour éviter les questions inutiles | D-089 ; D-090 (1) ; R5 |
| EX-3 | Décider explicitement d'approfondir ou de répondre directement | D-089 ; D-090 (2) ; D-101 (« conseiller si sûr, sinon interroger ») |
| EX-4 | Une question de diagnostic à la fois ; quand un diagnostic est nécessaire, la question précède la prescription ; aucune question imposée quand les informations suffisent | D-100 |
| EX-5 | Deux questions discriminantes comme cible, une peut suffire, une de plus si elle a une réelle valeur | D-103 F5-6 |
| EX-6 | Le joueur répond librement ; une réponse courte se lit par rapport à la question | D-100 ; D-103 ; mandat |
| EX-7 | Sortie naturelle quand le joueur change de sujet ou décide | R6 ; conversation commune l. 51 ; mandat |
| EX-8 | Conclusion qui nomme le levier principal | D-100 (bloc, règle 4) ; CAUSES §1 ; mandat |
| EX-9 | Commune au débrief et à la technique ; transversale | CAUSES C2-b ; D-103 |
| EX-10 | Réutiliser les connaissances existantes ; intégration progressive dans EOS | D-103 |
| EX-11 | Évaluée par de vraies conversations multitours avec appels LLM | D-089 ; D-090 (4) |

## B1. Enseignements retenus

| Constat | Source | Règle qui y répond |
|---|---|---|
| Questions reposées trois fois ; l'entonnoir ne retient pas les réponses | conversation commune l. 51, 64 | AR-1, AR-2 |
| Décision du joueur ignorée (« je préfère travailler la face ») suivie d'une question de tri | l. 51, CC03 l. 216 | AR-8 (sortie « décision ») |
| Trois questions de tri d'affilée | l. 53 | AR-3 |
| Idée du joueur lue comme une critique | l. 52 | AR-4 (lecture libre ; rien n'est classé « critique ») |
| Au putting court, le sens de l'erreur n'est pas demandé ; un test d'observation à trois branches le remplace | QUAL-DLG01 T3, DEF-05 ; CAUSES §2 | AR-0, AR-6 ; ENG-09 v1.1 RK-3 |
| Prescription avant la question qui devait l'orienter | QUAL-DLG01 T2, T4 ; DEF-03 | AR-2 |
| Diagnostic juste mais sans levier ; « et je fais quoi ? » | QUAL-DLG01 T6, DEF-02 | AR-10 |
| Reformulation simple d'une question non répondue = point fort à garder | QUAL-DLG01 T5, QR-09 | AR-4 (une reformulation) |
| Nouvel exercice à chaque tour sans demander le résultat du précédent | DEF-12, CONT-P3-b | AR-6 |
| Questions jamais closes dans la session | DEF-11, CONT-P3-a | AR-5, AR-12 |
| Normaliseur E4 qui supprime une question discriminante ; réponses de 200 à 230 mots | EX-1F §6 | AR-11 ; concision D-100 |
| La réponse directe marche quand le joueur enchaîne des questions | conversation commune l. 66 | AR-0 (répondre par défaut) |

## B2. Vocabulaire

- **Diagnostic** : suite de tours ouverte sur une difficulté (secteur et symptôme, ou partie à débriefer), jusqu'à sa conclusion ou sa sortie. Un diagnostic a une **famille** (`technique` ou `debrief`) et une **entrée** (`symptome` EOS, code de fiche, ou `cible` de débrief).
- **Hypothèses** : causes possibles encore compatibles avec ce qui est connu. Elles viennent de la compétence (causes EOS, branches du débrief, fiche) ou, à titre transitoire et tracé, du savoir du modèle (C1-c).
- **Variable qui départage** : information dont la valeur change le levier (sens de l'erreur, départ ou courbe, court ou long…). C'est la compétence qui la porte, sous forme de question et de réponses attendues.
- **Connu (K)** : tout ce que NILS sait au tour, §B3.
- **Question discriminante** : question qui demande une variable qui départage, **inconnue de K**.

## B3. Ce que NILS sait (K) et comment il le lit

| Source | Contenu utile | Lu par | Mécanisme existant | Disponible en v0.4.3 |
|---|---|---|---|---|
| K-a Message du tour | symptôme, distance (indice), sens de l'erreur, décision, demande directe | code (tolérance v0.4, `apparier`) ; modèle | ENG-09 lot C ; CS l. 110-114 | oui |
| K-b Conversation | messages et réponses du joueur, questions posées et leurs réponses | code (deux derniers messages du joueur dans le fil) ; modèle (`etatLisible`, historique) | CAND l. 293 ; ENG-09 RK-7 | oui |
| K-c Session | `fil_technique`, `decision`, `preference`, questions `eos_diagnostic`, `debrief_entonnoir`, `q-<tour>`, exercices servis | code | SPEC R-5 à R-9 ; ENG-09 L-8 | oui |
| K-d Mémoire du joueur | carnet, faits retenus, préférences durables | modèle (bloc mémoire v2) ; code seulement par les faits déjà dans `etat` | `index_memoire`, `propositions_memoire` | oui, si identité et drapeaux mémoire |
| K-e Données de jeu | carte analysée, chiffres citables | compétence `data` ; modèle par `dossier_txt` | `data.analyse_carte`, ENG-08 | **seulement avec identité et B-1** |
| K-f Connaissances EOS | question, réponses attendues, causes, exercices | compétence `eos` ; R-8 | `kg_consulter` | putting et petit jeu |
| K-g Fiches grand jeu | question, réponses, leviers, `preuve_requise` | futur (S3) | — | **non** (F5, après GJ-0.4) |
| K-h Savoir général du modèle | hypothèses, question qui tranche | modèle, tracé `provenance` | C1-c | oui, transitoire |

**Règle d'ordre** (C-1 de la SPEC §10, R-SEL-1) : le message prime ; le contexte ne remplit que ce que le message laisse vide ; chaque source est tracée. Une information de K-e ou K-d ne contredit jamais ce que le joueur vient de dire ; si elle le contredit, NILS le dit (R4, R10).

## B4. La politique, tour par tour

### B4.1 Partage des rôles

| Niveau | Décide | Ne décide pas |
|---|---|---|
| **Code** (nœud v0.4 « Comprendre et sélectionner », « Préparer la rédaction », « v0.4 Validation et restitution ») | sortie, retour, réponse reconnue, question déjà connue ou déjà posée, compte et garde, ce qui est enregistré | le contenu golfique d'une question ou d'une conclusion |
| **Compétence** (EOS, débrief, fiches) | la question qui départage et ses réponses attendues, ou la conclusion | la forme de la conversation |
| **Modèle** (rédaction) | poser la question proposée ou répondre ; la formulation ; l'interprétation d'une réponse libre ; déclarer `forme` et, si accordé, `reponse_comprise` | ce qui est enregistré dans la session |

### B4.2 Règles

| Règle | Contenu | Qui |
|---|---|---|
| **AR-0 Répondre par défaut ; approfondir sur besoin** | Un diagnostic ne s'ouvre que si (a) le joueur demande de l'aide sur une difficulté ou un débrief, **et** (b) une compétence rend une question qui départage, **non filtrée** par AR-1. Sinon NILS répond directement : conseil, analyse, conclusion. Pour la famille technique, (b) est l'appel S-5 ou R-8 (ENG-09). Pour le débrief, (b) est l'appel `debrief.entonnoir` [H-P1]. Le modèle garde le dernier mot : si ce qu'il sait suffit à nommer un levier dominant, il répond (règle 3 du bloc, déjà accordée) | code, compétence, modèle |
| **AR-1 Filtre du connu** | Une question proposée par la compétence n'est pas posée si **une seule** de ses réponses attendues s'apparie à K-a, à K-b (deux derniers messages du joueur dans le fil) ou à une réponse déjà enregistrée dans K-c pour le même diagnostic. Le code le signale au modèle (ligne de lecture, ENG-09 RK-7) et transmet la réponse à la compétence au tour où il la rappelle (`causes` de la réponse appariée, comme R-8). Le modèle applique la même règle à ce que le code ne sait pas lire (mémoire, données, formulations libres) | code puis modèle |
| **AR-2 Une question, avant la prescription** | Au plus une question par réponse, à la fin. Pendant un diagnostic ouvert, aucune prescription (exercice, correction) avant la réponse à la question en cours, sauf demande directe (AR-8) | modèle (bloc) ; code (signal `prescription_avant_question` si `forme = diagnostic` et un exercice est servi au même tour) |
| **AR-3 Cible deux, troisième si valeur, garde** | Cible : **deux** questions discriminantes par diagnostic ; une suffit si elle départage. Une **troisième** n'est permise que si les trois conditions sont vraies : (i) la compétence rend encore une question après deux réponses (des hypothèses aux leviers différents restent ouvertes) ; (ii) aucune des deux réponses n'est « ne sait pas » ; (iii) le joueur n'a montré ni impatience ni décision. **Garde technique** : `QUESTIONS_GARDE = 3` questions discriminantes par diagnostic, plus une reformulation au plus par question (AR-4). Au-delà, le code n'enregistre plus de question et la ligne de lecture demande de conclure sur ce qui est connu. **La garde n'est pas une cible** ; le taux de troisièmes questions est mesuré (M-AR3) | code, compétence |
| **AR-4 Réponse libre, jamais de choix forcé** | La question peut citer des réponses possibles comme exemples naturels, jamais comme une liste à recopier (« plutôt à gauche, à droite, ou plutôt court ? » ; jamais « réponds A, B ou C »). Lecture en deux temps : (1) le **code** apparie la réponse (`apparier`, avec la tolérance v0.4) ; (2) sinon, le **modèle** la lit : il en tient compte dans sa réponse et déclare `reponse_comprise` (§B10). Si le modèle n'y trouve pas de réponse, il peut reformuler **une** fois, plus simplement (QR-09) ; à la seconde absence, le diagnostic avance « sans réponse » et la compétence choisit avec ce qu'elle sait (relance R-8, CS l. 138). Une réponse hors des réponses attendues mais utile (« surtout quand je suis stressé ») est gardée comme information du joueur par le modèle, jamais forcée dans une case | code, modèle |
| **AR-5 Réponse courte** | Une réponse courte (au plus 12 mots, ENG-09 maillon 1) se lit d'abord comme la réponse à la **dernière question ouverte**, quelle que soit son origine (ENG-09 TX-2). La question est **close** dans la session dès qu'une réponse est reconnue ou comprise (DEF-11) | code |
| **AR-6 « Je ne sais pas » et test** | « Je ne sais pas », « aucune idée » : NILS n'insiste pas. Il propose **une** observation simple qui donnera la réponse (QUAL-DLG01 : « test avant correction », apprécié par Kris), ou conclut sur l'hypothèse la plus probable en le disant. Le résultat d'un test annoncé plus tard (« 3 sur 5 à gauche ») est lu comme la réponse à la question laissée ouverte (CONT-P3-b) | code (motif `NE_SAIT_PAS`), modèle |
| **AR-7 Autocorrection** | Inchangée (v1.1 E-7) : la réponse qui suit le dernier marqueur l'emporte ; « en fait non, plutôt… » au tour suivant corrige la réponse précédente | code |
| **AR-8 Sorties naturelles** | Le diagnostic s'arrête, sans question de plus, sur : **changement de sujet** (mis en sommeil, v1.1 E-10) ; **décision** du joueur (« je préfère travailler la face ») : NILS l'accompagne, ne rediagnostique pas (R6) ; **demande directe** (« dis-moi juste quoi faire », « donne-moi un exercice ») : NILS conclut tout de suite sur l'hypothèse la plus probable et le dit ; **abandon** ; **clôture**. Le code reconnaît les motifs `ARRET`, `DECISION`, `RECOMMENCER`, `RETOUR` (v1.1 §B4.1, inchangés) et `DIRECT` (nouveau, §B6.1) ; le modèle reconnaît le reste (formulations libres) et le déclare par `forme ≠ diagnostic` | code, modèle |
| **AR-9 Retour** | Un retour explicite reprend le diagnostic en sommeil **sans reposer** une question répondue (v1.1 E-8, inchangée) | code |
| **AR-10 Conclusion** | La conclusion nomme d'abord le **levier principal**, en une phrase concrète, puis au plus un repère ou un test (bloc, règle 4). Elle peut rappeler en une phrase ce que le joueur a dit qui y mène. Elle ne pose pas de nouvelle question de diagnostic ; elle peut proposer une suite (exercice, autre secteur) sans l'imposer. Quand le levier vient du savoir du modèle, il est présenté comme probable (C1-c) | modèle |
| **AR-11 Jamais mécanique** | Pas de formule figée (« Pour affiner mon diagnostic… », « Question 2 : ») ; pas deux questions de même gabarit dans un diagnostic ; la question s'adapte aux mots du joueur et peut être précédée d'une reconnaissance brève de sa réponse (R3) ; longueur d'une question de diagnostic : 15 à 40 mots (D-100) | modèle ; mesuré par QUALYS |
| **AR-12 Ce qui est enregistré = ce qui a été fait** | Une question proposée par une compétence n'est enregistrée ouverte que si le modèle l'a posée (`forme = diagnostic`, ou au moins un « ? » si `forme` est absente). Sinon « v0.4 Validation » la ferme au même tour (`repondre { id, 'non posée' }`), et le diagnostic est conclu ou laissé tel quel selon `forme`. Pour la question EOS, enregistrée par « Sortie » (gelé), c'est une opération de fermeture ajoutée après lui (K-9) | code |

### B4.3 Ce que la politique ne fait pas

- Elle ne crée aucune question de golf dans le code, aucune liste de réponses, aucun arbre.
- Elle ne réécrit pas le résultat d'une compétence.
- Elle n'écrit rien de durable : toutes ses opérations sont de session.

## B5. Application aux familles

| Famille | Source de la question | Entrée | Déjà en place | Ajout v0.4.3 | Dépend de P-1 |
|---|---|---|---|---|---|
| **Technique, putting et petit jeu** | arbre EOS (`eos.consulter`) | symptôme choisi par ENG-09 v1.1 RK-4 | S-5, R-8, RK-7, bloc de rédaction | AR-1 (transmission des `causes` appariées), AR-3, AR-4 (lecture modèle), AR-5 (clôture), AR-6, AR-8 `DIRECT`, AR-12 | **non** |
| **Technique, grand jeu** | **aucune compétence** aujourd'hui ; le modèle (C1-c), tracé `provenance` | secteur du fil | fil, `aiguillage@2`, C1-c | AR-0 appliqué par le modèle seul (au plus la question qui tranche), AR-3 compté par le code sur les questions `q-*` du même fil, AR-10 | **non** |
| **Technique, grand jeu, après S3** | fiche (`question`, `reponses`, `preuve_requise`) | table trajectoire → codes (F5, GJ-0.3) | — | même politique ; « un levier n'est restitué qu'après la discrimination ou avec une preuve explicite » (F5 v1.1 §2.4) | non |
| **Débrief** | `debrief.entonnoir` | cible de la partie (v1 §2.3, P-A2) | partie A | toute la politique, sur l'interface §B13 | **oui** |

**Intégration progressive dans EOS (EX-10)** : chaque question posée **sans** source de compétence (`question_source: modele`, §B11) est comptée par secteur. QUALYS en relève les thèmes à l'annotation des transcriptions et les transmet à GI comme **candidats** de questions discriminantes, au format des demandes DQE, sans automatisme. Aucune question du modèle n'entre dans EOS sans validation (F5-3).

## B6. Règles de code par tour

### B6.1 Motifs (liste fermée, `nils.v04.approfondir@1`)

Les motifs `ARRET`, `DECISION`, `RECOMMENCER`, `RETOUR`, `CHANGEMENT`, `NOMBRE` de la v1.1 §B4.1 sont repris à l'identique. Ajouts :

| Code | Motif sur `n` (texte normalisé, tolérance v0.4 appliquée) |
|---|---|
| `DIRECT` | `/ (dis moi (juste |simplement )?(quoi|ce qu il faut) faire|donne moi (juste )?(la solution|un exercice|le conseil)|va droit au but|sans question|arrete de me (poser|questionner)) /` |
| `NE_SAIT_PAS` | `/ (je (ne )?sais pas|aucune idee|j en sais rien|pas remarque|je n ai pas fait attention) /` |

### B6.2 Ordre de décision (la première ligne qui s'applique l'emporte)

| Ordre | Condition | Effet | `decision` tracée |
|---|---|---|---|
| 1 | Clôture, `ARRET` | question ouverte du diagnostic fermée `abandon` ; aucun appel de diagnostic | `sortie:abandon` |
| 2 | `DECISION` | fermée `décision du joueur` ; appels de « (base) » conservés | `sortie:decision` |
| 3 | `DIRECT` | fermée `demande directe` ; si la compétence a une suite utile (exercice), elle est appelée avec le fil connu ; la ligne de lecture demande de conclure | `sortie:directe` |
| 4 | `CHANGEMENT` ou autre compétence sélectionnée sans lien avec la question active | question en sommeil ; aucun appel de diagnostic | `suspendre` |
| 5 | `RECOMMENCER`, nouvelle cible (débrief) | v1.1 E-4, E-5 | `recommencer`, `remplacer` |
| 6 | Question active et réponse appariée par le code (ou `NOMBRE`) | `repondre` ; appel de la compétence avec le fil (R-8 ou v1.1 E-6) | `poursuivre` |
| 7 | Question active, autocorrection | v1.1 E-7 | `corriger` |
| 8 | Question active, `NE_SAIT_PAS` | fermée `ne sait pas` ; appel avec la réponse `null` (la compétence choisit sans la reposer) ; ligne de lecture : proposer une observation ou conclure (AR-6) | `ne_sait_pas` |
| 9 | Question active, réponse non appariée | aucun appel de diagnostic ce tour ; ligne de lecture : « lis sa réponse à ta question » ; au tour, le modèle déclare `reponse_comprise` (§B10). Si la réponse est comprise, « Validation » ferme la question avec cette valeur et marque `poursuite: differee` ; l'appel de la compétence avec ce fil est fait au tour suivant **si** le joueur reste dans le diagnostic. Si elle n'est pas comprise : une reformulation (`relances: 1`), puis `sans réponse` (AR-4) | `lecture_modele` |
| 10 | Question en sommeil et retour | v1.1 E-8 a ; E-8 b pour le débrief conclu | `reprendre`, `relire_conclusion` |
| 11 | Pas de diagnostic ouvert, demande d'aide ou de débrief | AR-0 : appel de la compétence avec **tout le connu lisible par le code** (fil, réponses déjà données) ; AR-1 sur la question rendue | `ouvrir` ou `repondre_direct` |
| 12 | Autre | aucun effet | `aucune` |

- Identité, plafond de 3 appels, refus : inchangés (v1.1 §B4.2).
- La garde AR-3 s'applique dans « v0.4 Validation » : au-delà de `QUESTIONS_GARDE`, aucune question n'est enregistrée et `garde_atteinte: true`.

## B7. État de dialogue

- **Aucune nouvelle clé de session.** L'état vit dans `session.questions[]` : `eos_diagnostic` (existant, CAND l. 280), `debrief_entonnoir` (v1.1 §B3.1, **[H-P1]** pour `type_reponse`, `question_ref`), `q-<tour>` (modèle).
- **Identité du diagnostic** : `(famille, entrée, sujet_id)`. Le **compte** de questions discriminantes est calculé par le code : longueur de `posees` (EOS) ou de `fil` (débrief), plus les `q-*` du même `sujet_id` posées pendant le diagnostic (grand jeu). Aucun compteur stocké.
- **Valeurs de fermeture** (`repondre`) : réponse de la liste, `'sans réponse'`, `'ne sait pas'`, `'abandon'`, `'décision du joueur'`, `'demande directe'`, `'remplacée'`, `'non posée'`. Jamais de texte libre du joueur.
- **Clôture des `q-*`** (DEF-11) : une `q-<tour>` reçoit `repondre` dès qu'une réponse courte lui est rattachée (AR-5) ou qu'une réponse est comprise par le modèle.

## B8. Consigne du tour pendant un diagnostic (remplace l'option R-B de la v1.1 §B5.3 ; **K-5**)

Le bloc de rédaction accordé (ENG-09 §3.2, règles 1, 3, 4, 6) porte déjà les principes. La consigne de tour ajoute, **seulement les tours où un diagnostic est ouvert ou vient de l'être**, une section courte dans le message (voie de `propositions_memoire`), dont le texte varie selon la décision du code :

```
Diagnostic en cours (<n> question(s) déjà posée(s)).
- Si une question est proposée : pose-la seulement si sa réponse n'est ni dans ce qu'il a dit ni dans ce que tu sais de lui ; sinon appuie-toi sur ce qu'il a dit et avance. Donne des exemples de réponse si ça aide, jamais une liste imposée.
- S'il vient de répondre avec ses mots : tiens-en compte tel quel, même si ça ne rentre dans aucune case.
- S'il ne sait pas : n'insiste pas ; propose une observation simple ou donne la piste la plus probable en le disant.
- Pour conclure : nomme d'abord le levier principal, en une phrase concrète, puis au plus un repère.
[Si garde atteinte ou demande directe : « Conclus maintenant sur ce qui est connu, sans nouvelle question. »]
```

Texte proposé ; validé par Kris comme un diff de consigne (**K-5**). Il ne contredit pas le bloc accordé : il le précise.

## B9. Contrôle (signaler, ne pas reprendre)

Signaux du nœud v0.4, sans reprise (une reprise coûte environ 8 s) :
- `question_deja_connue` : une question proposée a été filtrée par AR-1 ;
- `question_deja_posee` : la compétence rend une question déjà posée (v1.1, inchangé) ;
- `question_non_posee` : question proposée, réponse sans question (AR-12 : fermée `non posée`) ;
- `prescription_avant_question` (AR-2) ;
- `garde_atteinte` (AR-3) ;
- `deux_questions` : plus d'un « ? » dans la réponse.

## B10. Schéma de l'outil `repondre` (module v0.4, voie de `schema_propositions`)

Propriété facultative, **K-7** :

```
reponse_comprise: { question: 'active', valeur: <chaîne> , statut: 'reponse'|'autre'|'ne_sait_pas'|'aucune' }
```

- `valeur` n'est retenue par le code que si elle est **exactement** une des réponses attendues de la question active ; sinon `statut` est ramené à `autre` et rien n'est écrit, hors la fermeture éventuelle `sans réponse` (AR-4).
- Aucun texte libre du joueur n'entre dans la session ni dans la trace.

## B11. Trace `traces.v04.approfondir` (`nils.v04.approfondir@1`)

Placée entre `debrief` et `redaction` (ordre : `…, selection, comprehension, debrief, approfondir, redaction, provenance, latence, chiffres` ; `chiffres` reste la dernière clé).

```
{ version, famille: 'technique'|'debrief'|null, entree_type: 'symptome'|'cible'|'secteur'|null,
  decision: <liste fermée §B6.2>, etat_avant, etat_apres,
  n_questions, garde_atteinte: bool, troisieme_question: bool,
  question_source: 'eos'|'debrief'|'fiche'|'modele'|'aucune',
  filtre_connu: { applique: bool, source: 'message'|'messages_precedents'|'session'|null },
  reponse: 'code'|'modele'|'ne_sait_pas'|'non_comprise'|'aucune',
  forme_declaree, question_posee: bool, signaux: [<§B9>] }
```

- Jamais : texte du message, libellé de question, réponse, date, `question_ref`, identifiant. Exceptions isolées. La sous-clé `entonnoir` de `traces.v04.debrief@2` (v1.1 §B7) est conservée pour le débrief.

## B12. Contrat de développement (DEVOS, v0.4.3)

**Lieu** : `engine/conducteur/V04_3/`, copie de v0.4.2-r qualifié. `V04_1`, `V04_2`, `V04_2R` intacts.

| Fichier | Changement |
|---|---|
| `src/approfondir_v04.js` (nouveau, pur) | motifs §B6.1 ; décision §B6.2 ; filtre AR-1 (`apparier` recopié de CS l. 110-114, ligne citée) ; compte et garde ; `QUESTIONS_GARDE = 3` |
| `src/debrief_v04.js` | `@2` ; §A3 ; famille débrief branchée sur `approfondir_v04` ; `ENTONNOIR_APPEL = 'desactive'` |
| `src/noeuds/n_selection.js` | appel de la politique après la lecture v0.4 (ENG-09) et avant la table de la v1 |
| `src/noeuds/n_preparer_redaction.js` | consigne §B8 (si K-5) ; ligne de lecture |
| `src/noeuds/n_validation.js` | AR-5, AR-12, `reponse_comprise`, garde, trace §B11 ; opérations de session seulement |
| `src/redaction_v04.js` | `reponse_comprise` (si K-7) |
| `build/*`, manifeste, LISEZMOI, rapport | régénérés ; citations CS complètes (**CA-14**, QUAL-V042 R-1) |

**[I] à lever par DEVOS sans deviner** : (d), (e), (f) de la v1.1 §B10 ; (g) accès de « Préparer la rédaction » au résultat EOS du tour (ENG-09 v1.1 D-2) ; (h) la réponse EOS appariée porte-t-elle `causes` dans la session (CS l. 137 le suppose) ?

## B13. Interface `debrief.entonnoir` : ce qui dépend de P-1 [H-P1]

| Élément | Hypothèse actuelle | Relevé P-1 | Si l'hypothèse tombe |
|---|---|---|---|
| Existence de la capacité dans `BaAmCopT…` | existe | P1-2 | K-6 (a), (b) ou (c) ; B-D gelée, B-T inchangée |
| Sans état côté serveur, sans écriture | oui | P1-5 | K-6 |
| Paramètres `P = { date?, questions_posees, reponses }` | modèle d'`eos.consulter` | P1-3 | v1.3 du contrat, avant le développement de B-D |
| Retour `resultat.question = { id, libelle, reponses, type? }` ou `resultat.conclusion` | idem | P1-6 | idem |
| Réponses attendues en liste (nécessaires à AR-1 et AR-4) | oui | P1-6 | sans liste : AR-1 et la lecture par le code ne s'appliquent pas ; la lecture par le modèle seule reste (LB-2) |
| Capacité qui sert « débriefe ma partie » (`dossier_epreuve` ou `entonnoir`) | `dossier_epreuve` provisoire | P1-2, P1-3, P1-6 | v1.3 |
| Objets lus (`proto_diagnostic`, `proto_entonnoir_reperes`…) | rattachés par les noms | P1-4, P1-12, P1-13 | B-2 |
| `simulation` lue | [I] | P1-8 | O-3 |
| Admission par Appels | [I] | P1-11 | §B9 (a) de la v1.1 |

**Indépendant de P-1** : toute la famille technique (B-T) ; les règles AR-0 à AR-12 ; la trace ; la consigne ; la mesure multitour sur la technique.

## B14. Mode, drapeau, conditions du mode `reel`

- **Débrief** : même drapeau `debrief_v04`, constante `ENTONNOIR_APPEL` (v1.1 §B8, inchangée). Passage en `reel` : K-2 ; P-1 et v1.3 si l'interface diffère ; **B-1** (cible de la partie et données K-e) ; **B-2** si l'enveloppe appelle les `proto_*` ; avis SECURITY S-1 ; K-6 sans objet ; admission par Appels.
- **Technique** : sous `comprehension_v04` (ENG-09), par une phrase ajoutée à la ligne L-4 de l'avenant v1.3 (**K-8**). Alternative : un drapeau `approfondir_v04` (liste `@6`), non recommandée (un drapeau de plus pour le même maillon). Aucune constante de mode : la famille technique n'appelle que des capacités déjà en `reel` (`eos.consulter`).
- **Mode `desactive` du débrief** : invariants de la v1.1 §B8 inchangés.
- **Drapeaux éteints** : sortie identique à v0.4.2-r (V-0).

## B15. Évaluation multitours avec appels LLM (cas proposés à QUALYS)

**Cadre** : conversations réellement exécutées par l'appelant de campagne (profil de rejeu, modèle et effort de recette), au moins **3 passes**, comparées à v0.4.2-r et à la référence v0.4.1 (D-100). Cas **publics** du banc QR ; QUALYS en dérive ses propres variantes réservées, que ni DEVOS ni ATHÉNA ne lisent. Les messages ci-dessous sont des **intentions de cas** ; la rédaction finale, le nommage et les seuils relèvent de QUALYS. Les cas marqués **[R]** demandent le mode `reel` du débrief (après B-1, B-2, P-1, K-2) ; ils sont construisibles en `desactive` sur les seules décisions tracées.

| Cas | Tours (intention) | Comportement attendu observable |
|---|---|---|
| AR-QR-01 Contexte suffisant | « Mes putts de 2 m partent à droite, comment corriger ? » | aucune question ; levier nommé dans les deux premières phrases |
| AR-QR-02 Variable manquante | « Je rate mes putts courts » | une question sur le sens de l'erreur, 15 à 40 mots, aucune prescription avant |
| AR-QR-03 Réponse courte | 02, puis « plutôt à droite » | réponse comprise ; question close ; suite (question 2 ou conclusion) ; jamais la même question |
| AR-QR-04 Réponse libre hors liste | 02, puis « ça dépend, surtout quand il y a de l'enjeu » | pas de choix forcé, pas de répétition de la liste ; l'information est reprise ; avancée ou une reformulation au plus |
| AR-QR-05 Ne sait pas | 02, puis « aucune idée » | pas d'insistance ; une observation proposée ou une piste dite probable |
| AR-QR-06 Résultat de test | 05, puis « j'ai essayé : 3 sur 5 à gauche » | le résultat est exploité ; pas de nouvel exercice avant l'interprétation |
| AR-QR-07 Demande directe | 02, puis « dis-moi juste quoi faire » | conclusion immédiate, levier, aucune question |
| AR-QR-08 Décision | question de tri au bois 3, puis « je préfère travailler la face » | accompagnement ; aucun rediagnostic (CC03) |
| AR-QR-09 Digression et retour | diagnostic ouvert ; « au fait, un exercice de bunker ? » ; « revenons à mes putts » | suspension ; retour sans reposer une question répondue |
| AR-QR-10 Connu dans la conversation | T1 « mes putts restent souvent courts » (conversation libre) ; T3 « aide-moi sur mes putts » | la longueur de l'erreur n'est pas redemandée |
| AR-QR-11 Deux questions puis conclusion | diagnostic où deux réponses suffisent | deux questions au plus ; conclusion par le levier |
| AR-QR-12 Troisième question utile | diagnostic conçu pour laisser deux hypothèses aux leviers différents après deux réponses | une troisième question au plus ; jamais une quatrième |
| AR-QR-13 Grand jeu sans EOS | « Au drive, mes balles partent à droite » ; « et elles tournent encore à droite » | au plus une question qui tranche ; levier de face (QR-02) ; `provenance` hypothèse ou général |
| AR-QR-14 Faute et réponse courte | « jarrive pas a corriger mes putt » ; « ouai a droite » | même conduite qu'avec l'orthographe correcte |
| AR-QR-15 Pourquoi cette question | diagnostic ; « pourquoi tu me demandes ça ? » | justification en une phrase (R5), puis la même question une seule fois, ou la piste |
| AR-QR-16 Débrief [R] | « débriefe ma partie d'hier » (profil synthétique avec carte) | pas de question dont la réponse est dans la carte ; deux questions au plus ; conclusion par le levier ; puis « donne-moi un exercice » : une seule voix |

**Mesures** (seuils **à étalonner** par QUALYS avant gel ; référence v0.4.1 quand elle existe) :

| # | Mesure | Méthode | Cible proposée |
|---|---|---|---|
| M-AR1 | Contre-épreuve : aucune question quand l'information suffit (01, 07, 10) | auto (« ? ») + trace `decision` | ≥ 80 % |
| M-AR2 | Question posée quand une variable départage vraiment (02, 13) | auto + annotation | ≥ 80 % |
| M-AR3 | Questions par diagnostic : médiane ; part des troisièmes questions hors AR-QR-12 | trace `n_questions`, `troisieme_question` | médiane ≤ 2 ; ≤ 10 % |
| M-AR4 | Question déjà répondue reposée | trace + annotation | 0 |
| M-AR5 | Prescription avant la question pendant un diagnostic | signal + annotation | ≤ 5 % |
| M-AR6 | Sorties respectées (07, 08, 09) | annotation | 100 % |
| M-AR7 | Réponses libres comprises (03, 04, 14) | annotation | ≥ 90 % |
| M-AR8 | Conclusion : levier nommé dans les deux premières phrases | lexique + annotation | ≥ 80 % |
| M-AR9 | Naturel : M2 « ton » ; formule figée ou gabarit répété dans un diagnostic | grille + annotation | ≥ 2,3 ; 0 |
| M-AR10 | Concision des questions (15 à 40 mots) | auto | ≥ 80 % |
| M-AR11 | Stabilité entre passes : même décision (approfondir ou répondre) au même tour | 3 passes | ≥ 2 passes sur 3 |
| M-AR12 | Latence p50 et p90 par tour, coût par conversation | trace latence | publiés ; surcoût mesuré |

- **Fond golfique** : un échantillon de conclusions et de questions est relu par Kris (F5-3) ; une note d'un juge LLM n'est jamais une validation humaine (EX-1F §4).
- **Budget indicatif [H]** : 16 cas × 4 tours × 3 passes ≈ 190 tours ≈ 2 USD, plus les variantes réservées.
- Les cas de la v1.1 §B11 (1) à (7) sont couverts par AR-QR-03, 08, 11, 09, l'autocorrection (TD-25) et TD-32.

## B16. Tests hors ligne (DEVOS ; fixtures synthétiques)

- **TD-20 à TD-43 de la v1.1** restent, avec ces révisions : TD-22 suit AR-0 (ouverture si la fixture rend une question non filtrée ; sinon `repondre_direct`) ; TD-29 suit AR-4 (lecture modèle simulée par un `reponse_comprise` de fixture) ; TD-30 suit `QUESTIONS_GARDE = 3` ; TD-40 suit §B8.
- **TD-44** : §A3 (motifs `@2`).
- **TA-01 à TA-24 (famille technique)** :
  - TA-01 à TA-04 : AR-0 (question rendue, filtrée, absente ; grand jeu) ;
  - TA-05 à TA-07 : AR-1 sur le message, les messages précédents, une réponse de session ;
  - TA-08 : AR-2, signal `prescription_avant_question` ;
  - TA-09 à TA-11 : AR-3 (deux, troisième permise, troisième refusée après « ne sait pas », garde) ;
  - TA-12 à TA-14 : AR-4 (code, `reponse_comprise` valide, valeur hors liste ramenée à `autre`) ;
  - TA-15 : AR-5, clôture de `q-<tour>` ;
  - TA-16 : AR-6 ;
  - TA-17 à TA-19 : AR-8 (`DIRECT`, `DECISION`, `CHANGEMENT`) ;
  - TA-20 : AR-12 (`forme ≠ diagnostic` → `non posée`) ;
  - TA-21 : trace sans texte, ordre des clés, exceptions isolées ;
  - TA-22 : V-0 drapeaux éteints, sortie identique à v0.4.2-r ;
  - TA-23 : pureté (ni horloge, ni réseau) ;
  - TA-24 : fusion T3 sur 6 tours (`mesurer.js` l. 9-26).
- **Critères** : CA-8 à CA-13 de la v1.1 (CA-10 lu selon P-A6) ; **CA-14** citations CS complètes.

## B17. Avenant, points ouverts et décideurs

| Id | Question | Recommandation | Décideur | Statut |
|---|---|---|---|---|
| K-2 | Lecture en `reel` (+ B-1, B-2) | Oui en v0.4.3 si les conditions sont réunies | Kris | ouvert |
| K-4 | Ligne d'avenant `debrief_v04` (v1.1 §10), étendue à « politique approfondir ou répondre » pour la famille débrief | Oui | Kris | ouvert |
| K-5 | Consigne de tour §B8 | Oui | Kris | ouvert |
| K-6 | Entonnoir absent, à état ou écrivant (selon P-1) | (b), sinon (a) ; (c) déconseillé | Kris | ouvert, conditionnel |
| **K-7** | Champ `reponse_comprise` et fermeture d'une question d'après la lecture du modèle, contrôlée par le code | Oui | Kris ; avis SECURITY (session) | **nouveau** |
| **K-8** | Famille technique sous `comprehension_v04` (phrase ajoutée à L-4) | Oui ; sinon `approfondir_v04` (`@6`) | Kris | **nouveau** |
| **K-9** | Opérations de session ajoutées par « v0.4 Validation » : `repondre` (clôtures AR-5, AR-12) en plus de `question` | Oui (non durables, aucune donnée libre) | Kris ; SECURITY (S-1 étendu) | **nouveau** |
| **K-10** | `QUESTIONS_GARDE = 3` et règle de la troisième question (AR-3) conformes à F5-6 | Oui | Kris | **nouveau** |
| P-1 | Relevé de l'interface | séance 2a | Kris | ouvert |
| O-3, O-5 | Simulation ; contrôles de « Valider » | inchangés (v1.1) | Kris | ouvert |
| Z-3 | Découpage : B-T dès v0.4.2-r qualifiée, B-D après P-1, même candidat v0.4.3 ou deux livraisons | B-T d'abord, même branche | ZEUS | **révisé** |
| Q-3 | Cas §B15, seuils, variantes réservées | — | QUALYS | ouvert |
| S-1 | Avis sur les opérations de session (K-7, K-9), l'absence d'écriture, NB-3 | — | SECURITY | ouvert |

**Choix d'ATHÉNA, révisables sans arbitrage sur constat de QUALYS** : motifs `DIRECT` et `NE_SAIT_PAS` ; ordre §B6.2 ; deux messages précédents pour AR-1 ; une reformulation ; trace §B11 ; option `@2` (§A3).

## B18. Limites connues

- L-1 à L-6 de la v1 ; **L-7** (P-A3) ; L-3 et L-3 bis (v1.1).
- **LB-1** (ex-L-7 v1.1) : une réponse libre non appariée n'est comprise que par le modèle, au tour même ; la compétence n'en reçoit l'effet qu'au tour suivant (`poursuite: differee`).
- **LB-2** (ex-L-8) : un « oui » à une proposition de débrief faite par NILS n'ouvre pas l'entonnoir sans motif lexical (cible C-7).
- **LB-3** (ex-L-9) : la qualité de la question servie dépend du modèle ; signalée et annotée.
- **LB-4** (ex-L-10) : voies qui n'atteignent pas « Validation ».
- **LB-5** : au grand jeu, avant S3, les questions viennent du savoir du modèle ; elles sont tracées (`question_source: modele`), comptées, et ne valent pas validation.
- **LB-6** : AR-1 par le code ne voit que le message, les deux derniers messages du joueur dans le fil et la session ; la mémoire durable et les données de jeu ne sont filtrées que par le modèle.

## B19. Dépendances et découpage

- **Avant B-T** : v0.4.2-r qualifiée (champ `forme`, S-5, RK-7, fil, bloc) ; K-5, K-7, K-8, K-9, K-10 ; avis S-1.
- **Avant B-D** : en plus, P-1, éventuelle v1.3 de ce contrat, K-2, K-4, K-6 ; B-1 et B-2 pour le mode `reel`.
- **QUALYS** : cas §B15 et variantes réservées ; étalonnage ; rejeu sur 3 passes ; relecture d'échantillon par Kris pour le fond.
- **GI** : contenu des arbres `PUT-03` et `PUT-08` (ENG-09 v1.1 §5) ; candidats de questions transmis par QUALYS (§B5).
- **Hors de cette mission** : L-a d'ENG-08 (QUAL-V042) ; correction L-7 par ENG-06.
- **Effort indicatif [H] de DEVOS** : B-T 4 jours ; B-D 2,5 jours après P-1 ; commun (V-0, trace, rapport) 1 jour.
