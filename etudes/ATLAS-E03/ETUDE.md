# ATLAS-E03 : convergence vers la V2 de NILS et feuille de route vers l'Alpha

Mode : Étude (préparation d'un rendez-vous stratégique). Mandant : ZEUS. GO 3. Ouverte le 03/12/2026.
Statut : **LIVRÉE, proposée** (03/12/2026). Livrable pour Kris : `DOSSIER_RENDEZ_VOUS.md`. Pas de `PLAN.md` : le plan viendra après les arbitrages.
Notation : [V] vérifié par ATLAS dans un fichier du dépôt ; [D] déclaré par une source, à sa date ; [H] hypothèse ; [I] inconnu.

## 0. Position initiale d'ATLAS (écrite après lecture du seul bilan PO, messages 1 et 2)

Niveau : hypothèse. Rien n'avait été vérifié sur l'existant.

1. Le problème principal n'est pas la rédaction. NILS doit savoir s'il en sait assez (F01), se construire une image de la situation (F02), réviser sa piste (F03), mener une démarche jusqu'à l'évaluation (F04) et s'appuyer sur EOS (F05).
2. La convergence devrait se faire autour d'un seul objet : un « dossier de situation » du joueur (faits connus, informations qui manquent, hypothèses, essai en cours, résultat). ENGINE le conduit, EOS l'éclaire, la mémoire le conserve, la trajectoire le relit dans le temps, l'oubli le purge. Si chaque chantier crée son propre objet, la V2 sera un empilement.
3. Peu de versions, trois au plus jusqu'à l'Alpha : comprendre avant de conseiller ; accompagner jusqu'au résultat, d'une séance à l'autre ; Alpha ouverte.
4. Réserves de principe : ne pas bâtir un GraphRAG complet avant d'avoir prouvé que les connaissances EOS changent les réponses ; ne pas adopter un outil de mémoire sans essai limité ; garder la trajectoire et le NPE au minimum utile avant l'Alpha ; réduire P9 à quelques règles que le joueur comprend.
5. Risque principal : définir l'Alpha par la liste des chantiers au lieu de ce que le joueur vit.
6. JEV, CORE, NPE : aucune position tant que leur contenu n'est pas établi par une source.

### Ce qui a changé après lecture de l'existant
- Points 1, 2, 4, 5 : maintenus.
- Point 3 : toujours trois versions, mais le souvenir d'une séance à l'autre passe dans la troisième, qui est l'Alpha. Il dépend de l'écriture mémoire et de P9, chemin le plus long.
- Point 4 : un graphe existe déjà (putting, petit jeu). La question n'est pas de le bâtir, mais de le faire servir dans ENGINE.
- Point 6 : JEV et CORE sont établis (voir §2). NPE reste une spécification. Hindsight reste inconnu.

## 1. Besoin et challenge

**Besoin** : un golfeur qui décrit une difficulté veut que NILS comprenne sa situation, cherche ce qui manque, propose un levier fondé sur le savoir NILS, puis l'accompagne jusqu'au résultat, d'une séance à l'autre.

**Usage réel** : TEST UTILISATEUR 01 (Kris, 36 tours) et comparatif QUALYS. Maât n'a pas été consulté : aucun rapport dans le périmètre. L'usage d'autres joueurs est [I].

**Objections**
- La demande énumère six chantiers. Les mettre tous dans l'Alpha reproduirait un empilement.
- La v0.4.3 spécifiée ne couvre pas tout : ENG-05 v1.2 laisse la question à la compétence ou au modèle ; une information libre hors des réponses attendues est « gardée comme information du joueur par le modèle » (AR-4), sans structure [V] ; je n'ai pas trouvé de règle de révision de la piste de NILS (AR-7 ne traite que l'autocorrection du joueur) [V, recherche et lecture du §B4]. F02 et F03 sont donc à compléter [H].
- Le graphe seul ne répond pas à la capacité générale demandée : il ne couvre que putting et petit jeu [D].

