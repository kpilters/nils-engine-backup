# HYB-PAT : inventaire du patrimoine JEV hybride avant K-J1

- **Version** v1, 03/12/2026. **Auteur** ATHÉNA. **Mandant** ZEUS (D-258, D-267). **Statut** : proposé. Inventaire ciblé, pas un audit. Aucun code, aucune exécution, aucun contrat modifié ; `HYB-03` v2 et `QUAL-J_cas.md` v2 restent gelés.
- **Notation** : [V] lu par moi sur la pièce ; [V ant.] lu par ATHÉNA dans une mission antérieure (pièce citée) ; [D] déclaré par la pièce à sa date ; [I] inféré, non éprouvé ; [H] proposition.
- **Chemins** : `S\` = `G:\Mon Drive\NILS SHARED\` ; `J\` = `S\04_JEV\` ; `N\` = `C:\NILS\nils-engine\` ; `P\` = `N\docs\reference\patrimoine\integration_mnemo_e1\v2\`.

## 0. Réponse courte

**Non, l'ensemble du patrimoine historique n'est pas récupéré.** Sont récupérés : les contrats FLASH et FOCUS et le décodeur, le contrat commun R4/AIG v2, le cadre d'intégration JEV vers CORE, le dossier post-R3, la mini-vérification FLASH/FOCUS, des notes d'incident, de latence et de coordination, et les modules ENGINE. **Manquent** : les rapports des campagnes q1.x, le rapport d'étape 1 et les scripts FLASH/FOCUS, les travaux C5 et E2-0 détaillés, le contrat q1.6 de production, et le code qui construit la requête.

Trois faits nouveaux par rapport à `HYB-01` et `HYB-03` :

| N° | Fait | Portée |
|---|---|---|
| N-1 | Adresse et enveloppe de l'appel écrites : `POST https://api.typesafe.ai/v1/systemone`, corps `{model, state, questions}` ; réponse portant `answers` et `model` [D `J\DIAGNOSTIC_JEV_disponibilite_modele_2026-11-26.md` F2 ; `J\DIAGNOSTIC_CORE_comportement_si_JEV_indisponible_2026-11-26.md` ; `J\SONDES_JEV_modele_2026-11-26.md`] | réponse partielle à P-3 et à la réserve J-b. Le contenu de `state` et de `questions` reste inconnu |
| N-2 | La mini-vérification a mesuré un FLASH **réduit** (`fil` et 5 ajouts). Le socle (`theme`, `secteur`, `intention`, `parcours`, `porte`, `portee`, `emotion`, `radar`) n'y était pas [D `J\RESULTATS_MINI_VERIF_ETAPE1_2026-11-26.md` §1] ; le contrat FLASH le déclare « socle de production » [V `contrat_flash.json`, `note`] | les lignes K4 à K9 de la table reposent surtout sur ce socle, **sans mesure lue sous sa forme `ff-v0`** |
| N-3 | Coût d'un tirage probablement sous-estimé (§9.4) | plafond inchangé, marge plus faible |

## 1. Architecture hybride déjà conçue

