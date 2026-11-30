# OPTA-SRC — Sources des scripts de création des objets de cartes (option A, D-103) — v1

- **Mission** : OPTA-SRC (D-103, option A, source 1). Mandant : ZEUS, GO 3. Auteur : ATHÉNA. **30/11/2026, version 1.** Statut : **proposé**.
- **Question de Kris** : les scripts SQL nécessaires existent-ils dans le patrimoine repris par NILS FACTORY ? À défaut, quels fichiers demander à SKILLS ?
- **Notation** : [V] vérifié par ATHÉNA dans le fichier cité (Glob, Grep ou lecture ciblée) ; [D] déclaré par la source ; [H] hypothèse d'ATHÉNA ; [I] inconnu. S = `G:\Mon Drive\NILS SHARED`, L = `G:\Mon Drive\NILS LEGACY`, N = `C:\NILS\nils-engine`. Les dates sont celles **écrites dans les fichiers** : les dates système des fichiers n'ont pas été relevées.
- **Périmètre lu** : N (inventaires) ; S `05_SKILLS`, `01_CORE`, `00_CONTRATS_COMMUNS`, `03_MEMORY_PROGRESSION` et `08_CONVERGENCE` (Grep sur les noms d'objets, lectures ciblées) ; L (Grep sur les `.md`, aucun export ouvert). Aucune écriture sur G:, aucune connexion à une base, aucune commande lancée.

---

## 0. Conclusion d'abord

1. **Aucun script de création des objets visés n'existe dans le patrimoine lisible.** C'est vrai dans N (constat de ZEUS confirmé [V Glob] : les `.sql` du dépôt portent sur Mnémo, EOS, l'ordre conversationnel et le relevé de structure ENG-04) et sur G: : aucun `.sql` de S ne contient un seul des noms visés [V Grep]. L ne contient aucun `.sql` [V Glob].
2. **Ce qui existe sur G: n'est que partiel** :
   - des **squelettes** de test de SKILLS (G4 et G5), où `analytics.cg_trou` n'a que 4 colonnes (comme en recette) et où les calculs de carte sont remplacés par des doublures ;
   - un **en-tête de 90 caractères** de `analytics.analyse_carte_niveau1` et de `analytics.calcul_carte` dans un rapport de chargement de CORE ;
   - l'**export de définitions S-2** (SECURITY, 28/11), qui ne couvre **que** Recherche et Calendrier. **Le [I] d'ECARTS v2 AC-4 est donc levé : S-2 ne contient pas les objets de cartes.**
3. **Une source complète a existé, hors de G:** : le 25/11, **CORE** a extrait du catalogue de FanZone production les définitions de **255 tables, 805 fonctions et 142 vues**, sans aucune donnée, puis les a rechargées dans une base locale [D S `08_CONVERGENCE\INFRA_RECETTE_PHASE1_FanZone_rapport_v1.md` l. 2, 10-16 ; V `infra_recette\charger_schema.py` l. 9-10, 34]. Les fichiers extraits (`01_tables.sql`, `objs.json`, `02b_colonnes_generees.sql`) **ne sont pas sur G:**. Seuls le chargeur, le prélude et le rapport de chargement y sont [V Glob].
4. **Cette extraction a une lacune prouvée : les types composites.** `analytics.analyse_carte_niveau1` n'a pas pu être chargée, même en seconde passe, parce que le type `analytics.acn_tj[]` « n'existe pas » [V `rapport_chargement.json` l. 12↔53 et l. 110↔144]. Le chargeur n'a d'ailleurs aucune catégorie « types » [V `charger_schema.py` l. 35].
5. **Conséquence : la demande doit viser d'abord CORE, pas SKILLS.** CORE détient l'extraction du 25/11. SKILLS a lu le code d'`analyse_carte_niveau1` en production, mais aucun dépôt de SKILLS ne le contient [D `05_SKILLS\VALIDATION_SKILLS_fixture_M2_A_v1_2.md` l. 4 ; V Glob]. La liste précise des fichiers à demander est au §3. **À qui adresser la demande (CORE, SKILLS, ou les deux par ZEUS) : ouvert, Kris.**

---

## 1. Objets visés : source trouvée et statut

**Statut** : *complet* = définition intégrale lisible sur G: ou dans N ; *partiel* = fragment ou squelette ; *absent* = aucune définition lisible. La colonne « Hors G: » indique ce que l'extraction CORE du 25/11 contient probablement. Cette extraction n'a pas été vue.

| # | Objet (FanZone) | Source lisible trouvée (chemin, date, lignes) | Statut | Hors G: (extraction CORE 25/11) | Dépendances connues |
|---|---|---|---|---|---|
| 1 | `resultats.cartes` (22 colonnes en production) | aucune. `club.cartes` de G5 (`05_SKILLS\g5_scripts\00r_copie_isolee_definitions_reelles.sql`, 25/11, l. 18) est une **autre** table, synthétique | **absent** | `01_tables.sql` [H fort : 255 tables sur 255 chargées, rapport INFRA l. 10] | `resultats.statuts_carte`, `resultats.joueurs`, `resultats.epreuves` [H d'après les noms, TABLES_CARTES §3.1] |
| 2 | `resultats.parcours` (12) | aucune. `club.parcours` (00r l. 20) est une autre table | **absent** | `01_tables.sql` [H fort] | [I] |
| 3 | `public.ref_parcours_trous` (7) | aucune | **absent** | `01_tables.sql` [H fort] | [I] |
| 4 | `public.ref_ordre_trous` (18) et `ref_ordre_trous_club_manuel` (4) | aucune | **absent** | `01_tables.sql` [H fort] | `analytics.v_parcours_ordre`, `analytics.ordre_trous_partie(…)` en sont lecteurs [H par les noms] |
| 5 | `analytics.parcours_analytics` (21) | aucune | **absent** | `01_tables.sql` [H fort] | `analytics.rafraichir_parcours`, `public.rafraichir_parcours_analytics` (alimentation) [H par les noms] |
| 6 | `analytics.cg_trou` : les 12 colonnes manquantes (`cg`, `date_debut`, `ecart_par`, `groupe_cg`, `moyenne_champ`, `par`, `quartile_difficulte`, `saison`, `score`, `serie_normalisee`, `type_code`, `type_score`) | squelette à 4 colonnes seulement : 00r l. 17 ; `g4_scripts\00_stub_replique_prod.sql` (25/11) n'en a pas | **partiel** (clé seule, identique à la recette) | `01_tables.sql` [H fort] | `analytics.maj_cg_trou(text)` (alimentation) [H par le nom] |
| 7 | `analytics.cg_trou_joues` (vue, 16 colonnes) | aucune | **absent** | `objs.json` (`vw`) [H fort : vues 141/142 chargées ; la seule en échec est `fanzone.v_admin_liaisons`, rapport l. 182-185] | `analytics.cg_trou` (complète) [H] ; lue par `calcul_carte`, `calcul_cascade`, `calcul_moments`, `calcul_scenario`, `faits_champ`, `gros_trous_partie`, `trous_connus`, `trous_unifies` [V rapport l. 13-27 ↔ 54-69 : erreur « relation analytics.cg_trou_joues does not exist »] |
| 8 | `public.nils_analyse_carte(uuid, date)` | aucune définition. `01_CORE\RAPPORT_INTEGRATION_L3B_DATA_v1.md` (24/11) : créée ce jour-là, `SECURITY DEFINER` (l. 8) ; modèle d'appel (l. 14) ; retour arrière par `drop function` (l. 52) | **absent** | `objs.json` (`fn`) [H : créée le 24/11, extraction le 25/11 ; 805 fonctions extraites, soit le total de production hors extensions, rapport INFRA l. 15] | `analytics.analyse_carte_niveau1` [D L3B l. 9, 14] |
| 9 | `analytics.analyse_carte_niveau1(uuid, date)` | en-tête seul, 90 caractères : `08_CONVERGENCE\infra_recette\rapport_chargement.json` (25/11), l. 53 et 144. « Réécrite sans tables temporaires (type composite + tableaux en mémoire) » le 24/11 [D L3B l. 9] | **partiel** (en-tête) | `objs.json` [V : l'en-tête provient de la liste chargée] **mais incomplet** : type `analytics.acn_tj` absent de l'extraction [V l. 12↔53, 110↔144] | type `analytics.acn_tj` [V] ; `analytics._sg`, `analytics._fr`, table `analytics.repere_carte_palier` version `v1_2026-11-24` [D VALIDATION fixture M2 v1.2 l. 4] ; `analytics.cg_trou_joues` [H] |
| 10 | `analytics.calcul_carte(uuid, text, integer)` | en-tête seul : rapport l. 54 et 145 | **partiel** (en-tête) | `objs.json` [V] | `analytics.cg_trou_joues` [V l. 13↔54] |
| 11 | `analytics.carte_valeurs(uuid, text, text)` | aucune | **absent** | `objs.json` [H : absente de la liste des 32 fonctions non chargées, donc chargée] | [I] ; `analytics.carte_tour_de_portee(text)` [H par le nom] |
| 12 | `public.proto_diagnostic(p_membre, p_message)` (B-2) | aucune. Taille déclarée : 84 647 caractères ; « écrit » selon SKILLS [D L `03_REVERSE_ENGINEERING\LEGACY_INVENTAIRE_HORS_N8N_v1.md` l. 23 ; D S `05_SKILLS\NILS_lot_G_transmission_CORE_v2.md` l. 59]. Un rapport de SKILLS la dit pourtant « lecture seule » (`RAPPORT_SKILLS_G3_…` l. 49) | **absent** | `objs.json` [H] | [I] (corps non désassemblé, L `LEGACY_RAPPORT_CLOTURE_L2_v1.md` l. 23) |
| 13 | `public.proto_dossier_epreuve(p_membre, p_trn_id, p_type)` | aucune ; 3 644 caractères [D HORS_N8N l. 25] | **absent** | `objs.json` [H] | [I] |
| 14 | `public.proto_dossier_joueur(p_membre)` | aucune ; 2 579 caractères [D HORS_N8N l. 24] | **absent** | `objs.json` [H] | [I] |
| 15 | `public.proto_entonnoir_reperes(p_membre, p_secteur)` | aucune ; 5 382 caractères [D HORS_N8N l. 26] | **absent** | `objs.json` [H] | [I] |
| 16 | `public.proto_lecture_contexte` | aucune ; nom absent des inventaires LEGACY et SKILLS lus | **absent** | [I] | [I] |

**Constat B-2 précisé** [D S `05_SKILLS\RAPPORT_SKILLS_G5b_securisation_banc_v1.md` l. 25] : le Débrief de banc (`h4pBQovD…`) **n'appelle que `proto_entonnoir_reperes` et `proto_dossier_epreuve`** (lecture), et ses trois capacités d'écriture refusent avant tout accès à la base. `proto_dossier_joueur` et `proto_diagnostic` sont appelés par l'Agent LEGACY v1.9.79 [D L `LEGACY_FICHE_02_AGENT_v1.9.79.md` l. 13]. Le rattachement à `BaAmCopT…` (copie de recette) reste [I] (EX-1E AL-E3). **Pour le débrief en mode `reel`, le minimum B-2 serait donc deux fonctions, pas cinq** [H, à confirmer par AC-1].

## 2. Fichiers lus qui ne suffisent pas, et pourquoi

| Fichier | Contenu | Pourquoi il ne suffit pas |
|---|---|---|
| S `05_SKILLS\g5_scripts\00r_copie_isolee_definitions_reelles.sql` (25/11) | Copie isolée : corps réels de `enregistrer_cause_trou`, `carte_du_membre`, `_nils_fiche_active_compte`, `normalize_name`, `carte_trou_cause_maj` ; squelette de `proto_ouvrir_contexte` [V l. 1-3] | Les calculs de carte y sont des **doublures** (`habitudes_joueur`, `carte_du_jour`, l. 107-111). `cg_trou` n'a que 4 colonnes |
| S `05_SKILLS\g4_scripts\00_stub_replique_prod.sql` (25/11) | Réplique comportementale [V l. 1] | Tables simplifiées (`analytics.cartes` fictive, l. 12) |
| S `05_SKILLS\EXPORT_DEFINITIONS_PROD_LOT1_v1\` (SECURITY, 28/11, GO-S2) | 29 fonctions et 28 relations pour 6 cibles : Recherche et Calendrier [V `00_LISEZMOI_EXPORT.md` l. 1, 14-24] | **Aucun objet de cartes** [V Grep : 0 occurrence]. C'est en revanche le **modèle de livraison** à reprendre (§3, F-6) |
| S `08_CONVERGENCE\infra_recette\` (CORE, 25/11) | `00_prelude.sql` (rôles, stubs `auth`, `net`, `cron`, marqueur de recette locale, l. 1-18) ; `charger_schema.py` ; `rapport_chargement.json` | Le chargeur lit `01_tables.sql`, `objs.json` et `02b_colonnes_generees.sql` [V l. 9-10, 34], **absents de G:** |
| S `02_GOLF_INTELLIGENCE\RECETTE_AB\FIXTURE_A_carte_M2_synthetique_v1_2.json` | Fixture synthétique de **sortie** M2 [V nom seul, non ouvert] | Ce n'est pas un DDL. C'est une référence utile pour le contrôle de fumée d'AC-6 [H] |

## 3. Fichiers à demander (liste précise)

Règle commune : définitions **seules** (aucune ligne de table ni de vue), sans secret, chacune avec son SHA-256, déposées hors de `C:\NILS\restreint\`. **Aucun de ces fichiers ne vaut autorisation d'exécution.** Le script d'installation qualifié est présenté à Kris avant toute application (D-103).

### 3.1 Voie 1, sans nouvelle lecture de la production : l'extraction CORE du 25/11

| # | Fichier attendu (nom exact du chargeur) | Détenteur | Objets attendus | Pourquoi |
|---|---|---|---|---|
| F-1 | `01_tables.sql` | **CORE** (espace de travail local, rapport INFRA l. 32) | `create table` des 255 tables, dont les objets 1 à 6 du §1, `analytics.repere_carte_palier`, `resultats.statuts_carte` ; contraintes, index, RLS, politiques | Seule source déclarée complète pour les tables de cartes |
| F-2 | `objs.json` (clés `fn`, `vw`, `tr`) | **CORE** | 805 fonctions, 142 vues et 41 triggers, dont les objets 7 à 15 | Corps de `nils_analyse_carte`, `analyse_carte_niveau1`, `calcul_carte`, `carte_valeurs`, `_sg`, `_fr`, `proto_*` et de la vue `cg_trou_joues` |
| F-3 | `02b_colonnes_generees.sql` | **CORE** | 14 colonnes générées | Fidélité des tables (cibles exactes [I]) |
| F-4 | Script ou requêtes d'extraction du 25/11, avec la date et l'heure de l'extraction | **CORE** | — | Prouver la provenance (catalogue seul, lecture seule) et dater l'état. L'extraction est antérieure au relevé ENG-04 : un écart reste possible |
| F-5 | Définition du type composite `analytics.acn_tj`, et de tout autre type de `analytics` utilisé par les objets du §1 | **CORE** si elle a été extraite à part ; sinon voie 2 | type `analytics.acn_tj` | Lacune prouvée de F-2 (§0, point 4) |

### 3.2 Voie 2, si la voie 1 est indisponible ou incomplète : export ciblé « lot cartes » par SECURITY

| # | Fichier attendu | Producteur | Contenu |
|---|---|---|---|
| F-6 | `EXPORT_DEFINITIONS_PROD_LOT_CARTES_v1\` : `00_LISEZMOI_EXPORT.md`, `01_fonctions_prod_lot_cartes.sql`, `02_relations_prod_lot_cartes.json`, `03_types_prod_lot_cartes.sql`, `SHA256_EXPORT_DEFINITIONS_PROD_LOT_CARTES_v1.txt` | **SECURITY**, sur le modèle exact de S-2 (catalogue seul, transactions `read only`) | **Cibles** : `public.nils_analyse_carte(uuid,date)`, `analytics.analyse_carte_niveau1(uuid,date)`, `analytics.calcul_carte(uuid,text,integer)`, `analytics.carte_valeurs(uuid,text,text)`, `public.proto_entonnoir_reperes`, `public.proto_dossier_epreuve` (et `proto_dossier_joueur`, `proto_diagnostic`, `proto_lecture_contexte` **si** AC-1 les confirme) ; **avec la fermeture de leurs dépendances** (fonctions, vues, types, tables) |

- **Ouvert, Kris** : la voie 2 est une **nouvelle lecture du catalogue de production**. ECARTS v2 §6 et AC-4 l'excluaient (« sans nouvelle lecture de la production »). S-2 en est pourtant un précédent, autorisé par GO-S2. L'arbitrage revient à Kris.

### 3.3 À SKILLS (question de Kris)

| # | Demande | Pourquoi |
|---|---|---|
| F-7 | Toute copie locale conservée du code d'`analytics.analyse_carte_niveau1`, d'`analytics._sg` et d'`analytics._fr`, lu pour la validation de la fixture M2 v1.2 | SKILLS déclare l'avoir lu [D VALIDATION l. 4 ; VERDICT v1.1 l. 5]. Aucun dépôt de SKILLS ne le contient [V] |
| F-8 | Le script d'installation en recette (objet d'AC-4), une fois F-1 à F-5 ou F-6 disponibles : `NN_cartes_lecture_recette_installation.sql`, son retour arrière, un jeu de cartes **synthétiques** et le contrôle de fumée (`nils_analyse_carte` rend une carte synthétique, AC-6) | SKILLS est propriétaire de `data` et `debrief`. Il est en mode support : **mandat de Kris requis** (O-6, ouvert) |

## 4. Critères vérifiables à la réception (pour QUALYS ou DEVOS, hors ligne)

1. Chaque fichier reçu a un SHA-256 qui correspond au manifeste fourni.
2. Les 6 tables du §1 (objets 1 à 6) ont **exactement** les colonnes et les types de `TABLES_CARTES_FANZONE_v1.md` §3.2. Tout écart est listé, pas corrigé.
3. La fermeture de dépendances est complète : un chargement dans une base locale vide (prélude CORE) ne laisse **aucune** erreur « does not exist » sur les objets 7 à 15.
4. Aucun fichier ne contient d'instruction `insert`, `copy` ni de valeur de ligne (définitions seules) ; aucun secret ni DSN distant.
5. Le corps de chaque `SECURITY DEFINER` est signalé pour la relecture SECURITY (AC-6).

## 5. Dépendances, écarts et signalements

- **Dépendances** : AC-1 (Kris, P-1) confirme le minimum B-2 ; O-5 (voie (i)) et O-6 (mandat SKILLS) restent **ouverts** ; AC-5 (CORE) et AC-6 (SECURITY, puis Kris) suivent F-8.
- **Signalement à ZEUS** : l'hypothèse d'AC-4, « définitions issues des sources existantes de SKILLS, dont S-2 », est **infirmée**. Les définitions existent chez **CORE** (voie 1). Aucun contrat gelé n'est touché.
- **Contradiction LEGACY et SKILLS sur `proto_diagnostic`** : la fonction est dite « écrit » [D lot G v2 l. 59] et « lecture seule (aucune écriture dans le code) » [D G3 l. 49]. Elle est hors du minimum B-2 si l'hypothèse du §1 se confirme.
- **Accès à signaler** :
  1. Un Grep de noms d'objets sur tous les `*.sql` de S a parcouru aussi `06_SECURITY`. Résultat : 0 fichier, aucun contenu affiché.
  2. La l. 8 de L3B (fenêtre exclue par EX-1E, l. 6-10) a été affichée par un Grep. Elle ne contient qu'un nom de rôle, sans valeur.
  3. Les motifs `service_role` de 00r (l. 8, 135-140) sont des noms de rôles dans des `grant`, sans valeur.
- **Non fait** : lecture de `02_relations_prod_lot1.json` et de `01_fonctions_prod_lot1.sql` au-delà du comptage des noms visés (0) ; ouverture de tout export JSON de workflow.
