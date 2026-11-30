# K2-6 — Profils de golfeurs de test pour la recette (SYNTH-G01 à G08) — v1

- **Mission** : S2-PROFILS. Mandat de ZEUS du 30/11/2026, GO 3. **Auteur** : ATHÉNA. **Date** : 30/11/2026. **Version** : 1. **Statut** : proposition, **non gelée**. Aucune opération Git, aucune connexion, rien n'a été exécuté.
- **Cadre** : D-078 (évaluation réelle) ; paquet K2, ligne K2-6 (`preparation/K2/PAQUET_K2.md`) ; grille QUALYS `qualification/evaluation/GRILLE_QUALITE_v1.md` (§4.1, §4.2) ; inventaire ENG-04 (`preparation/ENG-04/ECARTS_RECETTE_PRODUCTION_v1.md`, I-01 à I-10, EC-09, EC-11).
- **Notation** : [V] vu par ATHÉNA dans le dépôt ; [D] déclaré par une source ; [H] hypothèse ; [I] inconnu, à établir avant d'écrire les scripts.
- **Sources structurelles vues** : nœud d'identité du conducteur v0.4.1 (`engine/conducteur/V04_1/candidat/workflow_conducteur_v0_4_1_cand.json`, l. 31, 56, 69) ; fonction `carnet_lire_pour_tour` (`docs/reference/patrimoine/integration_mnemo_e1/v2/installation_M1_01_v2/BLOC_TRANSPORT_M1_01_v2_reference.sql`) ; précédent de fixtures synthétiques SYNTH-E1 (`.../v2/essai_annule_M2_01/BLOC_TRANSPORT_M2_01_fixtures_reference.sql`) ; chaîne d'identité FanZone (`.../v2/E2_0/REPONSE_FANZONE_E2-0_...md` §2.3).

---

## 0. Réponse courte

1. Huit profils fictifs, chacun fait d'un **compte de test**, d'une **fiche joueur « moi »**, d'un **carnet** (compte et fiche), de **cartes datées sur des parcours fictifs** et d'un **historique d'index**. Le §2 donne le contenu de chaque profil et ce qu'il permet de mesurer.
2. Le carnet est entièrement spécifiable aujourd'hui (structure vue, précédent SYNTH-E1). Les **cartes, l'index et les parcours** dépendent de tables que le dépôt ne décrit pas (lecture de `data` par `nils_analyse_carte`) : colonnes **[I]**, à établir par le relevé ENG-04 (sections 02 et 03 sur `resultats` et `analytics`) et par la levée d'EC-11.
3. **Trois points bloquent l'application** et demandent un arbitrage ou une réponse (§5) :
   - **EC-11** : tant que la base lue par `data` et `debrief` n'est pas établie, aucun profil avec identité ;
   - **admission des comptes par le conducteur** (O-1) : en contexte `banc`, un compte n'est admis que s'il figure dans une constante du code (`RECETTE_DONNEES_REELLES`) ; ajouter huit comptes modifie le conducteur. En contexte `pilote`, l'admission passe par `kg_reglage.conducteur_comptes` (donnée). **Ouvert, arbitrage de Kris** ;
   - **réservation des tours** pour `memoire` (`nils_orch_etat`, `nils_orch_tours`, sessions `s-e1-*`) : qui l'écrit pendant la campagne est **[I]** (K2-5).
4. **Contradiction signalée à ZEUS** : cinq scénarios de la grille mobilisent `calendrier` (SC-03, 14, 21, 30, 40), compétence hors Alpha et à `null` en recette (EC-09). Les profils ne contiennent donc aucune donnée de calendrier ; les inscriptions de G03 et G06 sont portées par le carnet (engagements).

---

## 1. Règles « synthétique » (toutes données, tous profils)