**Alternative écartée** : une V2 reconçue autour d'un nouveau moteur de raisonnement. Contraire à la demande (pas de reconception) et sans preuve de nécessité.

**Version la plus simple qui apporte de la valeur** : version A du dossier.

## 2. Existant (détail et preuves)

| Sujet | Constat | Niveau et source |
|---|---|---|
| Faiblesses F01 à F05 ; acquis conversationnels | bilan PO | [D] `qualification/utilisateur/TEST_UTILISATEUR_01_bilan_PO.md` ; D-138 |
| v0.4.2-r | gain de conversation en `redaction` ; 0 passage EOS sur 288 tours principaux du banc public ; K3-8 non conforme ; p50 8,2 s | [D] `qualification/evaluation/COMPARATIF_v041_v042_v042r.md` §1, §6, §16 ; D-136 |
| Partie réservée | lancée ; résultat non lu | [D] D-140 ; [I] |
| Étape 2 (L0) | candidat `4ec00b87…`, non qualifié ; A-1 : une recherche fermée en recette empêche l'appui EOS sur les formulations courantes | [D] D-137 ; `preparation/ENG-09/CONTRAT_V042R_v1_5.md` ; copie de branche sous `preparation/CONVERGENCE_V2/copies_branches/` (non qualifiée) |
| v0.4.3 | politique AR-0 à AR-12 ; L1 refusé (E-2), L2 accepté ; débrief conditionné au relevé P-1 | [V] `preparation/ENG-05/CONTRAT_DEBRIEF_v1_2.md` §B2-B5 ; [D] `PLAN_V043_v1.md` ; QUAL-V043-L1L2-R1 (copie) ; D-127. Contrats v1.3 et v1.4 non relus par cette étude |
| Revue de recouvrement étape 2 / v0.4.3 | demandée, aucun livrable trouvé | [V Glob] ; D-138 |
| Graphe et EOS | 166/193 fiches, 15 910 extraits vidéo, graphe 224 nœuds et 707 liens (petit jeu, putting), 521 exercices dont 497 servables | [D] `preparation/F01-R/extraits/EX-1F_GOLF_INTELLIGENCE.md` §7 (26/11) |
| Méthode et banc du graphe | 9 documents ; banc 5 situations : exercices sourcés, pas de pénalité de latence | [V présence] `docs/reference/graphrag/` ; [D] `24_BANC_graphe_v1.md` (16/11) |
| Écart de versions du Conseil | production dite v0.23.6, banc du graphe sur v0.24.4, comptes de test | [D] EX-1F ; banc 24 ; version publiée [I] |
| Départ (driving) | aucune connaissance structurée ; GJ-0.2 absent | [V] `preparation/F5/PILOTE_DRIVING_v1.md` (02/12) |
| JEV | `jev-1.14.0`, q1.6 en production ; q1.7 c7 non qualifié ; R3 NON CONFORME ; M3 conditionnel ; contrat R4/AIG v2 gelé sans qualification exécutée ; attendus exposés (AL-1 à AL-3) | [D] `docs/reference/REPONSES_CORE_JEV_2026-11-30.md` ; EX-1C ; D-045 |
| Signal JEV dans ENGINE | liste des versions acceptées vide | [V] `engine/conducteur/V04_2R/src/aiguillage.js` l. 3 et 7 |
| CORE | composants repris par NILS FACTORY | [V] D-062 |
| Mnémo | candidat v0.2.3 ; R2G 7 nuits conforme avec réserves ; lecture E1 acquise ; aucun GO d'écriture documenté ; nuits manuelles | [D] EX-1B (29/11, états de base non vérifiés) |
| Mémoire dans ENGINE | E-2 traité par `controle_contexte` (AV-1 v1.2 gelé) ; exercice réel en dialogue non établi | [V] D-082 ; [I] |
| Oubli | spécification E2-1 avec arbitrages de Kris du 27/11 ; conception P9 v1 et addendum 01 (borne de lignée, vider puis reconstruire) ; D-1 à D-7 ouvertes | [V] `docs/reference/patrimoine/memory_progression/` ; `integration_mnemo_e1/v2/E2_1/02_…` |
| Hindsight | seule occurrence trouvée : D-138 et le bilan PO | [V] recherche dans le dépôt hors `qualification`, `etudes/ATLAS-E02`, `.claude` ; `qualification/utilisateur` lu à part |
| TRAJECTOIRE | T2-A livrée, 10 migrations non appliquées, banc statique 30/30, aucun GO T2-B ; raccordement après P9 et E2 | [D] EX-1G ; [V] `PHASING_CONVERGENCE_NILS_ENGINE_v2.md` branche D |
| NPE | « n'existe pas », spécifié V3.1 ; `progression` non appelable ; dépend d'E2b | [D] `contrats/ARCHITECTURE_MODULAIRE_NILS_v1_1_copie_2026-11-25.md` l. 95 ; contrat R4/AIG v2 l. 300 ; EX-1B §7 |
| Ancienne définition de l'Alpha | socle qualifié (conducteur, R4, AIG, continuité), `data`, `debrief`, `eos`, `memoire` intégrées, recette, comptes de test ; entonnoir ajouté | [D] D-049 ; `etudes/ATLAS-E01/PLAN.md` §1 ; D-089 |
| `etudes/ATLAS-E01/PLAN.md` | **potentiellement obsolète** : lot I fait, E-1 et E-2 traités, sessions historiques plus sollicitées | [V] D-062, D-082 |

