# ENG-04 (ALP-R0) — Écarts entre la recette et la production pertinents pour l'Alpha — v1

- **Mission** : ENG-04 / ALP-R0. Mandat de ZEUS du 30/11/2026. **GO 3** (D-070), autorisation ciblée ENG-04 : lecture seule de la **structure** de la recette et de la production, sans aucune donnée de joueur. R6 : aucun agent ne se connecte ; les requêtes sont exécutées par Kris.
- **Auteur** : ATHÉNA. **Date** : 30/11/2026. **Version** : 1. **Statut** : proposition. Requêtes préparées, **non exécutées**.
- **Livrables liés** : `preparation/ENG-04/requetes_structure_lecture_seule.sql` (format d'extraction `ENG04-SQL-v1`).
- **Notation** : [V] vu par ATHÉNA dans le dépôt ; [D] déclaré par la source citée, à sa date ; [H] hypothèse d'ATHÉNA ; [I] inconnu.
- **Sources** : uniquement le dépôt `C:\NILS\nils-engine` (aucune lecture de G:). Références de projets Supabase, noms de comptes et secrets : **non reproduits**.
- **Raccourcis** : WF = `engine/conducteur/V04_28-11/candidat/workflow_conducteur_v0_4_0_cand.json` ; DOC = `docs/reference/patrimoine/integration_mnemo_e1/` ; EX = `preparation/F01-R/extraits/`.

---

## 0. Réponse courte

1. **Aucun écart recette/production déjà connu ne bloque ALP-C6** (P2-a, 87 tours, puis V-0 drapeaux éteints). C6 se déroule entièrement en recette et n'exerce ni l'identité, ni la mémoire, ni la production (§2.3).
2. Sept écarts connus limitent la **représentativité** de l'Alpha par rapport à la production. Aucun ne bloque C6. Ils doivent être cités dans les rapports de l'Alpha (§3, écarts EC-03, EC-06, EC-07, EC-08, EC-10, EC-11, EC-12).
3. Pour C6, trois **conditions de recette** sont à confirmer. Ce ne sont pas des écarts avec la production :
   - la structure lue par le conducteur et par P2-a est présente en recette (vérifiée par la section 17 des requêtes) ;
   - une ligne de tarif `gpt-6.2-sol` existe dans `supervision.ia_tarifs`. C'est une donnée, donc hors ENG-04 : Kris la confirme ou P2-a s'arrête de lui-même (`P2A_TARIF`) ;
   - la structure d'EOS Recette ne change pas entre le passage P2-a et le passage V-0 (§4.5, critère C-6).
4. Les requêtes sont prêtes : un seul `SELECT`, sur le catalogue seulement, à exécuter quatre fois (EOS et FanZone, recette et production). Elles produisent un CSV par exécution, au même format `section, cle, valeur, n_lignes_total`.

---

## 1. Périmètre

| Inclus | Exclu |
|---|---|
| Ce que le conducteur v0.4.0-cand et le conducteur gelé v0.3.2-mem lisent ou exécutent en base | Contenu des tables, comptages de lignes, statistiques |
| L'appelant P2-a (référence de C6) | Corps de fonctions, définitions de vues et de politiques en clair (empreinte md5 seulement) |
| Les compétences de l'Alpha : `data`, `debrief`, `eos`, `memoire` | Compétences hors Alpha : `calendrier`, `recherche`, `merite`, `regles`, conseil de jeu complet |
| Rôles, droits, RLS et politiques sur ces objets | Edge Functions, n8n, W3, Hermes (constats cités seulement, sans relevé) |
| Écarts de structure entre recette et production | Toute action sur une base, tout GO d'import ou de Cloud |

Il y a **quatre projets** [D DOC `v2/E2_2/C4_C5/C4_preuve_Fanzone_cloture_28-11.md` §2.1] : EOS Recette, EOS Production, FanZone Recette et FanZone Production. On compare chaque recette à **sa** production : EOS à EOS, FanZone à FanZone.

---

## 2. Inventaire : ce que l'Alpha utilise en base

### 2.1 Conducteur (v0.4.0-cand ; ces nœuds sont identiques dans le gel v0.3.2-mem)

| # | Objet | Projet | Nœud ou appelant | Nature | Statut |
|---|---|---|---|---|---|
| I-01 | `supervision.comptes_test (user_id)` | EOS Recette | « Comptes de test (lecture seule) » | `select`, transaction `read only` | [V WF l. 31] |
| I-02 | `public.kg_reglage (id, conducteur_comptes)` | EOS Recette | même nœud | `select` | [V WF l. 31] |
| I-03 | `public._nils_fiche_active_compte(uuid)`, SECURITY DEFINER | FanZone Recette | « Sceller l'identité (lecture seule) » | exécution, transaction `read only` ; argument NULL si l'appelant ne fournit pas d'identité | [V WF l. 56] ; definer [D DOC `v2/E2_0/01_E2-0_…md` l. 7] |
| I-04 | Credentials n8n « NILS EOS Recette - n8n » et « NILS FanZone Recette - n8n » | EOS et FanZone Recette | les deux nœuds Postgres | rôle de connexion | noms [V WF l. 22 et 45] ; rôles de connexion derrière les credentials [I]. Pour FanZone, `n8n_recette_fz` est un candidat [H, d'après DOC `PIECES_E1_M1_M2_LISEZMOI_CORE_2026-11-27.md` l. 29] |
| I-05 | Écritures | — | — | **aucune**. Le conducteur rend un `delta` et n'écrit rien | [V WF l. 280, commentaire du nœud ; D LISEZMOI v0.4 §1] |

Les deux lectures sont en `onError: continueRegularOutput` [V WF l. 27 et 50]. Si un objet manque, le conducteur ne plante pas : l'identité est refusée, avec le motif `comptes_test_illisibles`, `liste_pilote_illisible` ou `sceau_illisible` [V WF l. 69].

### 2.2 Appelant P2-a et compétences de l'Alpha (par Appels de recette `QsgMYbHg…`)

| # | Objet | Projet | Utilisé par | Nature | Statut |
|---|---|---|---|---|---|
| I-06 | `supervision.ia_tarifs (motif, entree, sortie, cache_lecture, cache_ecriture, depuis)` | EOS Recette | appelant P2-a (pas le conducteur) | `select … limit 1` | [V DOC `v2/E2_2/P2A_28-11/appelant_p2a_sdk.js` l. 10-11] |
| I-07 | `memoire` → `sTxAGrW9…` → `public.carnet_lire_pour_tour(text, bigint, uuid)`, SECURITY DEFINER, propriétaire `nils_lecture_proprietaire`, `EXECUTE` à `nils_lecture_appel`, login `nils_conducteur_lecture` ; lit `carnet_joueur`, `nils_orch_etat`, `nils_orch_tours` (19 colonnes accordées, 3 politiques `…_lecture_conducteur`) | EOS Recette | conducteur, seulement si `memoire_e1 = true`, une session `s-e1-*`, un tour et un jeton | exécution | [V DOC `v2/installation_M1_01_v2/BLOC_TRANSPORT_M1_01_v2_reference.sql` ; V DOC `v2/M4/code/Appels_Cible_memoire_E1.js` ; V WF l. 788] |
| I-08 | `data` → `1SHVmSS8…` : `public.nils_analyse_carte(uuid, date)`, `analytics.analyse_carte_niveau1` ; objets des capacités `data.dossier`, `.ou_je_perds` et `.repartition_scores` | FanZone [D] ; recette ou production pour `1SHVmSS8…` : [I] | enveloppe DATA | lecture | [D EX-1E §3, AL-E3, §12 QE-S2] |
| I-09 | `debrief` → `BaAmCopT…` : RPC `proto_*` (`proto_diagnostic`, `proto_ouvrir_contexte`) | FanZone [H] | enveloppe Débrief, en lecture | exécution | [D `contrats/ARCHITECTURE_MODULAIRE_NILS_v1_1_copie_2026-11-25.md` l. 78 ; D `etudes/ATLAS-E01/ETUDE.md` l. 75] ; base lue par la copie de recette [I] |
| I-10 | `eos` → `C8GrPyxj…` : `eos.consulter`, `eos.exercices` ; `eos.rechercher` servi par `ahNoCB9Q…` → `public.recette_fiches_lire` (15 fiches, sans embedding) | EOS Recette pour `recette_fiches_lire` ; base de `consulter` et `exercices` [I] | enveloppes EOS | lecture | [D EX-1F l. 53-55 ; D DOC `v2/E2_2/ARBITRAGE_POST_R3/PREPARATION_INTEGRATION_COMPETENCES_RECETTE_v1.md` §0, §1.6] |

### 2.3 Ce que C6 exerce réellement

Les paramètres de P2-a sont : `chaine ['banc']`, **sans identité**, **sans `memoire_e1`**, sessions `p2a-*`, `tarif_embedding_usd_par_million: null` [V `appelant_p2a_sdk.js` l. 14 ; D `DOSSIER_APPELANT_P2A_v0_1.md` §2-3]. En conséquence :

| Objet | Exercé en C6 | Effet d'une absence ou d'un défaut |
|---|---|---|
| I-01, I-02 | oui, à chaque tour | aucun sur le résultat : `identite.mode = 'aucune'` |
| I-03 | oui, argument NULL | aucun sur le résultat ; le motif n'est lu qu'avec une identité |
| I-06 | oui, une fois | **arrêt de P2-a avant tout appel** (`P2A_TARIF`) si la table, une colonne ou la ligne de tarif manque |
| I-07 | non (`memoire_e1` absent) | — |
| I-08 | appel possible selon la sélection ; refus sans identité (`data_autorisee` faux) | — |
| I-09, I-10 | appels possibles en lecture, sans modèle ; `eos.rechercher` refusé avant tout appel | une erreur de compétence est tracée. Dans P2-a, `appels_llm ≠ 0` ou absent arrête la boucle (`appel_indirect_non_nul_ou_inconnu`) [V `appelant_p2a_sdk.js` l. 19] |

V-0 rejoue le même plan sur le candidat, drapeaux éteints, sur la même base. La production n'intervient à aucun moment.

---

## 3. Écarts déjà connus

Classement : **B** bloquant pour C6 ; **R** limite de représentativité à citer dans les rapports de l'Alpha ; **A** attendu, sans effet ; **H** hors Alpha.

| # | Écart | Source | Classe | Effet sur les tests de l'Alpha |
|---|---|---|---|---|
| EC-01 | Quatre projets distincts. Le conducteur de recette lit EOS Recette et FanZone Recette ; l'orchestrateur de production travaille sur les deux projets de production. Les deux chaînes forment « deux graphes disjoints » | [D EX-1H l. 29 ; D C4_preuve §2.1] | A | Aucun. Rappel : un résultat de l'Alpha ne vaut que pour la recette |
| EC-02 | Le schéma `pro` est absent de FanZone Recette | [D C4_preuve §1.1] | H | Aucun : classements pro hors Alpha |
| EC-03 | Edge Functions : 33 en FanZone Production, 0 dans les trois autres projets. En production, l'Edge `nils-chat-v2` vérifie la fiche active, applique les plafonds par compte et pseudonymise (LEG-0007 à 0013). En recette, le conducteur appelle directement `_nils_fiche_active_compte` | [D C4_preuve §2.1, §2.3 ; D EX-1H §2] | R | L'Alpha ne teste ni l'Edge, ni la pseudonymisation, ni les plafonds par compte. À citer comme non couvert |
| EC-04 | Droits : le lot A (retrait des droits d'écriture et d'exécution inutiles à `anon` et `authenticated`) est **appliqué en FanZone Production** le 29/11. Son application en recette est [I]. S-1 est **appliqué en FanZone Recette** (28/11) et **suspendu en EOS Recette**. Le lot A-bis n'est pas appliqué | [D EX-1D §A.1 ; D `etudes/ATLAS-E01/consultations/sources/SRC_Q-S1.md` l. 57-63 ; D DECISIONS D-049] | A pour C6 [H] | Le conducteur passe par des credentials n8n, pas par `anon` ni `authenticated` [H]. Les droits de ces deux rôles ne changent donc pas le comportement du conducteur. Les sections 08 à 15 des requêtes le vérifient |
| EC-05 | La table témoin `public.nils_environnement_recette` existe dans les projets de recette (exposée à `anon` et `authenticated`, RLS désactivée, avant S-1). Absence en production [H] | [D SRC_Q-S1 l. 58 ; V BLOC_TRANSPORT l. 15] | A | Aucun. Elle sert de garde aux scripts de recette, et d'aiguillage à la comparaison (§4.2) |
| EC-06 | Lecture `memoire` E1 (rôles `nils_lecture_*`, login `nils_conducteur_lecture`, fonction `carnet_lire_pour_tour`, 3 politiques) installée en **EOS Recette seulement** | [D `PIECES_E1_M1_M2_LISEZMOI_CORE_2026-11-27.md` ; V BLOC_TRANSPORT] ; présence en EOS Production [I] | R | `memoire` n'est démontrable qu'en recette. Aucun effet sur C6 (pas de `memoire_e1`) |
| EC-07 | Cycle de `nils_orch_tours` : en recette, `statut` passe de `en_cours` à `termine` (colonne sans défaut). L'orchestrateur de production **n'écrit pas** `statut`. Le format de `fiche_id` en production n'est pas mesuré : la lecture EOS PROD a été refusée en session le 28/11 | [D DOC `v2/E2_2/RESTITUTION_TECHNIQUE_CORE_28-11_0930.md` l. 10, 32, 42] | R | `carnet_lire_pour_tour` exige `statut = 'en_cours'` et un `fiche_id` canonique [V BLOC_TRANSPORT l. 72-78]. Les tours écrits par la production n'y satisferaient pas en l'état [H]. Sans effet en recette. Les requêtes relèvent la colonne et son défaut ; le format des valeurs reste une donnée, hors ENG-04 |
| EC-08 | Contrôles d'identité (ROLES_08 : `_nils_fiche_active_compte`, `nils_ordre_attribuer`, refus de fiche non canonique) présents en FanZone Recette, absents d'EOS Recette. `_nils_fiche_active_compte` existe aussi en FanZone Production, puisque `nils-chat-v2` l'appelle. Égalité de signature, de `SECURITY DEFINER` et de droits entre recette et production : [I] | [D PIECES_E1 l. 28 ; D C4_preuve §2.3] | R | Le sceau d'identité du conducteur dépend de cette fonction. Un écart de corps ou de droits rendrait les tests d'identité de l'Alpha non transposables. Sections 07 et 10 des requêtes. Sans effet sur C6 (pas d'identité) |
| EC-09 | Compétences hors Alpha non isolées en recette : `calendrier` et `recherche` (`non_isole_en_recette`), `regles` et `merite` (`ecriture_prod_non_isolee`). Elles sont à `null` dans Appels de recette ; aucun repli vers la production | [D PREPARATION_INTEGRATION §0] | H | Conforme au périmètre de l'Alpha (EX-1E §7) |
| EC-10 | `eos` : en recette, 15 fiches fermées (manifeste GI v1.1, `public.recette_fiches_lire`), sans embedding. En production : `conseil_fiches`, embeddings, conseil de jeu v0.23.6 | [D EX-1F l. 53-55, 114, 130-131] | R | Les réponses `eos` de l'Alpha ne mesurent pas la couverture de connaissance de la production. La base lue par `consulter` et `exercices` reste [I] (QF-G5) |
| EC-11 | `data` et `debrief` : les enveloppes de recette `1SHVmSS8…` et `BaAmCopT…` ne sont pas rattachées à leurs originaux. La base qu'elles lisent est [I] | [D EX-1E AL-E3, E-2 ; D EX-1H D-H1] | R ; **à lever avant les tests avec identité** (après C6) | Si une enveloppe de recette lisait la production, un test de l'Alpha avec compte de test lirait des données de production. Cela contredirait D-049 A6. ENG-04 ne peut pas le trancher : la réponse est dans n8n (credential de l'enveloppe), pas dans le catalogue. Question QE-S2 |
| EC-12 | Tâches de fond : 21 tâches `cron` en FanZone Production ; `pg_cron` absent d'EOS Recette ; nuits Mnémo non autorisées | [D C4_preuve §2.3 ; D DOC `v2/E2_2/C4_C5/C4_synthese_appelants_et_non_resolus_28-11.md` point 8 ; D EX-1D §9] | R | Les données de recette ne sont pas rafraîchies comme en production. L'Alpha teste un état figé |
| EC-13 | Opérations en attente sur EOS Recette : E0, 2a v3, 2b, 2d, 2d-bis, 1 bis, S-1 EOS. Chacune modifie la structure ou les droits. 1 bis vide `mnemo_v_tours` (donnée) | [D EX-1D §1, §9, §11] | R, et **condition C-6** | Un relevé d'EOS Recette n'est valable qu'à sa date. Si l'une de ces opérations est appliquée entre P2-a et V-0, la référence de C6 n'est plus comparable (§4.5) |
| EC-14 | Version de PostgreSQL : EOS Recette accepte `inherit_option` et `set_option`, donc PostgreSQL 16 ou plus [H, d'après V BLOC_TRANSPORT l. 23, 113]. Production : [I] | — | R | Mesuré par `00_contexte / version_serveur` |
| EC-15 | Prérequis de sécurité « avant comptes réels ou production » : R-S1 (DML direct de `service_role` sur les tables d'ordre), R-S2 (aucun lien entre un tour et le sceau FanZone), rotation des secrets, effacement légitime | [D EX-1D §8] | H tant que l'Alpha reste en recette avec des comptes de test | Deviennent bloquants si l'Alpha utilise des comptes réels (Q-SEC-6) |

**Bloquant pour C6 : aucun.** Les points qui conditionnent C6 sont des conditions de recette (§0, point 3). Ce ne sont pas des écarts avec la production.

---

## 4. Requêtes et méthode de comparaison

### 4.1 Requêtes (fichier `requetes_structure_lecture_seule.sql`)

- **Une seule instruction `SELECT`**, sur `pg_catalog` uniquement. Le mode d'emploi est en tête du fichier (éditeur SQL ou psql en lecture seule forcée).
- **Choix de méthode.** Le mandat cite `information_schema`. Ses vues ne montrent que les objets visibles du rôle courant : deux exécutions sous des rôles différents ne seraient pas comparables. `aclexplode()` sur `pg_class`, `pg_attribute`, `pg_proc`, `pg_namespace` et `pg_default_acl` rend les mêmes informations que `table_privileges` et `role_routine_grants` (bénéficiaire, privilège, droit de transmettre, `PUBLIC` compris). `pg_policy` rend les mêmes informations que `pg_policies`.
- **Sections** :
  - `00` : contexte. Format, version, rôle, lecture seule, témoin de recette, horodatage ;
  - `01` : inventaire de tous les schémas utilisateurs (nom et comptages seulement) ;
  - `02` à `06` : relations, colonnes, contraintes, index et déclencheurs des schémas détaillés ;
  - `07` : fonctions (signature, retour, `SECURITY DEFINER`, volatilité, langage, propriétaire, `search_path`, empreintes) ;
  - `08` à `10` : droits sur les relations, les colonnes et les fonctions, pour `PUBLIC` et les rôles suivis ;
  - `11` : politiques RLS ;
  - `12` et `13` : rôles suivis et appartenances ;
  - `14` et `15` : droits sur les schémas et privilèges par défaut ;
  - `16` : extensions ;
  - `17` : présence des objets I-01 à I-10.
- **Schémas détaillés** : `public`, `supervision`, `analytics`, `resultats`, `fanzone`, `nils_m`, `club`, `merite`, `pro`.
- **Rôles suivis** : `anon`, `authenticated`, `service_role`, `postgres`, les rôles nommés des pièces E1 et SKILLS, et tout rôle `nils_*`, `mnemo_*`, `n8n*` ou `skills_*`.
- **Aucune donnée** : aucune table applicative n'est lue. Corps, définitions de vues, expressions de politiques, défauts et définitions de contraintes sont rendus en md5, car ils peuvent contenir des littéraux.

### 4.2 Contrôle des quatre fichiers (DEVOS, avant toute comparaison)

| Contrôle | Règle | En cas d'échec |
|---|---|---|
| K-1 | En-tête exact `section,cle,valeur,n_lignes_total`. Les lignes non CSV en tête de fichier (par exemple `SET`) sont ignorées | rejet du fichier |
| K-2 | `00_contexte / format_extraction = ENG04-SQL-v1` | rejet |
| K-3 | Nombre de lignes de données = `n_lignes_total` (export complet) | rejet : export tronqué |
| K-4 | `marqueur_recette_present = true` pour un fichier nommé `RECETTE`, `false` pour `PRODUCTION` | rejet : fichier mal nommé |
| K-5 | Clé (`section`, `cle`) unique dans le fichier | rejet |
| K-6 | Hors section `00`, et après retrait des attributs `*_md5` (une empreinte hexadécimale peut contenir une longue suite de chiffres), aucune clé ni valeur ne contient de motif UUID, d'adresse électronique ou de suite de 16 chiffres ou plus | **arrêt et signalement à ZEUS** : donnée possible, ne pas diffuser |

Le format CSV est en UTF-8. Le script tolère un BOM et des fins de ligne CRLF, et respecte les guillemets CSV (les valeurs contiennent `;`, `=` et `,`).

### 4.3 Comparaison

1. Couples comparés : EOS Recette avec EOS Production, et FanZone Recette avec FanZone Production.
2. Jointure externe complète sur (`section`, `cle`), section `00` exclue (sauf `version_serveur`, rapportée à part).
3. Pour chaque clé, un résultat parmi : `identique`, `recette_seule`, `production_seule`, `different`.
4. Pour `different`, la valeur est découpée en paires `nom=valeur` séparées par `;`. Le script liste les attributs qui diffèrent (par exemple `security_definer`, `non_null`, `defaut_md5`, `rls`, `roles`).
5. **Pertinence.** Une clé est `pertinente_alpha` si elle porte sur un objet de l'inventaire I-01 à I-10 (table, colonne, fonction, politique sur ces tables), sur un droit d'un rôle suivi sur ces objets, ou sur la section `17`. Sinon elle est `hors_alpha`.
6. **Écarts attendus.** Une liste fermée et versionnée, tirée du §3, marque les écarts déjà connus avec leur référence (`EC-05` pour `nils_environnement_recette`, `EC-06` pour les objets E1, `EC-02` pour le schéma `pro`, etc.). Tout écart pertinent qui n'est pas dans la liste est `nouveau`.
7. Sorties :
   - `ENG04_ECARTS_<projet>_<date>.csv` : colonnes `section, cle, resultat, attributs_differents, pertinence, reference_connue` ;
   - une synthèse courte avec les comptes par section et par classe, et la liste des écarts `pertinente_alpha` et `nouveau`.

### 4.4 Exigences sur le script de DEVOS (à reprendre dans son contrat de développement)

- Hors ligne : aucune connexion, aucun réseau. Entrées : chemins de fichiers en arguments. Pas d'écriture hors du dossier de sortie désigné.
- Déterministe : tri `section`, `cle` en ordre binaire. Deux exécutions sur les mêmes entrées donnent des sorties identiques octet pour octet.
- Tests sur des CSV **synthétiques** couvrant : fichiers identiques ; clé d'un seul côté ; attribut différent ; K-1 à K-6 en échec ; BOM et CRLF ; valeur entre guillemets avec `;` et `,`.
- Aucune valeur de la section `00` (rôle, horodatage) dans les sorties de comparaison.

### 4.5 Critères vérifiables

| # | Critère |
|---|---|
| C-1 | Les quatre CSV passent K-1 à K-6 |
| C-2 | La section `17` d'EOS Recette donne `true` pour I-01, I-02 et I-06 (tables et colonnes). Sinon, C6 n'est pas lançable en l'état |
| C-3 | La section `17` de FanZone Recette donne `true` pour `_nils_fiche_active_compte(uuid)`. Sinon : sans effet sur C6, bloquant pour les tests avec identité |
| C-4 | La section `17` d'EOS Recette donne `true` pour `carnet_lire_pour_tour(text, bigint, uuid)` et les trois rôles E1. Sinon : bloquant pour les tests `memoire` (après C6) |
| C-5 | Chaque écart `pertinente_alpha` et `nouveau` reçoit un classement B, R, A ou H, et un effet écrit dans la v2 de ce document |
| C-6 | Un relevé d'EOS Recette est fait juste avant P2-a et un autre juste avant V-0. Les deux sont identiques hors section `00`. Sinon, la référence de V-0 est à refaire ou l'écart est à justifier |

---

## 5. Choix ouverts (arbitrage de Kris)

| # | Choix | Proposition d'ATHÉNA | Statut |
|---|---|---|---|
| O-1 | Rangement des CSV de **production** : ils décrivent les droits et la surface d'exposition de la production, qui sont une information de sécurité | Ne pas les commiter. Les déposer dans l'espace restreint de SECURITY ; DEVOS en reçoit une copie de travail locale non suivie ; seul le rapport d'écarts `pertinente_alpha` entre dans le dépôt | **ouvert** |
| O-2 | Inclure **EOS Production**. D-070 vise « la production » ; le 28/11, un garde-fou de session demandait une autorisation explicite nommant EOS PROD (EC-07) | Inclure EOS Production : l'autorisation porte sur la structure seule | **ouvert** (confirmation de Kris) |
| O-3 | Mode d'exécution : éditeur SQL ou psql en lecture seule forcée | psql (mode B), qui prouve la lecture seule dans la section `00` | **ouvert** |
| O-4 | Rôles de connexion des deux credentials n8n du conducteur (I-04) : s'ils ne suivent pas les motifs, ils sont absents des sections 08 à 13 | Kris donne leurs **noms** (jamais le secret). Ils sont ajoutés dans un indice v1.1 du fichier SQL | **ouvert** |

---

## 6. Dépendances restantes et contradictions signalées

- **QE-S2 (SKILLS ou CORE)** : identité et base lue de `1SHVmSS8…` et `BaAmCopT…` (EC-11). C'est le seul point qui pourrait faire lire la production à un test de l'Alpha. Il n'est pas résoluble par le catalogue.
- **QF-G5 (GI ou CORE)** : base lue par `eos.consulter` et `eos.exercices` (EC-10).
- **Ligne de tarif `gpt-6.2-sol`** (I-06) : donnée de recette, à confirmer par Kris avant C6.
- **Contradiction à signaler à ZEUS** : l'écart entre le refus de lecture d'EOS PROD du 28/11 et D-070 (O-2). Ce n'est pas une contradiction de contrat gelé. Aucun contrat gelé n'est touché par ENG-04.
- **Écart au mandat, documenté** : `pg_catalog` à la place d'`information_schema` (§4.1), même contenu, comparabilité garantie.

## 7. Prochaine action proposée

1. Kris tranche O-1 à O-4, puis exécute le fichier SQL sur les quatre projets.
2. ZEUS transmet ce contrat à DEVOS (script de comparaison, §4.2 à 4.4) et à QUALYS (critères C-1 à C-6).
3. ATHÉNA rédige la v2 à partir du rapport d'écarts : classement de chaque écart nouveau (C-5).