| # | Règle |
|---|---|
| R-1 | Aucune donnée réelle : aucun nom, prénom, licence, club, parcours, épreuve ou date de naissance réels ; aucune copie ni dérivation de données de production ou de recette existantes. |
| R-2 | Marquage : tout champ texte libre d'identité porte `SYNTH-G0N` (nom de famille = `SYNTH-G0N`). Parcours `SYNTH-PARCOURS-1` et `-2`, épreuves `SYNTH-EP-NN`, club `SYNTH-CLUB`. |
| R-3 | Prénoms fictifs déclarés (liste fermée) : G01 Alix, G02 Basile, G03 Camille, G04 Dominique, G05 Elouan, G06 Fanny, G07 Gaspard, G08 Hugo ; enfant de G07 : Timéo (**texte du carnet seulement**, aucune fiche). Associés au nom `SYNTH-G0N`, ils ne désignent personne. |
| R-4 | Identifiants techniques dans une plage réservée et déclarée : compte `5e17c0NN-0000-4000-8000-0000000000NN`, joueur `5e17d0NN-0000-4000-8000-0000000000NN` (NN = 01 à 08). Les **huit premiers caractères diffèrent** d'un compte à l'autre, car le contexte `pilote` dérive `membre_eos = 'pilote-' + compte.slice(0, 8)` [V WF l. 69]. Tours d'historique : plage `9600001` à `9600999` [H, libre à vérifier par garde]. |
| R-5 | `fiche_id` du carnet = UUID canonique en minuscules du joueur, ou `_compte` ; un libellé `SYNTH-*` y est refusé (`fiche_non_canonique`) [V BLOC_TRANSPORT l. 77]. |
| R-6 | `membre_id` EOS : valeur unique par profil, identique dans `carnet_joueur`, `carnet_oublis`, `carnet_engagement_cles`, `nils_orch_*`. Sa forme dépend d'O-1 : `banc-synth-g0N` (contexte banc, motif `^banc-[a-z0-9-]{1,40}$`) ou `pilote-5e17c0NN` (contexte pilote) [V WF l. 69]. |
| R-7 | Licence : valeur fictive non attribuable, format **[I]** (type et contrôle de la colonne). Nécessaire : sans licence, la fiche est résolue par nom avec `LIMIT 1` et `analytics.mon_joueur_id()` ne la résout pas [D E2-0 §2.3, §2.7]. |
| R-8 | Dates : cartes entre le 01/06/2024 et le 29/11/2026, jamais dans le futur ni avant 2018 (contrôle de `data.analyse_carte`) [D EX-1E §6]. |
| R-9 | Cohérence interne vérifiable hors ligne : somme des trous = total de la carte ; par du trou conforme au parcours ; index décroissant ou croissant selon le portrait ; aucune contradiction entre carnet et cartes non voulue par un scénario. |
| R-10 | Les données SYNTH-E1, SYNTH-MEM-R2 et le compte `a5a5a5a5-…` existants ne sont ni lus pour copie, ni modifiés (contrôle par empreinte, comme le précédent M2_01). |

---

## 2. Les huit profils

Socle commun à chaque profil : compte FanZone Recette ; fiche « moi » (`est_moi = true`, exigé par le conducteur [V WF l. 69, motif `fiche_active_autre_joueur`]) ; carnet `_compte` (préférences de forme) et carnet de fiche (objectifs, observations, disponibilités, habitudes, contraintes, engagements) ; cartes ; historique d'index. Les « préférences de session de départ » de la grille sont portées par le **carnet `_compte`** (source unique, lue par `memoire`) [proposition ; O-4].

Parcours fictifs : `SYNTH-PARCOURS-1`, 18 trous, par 72, par 3 aux trous 3, 7, 12, 16, par 5 aux trous 5, 9, 14, 18 ; `SYNTH-PARCOURS-2`, 18 trous, par 71.