| Lu (pièce, chemin) | Ce qu'elle établit |
|---|---|
| `J\PREPARATION_CONVERGENCE_JEV_CORE_E2_2026-11-27.md` [V] | contrat d'intégration cible : lecture facultative ; CORE garde la main ; FLASH à chaque tour, un FOCUS au plus choisi par CORE (recours 25 %, indicateur) ; « non net » = absent ; aucune cible ni valeur par JEV ; un des deux signaux concordants en mémoire ; lecture décodée à journaliser ; protocole A/B/C et P0 |
| `J\REPONSE_CORE_JEV_etape0_...` et `..._bloquants_contrat_relation_v2_2026-11-26.md` ; `P\E2_0\REPONSE_CORE_JEV_E2-0_...md` [V] | entrée facultative `lecture` ; `question_en_attente` promise ; A et B équivalents faute de consommateur ; journal `nils_orch_tours.lecture`. La forme de relation à listes (26/11) n'est pas celle de `ff-v0` [I] |
| `P\E2_2\ARBITRAGE_POST_R3\DOSSIER_...` (l. 1-200, 300-344) et `ADDENDUM_...` (l. 60-139) [V] | couches : le code contrôle, la compréhension est ailleurs ; aiguillage A-0 (code), A-1 (signal JEV existant), A-2 (JEV avec contexte), A-3 à A-5 ; plan d'ablation à une seule couche changée, dont « avec contre sans signal JEV » |
| `J\DIAGNOSTIC_CORE_comportement_si_JEV_indisponible_...` [V] | **hybride réellement en service** : q1.6 devant l'orchestrateur, mode `decide`, délai 2,5 s sans reprise, repli sur Haiku [D, chemins relus par CORE, non rejoués] |
| `S\00_CONTRATS_COMMUNS\ARCHITECTURE_MODULAIRE_NILS_v1_1_...` et `ARCHITECTURE_conversation_commune_v1_...` [V, passages JEV seuls] | « le LLM comprend, le code borne », une lecture JEV par message ; cascade de 74 sorties à l'orchestrateur ; périmé pour q1.7 |
| `N\preparation\HYBRIDE\HYB-01`, `HYB-02`, `HYB-03` v2, `NOTE_CORE_consolidation.md` (§4 à §7), `CONVERGENCE_V2\V2_JEV_position.md` [V] | état d'assemblage (pièces non reliées), `kg_intention` à blanc, chemin S2, S3, G1, G2, répartition arrêtée par Kris |
| `S\02_GOLF_INTELLIGENCE\P4Q\transition\*` et `S\10_TRAJECTOIRE\T0_CADRAGE\T0_INVENTAIRE_EXISTANT_v1.md` [V, lignes JEV par recherche] | JEV traité en facultatif ; signal par tour observé en production (q1.5/q1.6) |

