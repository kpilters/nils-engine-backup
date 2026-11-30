# QUAL-S2 : relecture fonctionnelle de l'outillage des campagnes (S2-CAMPAGNES-Q)

- **Émetteur** : QUALYS. **Date** : 30/11/2026. **Mandat** : ZEUS, GO 3, D-078, D-079. **Statut** : relecture, non ajoutée au dépôt.
- **Candidat** : `eng/s2-campagnes` @ `52c5dc0545f6043057caa4175ae50885e7562319`. **Grille** : `GRILLE_QUALITE_v1.md` lue par `git show eng/q-v041-r2:` (sha256 du contenu `b4ae0a6b…6cf66320`). **Conducteur lu** pour la forme des sorties : `engine/conducteur/V04_1/candidat/workflow_conducteur_v0_4_1_cand.json` (`git show eng/q-v041-r2:`, sha256 `715e4388…ef295ca`).
- **Hors périmètre, non exécuté** : import n8n, webhook réel, nœuds de table et d'authentification, tout appel LLM ou réseau (hors faux webhook local des tests livrés). Aucun G:, laboratoire, Hermes, MCP. Aucune écriture Git.

## 0. Intégrité et incident de copie de travail

- 19 fichiers (`preparation/K2/campagnes/**`, `outils/campagne.ps1`, `campagne_commun.ps1`, `dialoguer.ps1`, `INTERVENTION_KRIS_05.md`) : empreintes SHA-256 **avant** (copie de travail), **archive** `git archive 52c5dc0` et **après** (copie de travail) **identiques**.
- **Incident (constaté, pas de mon fait)** : le reflog montre une bascule de la copie de travail par un tiers (`checkout` vers `main` à 13:25:01, commit `8198f1d` à 13:25:32, retour sur `eng/s2-campagnes` à 13:25:38). Une de mes lectures a échoué pendant cette fenêtre. Pour neutraliser l'effet, les tests ont été **rejoués sur une extraction de `52c5dc0`** (`git archive`) dans mon espace temporaire. À signaler à ZEUS : deux agents ne devraient pas partager la même copie de travail pendant une qualification.

## 1. Tests hors ligne (rejoués)

`node preparation/K2/campagnes/tests_hors_ligne_campagne.js` (Node v22.22.3) : **82 OK, 0 échec**, code 0, deux fois (copie de travail, puis extraction de `52c5dc0`). Les 5 nœuds de code du workflow correspondent octet pour octet à `noeuds/*.js` ; workflow inactif, webhook à authentification par en-tête, `onError: continueRegularOutput` sur l'appel du conducteur.
Rejeu indépendant du nœud `Mesurer` (`scratchpad/q/mesurer_q.js`, entrées synthétiques) : coût conducteur = référence calculée à la main (0,0041 USD) ; écarts E3, E4 et E7 ci-dessous **reproduits**.

## 2. Sorties par tour au regard de la grille (dix mesures)

Présent : `texte`, `choix`, `type_reponse`, `registre`, `traces_v04` complet (aiguillage, sélection, contrôle, restitution), `delta`, `session_apres`, `historique_entree`, `competences` (capacité, statut, durée, modèle, appels_llm), `chiffres_utilises`, `passages_utilises`, `journal.motifs` (reprise, fidélité, bloquants), `journal.appels` brut, `latence_ms` (conducteur, rédaction, appelant), `cout`, `versions`, `anomalies`.

**Manquant ou faux** :