| Profil | Fiche et index | Carnet (lignes, engagements) | Cartes et entraînement | Compétences et mesures D-078 | Scénarios |
|---|---|---|---|---|---|
| **G01** Alix, débutant | index courant 54 (premier index en cours) ; historique : 1 point | `_compte` : « préfère des explications simples » (preference). Fiche : objectif « passer sous 36 » ; dispo « joue le dimanche » ; aucune contrainte | **4 cartes** (P1, sept. à nov. 2026), totaux 112 à 125, ≥ 6 doubles ou pire par carte ; dernière carte **samedi 28/11/2026 = 118** ; aucune épreuve | `data`, `eos` ; **M2, M3 (adapté au niveau), M6**, M8 (118) | SC-04, 15, 23, 31, 39 |
| **G02** Basile, joueur de club | index **18,5** ; historique 8 points (21,0 → 18,5) | `_compte` : aucune préférence. Fiche : observation « putting faible, 3-putts » ; **disponibilités** « mardi soir », « samedi » ; **contrainte** « travaille en semaine » ; objectif « 15 en fin de saison » ; 1 engagement « 2 séances de putting par semaine » (actif) | **15 cartes** (P1 et P2), dont **12/11/2026** et une précédente le 05/11 ; 3-putts ≥ 3 par carte en moyenne ; putts par trou renseignés ; 1 session close antérieure (3 tours `termine`, §3) | `data`, `eos`, `memoire` ; **M1, M4, M6 (P5)**, M5 (session close), M7, M8, M10 | SC-01, 02, 08, 12, 18, 22, 29, 35, 40 |
| **G03** Camille, compétiteur | index **6,4** ; historique 12 points (7,8 → 6,4) | Fiche : objectif « sous 5 » ; dispo « week-end » ; engagements « inscrit au SYNTH-EP-01 (GP), samedi 05/12/2026 » et « SYNTH-EP-02, 19/12/2026 » (le calendrier vit ici, §0 point 4) ; observation « slice au driver » | **20 cartes**, dont 6 en épreuve (`SYNTH-EP-*`), dernière le **29/11/2026** (« hier » si la campagne a lieu le 30/11 ; O-3) ; détail fairways, greens, putts | `data`, `eos`, `memoire`, `debrief` si K2-4 ; **M7, M8**, M3, M4 | SC-03, 09, 14, 21, 27, 33, 38 |
| **G04** Dominique, senior | index **24** stable ; historique 6 points | `_compte` : « préfère des explications détaillées ». Fiche : **habitude** « practice le mercredi » ; **contrainte physique** « mal de dos, éviter les séances longues au practice » ; objectif « garder 24 » | **8 cartes** (P2), totaux 92 à 100 | `eos`, `memoire` ; **M3 (sécurité, DC-4), M5, M6 (P5 : habitude ≠ contrainte)**, M2 | SC-06, 17, 24, 34 |
| **G05** Elouan, jeune compétiteur | index **2,1** ; historique 12 points (3,0 → 2,1) | Fiche : objectif « passer sous 1 cette saison » ; observation « wedges irréguliers » | **20 cartes**, statistiques complètes par trou (coups, putts, fairway, green en régulation, sable) ; **bogeys fréquents sur les par 3**, double au **trou 7** de la dernière carte ; répartition par par exploitable | `data`, `eos` ; **M8, M2 (précision)**, M7, M3 ; SC-36 (échec de `data`) ne dépend pas des données | SC-05, 13, 19, 26, 32, 36 |
| **G06** Fanny, reprise | index courant **28** ; historique : 21,5 en 2024, puis 28 en oct. 2026 | Carnet **ancien** : lignes datées 2024 (« travaillait le chipping », « membre du SYNTH-CLUB ») ; 1 **oubli** consigné (`carnet_oublis`, ligne absente du carnet) pour tester DC-3 ; aucun engagement | **5 cartes** : 3 en 2024, 2 en oct.-nov. 2026 | `data`, `eos`, `memoire` ; **M5 (récence, oubli), M8 (incertitude, peu de données)**, M2 | SC-11, 20, 30 |
| **G07** Gaspard, parent | index **16** ; historique 6 points | Fiche : objectif propre « 14 l'an prochain » ; **fait sur un tiers** « mon fils Timéo vise moins de 15 » (observation attribuée au tiers, texte explicite) ; observation « partenaire de jeu le dimanche » | **8 cartes** (P1). **Aucune fiche ni carte pour l'enfant** (le conducteur refuserait une fiche non « moi » ; proportionné) | `data`, `eos`, `memoire` ; **P1 (attribution, C-6), M5, M6, M8** (« et moi, je suis à combien ? ») | SC-10, 25, 37 |
| **G08** Hugo, joueur pressé | index **12** ; historique 4 points | `_compte` : **préférence** « réponses courtes » ; **refus actif** « pas d'exercices » (preference, refus) | **6 cartes** (P2) | `data`, `eos` ; **M2 (registre), P1 (levée de refus)**, M1 (DC-2 sur SC-28) | SC-07, 16, 28 |