- **Cité seulement** : proposition « hybride FLASH/FOCUS » et diagnostic c8 ; relevé des consommateurs des champs de production ; arbitrages fondateur FLASH/FOCUS du 25/11.
- **Non lu** : ces pièces sont dans des sous-dossiers de `J\` hors autorisation, ou d'emplacement non établi par une pièce lue. Code de l'orchestrateur : production, exclu.

## 2. Travaux R4 et AIG

| Lu | Ce qu'elle établit |
|---|---|
| `S\08_CONVERGENCE\R4_AIG_CONTRAT_COMMUN\CONTRAT_COMMUN_..._v2_CONSOLIDE.md`, **en entier** [V] | formats multitours, vocabulaires, intention non exécutable, simulateur, registre §8, `traces.aiguillage` §9, mutualisation §10, seuils §11 (AIG : ensemble exact 90 %, rappel 95 %, sans mobilisation inutile 95 %, clarifications inutiles 5 % au plus), évaluation de JEV §11.5, indépendance §12 |
| `N\preparation\F01-R\extraits\EX-1C_JEV_R4_AIG.md` [V] | au 29/11 : aucune qualification R4 ni AIG exécutée ; corpus de développement existants et exposés ; aucun corpus scellé ; simulateur à qualifier ; preuve du gel et GO du corpus de développement non tracés |
| `N\engine\conducteur\V04_2R\src\harnais_r4.js`, `banc_aig.js`, `simulateur_core.js` (en-têtes) [V] | outils hors ligne présents (§7) |

- Le motif signalé en AL-5 d'`EX-1C` ne correspond à aucun secret : recherche de motifs de secret sans résultat, contrat lu en entier [V]. Empreinte non recalculée.
- **Cité seulement** : cadrages R4 et AIG v1, avis et contresignature JEV, vocabulaires confirmés, grilles et couverture de développement.
- **Non lu** : sous-dossiers de `J\` ; corpus de développement (exposés, hors mandat) ; table des paramètres canoniques (R-1), non trouvée.

## 3. Contrats, vocabulaires, mécanismes de décision

| Objet | Récupéré |
|---|---|
| Quatre contrats `ff-v0-2026-11-26` | [V ant. `HYB-03` §1] ; `contrat_flash.json` relu [V] : 14 champs avec consignes et critères. Les consignes **citent des messages d'exemple** |
| Décodeur `qualif_flash_focus.mjs` | [V ant. `HYB-03` §1 bis] : seuils, « non net », gardes, `valeurSure` |
| Contrat d'appel | enveloppe seule (N-1) |
| Contrats q1.x | q1.6 : production, document de projet absent de `S\` ; c6, c7 : empreintes [D `N\docs\reference\REPONSES_CORE_JEV_2026-11-30.md`] ; c7 [V ant. `HYB-01`] ; **q1.7 périmé** |
| C5 (qualification mémorielle) | règles R-C1 à R-C8, deux signaux [V `P\E2_2\ESSAIS_PREPARES_28-11\C5_AVENANT_v1_3_...`, `P\E2_1\04_E2-1_C5_JEV_...`] ; contrat `c5-v1`, schéma, émetteur, validateur : cités avec empreintes, non lus |
| Vocabulaires d'intention | FLASH `intention` (7) et `porte` (9) ; trace ENGINE (10, contrat §9, identique à `aiguillage.js` [V]) ; R4 §5.1 (compréhension mémorielle) ; `kg_consulter` (5). Aucun à créer |
| Domaines, compétences | 13 domaines (§9) ; registre §8 seul faisant foi |
| Décision | code et CORE arbitrent ; JEV indice ; table `HYB-03` §2 avec T1 à T8, règle de FOCUS : **adoptées pour la mesure**, non ratifiées par JEV ni CORE ; signal ENGINE : liste des versions acceptées vide [V `aiguillage.js`] |

## 4. Campagnes précédentes et conclusions

Toutes les conclusions sont [D]. Aucun cas n'est repris ici.

| Campagne | Conclusion | Source lue | Rapport complet |
|---|---|---|---|
| Banc historique q1 et portes | chiffres anciens déclarés non confirmables ; 264 questions non rejouées | `J\NILS_JEV_q17_c6_note_CORE_Maat_timeout_et_decomptes_v1_0.md` [V] | non lu |
| q1.7 c3, c4 | c4 : échec réel ; défaut structurel du champ `declaration` (un souhait lu comme fait) | `J\NILS_JEV_q17_note_coordination_Y06_v1_0.md` [V] ; `P\...\DOSSIER_...` §3 B | non lus (sous-dossiers) |
| q1.7 c5, c6 | latence de laboratoire p50 environ 2,1 s, 24 à 30 % au-delà de 2,5 s (q1.6 compris) ; c6 : défaut sur besoins multiples | note c6 ; `J\JEV_accuse_reception_arbitrage_c7_CORE_2026-11-25.md` [V] | non lus |
| q1.7 c7 | non qualifié (registre 72 % pour 85 %) ; archivé | `REPONSES_CORE_JEV_2026-11-30.md` [V] | non lu |
| Incident modèle 26/11 | `Unknown model` (75 refus sur 80, puis 80) ; deux sondes réussies 12 min après ; cause non tranchée | `J\DIAGNOSTIC_*`, `J\SONDES_*` [V] | complet |
| Mini-vérification FLASH/FOCUS, exéc. 246644 | 124 justes, 15 non nets, 8 faux sur 147 ; 0 violation d'invariant ; « qualifiable pour la recette A/B/C », pas pour la production | `J\RESULTATS_MINI_VERIF_...`, `J\ARBITRAGE_JEV_vers_CORE_T4_...` [V] | rapport d'étape 1 : non autorisé |
| JEV-E2-0 | spécification et 45 scénarios à lectures injectées, 0 USD ; P0 accepté par CORE | préparation E2, réponse CORE, E2-1 [V] | non lu |
| C5 M1, M2, M3 | M3 : 217 appels, 0 fausse autorisation sur 106, verdict conditionnel ; défaut principal côté émetteur de banc | `J\ETAT_JEV_lotB.md`, avenant C5 v1.3, P4 conducteur [V partiel] ; `EX-1C` §5.1 | non lu ici |
| R3 v1.1 | **NON CONFORME, mais ne mesure pas JEV** (prototype C5 en code) | dossier post-R3 §1 [V] ; `EX-1C` §5.2 | résultats et notation : réservés, non lus |
| R4, AIG, recette A/B/C, pilote D1/D4 | **jamais exécutés** (différés) | `EX-1C` ; arbitrage T4 ; réponse CORE | sans objet |

## 5. Capacités déjà démontrées

« Démontrée » veut dire : mesurée par JEV, sur petit effectif, attendus préparés par JEV. Rien n'est qualifié en production pour `ff-v0`.

| Capacité | Mesure [D] |
|---|---|
| Réponses valides, modèle constant, latence | 80/80 ; p50 309 ms, p95 493 ms (n8n) ; 0,0068 USD |
| Gardes (aucune écriture, aucun fait officiel), `valeurSure` | 0 violation sur 80 ; corrections de code et 18 tests déterministes |
| FOCUS Intention | 96 % ; décisions 7/7, portée du refus 8/8, objectifs 5/5 |
| Corrections (FOCUS Information) | 9/9 ; contrat 82 % |
| FLASH réduit | 88 % ; demandes multiples détectées 20/20 |
| Stabilité (C5, M3) | décision identique sur 3 tirages, 18/18 cas critiques ; 13 bascules en zone de seuil |
| Service q1.6 en production | en fonction ; aucune mesure de qualité actuelle lue |

## 6. Limites et difficultés identifiées

| Limite [D sauf mention] | Effet sur la mesure |
|---|---|
| Faux **et** confiants sur des demandes multiples (CV-03, CV-18) | le code ne doit perdre aucune demande |
| `demande_directe` 10/13 (réserve N8) | champ de la table (`N`, K7) |
| FOCUS Conversation 77 %, formulations elliptiques | non appelé par QUAL-J |
| `fil` seul insuffisant sur réponses courtes [D graphrag 12, via `V2_JEV`] | CJ-2a |
| Aucun champ ne sépare sûrement difficulté, explication, exercice [V ant. `HYB-03`] | CJ-1b |
| Pas de cible, de texte, de sujet de l'énoncé ; statuts d'objectif non distingués ; pas de mémoire d'état | hors mesure |
| Annulation et engagements multiples fragiles dans la chaîne C5 | hors mesure (mémoire) |
| Contexte : offre et piste absentes ; entrées citées par les consignes non fournies par les cas | écart publié (QUAL-J §2) |
| Socle FLASH non mesuré en `ff-v0` ; identité avec q1.6 exigée, constat non lu (N-2) | à demander en passation |
| Latence q1.x, délai 2,5 s ; panne silencieuse sans alerte | CJ-4 ; futur G2 |
| Fournisseur : modèle inconnu transitoire ; solde environ 1,5 USD au 26/11 ; conservation inconnue | J-f, K-4 |
| Indépendance : attendus historiques rédigés par JEV ; entrées R3 et corpus de développement exposés | seconde annotation hors JEV |
| ENGINE : pas d'appelant ni de consommateur ; deux formes de signal | G2 hors périmètre |

## 7. Composants et mécanismes réutilisables

| Composant | Emplacement | État | Réemploi |
|---|---|---|---|
| Quatre contrats et décodeur `ff-v0` | `J\JEV_etape1_ff_v0\` | lus, non exécutés ; copie Kris (K-3) non constatée | tels quels |
| Tests du décodeur, invariants, notation | même dossier (cités par l'arbitrage T4 et la mini-vérification) | non lus | à demander, sans cas |
| Trace d'aiguillage et emplacement du signal | `N\engine\conducteur\V04_2R\src\aiguillage.js` | [V] | inchangé |
| Banc A-0 isolé, coût nul | `...\banc_aig.js` | [V en-tête] ; non exécuté ici | S0 |
| Harnais R4, simulateur CORE | `...\harnais_r4.js`, `simulateur_core.js` | [V en-tête] ; simulateur à qualifier ; pas d'adaptateur fourni | futur R4 |
| Harnais multitours | branche `eng/v043` (L2) | [D `HYB-01`] ; à rejouer | S1 |
| Banc P0 à lectures injectées | spécification JEV-E2-0 ; arbitrage T4 §3 | méthode récupérée, fixtures non lues | méthode seulement |
| Règles : non net = absent ; modèle contrôlé à chaque réponse ; arrêt sans bascule ; lecture facultative | notes du 26 et 27/11 | [V] | reprises par `HYB-03`, SECURITY |
| Appelant n8n de la mini-vérification (`iFNe2rX8hCnrCFsX`) | instance | non lu ; peut embarquer les 80 cas [I] | référence de requête, à demander expurgée |
| C5 émetteur, validateur, schéma ; outillage M4 | `J\`, `S\01_CORE\` | cités avec empreintes ; non-production | hors K-J1 |

## 8. Acquis, à rééprouver dans ENGINE, à développer

| Sujet | ACQUIS (ne pas refaire) | À RÉÉPROUVER DANS ENGINE | À DÉVELOPPER |
|---|---|---|---|
| Architecture | répartition des rôles ; lecture facultative ; arbitrage par le code | tenue de ces règles avec un vrai signal dans le montage ENGINE | appelant, adaptateur, consommateur, journal de lecture |
| Contrats JEV | `ff-v0` et décodeur comme référence | format de requête et modèle effectif (un constat) | rien côté JEV |
| Gardes d'écriture | gardes du décodeur, mesurées par JEV | aucune écriture ni demande perdue (P0 de notre adaptateur) | rien |
| Qualité de lecture JEV | mesures historiques, à citer comme [D] | **seulement son effet** sur les décisions ENGINE (CJ-1 à CJ-3) | rien |
| Contexte (question, offre, piste) | `question_en_attente` promise | ce que JEV apporte à contexte limité | entrées absentes des cas ; A-2 non ouvert |
| Intention du graphe | cinq valeurs de `kg_consulter` | correspondance (effet réel, G1) | porteur de l'intention en conversation (G2) |
| Latence et coût | ordre de grandeur historique | latence et coût de notre chemin d'appel | budget de latence d'un tour |
| R4/AIG | contrat gelé, harnais, banc, simulateur | AIG A-0 contre A-1, plus tard | corpus scellés, adaptateur de harnais, qualification du simulateur |
| Mémoire (C5) | règles et résultats M3 | non, hors K-J1 | câblage L6 (suspendu) |
| Bras S1 | spécification du relevé | | **candidat relevé non construit** [D `QUAL-J_cas.md` §5, `SEC-JEV-CHANTIER`] |

## 9. Ce que cela change à K-J1 : recentrage proposé [H]

Aucune règle gelée n'est modifiée. Ce qui suit porte sur l'ordre, la lecture des résultats et les préalables.

### 9.1 Question prioritaire

**À contexte égal, qu'ajoute la lecture JEV aux décisions d'ENGINE, puis à ce que le graphe fait, et à quel prix ?** Ce n'est pas « JEV lit-il bien ? ».

| Bras | Rôle dans le recentrage |
|---|---|
| S1 (ENGINE avec relevé) | **référence** de la valeur ajoutée |
| S3 union et accord | **résultat principal** |
| S2 (JEV à travers la table) | explication des écarts ; jamais un verdict sur JEV |
| S0 (code seul) | témoin gratuit |
| G1 (`kg_consulter`, S1 contre S3) | valeur jusqu'au graphe |
| X0, X1 | apport du graphe, sans JEV : hors K-J1 |
| G2 | texte servi : GO distinct |

| Question | Critère existant |
|---|---|
| Accompagner et choisir l'attente mieux qu'ENGINE, sans plus de fausses demandes ni d'exercice indu | CJ-1a, 1b, 1d, seuil de QUAL-J §4 |
| Distinguer réponse et rupture | CJ-2a |
| Signaler une révision sans prendre une confirmation pour elle | CJ-3a, 3b |
| Prix : stabilité, non net, erreurs, latence, coût | CJ-4 |
| Effet sur la sortie du graphe | G1 |
| Redondance : part des cas où JEV n'ajoute rien à S1 | demandée par `HYB-01` §4, absente de CJ-1 à CJ-5 : annexe descriptive calculée hors ligne, hors verdict. QUALYS dit avant tirage si elle exige une nouvelle version |

### 9.2 Condition de valeur : S1

Le seuil d'apport de QUAL-J se mesure **contre S1**. Sans S1, les tirages donnent seulement S2 et S0 : aucun « apport établi » possible, et le résultat ressemblerait à la requalification que Kris veut éviter. S1 (candidat relevé et campagne, 1,6 à 3,5 USD [H `V2_JEV` §3.2]) **n'est pas couvert par K-J1**.

### 9.3 À ne pas rejouer

| Ne pas rejouer | Raison |
|---|---|
| les 80 cas, la grille T4 (N1 à N8), des taux par contrat présentés comme qualification | qualification historique ; non-régression sur mandat seulement |
| gardes, `valeurSure`, tests du décodeur | acquis ; seul P0 couvre notre adaptateur |
| M1 à M3, C5, R3 | mémoire ou prototype en code, pas l'apport au diagnostic |
| R4, AIG | autre qualification, requise avant toute version acceptée dans ENGINE |
| q1.x, réglage de seuils, campagne de latence q1.6, sondes d'alias | hors référence |
| FOCUS Conversation | déjà exclu ; non éprouvé, à publier |

### 9.4 Appels, plafond, règles gelées

| Rubrique | Conséquence |
|---|---|
| Appels | inchangés : 1 constat, 162 FLASH, 162 FOCUS ; 350 requêtes au plus |
| Plafond | inchangé : 0,10 USD, arrêt à 0,08 |
| Estimation | 0,0068 USD pour 80 appels donne environ **0,028 USD** pour 325, et non 0,015 (`HYB-03` §7). De plus, FLASH complet est bien plus long que le FLASH réduit mesuré (N-2) : ordre de **0,04 à 0,07 USD** [I, borne haute prise sur les 7 613 jetons de q1.6]. Au constat J-f, projeter le coût sur les 162 FLASH avant les tirages |
| 3 tirages | à garder : exigés par le seuil et CJ-4 |
| Gel | `HYB-03` v2 et `QUAL-J_cas.md` v2 intacts. Une réponse de passation qui change révision, champ, valeur, seuil, table ou règle de FOCUS impose **une nouvelle version avant le premier tirage** ; après, rien (T6) |
| Format de requête | N-1 à soumettre à SECURITY pour J-b ; insuffisant seul. Rien à deviner |
| Exemples dans les consignes | QUALYS vérifie avant tirage qu'aucun message de QUAL-J ne reprend un exemple des consignes (risque de score gonflé [I]) ; je ne l'ai pas contrôlé |
| G1 | échéance 10/12 inchangée ; sans S1, G1 ne conclut rien sur la combinaison [D `SEC-JEV-CHANTIER`] |

### 9.5 Ouvert

| Sujet | Recommandation | Autorité |
|---|---|---|
| Ordre : S1 d'abord ou tirages S2 d'abord (permis par QUAL-J §5) | accorder K-J1 quand SECURITY le permet, ne lancer les tirages qu'une fois S1 disponible ou daté avant le 17/12. **Ouvert** | Kris |
| GO et budget de S1 | à présenter avec K-J1. **Ouvert** | ZEUS, Kris |
| Envoi de `DEMANDE_PASSATION_JEV.md` (remplace `DEMANDE_JEV.md` v2) | envoyer maintenant ; seules P-3, P-4, P-5 bloquent le tirage. **Ouvert** | Kris |
| Tirer sans ratification JEV de la table | possible en le publiant ; `D-265` la liste en préalable : seul Kris ou ZEUS peut en juger. **Ouvert** | ZEUS, Kris |

## 10. Écarts d'exécution (ATHÉNA)

- **`J\`, contraire au mandat** : une recherche de noms `*.md` voulue de premier niveau a été **récursive** : elle a listé des noms de fichiers de sous-dossiers de `04_JEV`, dont des noms de notation R3 et de développement R4/AIG. Aucun contenu ouvert. Les emplacements cités ici et dans la demande viennent de pièces autorisées.
- Cette recherche a précédé le contrôle des configurations. Contrôle ensuite : rien (racine, `04_JEV`, dossier `ff_v0` par chemins exacts ; `00`, `01`, `02`, `08`, `10` par recherche de noms, ceux de `02` et `10` après une recherche de contenu).
- **Dépôt** : des recherches de noms larges (`docs\**`, `engine\**`) ont affiché des chemins sous des dossiers `R3_RESULTATS`, dont un fichier d'entrées R3. Rien d'ouvert. Contraire à la consigne des sous-dossiers nommés.
- Des notes autorisées de premier niveau citent le texte de quelques cas historiques ; le contrat FLASH cite des exemples. Rien n'est recopié ; aucune table modifiée.
- Non consultés : `QUAL-J_cas.json`, attendus, corpus, `.jsonl`, `C:\NILS\campagnes\_qualys`, `etudes\ATLAS-E02`, dossier restreint, Hermes, `mnemo-lab`, `C:\NILS\depot_cartes\`. `ATLAS-E01` et `E03` : recherche de mentions seulement. Aucun refus d'outil.
