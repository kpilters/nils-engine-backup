# V2-JEV : position de l'évaluation de JEV avant le gel de l'architecture diagnostique

- **Version** v1, 03/12/2026. **Auteur** ATHÉNA. **Mandant** ZEUS (GO 3, D-162 ; D-141, D-148). **Statut** : proposé. Aucun contrat gelé modifié, aucune intégration, aucun code, aucun appel.
- **Notation** : [V] vérifié par lecture d'un fichier du dépôt ; [D] déclaré par un document ; [H] hypothèse ; [I] inconnu. « POST-R3 » : `DOSSIER_` ou `ADDENDUM_..._POST_R3_v1.md` (`docs\reference\patrimoine\integration_mnemo_e1\v2\E2_2\ARBITRAGE_POST_R3\`).

## 0. En bref

1. **Aucune capacité de JEV établie au dépôt ne tient le relevé de situation** (rassembler, combiner, manque, hypothèse de NILS, révision). Le candidat E0-D2 peut être construit.
2. **Le recouvrement réel est en amont** : lire ce que fait le message (raconter, demander à comprendre, demander à s'entraîner ; répondre à une question ou changer de sujet ; refuser, reporter, modifier). C'est là que JEV se mesure.
3. **Aucune preuve de qualité de JEV sur D-141, F01, F02 ou F03** n'est au dépôt. Aucun banc historique présent ne permet de la produire à coût nul.
4. L'évaluation est **à rendre avant le lot A5** (candidat intégré et qualification de la version A). Elle ne bloque ni D2 ni la mesure témoin contre relevé.

## 1. Capacités JEV pertinentes

| Besoin | Ce que JEV porte | État | Preuve de qualité sur banc |
|---|---|---|---|
| Demande implicite (D-141) | lecture q1.6 du message : secteur, thème, porte, portée, émotion [D POST-R3 dossier §3 B] ; intention pour le graphe EOS (`Jev → kg_intention` : raconter, comprendre, s'entraîner), mesurée à blanc, non câblée [D graphrag 07, 23] | existence [D] ; champ propre à la demande implicite [I] | « 93 % » explicitement **pas une validation** [D graphrag 12 §1 D] ; méthode et corpus [I] |
| Intention, besoins, registre | q1.6 en production, envoyé avec `fil` et `parcours` (21 champs) [D QR-J2] ; `besoins` et registre prévus en q1.7 [D architecture modulaire v1.1 §6] | production [D] ; contenu réel de `besoins` dans c7 [I] | q1.6 : aucune mesure au dépôt [I]. c4 en échec réel [D POST-R3] ; c7 non qualifié, registre 72 % pour 85 % [D QR-J2] |
| Information manquante (F01) | rien d'établi | [I] | aucune |
| Hypothèses (F01, F02) | rien. Les causes « possible » ou « renforcée » viennent du graphe EOS [D graphrag 12] | sans objet pour JEV [H] | aucune |
| Changement de piste (F03), côté joueur | `decision` (refus, accepté, report), `objectif` (modifié), `invalidation = oubli_demande` : signal d'intention, jamais cible ni écriture [D E2-0, réponse CORE à JEV §1, §2.1] | contrats [D] ; non consommés | M3 : 217 lectures, 0 fausse autorisation sur 106, décision C5 stable 18/18 en cas critiques, verdict « conditionnel » [D EX-1C §5.1] ; signal « souvent juste » [D P4 conducteur §2]. Porte sur la mémoire, pas sur le diagnostic |
| Réponse à une question ou nouveau sujet | `fil` [D] | [D] | **faiblesse déclarée** : sur 13 messages réels, des réponses courtes classées « nouveau sujet » ; « le fil de Jev ne suffit pas » [D graphrag 12 §1 A] ; petit effectif |
| Contexte lu | message ; ni historique, ni question en attente, ni état [D POST-R3 dossier §3 B] | version actuelle du fil et des contrats FLASH et FOCUS [I] | R3 n'a pas mesuré JEV [D POST-R3] ; R3 NON CONFORME concerne C5 v0.1.1 [D EX-1C] |

**Dans ENGINE** : emplacement du signal présent (`qualification`, `indices_qualification`), liste des versions acceptées vide [V `aiguillage.js` l. 7-8, 56-79] ; la sélection de base ne consomme pas `lecture.besoins` [V CS l. 140]. **R4 et AIG** : contrat commun v2 gelé, qui prévoit la comparaison A-0 contre A-0 + signal JEV (§11.5) ; aucune qualification exécutée [D EX-1C §5.3].

## 2. Recouvrement avec le relevé et le candidat de mesure

| Champ du relevé (§D.2) | JEV | Conduite |
|---|---|---|
| `etabli`, `ensemble` | faits d'un message au plus [D conception] ; pas de cumul ni de combinaison [I] | construire tel que prévu |
| `piste` (état, hypothèse ou établi) | `decision` porte sur le choix du joueur, pas sur l'hypothèse de NILS | construire ; ne pas confondre les deux |
| `manque` | non couvert | construire |
| `eos` (utile, motif) | **recouvre** l'intention `Jev → kg_intention` | aligner le vocabulaire (AJ-2) |
| `suite` | recoupe partiellement `besoins` et registre (conception) | garder : c'est une décision de rédaction, après lecture de tout le fil |

**À ne pas reconstruire** : un classifieur d'intention, de secteur, d'émotion, de portée ou de fil ; des listes lexicales de demande implicite ou de changement de sujet ; un second appel de compréhension ; une résolution d'intention mémorielle.
**À réutiliser** : le vocabulaire d'intention d'EOS ; l'emplacement `qualification` et sa trace, inchangés ; la règle « non net = signal absent » [D E2-0 §3] ; la méthode A-0 contre A-1 à contexte identique (contrat commun §11.5) ; le motif des trois messages « raconter, comprendre, s'entraîner » (graphrag 07 §2).
**Non couvert par JEV** : F01 à F03 en tant que raisonnement sur le fil, et le fond golfique.

### Ajustements à `ETAPE0_CONTRAT` §D, avant que DEVOS construise

| Id | Ajustement | Critère vérifiable |
|---|---|---|
| AJ-1 | Le relevé n'ajoute **aucun** champ d'intention de message, de secteur, d'émotion, de portée ni de fil ; aucune liste lexicale | schéma de `releve` : les six champs de §D.2 seulement, plus AJ-2 |
| AJ-2 | `eos` devient `{ utile, attente, motif }`, avec `attente` : `comprendre`, `sentrainer` ou nul ; nul si et seulement si `utile = non`. Vocabulaire repris d'EOS, aucun code neuf | valeur hors liste ou incohérente : signalée en trace, sans reprise ni blocage |
| AJ-3 | Le relevé n'alimente ni `qualification`, ni `traces.aiguillage`, ni la sélection de base. Liste des versions JEV toujours vide, aucun appel JEV dans le candidat | drapeau éteint identique au témoin ; avec drapeau, `qualification_consommee = false` |

Ces ajustements ne touchent ni les scènes, ni la règle, ni les seuils figés (`MESURE_GEL` §7) : aucun critère R-1 à R-9 ne dépend de `attente` [H, à confirmer par QUALYS]. §D.4 mesure le relevé ; elle ne **gèle pas** l'architecture diagnostique.

## 3. Mesures discriminantes

Aucune intégration : JEV est lu **à côté**, sur les mêmes messages, et la combinaison est **calculée hors ligne** sur les décisions. L'effet de JEV sur le texte servi n'est pas mesurable ainsi ; il ne se mesurerait qu'après un apport établi, avec un GO distinct.

### 3.1 Cas (banc ouvert neuf, paroles inventées, jamais qualification)

Écrits et annotés par QUALYS, figés sous empreinte avant toute lecture ; JEV ne rédige aucun attendu. Secteurs variés. Aucune scène réservée, aucun message des réserves.

| Lot | Contenu | Cas | Question tranchée |
|---|---|---|---|
| J1 | un message : difficulté sans demande, simple récit, demande de comprendre, demande d'exercice (6 de chaque) | 24 | D-141 : faut-il accompagner, et consulter EOS pour quoi |
| J2 | après une question de NILS : réponse courte (6), rupture (6) | 12 | réponse ou changement de sujet |
| J3 | après une piste : fait contraire ou essai raté (4), confirmation (4) | 8 | signal de changement de piste |
| E | E-01 à E-10 (§A.2), tour 1 | 10 | apport du contenu EOS |

### 3.2 Configurations

| Id | Configuration | Moyen | Coût estimé [H] |
|---|---|---|---|
| S0 | ENGINE code seul (A-0) | rejeu hors ligne de la sélection et de `construireTrace` | 0 |
| S1 | ENGINE avec relevé (bras R) | J1 à J3, 64 tours, 2 passes | 1,6 USD, 3,5 au plus |
| S2 | JEV seul | 44 messages, 3 tirages, même contexte que S1 dans la limite de son contrat (écart publié) | environ 0,015 USD (taux M3), plafond proposé 0,10 |
| S3 | S1 combiné à S2 | calcul sur les sorties figées ; deux règles écrites avant : union, et accord des deux | 0 |
| X0, X1 | ENGINE sans EOS, puis avec EOS | lot E, 2 passes, lecture aveugle. Moyen de couper EOS à bras égal : [I], DEVOS | 0,5 USD, 1,1 au plus |

L'apport combiné ENGINE, EOS et JEV se lit ainsi : S3 dit quand consulter ; X1 contre X0 dit ce que la consultation apporte. Les deux ne sont pas additionnés. Imputation `ENV-BENCH` à confirmer par ZEUS : l'estimation haute (4,6 USD hors JEV) approche le reste prévu (environ 4,7 après la mesure, sa 3e passe et MEM-L1).

### 3.3 Critères (à figer par QUALYS)

| Id | Mesure | Publication |
|---|---|---|
| CJ-1 | J1 : consultation ou accompagnement justement demandé ; fausse demande sur récit ; bonne `attente` | S0, S1, S2, S3, par famille |
| CJ-2 | J2 : réponse et rupture justement distinguées | S0, S2, et S1 lu sur le comportement |
| CJ-3 | J3 : contraire ou échec signalé ; confirmation non prise pour une révision | S1 (`piste`), S2, S3 |
| CJ-4 | JEV : stabilité sur 3 tirages, part « non nette », latence, coût, besoin d'un appel en plus | S2 |
| CJ-5 | X1 contre X0 : information décisive recherchée, cause marquée comme hypothèse, contenu reconnaissable ; états d'appel selon `TRACES_EOS_contrat` | par cas |

**Seuil d'apport [H]** : JEV est dit utile sur un critère si la meilleure règle S3 gagne au moins 15 points sur S1, avec le même signe à chaque tirage, sans porter les fausses demandes au-delà de 20 %. Sinon : « non établi ». Sur ces effectifs, seul un grand écart est lisible.

**Erreurs** : version ou empreinte du contrat JEV différente de la référence, refus du fournisseur ou de l'instance, coût inconnu, deux erreurs consécutives : arrêt et rapport. Lecture absente ou non nette : signal absent, comptée, jamais rejouée pour l'obtenir. Secret ou donnée réelle rencontrés : arrêt.

### 3.4 Préalables, faisabilité, exécutants

| Préalable | État | Qui |
|---|---|---|
| L-1, plus petite lecture ciblée : `04_JEV\JEV_q17_c7_v1_0\contrat_qualif_q1_7_c7.json` (SHA-256 `67bb4e15…c27a`, NILS SHARED) pour ses champs, ses entrées et le contexte accepté ; noms des fichiers de `04_JEV\JEV_etape1_ff_v0\` pour situer FLASH et FOCUS | à mandater, sous RC-DP ; aucun corpus ni attendu | ZEUS désigne le lecteur |
| L-2, seulement si CJ-1 doit être comparé à l'historique : `10_INTENTION_etude_v2.md` (cité par graphrag 12), emplacement [I] ; il peut porter des messages réels : avis SECURITY d'abord | facultatif | SECURITY, ZEUS |
| Moyen d'exécuter JEV en recette : workflow M3 `IpGJY0sGLrMNOAqh` déclaré inactif ; existence, accès au fournisseur TypeSafe et droit de le lancer [I] | à constater par un premier appel unique | HÉPHAÏSTOS, avis SECURITY |
| Candidat relevé (E0-D2, E0-H3) ; campagne `CAMP-CONV-JEV` inscrite à l'appelant (APP-4) | non fait | DEVOS, HÉPHAÏSTOS |
| EOS atteignable (A-P1 réussi) : requis par X1 seulement | bloqué (D-157), autorisation accordée sous conditions (D-162) | HÉPHAÏSTOS |

**Version mesurée** : c7, sauf si L-1 montre que FLASH et FOCUS la remplacent. q1.6 n'est présent qu'en production et dans un document de projet [D QR-J2] : il n'est pas lu. Les résultats de c7 ne valent pas pour q1.6.

**Faisable hors ligne, sans corpus réservé** : S0 ; écriture et gel de J1 à J3 ; calcul de S3 une fois S1 et S2 obtenus. **Pas faisable hors ligne** : S1, S2, X0, X1. **Non retenus** : entrées R3 (banc ouvert, attendus exclus, objet mémoriel) ; M3 et `R4_AIG_DEV` (objet autre, exclusions de lecture D-045) ; `public.banc_aiguillage` (hors dépôt, statut et contenu [I]).

**Exécution** : QUALYS (cas, gel, lecture, rapport `V2_JEV_mesure.md`) ; DEVOS (S0, adaptateur de lecture JEV sans intégration, profil) ; HÉPHAÏSTOS (appels et campagnes) ; SECURITY (envoi de données synthétiques au fournisseur, secret jamais lu par un agent). Effort [H] : 2 jours-agent.

## 4. Jalon et arbitrages

| Jalon | Contenu | Condition |
|---|---|---|
| Maintenant | AJ-1 à AJ-3 transmis à DEVOS avant E0-D2 ; L-1 | GO ZEUS |
| Pendant D2 et H3 | J1 à J3 écrits et figés ; S0 | aucune dépendance à EOS |
| Après le premier tour R | S1, S2, S3 | candidat importé, moyen JEV constaté |
| Après A-P1 | X0, X1, avec A-P2 et A-P3 | EOS rétabli |
| **Gel avant A5** | décision d'architecture diagnostique : relevé retenu ou non ; place de JEV : aucune, signal en ombre à qualifier, ou candidat A-1 | rapport rendu, ou impossibilité nommée |

Une place pour JEV après A5 passerait par la qualification A-0 contre A-1 du contrat commun (§11.4, §11.5), l'inscription d'une version à la liste acceptée (O-3) et un GO d'intégration. Rien de cela n'est ouvert ici.

| Arbitrage | Objet | Statut | Recommandation |
|---|---|---|---|
| K-J1 | Autoriser des lectures JEV chez TypeSafe, en recette, sur messages synthétiques, plafond 0,10 USD, à grouper avec le GO de la campagne ; sans activation ni modification de la production | **ouvert**, Kris (sauf si ZEUS établit qu'une autorisation en cours le couvre) | accorder, après avis SECURITY |
| K-J2 | Seulement si JEV reste non exécutable à l'entrée de A5 : geler sans lui (emplacement conservé) ou attendre | **ouvert**, conditionnel | geler sans lui, évaluation reportée et dite |

## 5. Écarts signalés à ZEUS

1. **Référence JEV contradictoire** : le 27/11, « les références à q1.7 sont abandonnées ; on réutilise FLASH et FOCUS `ff-v0-2026-11-26` » [D E2-0, décision de Kris rapportée par CORE] ; le 30/11, q1.7 c6 et c7 restent les références, sans mention de FLASH et FOCUS [D QR-J2, D-062] ; POST-R3 les dit hypothèse. `CONTRIBUTION_ATHENA` §3 les omet. L-1 doit trancher en fait ; à défaut, question à Kris à joindre à K-J1.
2. `CONTRIBUTION_ATHENA` §3 laissait ouvert que q1.6 ou q1.7 portent la demande implicite : toujours [I]. L'intention pour le graphe (graphrag) n'y figurait pas.
3. Incidents de production déjà consignés (libellé q1.5 pour q1.6, décodeur sans `merite`) [D D-062] : hors mission, aucune intervention.

## Hors périmètre

Intégration ou activation de JEV ; production ; q1.8 ou nouveau prompt JEV ; nouveau registre ou code de compétence ; mémoire et écritures ; R4 et AIG officiels ; nouvelle cartographie ou audit.