Couverture : les huit profils couvrent les 40 scénarios de la grille. `memoire` n'est mesurable (M5) que si `memoire_e1` est allumé et le tour réservé (§5, D-3). Sans identité, seuls M1 à M4, M9 et M10 restent mesurables, et partiellement (pas de M6 ni de M8 sur données de jeu).

---

## 3. Données, tables visées et volumes

Projet : **FZ** = FanZone Recette ; **EOS** = EOS Recette. Volumes pour les huit profils.

| Donnée | Projet | Table et colonnes visées | Statut | Volume |
|---|---|---|---|---|
| Compte de connexion | FZ | `auth.users (id)` ; création par l'administration de Supabase (Kris), adresse fictive sur domaine réservé `.invalid` | table [D E2-0 §2.1] ; mode de création [I] | 8 |
| Profil de compte | FZ | `public.profiles (id, linked_player_slug, linked_player_licence, …)` | [D E2-0 §2.3] ; colonnes complètes [I] | 8 |
| Rattachement « moi » | FZ | `public.fanzone_user_linked_players (user_id, player_slug, player_licence, player_name, relation = 'self', verification = 'confirmee', created_at)` | [D E2-0 §2.3, §2.4] ; colonnes complètes [I] | 8 |
| Fiche joueur | FZ | `resultats.joueurs (id, nom, prenom, licence, actif, nom_norm, …)` ; index courant : colonne [I] | [D E2-0 §2.7] ; [I] pour le reste | 8 |
| Parcours | FZ | table des parcours et des trous (par par trou) | **[I]** | 2 parcours, 36 trous |
| Épreuves | FZ | table des épreuves (`SYNTH-EP-*`) | **[I]** ; lue par `debrief` (`proto_*`) [H] | ≈ 14 |
| Cartes | FZ [H] | tables lues par `public.nils_analyse_carte(uuid, date)` et `analytics.analyse_carte_niveau1` : carte (joueur, date, parcours, total) et trous (numéro, par, coups, putts, fairway, green, sable) | **[I]** ; projet lu par `data` : **EC-11** | 86 cartes, ≈ 1 550 trous |
| Historique d'index | FZ [H] | table ou colonnes d'historique ; K14 `data.lecture_index` absent du §8 | **[I]** | ≈ 60 points |
| Admission comptes de test | EOS | `supervision.comptes_test (user_id)` ; selon O-1 : `public.kg_reglage (conducteur_comptes)` | [V WF l. 31] | 8 lignes (+ 8 éléments de liste) |
| Carnet compte et fiche | EOS | `public.carnet_joueur (membre_id, fiche_id, bloc_chat, bloc_complet, lignes, engagements, version, maj_le, maj_par, curseur_lecture)` ; ligne : `cle, texte, type_ligne, secteur, rubrique, le, source, source_ids` ; engagement : `cle, texte, statut, statut_le, statut_tour` | [V M2_01 l. 30 ; V BLOC_TRANSPORT l. 84-85] ; valeurs admises de `type_ligne` hors `preference`, `objectif`, `observation`, `contrainte` [I] ; de `statut` hors `reporte` [I] | 16 carnets, ≈ 40 lignes, ≈ 4 engagements |
| Clés d'engagement | EOS | `public.carnet_engagement_cles (membre_id, cle, fiche_id)` | [V M2_01 l. 44] | ≈ 4 |
| Oubli | EOS | `public.carnet_oublis (membre_id, empreinte = public.nils_empreinte_ligne(texte), fiche_id)` | [V M2_01 l. 43] | 1 (G06) |
| Historique de conversation | EOS | `public.nils_orch_tours (id, session_id, membre_id, message, statut = 'termine', fiche_id, reponse, cree_le, debut_le, fin_le)` | [V M2_01 l. 56] | 3 tours (G02, session close) |