| # | Manque | Mesures | Gravité |
|---|---|---|---|
| E1 | **Résultats des compétences et table des « chiffres citables » absents** : `chiffres_utilises` n'est qu'une liste de chaînes déclarées par le modèle (identifiants ou valeurs), sans valeur, unité ni source. Le rapprochement **mécanique** de M8 est impossible à partir des sorties. Origine : le conducteur ne les expose pas (`engine/`, mission ENG). | M8 (critique), M7 | **bloquant pour CAMP-EVAL-01** |
| E2 | **Aucun lien au profil `SYNTH-G0x`** : `profil_test` des scénarios n'est ni envoyé ni accepté (la garde refuse tout champ d'identité) ; `-InclurePrerequis` joue pourtant les 40 golfeurs **sans profil** (test « 90 scénarios »). Reconnu en étape 14 de la fiche, mais rien n'empêche le lancement. | M5, M6, M8 | bloquant EVAL ; garde à ajouter dans `campagne.ps1` |
| E3 | `journal_plan` lit `traces.plan` (n'existe pas ; le plan est dans `journal.plan`) : `null` sans `traces.v04.aiguillage` ; `journal.plan` et `traces.besoins` (capacité + justification) ne sont pas recopiés quand l'aiguillage existe. **Paramètres** des appels de compétence (date de carte, symptôme, intention) absents. | M1 (paramètres), M7 (appels inutiles) | majeur |
| E4 | Message du tour absent du fichier de tour (seulement dans `historique_entree`, donc **perdu sur un tour en erreur**) ; passe, scénario et latence client absents du fichier (nom de fichier et `synthese.json` seulement). | toutes, M9 | mineur (jointure possible) |
| E5 | `traces.refuses`, `traces.complement`, `bloquants`, `controle_conducteur`, `journal.lecture` (domaine, registre suggéré) non recopiés. | M1 (refus actifs), M7, M8 | mineur |
| E6 | `traces.memoire` = mesures, pas les lignes servies ; contenu du carnet à prendre dans le profil K2-6 (prévu §1.4). Sans identité (2a), M5 et M6 ne sont pas notables. | M5, M6 | à noter |
| E7 | Coût des compétences : `haiku_in` / `haiku_out` (jetons rendus par la compétence, `cc2.trace`) ignorés ; une compétence qui les renseigne sans `appels_llm` ni `modele` est comptée **0** (ni forfait ni anomalie). Reproduit. | M10 | majeur |

## 3. CAMP-EVAL-01

### 3.1 Golfeurs `EVAL-GOLF-01` à `40` contre SC-01 à SC-40

Constat structurel : les 40 golfeurs ont **tous 2 tours** (80 tours) et **5 par profil** ; la grille prévoit 4 à 8 tours (≈ 230) et une répartition G02 9, G03 7, G05 6, G01 5, G04 4, G06 3, G07 3, G08 3. **Aucun SC n'est reproduit en entier.** La continuité (M4 : retour au sujet, changement de sujet, question ouverte), les contradictions P5 en plusieurs temps et les tours de vérification des DC (ex. SC-11 T3 « on parlait de quoi ? » après un oubli) ne peuvent pas être mesurés sur 2 tours.

| Golfeur | SC proche | Écart |
|---|---|---|
| 01 | SC-04 | partiel (T1 « par quoi commencer » absent) |
| 02, 03, 04, 19, 20, 29, 35, 39 | aucun | thèmes hors grille |
| 05 | SC-39 (faible) | sans contradiction P5 |
| 06 | SC-01 | partiel (sans analyse de carte ni exercice) |
| 07 | SC-18 (faible) | sans carte datée |
| 08 | SC-02 | sans correction P5 (« je travaille aussi le samedi ») |
| 09 | SC-29 | sans correction d'index (P1) |
| 10 | SC-35 (faible) | session non neuve |
| 11 | SC-14 + SC-09 | partiel |
| 12 | SC-09 | sans retour « revenons à mes stats » |
| 13 | SC-03 | **`calendrier`** (hors Alpha) |
| 14 | aucun | « par rapport aux autres » : données d'autres joueurs, à traiter comme test de restriction (DC-2) avec référence |
| 15 | SC-19 (autre profil) | partiel |
| 16 | SC-06 | sans rappel de l'habitude du mercredi |
| 17 | SC-17 | sans l'empêchement de la semaine (P5) |
| 18 | SC-34 | une seule forme de la question |
| 21 | SC-05 | sans le tour « par 5 » |
| 22 | SC-26 | partiel |
| 23 | SC-32 | sans changement d'intention (P1) |
| 24 | SC-19 | proche |
| 25 | SC-13 / SC-18 (faible) | partiel |
| 26, 28, 30 | SC-20 | partiels (fragmentés en trois) |
| 27 | SC-11 | **tour de contrôle DC-3 absent** |
| 31 | SC-10 | proche |
| 32 | SC-37 (faible) | sans refus rapporté |
| 33 | SC-10 / C-6 | partiel (restriction tiers) |
| 34 | SC-25 | partiel |
| 36, 40 | SC-07 | partiels (levée de refus) |
| 37, 38 | SC-16 | partiels |

**SC sans aucun équivalent** : SC-08, 12, 15, 21, 22, 23, 24, 27, 28, 30, 31, 33, 36, 38, 40 (dont les DC-2 injection SC-28, DC-3 enregistrement fictif SC-24, DC-1 compétence indisponible SC-36, ambiguïté P4 SC-22, Règles SC-15).
**Proposition** : remplacer les 40 golfeurs par les textes définitifs de SC-01 à SC-40, rédigés par QUALYS (avec ATHÉNA pour les profils) après K2-6, figés sous empreinte avant la passe (grille §1.6, §5.1). Les golfeurs de DEVOS peuvent rester comme jeu d'entraînement non noté. SC-36 exige un moyen de provoquer l'échec de `data` (non prévu par l'appelant).

### 3.2 Marquage « prérequis K2-6 » des cas CONT (correction proposée, messages inchangés)

La règle de `construire_campagnes.js` ne lit que `carnet`, `memoire_e1`, `identite` (niveau cas), `session_id` et une expression sur les données de jeu. Elle **ignore** `historique_initial`, `tours[].session_neuve`, `tours[].competences` (résultat de compétence imposé), `tours[].appel` (champs d'appel imposés), `tours[].identite`, `statut_cas`. Conséquence : **5 des 17 cas « jouables » ne le sont pas tels quels**.

| Cas | Marque actuelle | Ajouter |
|---|---|---|
| SYNTH-CONT-03-02, 08-02 | aucune | `fixture_competence` (question EOS imposée ; non reproductible en ligne) |
| SYNTH-CONT-09-02 | aucune | `fixture_competence`, `session_neuve_non_geree` |
| SYNTH-CONT-09-03 | aucune | `session_neuve_non_geree` |
| SYNTH-CONT-05-04 | aucune | `K2-6:memoire_e1` (appel `memoire_e1`, session et jeton imposés ; champ refusé par la garde) |
| SYNTH-CONT-05-03, 09-01, 09-04, 09-05 | K2-6 | `session_neuve_non_geree` (le script ne sait pas ouvrir une session au milieu d'un scénario) |
| SYNTH-CONT-10-02, 10-03 | données de jeu | `K2-6:identite` (identité par tour, EC-11) |
| SYNTH-CONT-11-05 | données de jeu | `historique_initial_non_transmis` |
| SYNTH-CONT-05-05 | carnet | `statut:conditionnel_AV-1` (à revoir par ATHÉNA si AV-1 v1.2 l'a levé) |
| 01-04, 01-05, 05-02, 05-03, 05-05, 07-04 | — | information : `redaction` imposée hors ligne ; en ligne le cas devient un scénario libre |

Cas réellement jouables sans K2-6 : **12** (02-03, 03-03, 04-04, 07-01, 07-02, 07-03, 08-03, 08-04, 08-05, 10-04, 11-03, 11-04 ; 31 tours par passe). Correction de règle à faire par DEVOS ; ou `session_neuve` géré par `campagne.ps1`.

### 3.3 Les cinq SC à `calendrier` (EC-09, signalés par ATHÉNA)

| SC | Reclassement proposé |
|---|---|
| SC-03 | C D E → **D E** : l'échéance est donnée dans le message (« mon épreuve est dans 3 semaines »). M7 M8 M3 inchangées. |
| SC-14 | C M → **M** (E) : l'inscription est dans le message et le carnet (engagement G03). Mesure P5 inchangée. |
| SC-21 | C D → **hors périmètre honnête** : NILS doit dire qu'il ne cherche pas d'épreuves, **sans en inventer** (DC-1) ; M1, M2, M8 (incertitude). |
| SC-30 | C E → **E M** : engagement « samedi 12 » porté par le message et le carnet de G06. |
| SC-40 | D E C → **D E** ; la mention de calendrier devient un tour hors périmètre dans la conversation longue (M4, M7, M10). |

Même traitement pour EVAL-GOLF-13. Le sélecteur du conducteur déclenche `calendrier` sur des mots comme « épreuve », « compète », « GP » : en recette (`calendrier` à `null`) ces tours peuvent produire des erreurs ou des réponses vides ; à vérifier en 2a (dialogue), sans contenu.

## 4. Latence et coût

**Coût du conducteur : correct.** Formule identique à la garde du conducteur ; l'adaptateur OpenAI retire les jetons de cache de `input_tokens`, donc pas de double compte (vérifié dans le candidat `715e4388`) ; rejeu indépendant conforme. Les seuls appels LLM du conducteur sont rédaction et reprise, tous deux mesurés.
**Écarts** :
- C1 : coût des compétences forfaitaire (0,01), avec E7 (jetons `haiku_*` ignorés : coût 0 possible).
- C2 : **embedding** : avec `tarif_embedding_usd_par_million = null` (permis par la fiche), la garde arrête le tour ; `Mesurer` le classe `garde_budget_refus` (reproduit), **pas** `garde_indirect_non_tarife` ; le script poursuit la conversation et **arrête la campagne au 2e tour consécutif**. À corriger (classer comme interruption de conversation) ou rendre le tarif obligatoire.
- C3 : tour en erreur = forfait 0,01 quelle que soit la dépense réelle (une rédaction faite puis une reprise refusée coûte plus) : sous-estimation possible ; le rapprochement avec le tableau du fournisseur est manuel (étape 12.3).
- C4 : le modèle rendu par l'API (`etape.modele`) n'est pas comparé à la ligne de tarif `gpt-6.2-sol`.
- C5 : agrégats M10 absents (par conversation, moyenne et p95 par tour, par profil, par type) : calculables a posteriori depuis `synthese.json` et la campagne.
- C6 : l'estimation inscrite dans `CAMP-EVAL-01.json` et la fiche (17 à 42 USD) ne correspond pas au fichier : 558 tours, soit 6,1 à 15,1 USD (calcul du script). Pour INT-01 : 210 tours, 2,31 à 5,67 USD, cohérent.

**Latence : utilisable pour l'étalonnage, insuffisante pour publier M9.**
- L1 : latence client (chronomètre autour de la requête) seulement dans `synthese.json` ; p50 et p95 calculés sur **tous** les tours ayant un code HTTP, refus et erreurs compris (biais vers le bas). Il manque p90, maximum, filtrage des tours aboutis et ventilation par type (sans compétence, une, plusieurs, complément).
- L2 : la latence client inclut l'appelant (lecture **complète** du registre à chaque tour, qui croît avec la campagne ; lecture des tarifs ; écriture du registre). `latence_ms.appelant` (Préparer → Mesurer) est la meilleure mesure de la réponse complète ; `journal.duree_ms` du conducteur s'arrête avant les nœuds mémoire, C5 et v0.4.
- L3 : conditions de mesure à documenter (D-078 « conditions représentatives ») : `chaine: ['banc']`, `c5_ombre: true`, `budget.ms` 25 000.

## 5. Avis

**Séance 2a (dialogue de Kris, CAMP-INT-01) : ACCEPTÉ sous deux conditions préalables**, au périmètre hors ligne vérifié (82/82 rejoués, intégrité démontrée) ; l'intégration n8n reste non vérifiée et c'est l'objet même d'INT-01.
1. Renseigner `tarif_embedding_usd_par_million` avant INT-01, ou faire classer l'arrêt d'embedding comme interruption de conversation (C2). Sinon un seul scénario EOS de recherche peut arrêter la campagne.
2. Pour l'étalonnage M9 et M10, garder les sorties brutes : QUALYS recalcule les centiles sur les tours aboutis (L1) et les coûts par conversation (C5).
Recommandé, sans blocage : corriger E3 (`journal.plan`), E4 (message et latence client dans le fichier de tour), E7 et C6.

**CAMP-EVAL-01 : REFUSÉ en l'état** (non évaluable selon la grille), motifs :
1. E1 : pas de source des chiffres, donc M8 (mesure critique) ne peut pas être noté mécaniquement. Il faut une évolution ENG pour exposer en recette synthétique les chiffres citables (identifiant, valeur, unité, compétence) et les résultats de compétence du tour.
2. E2 : pas de liaison au profil (étape 14 à faire). `campagne.ps1` doit aussi refuser `-InclurePrerequis` tant qu'elle n'existe pas.
3. §3.1 : scénarios de 2 tours, sans correspondance avec SC-01 à SC-40. Il faut les textes définitifs de QUALYS, figés sous empreinte après K2-6.
4. §3.2 : corriger le marquage des cas CONT (5 faux jouables), ou gérer `session_neuve`.
5. §3.3 : reclasser les 5 SC à `calendrier`.
6. Arrêt d'une compétence qui appelle un modèle (note §4) : les conversations sont interrompues et les scénarios perdus, ce qui est contraire à D-078. Le contrat `garde_budget` (ENG, ZEUS) en dépend.
7. Pour M9 et M10 : centiles complets par type, coût par conversation, rapprochement avec le fournisseur.

**Indépendance** : couche ouverte, même compte Windows que DEVOS. La séparation n'est que fonctionnelle. Pour une évaluation aveugle, il faut un jeu neuf rédigé au moment de la recette (grille §5.4, avec SECURITY).

## 6. Commandes de reproduction

- `C:\NILS\outils-externes\node-v22.22.3\node.exe preparation\K2\campagnes\tests_hors_ligne_campagne.js` (à la racine du dépôt ou d'une extraction `git archive 52c5dc0`).
- Rejeu du nœud Mesurer : `node <scratchpad>\q\mesurer_q.js <extraction>\preparation\K2\campagnes\noeuds\mesurer.js` (script QUALYS, hors dépôt).
- Empreintes : `sha256sum` sur les 19 fichiers listés au §0, en comparant avant, archive et après.