## 3. Faisabilité

| Élément | Classement |
|---|---|
| Conversation, continuité, rédaction | existe et fonctionne (recette, non conforme à ce jour sur K3-8) |
| Politique « approfondir ou répondre » | demande une intégration (module partiel, un lot refusé) |
| Appui EOS putting et petit jeu | existe mais n'est pas exploité ; adaptation spécifiée ; contenu rendu à constater |
| Dossier de situation, révision de piste | demande un nouveau développement ; faisabilité sans nœud gelé à vérifier |
| Départ pilote | demande contenu, validation, intégration ; bloqué par GJ-0.2 |
| Essai, retour, ajustement en séance | demande une intégration (AR-6, exercices servis) |
| Mémoire entre séances | disponible, demande une adaptation et des autorisations |
| Oubli | demande un nouveau développement (conception prête) |
| TRAJECTOIRE | préparé, non exécuté ; hors Alpha proposé |
| NPE | demande un nouveau développement |
| Hindsight | reste à vérifier |

Contrainte à examiner pour le dossier de situation [H] : les critères de la v0.4.3 interdisent tout texte du joueur en session et en trace (PLAN_V043 §3, L4). Un dossier de situation devrait donc reposer sur des valeurs contrôlées, ou demander un arbitrage d'ATHÉNA et de SECURITY.

## 4. Solutions comparées (seul vrai choix : l'ordre)

| Option | Valeur | Risque | Avis |
|---|---|---|---|
| 1. Intelligence en séance d'abord, mémoire à l'Alpha | testable tôt, répond à F01 à F05 | la mémoire arrive tard | **retenue** |
| 2. Mémoire d'abord | effet « il me connaît » | se souvenir d'un diagnostic faible ; P9 bloquant | écartée |
| 3. Extension du graphe d'abord | savoir plus large | ne prouve pas l'exploitation (F05) | écartée ; le départ avance en parallèle |

## 5. Recommandation

Trois versions (A, B, Alpha), un seul dossier de situation, TRAJECTOIRE et NPE après l'Alpha, Hindsight sans choix tant que son dossier n'est pas lu, JEV hors chemin critique, P9 réduit. Voir le dossier §3 à §5.

**Critères de réussite proposés** (à rendre vérifiables par QUALYS) : pour chaque version, les scènes du dossier §4 ; aucun acquis du bilan §3 dégradé ; M-AR de la v0.4.3 ; part des tours avec contenu EOS utile publiée ; attente et coût publiés. Seuils : non fixés.