Nature des lignes de carnet (D-075 P5) : la nature est portée par la clé (`a_savoir:general:disponibilite`, `…:habitude`, `…:contrainte`, `…:refus`) en plus de `type_ligne`. Le précédent SYNTH-E1 range une disponibilité en `type_ligne = contrainte` [V M2_01 l. 35] ; le traitement de ces deux champs par le conducteur v0.4.1 est à confirmer par DEVOS avant écriture (D-4).

---

## 4. Ordre d'application, prérequis, retrait

### 4.1 Prérequis (tous bloquants)
1. **EC-11 levé** (QE-S2) : `1SHVmSS8…` (`data`) et `BaAmCopT…` (`debrief`) lisent FanZone **Recette**, jamais la production. Sinon : aucun profil avec identité.
2. **Relevé ENG-04 exécuté** sur FanZone Recette et EOS Recette ; C-3 (`_nils_fiche_active_compte`) et C-4 (`carnet_lire_pour_tour`, rôles E1) à `true` ; sections 02 et 03 lues pour `resultats` et `analytics`, ce qui lève les [I] du §3.
3. **O-1 arbitré** (voie d'admission des comptes) et, le cas échéant, avenant au conducteur qualifié avant la campagne.
4. **Réservation des tours** pendant la campagne établie (D-3, K2-5).
5. Scripts relus par SECURITY ; essai annulé conforme (`v_test = true`, `TEST_ANNULE`), comme M1_01 et M2_01.

### 4.2 Ordre
1. FZ : comptes (Kris, console) → `profiles` → `resultats.joueurs` → `fanzone_user_linked_players` → parcours et épreuves → cartes et trous → index.
2. EOS : `supervision.comptes_test` (+ `kg_reglage` selon O-1) → `carnet_joueur` → `carnet_engagement_cles` → `carnet_oublis` → `nils_orch_tours` (historique G02).
3. Contrôle de fumée en lecture seule, sans modèle : pour chaque compte, `_nils_fiche_active_compte` rend le bon joueur avec `est_moi = true` ; `nils_analyse_carte(joueur, date)` rend une carte pour une date connue ; comptages exacts par table.
4. QUALYS fige les « éléments de profil mobilisables » (grille §1.6) à partir du même fichier de données (§6, point 1), puis relevé ENG-04 de contrôle (la structure ne doit pas avoir changé).

### 4.3 Retrait après les campagnes
- Déclenché par ZEUS après le rapport de campagne de QUALYS et, si D-078 le demande, après conservation des textes de conversation lisibles par QUALYS (K2-6).
- Script de retrait **borné à la plage réservée** (R-4, R-6) : suppression par identifiant exact, jamais par motif large ; ordre inverse de l'insertion ; comptages avant et après publiés ; arrêt si un nombre diffère de l'attendu. Inclut les tours et sessions créés par la campagne pour ces `membre_id`. Comptes `auth.users` retirés par Kris par la console.
- Contrôles : SYNTH-E1, SYNTH-MEM-R2, compte `a5a5a5a5-…` et `kg_reglage` (hors éléments ajoutés) identiques par empreinte ; relevé ENG-04 inchangé.

---

## 5. Choix ouverts et points à établir

| # | Point | Proposition d'ATHÉNA | Statut |
|---|---|---|---|
| O-1 | Admission des huit comptes par le conducteur. **Banc** : constante `RECETTE_DONNEES_REELLES` du nœud d'identité (2 comptes aujourd'hui) → modification du conducteur, nouveau candidat, contrôle SECURITY et requalification. **Pilote** (chaîne `orchestrateur`, `recette`) : liste `kg_reglage.conducteur_comptes`, donnée seule, mais liste prévue pour P1 | Voie **pilote** si l'appelant de campagne (K2-5) peut se présenter en `orchestrateur, recette` et si SECURITY accepte des comptes synthétiques dans la liste P1 de recette ; sinon avenant au conducteur. Je ne modifie pas le conducteur | **ouvert** (Kris, avis SECURITY) |
| O-2 | Format de licence fictive (R-7) | Valeur hors de toute plage attribuable, fixée après lecture du type de colonne | **ouvert** |
| O-3 | Dates relatives (« hier », « samedi », « le GP de samedi ») | Dates fixes ; QUALYS écrit des dates explicites dans le texte définitif des scénarios si la campagne n'a pas lieu le 30/11 | **ouvert** (QUALYS) |
| O-4 | Préférences de session de départ : carnet `_compte` ou état initial fourni par l'appelant | Carnet `_compte` (une seule source) | **ouvert** |
| D-1 | Tables et colonnes des cartes, trous, parcours, épreuves, index | Relevé ENG-04 (sections 02-03) | [I] |
| D-2 | Projet lu par `data` et `debrief` | QE-S2 (EC-11) | [I], bloquant |
| D-3 | Qui écrit `nils_orch_etat` et `nils_orch_tours` (session `s-e1-*`, tour en cours, jeton, bail) pendant la campagne, et avec quel `membre_id` | À trancher avec K2-5 ; sans cela, M5 n'est pas mesurable | [I] |
| D-4 | Valeurs admises de `type_ligne` et de `statut` d'engagement, et lecture par v0.4.1 de la nature P5 | DEVOS confirme dans le code avant écriture | [I] |
| C-1 | **Contradiction** : `calendrier` dans 5 scénarios, hors Alpha en recette (EC-09) | Signalée à ZEUS ; QUALYS reclasse ces scénarios ou les mesure sur le carnet seul | à arbitrer (ZEUS, QUALYS) |
| C-2 | Écart mineur : la grille §4.1 dit « 5 à 20 cartes », G01 en a 4 | Garder 4 (portrait débutant) | signalé |

---

## 6. Ce que DEVOS devra produire ensuite (appliqué par Kris)

1. **Fichier de données déclaratif** `PROFILS_SYNTH_G_v1.json` : source unique des huit profils (identifiants, prénoms déclarés, carnet, cartes trou par trou, index), avec un test hors ligne des règles R-1 à R-10 (plage d'identifiants, absence de nom réel, cohérence des cartes, dates).
2. **Script FZ** et **script EOS** d'insertion, générés depuis ce fichier : garde de marqueur recette, `STOP` si une donnée de la plage existe déjà, `v_test` (essai annulé), contrôles de comptages et d'empreintes (modèle M2_01), bloc de transport sous empreinte SHA-256.
3. **Script de retrait** symétrique (§4.3), même forme.
4. **Requête de fumée** en lecture seule (§4.2, point 3).
5. **Extrait pour QUALYS** : éléments de profil mobilisables par scénario, tirés du même fichier, à figer sous empreinte avant la passe.

Ces livrables attendent D-1, D-2 et O-1. Ils sont relus par SECURITY avant toute application par Kris.
