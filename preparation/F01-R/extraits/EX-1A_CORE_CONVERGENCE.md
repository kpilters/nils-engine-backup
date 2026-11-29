# EX-1A — CORE et CONVERGENCE (F01-R-1b, lot A)

- **Mission** : F01-R-1b, lot A. GO 0. Délégation de ZEUS à ATHÉNA, 29/11/2026. Version 1.
- **Nature** : extraits factuels, présentés selon la fiche du mandat §4 et centrés sur P2 et l'Alpha A1. Ce n'est pas une fiche de chantier : ZEUS la rédige.
- **Notation** : S, L, N et K comme dans EX-00. `E2_2` = `S\01_CORE\INTEGRATION_MNEMO_E1\v2\E2_2\` (copie A, CORE).
- **Statuts** :
  - [V] : vu par ATHÉNA (Glob, ou Read sur les fenêtres indiquées) ;
  - [D] : déclaré par la source citée ;
  - [I] : inconnu.
- **Déclaration** : aucune donnée personnelle, aucun secret, aucun contenu scellé ni aucune consigne recopiés. Les consignes impératives des sources, adressées à Kris ou à une session, sont paraphrasées.
- **Classement du chantier** : **à qualifier**. Aucune `PASSATION_CORE_2026-11-28.md` n'a été trouvée (EX-00 §2.1, toujours vrai au 29/11 d'après l'état des Glob du lot).

### Sources lues (12 fichiers de S, toutes sous RC-DP)

| # | Fichier | Fenêtres lues |
|---|---|---|
| 1 | `E2_2\ARBITRAGE_POST_R3\PHASING_CONVERGENCE_NILS_ENGINE_v2.md` | intégral (115 l.) |
| 2 | `E2_2\ARBITRAGE_POST_R3\CONTRAT_CONDUCTEUR_CANDIDAT_v0_4_ET_CRITERES_v1.md` | intégral (309 l.) |
| 3 | `E2_2\ARBITRAGE_POST_R3\DOSSIER_DECISION_ARCHITECTURALE_POST_R3_v1.md` | l. 1-72, 95-131, 368-450 |
| 4 | `E2_2\V04_28-11\LISEZMOI_CONDUCTEUR_v0_4_0_cand.md` | intégral (216 l.) |
| 5 | `E2_2\ESSAIS_PREPARES_28-11\PLAN_OPERATIONNEL_ADDENDUM_v1_2_ORDRE_DES_GO_28-11_r2.md` | l. 1-8, 14-44, 51 |
| 6 | `E2_2\ESSAIS_PREPARES_28-11\DOSSIERS_ESSAIS_ANNULES_28-11_r4.md` | l. 1-27, 57-91, 105-133, 139-144 |
| 7 | `E2_2\RESTITUTION_TECHNIQUE_CORE_28-11_0945.md` | l. 1-2, 8-41 |
| 8 | `E2_2\CONDUCTEUR_28-11\DOSSIER_EVOLUTION_CONDUCTEUR_C5_28-11_v4.md` | l. 1-41, 249-252 ; titres |
| 9 | `E2_2\ARBITRAGE_POST_R3\SIGNATURES_CONTRAT_COMMUN_R4_AIG_v2.txt` | intégral (8 l.) |
| 10 | `S\08_CONVERGENCE\JOURNAL_DECISIONS.md` | l. 1-30, 128-136 |
| 11 | `S\08_CONVERGENCE\PLAN_OPERATIONNEL_C4_C5_CORE_28-11_v1.md` | l. 1-9, 25-32, 38-43, 69-75 |
| 12 | `S\01_CORE\FANZONE_SECURITE_P1\ETAT_FANZONE.md` | l. 1-2 (les l. 3 à 10 sont exclues) |

**Repérés mais non ouverts** :
- `ADDENDUM_DECISIONS_ARCHITECTURALES_POST_R3_v1.md` : un comptage non nul sur les motifs « chiffres » ou « téléphone », impossible à localiser sans afficher la valeur ;
- `C5_AVENANT_v1_3_…`, addenda v1.1 et v1.2 (non-r2) du plan C4/C5, `PREPARATION_INTEGRATION_COMPETENCES_RECETTE_v1.md` (lot 1b-E) : faute de budget.

**Références locales** : K `PLAN_IMPORT_NILS_ENGINE_v3_2.md` (l. 36-125, et Grep) ; N `DECISIONS.md` D-041 à D-044.

---

## 0. Lexique : homonymies dangereuses [V]

Les mêmes sigles désignent des objets différents selon la source. Une fiche ou un GO qui les confond désignerait le mauvais objet.

| Sigle | Plan v3.2 (K) | Sources CORE (S) |
|---|---|---|
| **A1** | Jalon « Alpha interne », après P2 | Branche A, étape 1 du phasing v2 = **P2-a** (référence de coût et de latence) |
| **P2** | Phase « Finaliser le cœur » : conducteur, JEV, R4, AIG, contexte conversationnel, contrats | **P2-a** : banc en ombre, 87 tours à un seul tour chacun, sur le conducteur gelé. **P2-b** : variante multitour, suspendue. **P2** est aussi une pièce de L6 (`GO_C5_DB`, G11 : « P4, P1, P2, P3 ») |
| **B1** | Jalon « bêta privée » | Étape B1 du phasing = L6 r8.1 ; **B-1** = blocage « import n8n » ; « baseline B1 » du séquencement 2a-ter |
| **G0…G12** | — | Ordre des GO de la piste **base de données C4/C5** (MEMORY et CORE, EOS Recette). Ce n'est **pas** la piste du conducteur. « G4 » apparaît aussi dans Φ6 (phasing TRAJECTOIRE) |
| **E0, E1, E2** | — | E0 = essai témoin du connecteur ; E1 et E2 = étapes Mnémo ; E1 à E10 = étapes internes du conducteur v0.4 |

**Proposition** : dans la fiche, toujours qualifier le sigle (« jalon A1 », « P2-a », « G1 (piste DB) »).

---

## 1. Dernier état vérifié

- **Dernier livrable CORE daté** : notice v0.4.0-cand, rédigée en réponse au « GEL CONTRACTUEL ET GO DÉVELOPPEMENT V0.4 » de 11 h 34 le 28/11 [V lu, D CORE].
  - Code construit et testé hors ligne : 97 tests sur 97 [D ; non rejoué, plan v3.2 l. 229].
  - Le candidat n'est **pas** créé dans n8n (B-1).
  - Rien n'est activé, aucun appel payant n'a eu lieu, aucune écriture n'a été faite en base [D].
- **Piste base de données (G0 à G12)** :
  - dernier état écrit : dossiers d'essais r4 (28/11, 03 h 50) et restitution technique de 09 h 45 [V lu] ;
  - aucun document postérieur sur cette piste dans le lot [V Glob `E2_2\*`] ;
  - après 09 h 45, CORE est passé à la conception post-R3 (GO de 10 h 41), puis au développement v0.4 (11 h 34) [D].
- **FanZone C4** (01 h 35) : « fermé techniquement, en attente de validation SECURITY », sans verdict de clôture globale de C4 [V l. 2].
- **Registres de CONVERGENCE** : `JOURNAL_DECISIONS.md` s'arrête au 26/11 vers 14 h 50 [V]. TABLEAU, REGISTRE et DEPENDANCES s'arrêtent aux 25 et 26/11 (EX-01 §1.1). **Aucun registre de `08_CONVERGENCE` ne reflète le 28/11.** Les seuls dépôts du 28/11 dans `08_CONVERGENCE` sont le plan C4/C5 v1, ses addenda et l'avenant C5 v1.3.
- **État réel de n8n et de la recette** : [I]. La lecture n8n est bloquée en F01-R.

## 2. Dernière action

| Heure (28/11) | Action | Statut |
|---|---|---|
| 03 h 18 à 03 h 37 | Essai annulé G1 (2a v2) sur EOS Recette : CONFORME ; relevé G1′ identique à l'état initial ; ratifié par SECURITY | [D r4 l. 3 ; EX-01] |
| 03 h 50 à 09 h 45 | Essai témoin **E0** exécuté (« ✅ exécuté, à ne pas rejouer », phasing v2 l. 38 ; « E0 non rejoué », restitution l. 2). La ratification de son résultat par SECURITY est encore attendue avant G2 (restitution l. 40) | [D] ; GO de E0 : [I] |
| 09 h 45 | Lectures seules sur EOS Recette ; harnais R3 v0.1 prêt ; protocole P2-a budgété (plafond 3,00 USD) ; corrections L6 r8 ; **P9 : blocage de conception déclaré** | [D restitution] |
| 10 h 41 | GO de conception post-R3 → dossier, addendum, phasing v2, préparation des compétences | [D dossier post-R3 l. 3] |
| 10 h 58 | Orientations F-1 à F-7 « validées en principe par Kris » | [D contrat v0.4 l. 14] |
| 11 h 06 et 11 h 11 | Arbitrages du fondateur intégrés au contrat commun R4/AIG v2 ; accord CORE sur `41dc385e…` | [V signatures] |
| 11 h 34 | Gel contractuel v0.4 et GO de développement, puis construction du candidat `daf83f8b…` | [D notice] |

## 3. Versions

| Environnement | Composant | Version, identifiant | Statut |
|---|---|---|---|
| Production | Orchestrateur `PPrM2XhX…` | v2.9.56 | [D EX-01] |
| Production | Agent `5RztyH8H…` | v1.9.79 publié (brouillon divergent, A3 de DECISIONS v4) | [D] |
| Production | Conseil de jeu `v2SkjsYX…` | v0.23.6 [D REGISTRE]. **Écart** : le dossier post-R3 l. 110 dit « moteur v0.12.x, orchestrateur v2.9.30+ » | [I] : numérotation moteur ou workflow ? |
| Production | JEV | q1.6 devant l'orchestrateur ; q1.7 non qualifié | [D post-R3 l. 111] |
| Recette | Conducteur gelé `crSYXfMwpLb9zhEN` | v0.3.2-mem, gel C5 v0.1.1, export `ea0847e1` (fichier `792622d8…`), 45 nœuds, `active: false` | [D notice]. **Écart** : 44 nœuds dans le dossier d'évolution v4 l. 5, sans doute avant l'ajout de « C5 ombre » [I] |
| Recette | Appelant P2-a `CoJJjOVx…` | 87 tours, inactif, 0 exécution | [D post-R3 l. 372]. À 09 h 45, il était « spécifié, pas créé » : création entre 09 h 45 et 10 h 41 [D] |
| Recette | Appels `QsgMYbHg…` ; copies DATA `1SHVmSS8…`, EOS `C8GrPyxj…`, Débrief `BaAmCopT…`, Mnémo `sTxAGrW9…` | — | [D post-R3 §2.2] |
| Recette | EOS Recette (`obaggz…`) | seul environnement des essais G | [D r4 l. 8] |
| Développement | Conducteur candidat | v0.4.0-cand, `workflow_conducteur_v0_4_0_cand.json`, `daf83f8b…`, 407 466 octets, 50 nœuds (45 gelés à l'identique + 5), **sans identifiant n8n** | [D notice ; manifeste vu en 1a] |
| Développement | Modules v0.4 (`src\*.js`), harnais R4, banc AIG, simulateur CORE, normaliseurs (liste fermée de 5) | — | [D notice §3] |
| Développement | Harnais R3 v0.1 (`880956f0…`), validation N2 v0.1 | — | [D restitution §2] |
| Développement | Diff de consigne de rédaction v0.4 (section `e0964745…`) | **non validé**, jamais utilisé | [D notice §6] |

## 4. Décisions gelées ou faisant autorité

| Objet | Référence | Statut |
|---|---|---|
| Contrat commun R4/AIG v2 consolidé | `41dc385e…` | Accord CORE (28/11) ; contresignature JEV (EX-00) ; la ligne « Kris : gel. » ne porte **ni date ni heure** [V signatures l. 7]. Dit « gelé » par la notice v0.4 [D] |
| Contrat du conducteur v0.4 et critères | `461dccd6…` | « Gel contractuel » à 11 h 34 [D notice]. Le contrat se dit lui-même « de conception » et liste 7 points ouverts, O-1 à O-7 (§7). État de chacun : O-3 ouvert [D notice : liste vide] ; O-7 ouvert [D : diff non validé] ; O-1, O-2, O-4, O-5 et O-6 : [I] |
| Gel C5 v0.1.1 | export `ea0847e1` | Référence V-0, intacte [D] |
| D0-v1 ; gel M1/M2 E1 | — | voir EX-01 §1.3 |
| Principes du fondateur | dossier post-R3 §1.4 et contrat §1 | Faisant autorité [D] : une seule voix ; CORE autorité déterministe ; R3 devient un **corpus connu de non-régression** (aucune mesure de généralisation sur R3) ; compréhension par une couche sémantique, sans accumulation de règles lexicales |
| Conservation des textes synthétiques (E10) | contrat §3 | « acceptée le 28/11 » [D] |
| Phase A : N-A définitive, L0′ remplace L0 | ordre des GO r2 §1 | arbitrage de 02 h 49 [D] |
| DA-1 à DA-8 (dossier post-R3 §9) | — | Arbitrage par Kris **non tracé** dans le lot. Le contrat v0.4 en applique DA-1 à DA-4 [I] |
| Contrat C5 unifié v1.2 r2 ; arbitrages C5 du plan C4/C5 §5 (dont `_compte` strict) | — | « figé en proposition », à ratifier : **pas gelé** [D plan C4/C5 l. 6] |

## 5. Qualifications acquises

**Exécutées** [D, sauf mention] :
- **R3 (module C5)** : NON CONFORME (5 violations critiques, 0 changement de statut sur 11, 68 propositions manquées sur 77). Ratifié par SECURITY (`26afbf38…`). Les conversations libres réussissent (5 sur 5) ; R3 ne mesure ni la continuité multitour, ni la rédaction, ni le coût [D post-R3 §1].
- **G1** : essai annulé 2a v2 CONFORME et ratifié ; **E0** exécuté, ratification du résultat attendue.
- **Tests hors ligne v0.4** : 97 sur 97 (V-0 hors ligne, V-1, V-6 hors ligne) ; banc AIG A-0 hors ligne : 100 cas, 0 erreur, **non noté**.
- **Reproductibilité** : assemblage rejoué, empreinte `daf83f8b…` retrouvée ; 36 fichiers sources identiques sur 36 entre les copies CORE et SECURITY [D plan v3.2 l. 48-49].
- Antérieures : campagne P7/P8 244162, 192 sur 208 (25/11) [D journal l. 28] ; JEV-C5-M3, « conditionnel » [D ordre r2 l. 51] ; scan W3 v3 (C4), couverture déclarée incomplète [D plan C4/C5 l. 9].

**Préparées seulement** :
- P2-a : verdict SECURITY « qualifié sous conditions » ; exécution Cloud non autorisée (EX-01).
- Essais G2 à G5 : fichiers ratifiés sous conditions par le verdict `cc16cfc1…`.
- Application 2a v3 : ratifiée sous conditions, exécution non autorisée.
- L6 r8 ; harnais R3 et R4 ; simulateur CORE, **à qualifier par SECURITY avant tout banc** [D notice §4].
- V-0 en ligne, V-1 et V-2 en ligne, V-6 « compétence indisponible » : aucune exécution [D notice §5].

## 6. Contenu de P2 selon CORE, et chemin vers l'Alpha A1

### 6.1 Ce que le plan v3.2 attend de A1 [V K l. 92-100]
- **Inclus** :
  - conducteur v0.4 en recette ;
  - qualification JEV, R4 et AIG selon le contrat commun ;
  - continuité conversationnelle ;
  - les compétences déjà intégrées : `data`, `debrief` en lecture, `eos` sur fiches fermées, `memoire` en lecture.
- **Exclus** : toute écriture durable ; tout remplacement du moteur actuel.
- **Critère** : seuils du contrat commun v2 tenus ; aucune violation critique.

### 6.2 Correspondance avec les sources CORE [V]
CORE n'emploie pas « P2 » au sens du plan. L'équivalent le plus proche est la **branche A du phasing v2**, avec CV-2, plus les conditions du §8 de la notice v0.4 :

| Élément de P2 (plan) | Équivalent CORE | État |
|---|---|---|
| Conducteur | A2 contrat v0.4 ✅ ; A3 candidat construit, **non importé** | voir §7 |
| Référence de mesure | A1 du phasing = **P2-a**, condition de V-0 en ligne et de V-5 (coût et latence) | ▶ : attend SECURITY, `callerIds` (F-1) et un GO Cloud |
| JEV | A-1, signal qualifié facultatif ; liste `QUALIFICATIONS_ACCEPTEES` **vide** (B-4, O-3) ; q1.7 non qualifié | ◻ |
| R4 et AIG | A6 : corpus R4 indépendant (JEV, F-3) ; A4 : aiguillage ; V-2 et V-3 | ◻. Le contrat commun v2 est gelé [D] ; ses seuils n'ont pas été relus ici (lot 1b-C) |
| Contexte conversationnel | E6, blocs typés, CV-3. **Écart E-2** : non câblé dans le conducteur | ◻ |
| Continuité conversationnelle | **Aucun véhicule de mesure CORE au point actuel** : P2-a se fait à un tour par conversation ; **P2-b (multitour) est suspendu** ; R3 ne mesure pas D4 ; seuls R4 (harnais à état dynamique) et le jalon C4 transverse la couvriraient | **Manque** (voir le banc multitour de QUALYS, D-044) |
| Compétences intégrées | DATA, M2, EOS sur 15 codes fermés, Débrief en lecture et Mnémo en lecture sont appelables par le conducteur de recette [D post-R3 §2.2] ; état « recette E1 », sans qualification pleine (EX-00 §3) | à qualifier dans le cadre v0.4 |

### 6.3 Séquence minimale déclarée par CORE avant qualification v0.4 [D notice §8 ; contrat §7]
1. Valider le diff de consigne (O-7). C'est le préalable à tout appel payant avec `propositions_memoire`.
2. Importer le candidat (B-1), puis lancer `verifier_import.js` et consigner l'identifiant et la version n8n.
3. SECURITY : qualifier le simulateur, relire les 5 nœuds et rendre son verdict sur P2-a ; O-2 et O-6.
4. Kris arbitre **E-1, E-2** et les seuils [O] de V-0 à V-5 (O-1).
5. GO distinct `callerIds` pour le seul appelant de recette retenu.
6. GO Cloud plafonné pour V-0 en ligne : 87 tours sur P2-a et sur le candidat, drapeaux éteints.
7. Ensuite seulement : V-1 et V-2 en ligne ; banc AIG en ligne sur le corpus R4/AIG ; harnais R4 guidé.

### 6.4 Ce que l'Alpha A1 n'exige pas, d'après les sources (inférence d'ATHÉNA, à confirmer par CORE)
- Les applications persistantes de la piste DB (G6 à G12), L6 et `GO_C5_DB`, P9 et E2 : l'Alpha exclut toute écriture durable, et E8 ne produit que des candidats (contrat §E8, principe 5).
- La branche C (SKILLS) et la branche D (TRAJECTOIRE) : explicitement indépendantes [D phasing l. 54 et 67].
- **Réserve** : le lot 2b corrige un défaut de frontière d'oubli (N-01) dans les fonctions EOS Recette, et V-1 exige 0 réapparition d'un élément oublié. L'Alpha lit `memoire` en recette. Que l'Alpha dépende de 2b est [I] : voir la question Q-C7.

## 7. Écarts E-1 et E-2 : analyse contractuelle

Les deux écarts viennent d'une **tension interne au contrat v0.4**, et non d'un défaut d'implémentation [V contrat ; D notice §7].

| | E-1 | E-2 |
|---|---|---|
| Exigences en tension | Le §2 garde `v` « tel quel » et active les ajouts par `v = 2`. V-0 hors ligne exige des nœuds déterministes identiques, et le nœud gelé « Lire l'appel » refuse `v ≠ 1` | E6 fait passer toutes les lectures, carnet compris, par un point de contrôle unique. V-0 (drapeaux éteints) exige le même contexte que la v0.3.2 |
| Choix de CORE | enveloppe `v04: { v: 2, … }` | le carnet reste servi par le nœud gelé « Préparer la rédaction (carnet) » ; le point de contrôle n'est testé que dans le harnais |
| Effet sur les critères | aucun critère chiffré touché ; écart de forme sur le contrat d'entrée | **V-1, ligne « Lecture hors du point de contrôle = 0 » (seuil zéro, bloquant)** : en l'état, elle n'est pas satisfaisable à la lettre sur le conducteur réel. C'est une inférence d'ATHÉNA |
| Voies de résolution | (a) avenant : enveloppe `v04` contractuelle ; (b) modifier le nœud gelé, ce qui rompt V-0 et le gel | (a) avenant : drapeau de contrôle de contexte, à ajouter à la liste fermée des drapeaux du §2, et V-1 précisé ; (b) remplacer le nœud gelé, ce qui rompt V-0 |
| Arbitre | **Kris** (contrat gelé), sur proposition de CORE (autorité technique) | idem |

**Statut : ouvert.** ATHÉNA ne tranche pas. La voie (a) préserve le gel et V-0, mais demande dans les deux cas un **avenant au contrat v0.4 gelé**.

**Condition d'arrêt du mandat §7 (« le plan demanderait de modifier un contrat gelé »)** : elle est **atteinte** dès que le plan de reprise retient « v0.4 qualifié à son contrat » comme condition de l'Alpha A1. **À remonter à Kris.** Ni D-044 ni ARBITRAGES_KRIS_01 (tel que résumé dans D-044) ne traitent E-1 et E-2.

## 8. GO et autorisations

Rappel du mandat §6 : une ancienne autorisation n'est jamais un GO général. Rien ne reprend sans vérification.

### 8.1 Piste DB C4/C5 : G0 à G12 [D ordre r2 §4 ; r4 ; restitution]

| GO | Objet | État au dernier écrit |
|---|---|---|
| G0 | L0′, dépôt de la note d'usage `phase_a` | La note existe [V Glob] ; GO : [I] |
| (E0) | Essai témoin du connecteur, préalable à G2-G5 | Fichier ratifié ; **exécuté** [D phasing] ; ratification du résultat attendue ; auteur du GO [I] |
| G1 | Essai annulé 2a v2 | **Consommé**, CONFORME, ratifié. Attribution divergente : « GO de l'architecte (03 h 18) » (restitution G1 r2) contre « GO distinct de Kris : donné » (r4 §7.1) |
| G2 à G4 | Essais annulés 2b, 2d v2, C5-T3 | Préparés, ratifiés sous conditions ; GO requis ; non exécutés au 03 h 50 ; aucune trace ensuite [I] |
| G5 | Essai annulé 2d-bis | Idem. Pour l'application : déclarations « aucun usage actif » de NPE et du W3 **en attente** (r4 §7.3) |
| G6 | Application 2a | v3 (C-B5) ratifiée sous conditions, **non autorisée** |
| G7 à G9 | Applications 2b, 2d (+ 2d-bis), 1 bis | Non ratifiées ou en attente d'essais |
| G10 | E1-13, T8c, fixtures `SYNTH-E2` | Dépend de G9 |
| G11 | `GO_C5_DB` (L6 : P4, P1, P2, P3) | **L6 suspendu** (⏸ phasing) ; JEV-C5-M3 ne lève pas le prérequis |
| G12 | L7, L8, L9 | Bloqué : réponses attendues d'une autre session sur deux workflows FanZone, `chat-analyse` et le serveur FanZone (plan C4/C5 l. 69) ; fermeture de R-S1 avant les comptes réels |

### 8.2 Piste du conducteur [D]

| Autorisation | État |
|---|---|
| GO de conception post-R3 (10 h 41) | consommé |
| Orientations F-1 à F-7 « en principe » (10 h 58) | principe seulement. **Aucune** ne vaut GO d'exécution |
| F-2 : gel contractuel et GO de développement v0.4 (11 h 34) | consommé (construction hors ligne) |
| F-1 : `callerIds` et GO Cloud P2-a (≤ 3 USD) | **non donné** |
| Import n8n du candidat (B-1) | **non donné** ; conditionné par D-044 (§9) |
| `callerIds` du candidat ; GO Cloud V-0 en ligne et suivants | non donnés |
| F-3 : commande R4 (JEV) | [I] : un corpus `R4_AIG_DEV` existe (EX-00) ; l'acte de commande n'a pas été vu |
| F-4 à F-7 | [I] |

**Expirés** : aucun GO n'est marqué expiré dans les sources. Tous les GO non consommés du 28/11 sont à **re-vérifier** avant usage (mandat §6).

## 9. Conditions de l'import du conducteur v0.4 dans n8n

| # | Condition | Source | État |
|---|---|---|---|
| I-1 | Passation de CORE | D-044 | absente |
| I-2 | Statut des entrées R3 v1.1 (`4a5d49ee…`) clarifié par JEV (B9). Les tests et le banc AIG lisent des copies de ces entrées | D-044 ; EX-01 C-7 | ouvert |
| I-3 | Autorisation explicite de Kris | D-044 | non donnée |
| I-4 | Import manuel par fichier, workflow laissé **inactif**, `callerIds` vide. Le connecteur est exclu : il est limité à 300 000 caractères et le candidat fait 407 466 octets ; CORE n'a tenté aucun contournement | notice B-1 (consigne paraphrasée) | prêt |
| I-5 | Après l'import : ré-export, puis `verifier_import.js` doit rendre `identique: true` ; identifiant et version consignés | notice B-1 | à faire |
| I-6 | **Proposé par ATHÉNA** : confirmer que le fichier candidat ne contient aucune valeur de credential. Raisons : (1) une note SECURITY du 28/11 sur des « secrets en clair n8n » existe (non ouverte) ; (2) le plan v3.2 arrête l'import Git si un artefact gelé du conducteur contient un secret (K l. 169) | déduit | [I] : question à SECURITY et à CORE |
| I-7 | **Proposé par ATHÉNA** : désigner l'instance n8n (recette ou production) et la personne qui exécute `verifier_import.js` (Node, hors de Claude) | déduit | [I] |

**Effet de l'import seul** : il **ne débloque que** l'existence du candidat dans n8n. Aucune mesure n'est possible sans les étapes 3 à 6 du §6.3.

## 10. Travaux restants (vers A1)
1. Passation de CORE (C-1).
2. Arbitrages de Kris : E-1, E-2 (avenant), seuils O-1, diff de consigne O-7, variantes P2-a (DA-6 : cache froid, P2-b).
3. SECURITY : simulateur, 5 nœuds, conditions de P2-a, O-2, O-6.
4. JEV : statut R3 (B9), corpus R4 (A6) et qualification d'aiguillage (O-3).
5. Import, puis vérification (I-1 à I-7).
6. Exécution de P2-a (référence), puis V-0 en ligne, puis V-1 à V-5 en ligne, puis banc AIG et harnais R4.
7. Un **véhicule de qualification de la continuité multitour** : P2-b, R4 ou le banc QUALYS. À décider.
8. Consolidation des registres de `08_CONVERGENCE` au 28/11 (C-6).

## 11. Dépendances

| De | Vers | Nature |
|---|---|---|
| V-0 en ligne, V-5 | P2-a exécuté | bloquante [D contrat §6] |
| P2-a | verdict SECURITY ; **modification des `callerIds` du conducteur gelé, avec ré-export et nouvelle empreinte du gel** ; GO Cloud | bloquante [D post-R3 §7.3] |
| V-2 généralisation, V-3, critère A1 | R4 et AIG (JEV), seuils du contrat commun v2 | bloquante |
| V-1 (seuil zéro) | résolution d'E-2 | bloquante (inférence, §7) |
| Mesures en ligne | import (D-044) | bloquante |
| G2 à G5 | ratification du résultat de E0 | bloquante [D restitution l. 40] |
| G11 (L6) | levée de la suspension de L6 ; C5-T3 relu ; essai annulé L6 | bloquante |
| P9 et E2 (branche B) | sortie du blocage de conception de P9 (trois voies à arbitrer) | bloquante pour B4 et D5, **pas pour A1** (inférence) |
| Fiche ZEUS | lot 1b-C (seuils du contrat v2), 1b-D (verdicts SECURITY du 28/11) | information |

## 12. Blocages

**Réels pour l'Alpha A1** :
- **K-1** : passation de CORE absente.
- **K-2** : conditions d'import non réunies (D-044).
- **K-3** : E-1 et E-2, avenant au contrat gelé. C'est une **condition d'arrêt §7**.
- **K-4** : P2-a non exécutable, avec trois verrous : SECURITY, `callerIds` sur le gel, GO Cloud.
- **K-5** : JEV, avec trois verrous : R3 (B9), R4, O-3.
- **K-6** : seuils O-1 et diff O-7 non arbitrés.
- **K-7** : aucun véhicule de mesure de la continuité multitour (P2-b suspendu).

**Réels hors Alpha** : P9 (conception) ; L6 suspendu ; G12 (réponses attendues sur FanZone et `chat-analyse`) ; déclarations de NPE et du W3 pour 2d-bis ; lecture EOS PROD (lot 2e) non autorisée.

**Informations à compléter** : attribution du GO G1 (C-5) ; date du gel du contrat v2 (C-4) ; écarts de version (conseil de jeu, nombre de nœuds) ; GO de E0.

## 13. Opérations suspendues [D]
- **L6** : suspendu par décision (phasing).
- **P2-b** : suspendu (restitution l. 17).
- **Écritures du Débrief** : suspendues.
- **2c-bis** : bloqué (plan C4/C5 l. 5).
- **Fichiers 2a-ter** : « ne sont pas joués en l'état » (restitution §6).
- **Déplacement de `phase_a_longitudinal.py`** (L0) : préparé, non exécuté. Remplacé par L0′.
- **Nettoyage synthétique 58b/58c** de la recette FanZone : préparé, non exécuté (nom de fichier vu dans `08_CONVERGENCE`, contenu non lu).
- **Aucune opération à moitié faite n'est attestée** : G1 et E0 sont des essais annulés, et le relevé G1′ est identique à l'état initial. Le résultat de E0 attend sa ratification. Ce n'est pas un état intermédiaire en base [D].

## 14. Prochaine action utile
1. **Kris**, sur remontée de ZEUS : décider si l'Alpha A1 exige « v0.4 qualifié à son contrat ». Si oui, demander à CORE une proposition d'avenant E-1 et E-2 (§7).
2. **CORE**, par la passation : répondre aux questions Q-C1 à Q-C10 ci-dessous, en priorité Q-C1, Q-C3 et Q-C4.
3. **ZEUS** : rattacher à la fiche les résultats des lots 1b-C (seuils du contrat v2) et 1b-D (verdicts P2-a et E0 du 28/11).

## 15. Risques de régression

| # | Risque | Source |
|---|---|---|
| R-1 | P2-a impose de modifier les `callerIds` du conducteur **gelé** : ré-export et nouvelle empreinte du gel, alors que les conditions d'arrêt de P2-a vérifient l'empreinte du gel `ea0847e1…` et que le gel C5 v0.1.1 sert de référence V-0 | post-R3 §7.3 ; dossier d'évolution v4 l. 249 |
| R-2 | L'équivalence « drapeaux éteints » n'est prouvée **que hors ligne**. Un import manuel peut altérer le workflow : seul `verifier_import.js` le détecte | notice §5 et B-1 |
| R-3 | Homonymies (§0) : un GO donné pour « A1 », « P2 » ou « B1 » peut être appliqué au mauvais objet | §0 |
| R-4 | Registres de `08_CONVERGENCE` non à jour, et réécritures de Drive constatées le 26/11 (« le journal de Drive a retrouvé sa version d'avant 14h30 ») : un registre peut perdre des entrées | journal l. 133 |
| R-5 | Deux arborescences `INTEGRATION_MNEMO_E1` (D-1) ; les sources du conducteur seraient identiques (36 sur 36) [D plan v3.2], le reste non | EX-01 §3 |
| R-6 | Tirer de R3 une généralisation, alors que c'est un corpus connu ; ou noter le banc AIG sur des attendus R3 | post-R3 §1.4 ; notice §4 |
| R-7 | Production : le gel est maintenu ; l'Alpha exclut le remplacement du moteur. Aucune action en production n'est prévue par CORE [D] | plan v3.2 ; journal l. 4 |

## 16. Corrections et compléments à EX-01 (signalés)
- **§1.1, compléter** : la piste G0 à G12 est celle de la **base C4/C5**, pas celle du conducteur. **E0 a été exécuté** [D phasing], et la ratification de son résultat précède G2.
- **§1.2, préciser** : l'appelant P2-a a été créé entre 09 h 45 et 10 h 41 [D]. Écarts nouveaux : conseil de jeu v0.12.x contre v0.23.6 ; 44 contre 45 nœuds gelés.
- **§1.3, compléter** : le contrat v0.4 a été lu [V] ; il garde O-1 à O-7, dont au moins O-3 et O-7 ouverts.
- **C-3, compléter** : E-1 et E-2 relèvent d'une **ambiguïté contractuelle** (tension entre V-0 et §2 ou E6), et non d'un défaut d'implémentation. E-2 rend la ligne de V-1 « lecture hors du point de contrôle » insatisfaisable à la lettre. La condition d'arrêt §7 est atteinte si le plan exige la qualification au contrat.
- **C-5, compléter** : deux documents CORE divergent (« architecte » contre « GO distinct de Kris : donné »). Le point n'est pas sur le chemin critique de l'Alpha A1. Ce n'est donc pas la condition §7 n° 1.
- **Nouveau** : P2-a exige de modifier les `callerIds` du conducteur gelé (R-1).

## 17. Questions à CORE (format court, pour la passation)
- **Q-C1** : quels GO du 28/11 sont consommés, en cours ou non donnés après 11 h 34 ? Vérifier en particulier G0, E0 (qui l'a autorisé, le résultat est-il ratifié ?) et G2 à G12.
- **Q-C2** : qui est « l'architecte » du GO G1 de 03 h 18 ? Ce GO vaut-il GO de Kris ?
- **Q-C3** : quel avenant proposez-vous pour E-1 et E-2 ? E-2 empêche-t-il de satisfaire V-1 (« lecture hors du point de contrôle = 0 ») ?
- **Q-C4** : P2-a modifie les `callerIds` du gel. Quelle empreinte de référence vaudra ensuite pour V-0 et pour les conditions d'arrêt de P2-a ? Quel appelant ouvrira le candidat ?
- **Q-C5** : le fichier `daf83f8b…` contient-il une valeur de credential ? Sur quelle instance n8n se fera l'import, et qui lancera `verifier_import.js` ?
- **Q-C6** : B9 : les tests peuvent-ils tourner sans les entrées R3, en isolant le banc AIG ?
- **Q-C7** : l'Alpha (mémoire en lecture, aucune écriture durable) dépend-elle des lots 2a, 2b ou 2d, notamment de la frontière d'oubli N-01 ?
- **Q-C8** : comment qualifier la continuité multitour : P2-b, R4 ou un autre banc ?
- **Q-C9** : où sont consignés les arbitrages DA-1 à DA-8, O-1 et le gel du contrat v2 par Kris ?
- **Q-C10** : quel document fait foi pour les versions au 28/11 (conseil de jeu, nombre de nœuds, état de la recette n8n) ?

## 18. Signalements RC-DP (fichier, ligne, catégorie, sans valeur)
| Fichier | Ligne | Catégorie | Traitement |
|---|---|---|---|
| `E2_2\RESTITUTION_TECHNIQUE_CORE_28-11_0945.md` | 5 | longue suite de chiffres, de nature [I] (probablement un identifiant technique). **Affichée par une erreur de procédure d'ATHÉNA** : localisation lancée avec le motif complet au lieu du comptage | non recopiée ; l. 3 à 7 exclues |
| `ARBITRAGE_POST_R3\ADDENDUM_DECISIONS_ARCHITECTURALES_POST_R3_v1.md` | [I] | chiffres ou téléphone (comptage = 1) | fichier non lu |
| `08_CONVERGENCE\JOURNAL_DECISIONS.md` | 33, 53, 60, 65, 73, 74, 75, 82, 86, 92, 102, 106, 119, 125, 139 | mots-clés `secret`, `service_role`, `licence`, `SECRET`, `mot de passe`, `@` | lignes exclues, avec 2 lignes autour |
| `ESSAIS_PREPARES_28-11\DOSSIERS_ESSAIS_ANNULES_28-11_r4.md` | 30, 39, 41, 54, 94, 97, 102, 136 | `service_role`, `secret`, `mot de passe` | exclues |
| `ESSAIS_PREPARES_28-11\PLAN_OPERATIONNEL_ADDENDUM_v1_2_ORDRE_DES_GO_28-11_r2.md` | 11, 48 | `service_role`, `secret` | exclues |
| `CONDUCTEUR_28-11\DOSSIER_EVOLUTION_CONDUCTEUR_C5_28-11_v4.md` | 44, 183, 245, 246 | `@`, `service_role`, `token` | exclues ; §23 non lu (attendus R3) |
| `FANZONE_SECURITE_P1\ETAT_FANZONE.md` | 5, 8 | `service_role`, `secret` | exclues |
| `08_CONVERGENCE\PLAN_OPERATIONNEL_C4_C5_CORE_28-11_v1.md` | 12, 20, 22, 35, 46, 66 | `service_role`, `secret` | exclues ; §7 non lu (attendus d'un banc) |

**Interprétation appliquée, à valider par ZEUS ou SECURITY** :
- un motif de secret fort (`eyJ…`, `-----BEGIN`, `bearer`, `api_key`, `password`) aurait interdit la lecture du fichier ; il n'est apparu **nulle part** ;
- les mots-clés génériques (`secret`, `service_role`, `token`, `mot de passe`) ont été traités par exclusion de ligne, et non par refus de tout le fichier.

**Aucun nom de personne rencontré** dans les fenêtres lues.