**Sollicitations de Kris prévisibles** [H] : rendez-vous (9 arbitrages, plus l'accès à ATLAS-E02 et le dossier Hindsight) ; version A : essais, ligne d'avenant, oui sur la consigne de tour (K-5) ; version B : GJ-0.2, GJ-0.2c, validation golfique ; Alpha : GO mémoire, nuits, comptes de test.

**Risques**

| Risque | Signe | Parade |
|---|---|---|
| Le graphe ne rend rien d'utile en recette | `couverture_eos` vide au rejeu | constater avant de promettre la version A sur EOS |
| La version A grossit | refus de lots en série (L1 refusé deux fois) | F02 et F03 limités à des règles générales ; contrat court |
| Mémoire et oubli retardent l'Alpha | pas de GO SECURITY | repli carnet de test en lecture seule |
| Questionnaire perçu | plus de deux questions fréquentes | mesure M-AR3, essais de Kris |
| États des anciens chantiers périmés | écart au premier contrôle | lectures ciblées du §6 |

Échéance à signaler [D EX-1B] : l'attente R2 du tour 54 expire le **11/12/2026**. Effet en base [I]. D-049 la déclare non bloquante.

## 6. Ce qui manque et plus petite lecture ciblée (aucune faite ici)

Toute lecture de G: demande un mandat, le comptage A3 de la session et les exclusions de `preparation/F01-R/EXCLUSIONS_G.md`. S = NILS SHARED, L = NILS LEGACY.

| Priorité | Manque | Plus petite lecture | Utile pour |
|---|---|---|---|
| 1 | **Hindsight** : tout | Emplacement [I] : Kris ou ZEUS le désigne ; lire sa seule note de synthèse | arbitrage 8 |
| 2 | **Vision produit** | `etudes/ATLAS-E02/VISION_PRODUIT.md` seul, après accord de Kris (D-058) | arbitrages 1, 5, 7. **Nécessaire** pour valider la feuille de route |
| 3 | **NPE** : spécification V3.1, état « 33C » | `S\03_MEMORY_PROGRESSION\PASSATION_MNEMO_NPE.md` ; liste des noms de `npe_33C\` ; chemin de `PLAN_ACTION_CONVERSATION_HERMES_NPE_v2_1.md` à désigner (absent du dépôt [V Glob]) | arbitrage 7, contenu après Alpha |
| 4 | **TRAJECTOIRE** : ce que le joueur voit | liste des noms de `S\10_TRAJECTOIRE\00_REFERENCES\`, puis le seul document produit ; `ETAT_NILS_TRAJECTOIRE.md` pour la fraîcheur | arbitrage 7 |
| 5 | **Mnémo** : fraîcheur depuis le 29/11, échéance du 11/12 | noms des fichiers postérieurs au 28/11 dans `S\03_MEMORY_PROGRESSION\`, puis le dernier état | Alpha |
| 6 | **JEV** | `S\04_JEV\ETAT_JEV_lotB.md` seul (fraîcheur). Aucun corpus. Rien d'autre tant que JEV reste hors chemin critique | arbitrage 8 |
| 7 | **CORE** | aucune : EX-1A et patrimoine importé suffisent | |
| 8 | **P9** | aucune lecture de G:. Manque la confirmation sur la base réelle (blocs, vue, `oubli_avant`) : relevé en lecture seule, plus tard | Alpha |
| 9 | **LEGACY** | lignes LEG-0017, 0021, 0027, 0030, 0031 de `L\08_REFERENTIEL_ACQUIS\LEGACY_REGISTRE_PATRIMOINE_FONCTIONNEL_v1.md` | graphe, trajectoire |
| Hors G: | **EOS Recette** : objets `kg_*`, comptes par secteur et statut, signature de `kg_consulter` | relevé d'agrégats (D-f de `PILOTE_DRIVING_v1.md`), bloqué par la garde PostgreSQL (D-119) | versions A et B |
| Hors G: | **GJ-0.2** | exécution par Kris | version B |
| Hors G: | **Traces EOS des essais** (F05) | mission QUALYS déjà prévue (D-138) | version A |

## 7. Consultations à demander par ZEUS (non lancées)

Aucune n'est indispensable pour tenir le rendez-vous. La première enrichirait la revue déjà confiée à ATHÉNA ; elles peuvent partir en même temps.

| Id | Expert | Question | Réponse attendue |
|---|---|---|---|
| Q-A | ATHÉNA | (1) ENG-05 v1.2 à v1.4 couvrent-ils F02 et F03 ? Sinon, un dossier de situation en session et une règle de révision de piste tiennent-ils sans nœud gelé ? (2) L'étape 2 peut-elle être absorbée dans la version A ? (3) Effet de l'arbitrage 1 sur le contrat R4/AIG v2 et l'annexe au §8. (4) La simplification de P9 du dossier garde-t-elle les garanties démontrables de l'addendum 01 ? | oui ou non par point, avec raison |
| Q-Q | QUALYS | Transformer les scènes du dossier §4 en critères vérifiables | liste de cas et seuils proposés |
| Q-S | SECURITY | Après le rendez-vous seulement : préalables à une écriture mémoire sur comptes de test et à l'oubli simplifié | avis |

## 8. Désaccords et écarts

- Avec la demande : les six chantiers ne doivent pas tous entrer dans l'Alpha.
- Avec ATHÉNA (K15-1) : pour la version A, consulter EOS sur une plainte sans demande, pour choisir la question, sans prescrire. ENG-09 v1.5 §1.6 montre que le chemin actuel peut servir un exercice direct : une règle serait nécessaire.
- Avec des décisions de Kris à réviser s'il suit la recommandation : D-049 A4 (qualification de l'Alpha), D-089 K-3 (débrief dans l'Alpha).
- `ETAT.md` (bloc de tête daté du 02/12) porte encore des mentions « non importée » antérieures à D-126 [V].

## 9. Mises à jour proposées du registre (non appliquées)

- Ajouter Hindsight comme dossier à localiser.
- Marquer `etudes/ATLAS-E01/PLAN.md` « potentiellement obsolète ».
- Consigner que le signal JEV n'a aucune version acceptée dans ENGINE.

## 10. Périmètre de la mission et limites

- Lus : bilan PO ; `POINT_DE_REPRISE_ROAD_TO_ALPHA.md` ; `ETAT.md` (partiel) ; extraits de `DECISIONS.md` et `BACKLOG.md` ; EX-00, EX-1B, EX-1F, EX-1G, EX-1C (partiel), EX-1A et EX-1H (fenêtres) ; contrats et plans ENG-05, ENG-09 v1.5, F5 ; comparatif ; `docs/reference/` (réponses CORE et JEV, graphrag 24, méthode graphe, P9, oubli, phasing, dossier post-R3 en fenêtre) ; architecture modulaire (fenêtre) ; copies de branche (débuts).
- Non lus : G:, NILS LEGACY, NILS SHARED ; `etudes/ATLAS-E02/` ; `qualification/banc_qr/` ; sorties de campagnes ; dossier restreint ; contenu de `.claude` hors Skills chargés par l'outil Skill. Une recherche de noms de fichiers (`*.md`) a listé des noms sous `.claude` et `etudes/ATLAS-E02/`, sans ouvrir de contenu.
- Aucun terminal, aucune commande, aucun test, aucune consultation lancée, aucun commit. Écritures : ce fichier et `DOSSIER_RENDEZ_VOUS.md`.
- Outils `mcp__` : aucun dans ma liste d'outils appelables ; des notices de serveurs MCP figurent dans le contexte, non utilisées.

## 11. Prochaine action

ZEUS relit le dossier, demande à Kris l'accès à ATLAS-E02 et l'emplacement du dossier Hindsight, joint (si utile) Q-A à la revue d'ATHÉNA, puis présente le dossier après le verdict de la qualification en cours. À la reprise de l'étude : intégrer ce verdict, la revue de recouvrement et les arbitrages ; produire alors `PLAN.md` en mode Projet.
