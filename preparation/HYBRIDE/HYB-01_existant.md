# HYB-01 : l'existant hybride ENGINE/JEV et la carte des mécanismes de décision

- **Version** v1, 03/12/2026. **Auteur** ATHÉNA. **Mandant** ZEUS (D-216). **Statut** : proposé. Aucun contrat modifié, aucun code, aucune exécution. Complète `CONVERGENCE_V2\V2_JEV_position.md` (« V2-JEV ») et le corrige au §1.3.
- **Notation** : [V] vérifié par moi dans le fichier ; [D] déclaré par un document, à sa date ; [H] hypothèse ; [I] inconnu. `S\` = `G:\Mon Drive\NILS SHARED\`.
- **Non lu** : `C:\NILS\depot_cartes\graphrag\` (`kg_intention` : seconde passe), corpus, attendus, ATLAS-E02, dossier restreint.

## 0. En bref

1. L'hybride existe en **pièces non reliées** : contrats JEV, décodeur, contrat d'intégration JEV vers CORE, emplacement dans ENGINE. **Aucun consommateur** : aujourd'hui, avec ou sans JEV, le conducteur fait la même chose [D CORE 26 et 27/11 ; V `aiguillage.js` l. 8].
2. La référence JEV à mesurer est **FLASH et FOCUS** (`ff-v0-2026-11-26`), pas q1.7 c7 [D CORE et JEV 27/11] ; à confirmer (arbitrage 1).
3. JEV peut porter la **lecture du message**. Il ne porte ni le relevé de situation, ni le fond golfique. E0-D2 reste utile.
4. Quatre vocabulaires d'« intention » au moins coexistent. N'en créer aucun autre.

## 1. Ce qui a été construit pour l'hybride

### 1.1 Documents, contrats, code

| Pièce | Contenu | Statut |
|---|---|---|
| JEV q1.6 en production (`jev-1.14.0`, orchestrateur, délai 2,5 s) | lecture du message, une fois par tour | fonctionne [D] ; libellé q1.5 [D note Y06] |
| `S\00_CONTRATS_COMMUNS\ARCHITECTURE_MODULAIRE_NILS_v1_1` | « le LLM comprend, le code borne » ; une seule lecture JEV par message ; ni appel de planification ni boucle | documenté seulement ; périmé pour ce qui repose sur q1.7 |
| `S\04_JEV\PREPARATION_CONVERGENCE_JEV_CORE_E2` et réponses CORE (26, 27/11) | **contrat d'intégration cible** : lecture facultative ; FLASH à chaque tour, un FOCUS au plus choisi par CORE ; « non net » = absent ; aucune cible, valeur ni écriture par JEV ; journal `nils_orch_tours.lecture` ; deux signaux concordants en mémoire | documenté seulement |
| FLASH et trois FOCUS (Conversation, Information, Intention), décodeur `valeurSure` | `fil`, `repond_a`, `decision`, `demande_directe`, demandes multiples ; correction, déclaration, invalidation ; objectif, report, préférence, refus et sa portée | construit non branché [D] |
| q1.7 c7 (`contrat_qualif_q1_7_c7.json`, `c7-dev-2026-11-25`) | contrat unique riche (§1.3) | périmé : archivé, non qualifié [D 27/11] ; contredit par QR-J2 du 30/11 [D V2-JEV §5] ; empreinte non recalculée |
| `S\08_CONVERGENCE\R4_AIG_CONTRAT_COMMUN\..._v2_CONSOLIDE` | A-0 (code) contre A-0 + signal JEV, mêmes cas (§11.5) ; registre §8 ; `traces.aiguillage` §9 ; compréhension mutualisée §10 ; attendus hors JEV pour la seconde annotation | contrat gelé ; aucune qualification exécutée [D EX-1C] |
| ENGINE `V04_2R\src\aiguillage.js` | accepte un signal `{contrat, version, qualifie, champs}` ; liste des versions acceptées **vide** ; le signal n'ajoute que des indices tracés | construit non branché [V] |
| C5 avenant v1.3 (CORE, 28/11), garde R-C1 et règle des deux signaux | JEV ou marqueur lexical abaisse le plafond d'écriture | documenté ; câblage [I] |

**Écart d'interface** [V, D] : la forme proposée côté JEV (`{statut, flash, focus, model, revision}`) n'est pas celle qu'ENGINE lit. Un adaptateur et le choix du champ sont à écrire au contrat avant tout code (CORE, JEV). ENGINE n'a pas d'orchestrateur : qui appelle JEV y est à définir.

### 1.2 Bancs et mesures

| Mesure | Résultat [D] | Portée |
|---|---|---|
| Mini-vérification FLASH/FOCUS (exéc. 246644, 26/11, 80 cas, un passage) | 124/147 justes, 15 non nets, 8 faux ; FLASH 88 %, Conversation 77 %, Information 82 %, Intention 96 % ; corrections 9/9, refus 8/8, demande directe 10/13 ; p50 309 ms, p95 493 ms ; 0,0068 USD | à vérifier : petit, attendus écrits par JEV ; pas une qualification |
| Latence q1.6 et c5 en laboratoire (25/11) | p50 environ 2,1 s ; 24 à 30 % au-delà de 2,5 s | ne vaut pas pour FLASH, ni pour la production |
| JEV-C5-M3 (28/11) | 217 lectures, 0 fausse autorisation sur 106 ; « conditionnel » [D EX-1C] | mémoire, pas diagnostic |
| Recette A/B/C, dialogues D1 à D8, banc P0 à lectures injectées (0 USD) | P0 accepté par CORE ; D1/D4 différés par Kris | P0 : construction [I] ; A/B/C : documenté seulement |
| ENGINE : rejeu hors ligne, `banc_aig.js`, `harnais_r4.js` ; harnais multitours (`eng/v043`, L2) | présents [V pour les modules de `main`] ; L2 accepté, à rejouer [D] | réutilisables |

### 1.3 Corrections à V2-JEV (lecture L-1)

- Version à mesurer : FLASH et FOCUS, et non c7.
- « Contexte lu : le message seul » ne vaut pas pour c7, qui reçoit `echanges_precedents`, `en_cours`, `question_en_attente`, `options_en_attente`, `derniere_reponse_type` [V]. Pour FLASH/FOCUS, CORE s'est engagé à fournir `question_en_attente` [D 26/11] ; reste du contexte [I].
- « Rien sur l'information manquante ni les hypothèses » : c7 a `demande_directe` (faux s'il manque une information indispensable, sans dire laquelle), `hypothese_nils` (confirmée, rejetée, ouverte), `correction = desaccord`, `bascule`, `besoin_principal` et 15 besoins [V]. FLASH/FOCUS gardent demande directe, correction et refus [D] ; `hypothese_nils` et besoins n'y sont pas établis [I] (les besoins et registres sont sortis du périmètre JEV [D 26/11]).

## 2. Carte des mécanismes de compréhension, diagnostic, intention et décision

| Fonction | JEV | ENGINE | EOS et chaîne Conseil | Doublon ou risque |
|---|---|---|---|---|
| Intention | `intention`, `porte`, `parcours` (q1.6) ; FLASH | listes lexicales de la sélection [V] ; `intentionDe` (10 valeurs, déduites des appels) [V] ; relevé `eos.attente` (projeté) | `kg_consulter(intention)` : raconter, comprendre, sentrainer, chiffres, autre [V SQL v3.1] ; **`kg_intention` : « Jev vers `kg_intention` », mesurée à blanc, non câblée** [D graphrag 23] ; en v1, intention déduite de l'action du Conseil [D] ; absente d'EOS Recette [V PG-A1] ; `kg_intention_journal` dit déployé [D fiche GI vers CORE] | **doublon principal** : cinq voies. Vocabulaire du graphe = cible ; table de correspondance à écrire après la seconde passe |
| Réponse, suite ou rupture | `fil`, `repond_a` | tolérance et réponse courte (étape 2), marques `diag` (v0.4.3) | Haiku désigne la réponse attendue [D ablation] ; règle « réponse seulement si prévue » [D graphrag 12] | le « fil » JEV seul ne suffit pas (13 messages) [D] : signal et appariement, un seul arbitre : le code |
| Secteur, symptôme | `secteur`, `theme` | table des symptômes recopiée [V] | symptôme = code de fiche [D graphrag 23] ; Haiku désigne la fiche | trois détections |
| Information manquante (F01) | `demande_directe` | `manque` (relevé, projeté) ; module L1 (refusé) ; RK-9 | une question du graphe, deux au plus [D graphrag 12] ; question de fiche | quatre sources de questions : une seule parle par tour, répétition interdite |
| Assemblage et piste (F02, F03) | réaction du joueur seulement | `piste`, `ensemble` (projetés) ; AR-7, AR-9 | causes « possible » ou « renforcée » ; état `kg` d'un tour au suivant | non couvert en pratique ; ne pas faire deux porteurs de la piste : le relevé juge, le graphe propose |
| Exercice ou non | `decision`, `refus_portee` | RK-9, A-2 | le graphe se tait, explique ou propose selon l'intention [D graphrag 07] | exigence D-214 : critère d'acceptation |
| Aiguillage de compétence | indices | code (A-0), complément demandé par le modèle (une capacité) | « Décider » de la chaîne Conseil | autorité : le code (CORE) |
| Mémoire, oubli | `invalidation`, `correction`, `objectif` | `oubli_session`, propositions | sans objet | deux signaux, jamais JEV seul |
| Savoir golfique | aucun | savoir du modèle, tracé | `kg_consulter` : **diagnostic structuré**, SQL sans modèle [V socle] ; `match_coach_chunks_hybrid` : **recherche documentaire** d'extraits vidéo après un vecteur OpenAI [D ablation EOS] ; absente du conducteur ENGINE | deux fonctions distinctes, aucune n'est un décideur d'intention |

**Appels de modèle redondants**
- Chaîne historique [D architecture v1.1 ; ablation] : JEV, puis Compréhension Haiku sur certaines routes, seconde lecture JEV (entonnoir), Observateur Haiku « pour une lecture que Jev fait déjà » ; dans le Conseil : compréhension Haiku, vérification Haiku, rédaction, relecture. État actuel en production [I].
- ENGINE [V candidat v0.4.2-r pour le modèle] : compréhension par code, une rédaction (`gpt-6.2-sol`), un complément éventuel ; appel éventuel du nœud « C5 ombre » non examiné [I]. Ajouter JEV = un FLASH, plus un FOCUS au plus (indicateur : 25 % des tours).
- **À interdire** : brancher la chaîne Conseil entière derrière ENGINE (compréhension, vérification et rédaction en double, deux voix) ; un modèle de compréhension de plus ; calculer `kg_intention` par un appel distinct de la lecture JEV [I sur sa nature]. Voie à viser : `eos.consulter` vers `kg_consulter`, sans les modèles du Conseil [H].

## 3. Effet sur les travaux en attente

| Travail | Suspendre | Réutiliser | Confier à JEV (après mesure) |
|---|---|---|---|
| F01 | nouvelles règles de questions ; correction de L1 | `manque` du relevé ; question du graphe ; garanties : trois au plus (non absolu, D-148), jamais la même | `demande_directe`, indice seulement |
| F02 | toute représentation concurrente | `etabli`, `ensemble` | rien |
| F03 | règles lexicales de changement de piste | `piste` du relevé ; AR-7, AR-9 ; état « possible, renforcée » | signal de désaccord, refus, report, objectif modifié ; ENGINE révise |
| E0-D2 (non construit : aucun `releve_v04` trouvé dans `engine` ni les `.js` des arbres [V]) | rien | contrat §D avec AJ-1 à AJ-3 de V2-JEV : aucun champ d'intention de message, secteur, émotion, portée ou fil ; aucun appel JEV dans le candidat. **Peut partir** [H] | sans objet |
| Étape 2 (`eng/v042r-e2`, non qualifiée [D]) | extension des listes lexicales (demande, rupture) | tolérance, réponse courte, fil technique, S-5, A-1, A-2, A-7, provenance | à terme, la lecture que ces listes approchent, si CJ-1 et CJ-2 l'établissent ; le code reste le repli |
| v0.4.3 | ancienne cible (D-148) ; L1, L7 à L9 | L2 (harnais multitours) ; L3 à L6 comme points d'intégration | rien |
| EOS | tour C (abandonné) | A-1 à A-3, anti-recopie, `kg_consulter` en recette via le GraphRAG | alimenter l'intention du graphe |

R-6, E0-H2 et E0-H4 avaient été suspendus par le refus d'« Appels » (D-157). Un contenu EOS (fiches) a depuis été rendu au tour B [V MES-TOUR-B] ; la voie durable pour le candidat A est à vérifier, nos workflows étant inactifs [D ETAT].

## 4. Mesurer l'intelligence combinée avant le gel de la version A

Reprendre V2-JEV §3 (cas J1 à J3 et E, configurations, critères CJ-1 à CJ-5, seuil [H] de 15 points, fausses demandes à 20 % au plus), sans banc nouveau, avec ces mises à jour.

| Pas | Contenu | Banc réutilisé | Coût [H] |
|---|---|---|---|
| P0 | lectures injectées : juste, fausse et confiante, non nette, absente, JEV indisponible ; aucune demande perdue, rien d'écrit. Cas publics CV-03 et CV-18 compris | spécification JEV-E2-0, rejeu hors ligne ENGINE | 0 |
| S0, S1 | code seul ; ENGINE avec relevé | sélection et `construireTrace` ; campagne `CAMP-CONV-*`, harnais multitours | 0 ; 1,6 à 3,5 USD (`ENV-BENCH`) |
| S2 | JEV seul : FLASH, FOCUS choisi par une règle écrite avant ; mêmes messages et contexte, écarts publiés ; 3 tirages | cas J1 à J3 de QUALYS | environ 0,03 USD, plafond 0,10 |
| S3 | combinaison calculée hors ligne (union ; accord) | sorties figées | 0 |
| X0, X1 | sans puis avec graphe, mêmes messages | méthode graphrag 24 (graphe actif contre coupé) et trois messages raconter, comprendre, s'entraîner (graphrag 07) | 0,5 à 1,1 USD |
| K (seconde passe) | `kg_intention` sur les lectures de S2, contre l'attendu | selon le dossier de passation et l'avis SECURITY | [I] |

**Publier en plus** : appels de modèle par tour ; latence ajoutée ; part « non nette » ; part des tours où JEV n'apporte rien que S1 n'ait déjà (redondance) ; exercice proposé sans demande ni diagnostic (D-214). Les 80 cas de JEV ne servent qu'en non-régression, sous mandat. Cette mesure n'est pas la qualification AIG du contrat commun, qui reste requise avant toute version JEV acceptée dans ENGINE.

## 5. Ce qui manque, autorisations, autorité

| Manque | État | Autorité |
|---|---|---|
| **K-J1** : appels JEV chez TypeSafe, recette, synthétique, 0,10 USD ; à mettre dans le GO de chantier groupé, après avis SECURITY | ouvert | Kris |
| **K-J2** : si JEV reste non exécutable à A5, geler sans lui ou attendre | ouvert, conditionnel (arbitrage 3) | Kris |
| **L-1** : contrat c7 lu ; **reste (L-1 bis)** les quatre contrats FLASH/FOCUS et le décodeur, dans `S\04_JEV\JEV_etape1_ff_v0\`, hors lecture permanente ; ni cas, ni attendus, ni résultats | à mandater | ZEUS ; Kris si l'outil l'exige |
| L-2 : `10_INTENTION_etude_v2.md` (peut porter des messages réels) | seconde passe | SECURITY, ZEUS |
| Moyen d'appel : `jev-1.14.0` épinglé, arrêt sur modèle inconnu (incident du 26/11 [D]) ; solde fournisseur (environ 1,5 USD sur 5 au 26/11 [D]) ; accès actuel [I] | à constater par un premier appel | HÉPHAÏSTOS, SECURITY |
| Adaptateur, appelant de JEV dans ENGINE, consommateur, journal de lecture | non construits ; contrat court avant code | forme et consommation : **CORE** ; champs, seuils, décodeur : **JEV** (développements autonomes clos [D 26/11]) |
| Cas et attendus ; seconde annotation hors JEV | à écrire (J1 à J3) | QUALYS ; contrat commun §12 |
| Activation, liste des versions acceptées, production | fermé | Kris, après qualification |

Qui tient aujourd'hui les rôles CORE et JEV pour un avis neuf (session historique ou NILS FACTORY) n'est pas établi par ce que j'ai lu [I] : à désigner par ZEUS.

## 6. Arbitrages produit pour Kris (tous **ouverts**)

| N° | Question | Recommandation |
|---|---|---|
| 1 | La référence JEV de la convergence est-elle FLASH et FOCUS `ff-v0-2026-11-26`, q1.7 restant archivé et q1.6 inchangé en production ? | oui (décision du 27/11 rapportée par CORE, à confirmer face à QR-J2) |
| 2 | Retenir la répartition : JEV lit le message (signal facultatif) ; le code autorise et arbitre ; ENGINE juge la situation et rédige d'une seule voix ; le graphe apporte le savoir ; aucun autre modèle de compréhension ; listes lexicales gelées ? | oui, comme cible à éprouver ; l'entrée de JEV dans la version A dépend de la mesure |
| 3 | La version A attend-elle la mesure combinée ? | oui : rapport rendu ou impossibilité nommée ; si JEV reste inexécutable à A5, geler sans lui, emplacement conservé, évaluation reportée et dite |

## Écarts d'exécution de cette mission (ATHÉNA)

- **G:, hors mandat** : `S\04_JEV\JEV_etape1_ff_v0\JEV_ETAPE1_RAPPORT_v1.md` (sous-dossier) a été ouvert, et les noms de ce dossier listés. Aucun secret ni donnée de joueur vu. **Aucun constat de ce document n'en dépend** : FLASH/FOCUS est décrit d'après les fichiers de premier niveau et `S\01_CORE`.
- **Recherches de contenu depuis la racine du dépôt** (avec filtre de fichiers), et sur `.worktrees` : contraires à la doctrine §2. Les résultats affichés ne montrent aucun fichier réservé.
- Une recherche en mode comptage sur `S\01_CORE` a porté aussi sur des fichiers de conversations ; aucun n'a été ouvert.
- G: : contrôle des configurations conforme avant lecture (racine et six dossiers : rien). Aucun refus d'outil.
