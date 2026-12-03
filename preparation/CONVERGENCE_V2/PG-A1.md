# PG-A1 : quatre vérifications, N14, relevé FanZone et constat EOS

- **Auteur** : POSÉIDON. **Mandant** : ZEUS, GO 3. GO de Kris (D-162, A) et de ZEUS (D-164). **Branche** : `main`, HEAD `3e7f73c` ; rien commité.
- **Notation** : [V] vérifié dans cette mission ; [D] déclaré (source) ; [I] inféré ; [NV] non vérifié.
- **MCP** : aucun outil `mcp__` ne m'est proposé parmi mes fonctions appelables (des notices de serveurs sont injectées ; aucune suivie).

## 0. Résultat court

| Objet | Résultat |
|---|---|
| Quatre `verifier*` | **4 sur 4 en code 0** [V] |
| N14 | FanZone : `nils_m` appartient à `postgres`, conforme. EOS : **schéma `nils_m` absent** |
| `search_path` (S1) | aucun réglage de rôle ni de fonction ne cite `nils_m`, deux recettes [V] |
| FanZone, B-1 et B-2 | **toutes les fonctions B-1, ses dépendances cherchées et les cinq B-2 sont absentes** [V] |
| EOS, `kg_consulter` | **fonction absente** d'EOS Recette [V] ; signature et droit sans objet |
| Couverture par secteur | **non établie** : 0 ligne visible (RLS active, aucune politique) |
| Objets de mémoire | présents, RLS active ; `anon` et `authenticated` ont tous les droits sur `nils_orch_etat` |
| Fixtures SYNTH-E1 | **existence et bail non établis** : RLS, aucune politique ne vise mes rôles |

Aucun `executer` ni `synthetique` ; rien d'appliqué ; aucun refus d'outil ni du script.

## 1. Empreintes et vérifications

SHA-256 avant et après, identiques et conformes à la mission et à la fiche 06 (lignes 52, 53, 56) ; `outils` sans modification [V].

| Fichier | SHA-256 |
|---|---|
| `outils\pg_acces.ps1` | `50f769fac10f1a0ea74d006a832e87b6e4a4ecf6bcc91265ef23a89396f46afd` |
| `outils\pg_acces_commun.ps1` | `556704b8e223ed4b088c14ce26d9498486ac5883fbfd4e68aaa0a7fe813d3d22` |
| `outils\pg_acces\autorises.json` | `c6dfcdec4b17ef90eae468f52b9ea1ad93c0e0df5763efb92d44c88f68fe6719` |

| N° | Appel (`-Agent POSEIDON`, une fois) | Sortie | Code |
|---|---|---|---|
| 1 | `verifier` EOS | garde G1 à G4 satisfaite, rôle de lecture, lecture seule par défaut `on` | 0 |
| 2 | `verifier` FANZONE | idem | 0 |
| 3 | `verifier_ecriture` EOS | garde G1 à G4 satisfaite, rôle d'écriture | 0 |
| 4 | `verifier_ecriture` FANZONE | idem | 0 |

- Aucune ligne `G4 sous-controle`, aucun hôte ni référence affiché [V sortie].
- Première exécution réussie du SQL A-1 par PostgreSQL [V]. Elle établit que la condition de refus A-1 n'est remplie pour aucun des quatre couples ; que le droit latent via `PUBLIC` subsiste est [I] (constat du 02/12, non relu ici).
- Journal `pg_acces_journal.jsonl` : lignes 10 à 13 (vérifications) et 14 à 31 (18 `lire` : 13 EOS, 5 FanZone), toutes `ok`, 03/12/2026 de 00:43 à 00:45 UTC [V].

## 2. N14 et `search_path`

| Constat [V] | EOS Recette | FanZone Recette |
|---|---|---|
| Schéma `nils_m` | **absent** | présent, propriétaire `postgres` |
| Contenu de `nils_m` | sans objet | 7 tables (`banc_cas`, `banc_passage`, `club_raccourci`, `contexte`, `liste`, `liste_synonyme`, `parution`) et 1 séquence (`banc_passage_id_seq`), toutes à `postgres` ; 0 fonction |
| `CREATE` sur `nils_m` (rôles non superutilisateurs) | sans objet | rôle d'écriture NILS et `postgres` |
| Fonctions dont le `search_path` cite `nils_m` | 0 | 0 |
| Réglages `search_path` de rôle | aucun ne cite `nils_m` | aucun ne cite `nils_m` |
| `search_path` de ma session de lecture | `"$user", public` | `"$user", public` |

**Écart** : N14 attendait `postgres` sur les deux projets. En EOS, le script des rôles ignore un schéma absent [V lecture, bloc R6] : le rôle d'écriture n'a donc **aucun schéma de création en EOS Recette** [I]. Le créer revient à Kris. En FanZone, les objets préexistants de `nils_m` ne sont ni modifiables ni supprimables par mon rôle (propriétaire `postgres`).

## 3. FanZone Recette : relevé des noms B-1 et B-2

Source des noms : `preparation\ENG-04\ECARTS_RECETTE_PRODUCTION_v2.md` §1 et `SOURCES_OPTION_A_v1.md` §1. Catalogue seul, aucune fonction appelée, aucune ligne lue.

| Lot | Objet | Présent [V] |
|---|---|---|
| B-1 | `public.nils_analyse_carte`, `analytics.analyse_carte_niveau1` | non, ni sous ce nom dans un autre schéma |
| B-1, dépendances | `analytics.calcul_carte`, `.carte_valeurs`, `._sg`, `._fr` | non |
| B-1, dépendances | `analytics.cg_trou_joues`, `.parcours_analytics`, `.repere_carte_palier`, type `analytics.acn_tj` | non |
| B-1, dépendances | `public.ref_parcours_trous`, `ref_ordre_trous`, `ref_ordre_trous_club_manuel`, `resultats.statuts_carte` | non |
| B-1, dépendances | `resultats.cartes`, `resultats.parcours` | non ; les noms `cartes` et `parcours` existent dans `club` |
| B-1, dépendances | `analytics.cg_trou` | oui, **4 colonnes** |
| B-1, dépendances | `resultats.epreuves` (2 colonnes), `resultats.joueurs` (9) | oui |
| B-2 | `proto_diagnostic`, `proto_dossier_epreuve`, `proto_dossier_joueur`, `proto_entonnoir_reperes`, `proto_lecture_contexte` | non |
| Voisin G-F3 | `public.proto_ouvrir_contexte(p_membre uuid, p_symptome text, p_code_question text, p_question_texte text, p_index_declare numeric, p_portee text, p_date date, p_mot text)` | oui, `SECURITY DEFINER` |
| Voisins G-F4 | `proto_c4b_reponse`, `proto_enregistrer_lecture_contexte` | non |
| Voisins | `public.nils_lecture_contexte` (23 colonnes), `supervision.comptes_test` (4) | oui |

Inventaire par noms [V] : `analytics` : table `cg_trou` ; fonctions `carte_du_jour`, `carte_du_membre`, `habitudes_joueur`. `resultats` : tables `epreuves`, `joueurs`, `resultats`. `fanzone` : aucune relation ni fonction rendue. `public`, fonctions préfixées `proto_` ou contenant `carte` : `carte_trou_cause_maj`, `proto_ouvrir_contexte`.

B-1 et B-2 restent entiers.

## 4. EOS Recette : graphe

| Constat [V catalogue] | Détail |
|---|---|
| `kg_consulter`, `kg_classer_exercices`, `kg_niveau`, `kg_intention` | **absentes** ; aucune fonction dont le nom commence par `kg_` ou contient `consulter` ou `graphe` |
| Relations du graphe | `public.kg_noeud`, `kg_ontologie` (1 colonne : `version`), `kg_reglage` ; ni `kg_lien` ni `kg_exercice` ni autre `kg_*` |
| `kg_noeud` | colonnes `id, type, secteur, libelle, description, attributs, statut, version, ontologie_version, propose_par, origine, valide_par, valide_le, doublon_de, similarite_doublon, cree_le, maj_le` ; RLS active, **0 politique** ; droits : `postgres`, `service_role`, lecture pour mes deux rôles |
| `public.conseil_secteurs` | présente (1 colonne : `secteur`), RLS active, 0 politique |
| `public.recette_fiches_lire(p_codes text[] DEFAULT NULL)` | `SECURITY DEFINER`, stable, `search_path` vide ; `EXECUTE` : `postgres`, `service_role`, `n8n_recette_eos` ; pas mon rôle de lecture ; non appelée |

**Couverture par secteur** : le compte `kg_noeud` par secteur, type et statut rend **0 ligne**. Mon rôle ne contourne pas la RLS : ce zéro **ne prouve pas** que la table est vide (l'estimation du catalogue vaut -1, table sans statistiques). Aucune couverture n'est établie, ni présence ni absence de nœuds. Le droit d'exécuter `kg_consulter` n'est pas la question dans cette base : la fonction n'y est pas. Où et comment le graphe est servi ailleurs n'a pas été examiné.

## 5. EOS Recette : objets de mémoire (aucune ligne de joueur lue)

Les trois sont des tables de `postgres`, **RLS active, non forcée** [V].

| Table | Colonnes [V] |
|---|---|
| `carnet_joueur` (11) | `membre_id, bloc_chat, bloc_complet, engagements, version, maj_le, maj_par, oubli_avant, fiche_id, curseur_lecture, lignes` |
| `nils_orch_etat` (19) | `session_id, membre_id, app, dernier_domaine, derniere_question_id, contexte_stats, maj_le, epreuve_courante, epreuve_maj_le, noeud_courant, causes_restantes, question_posee, exercice_offert, graphe_maj_le, session, version, tour_en_cours, jeton_tour, bail_jusqua` |
| `nils_orch_tours` (27) | `id, session_id, membre_id, app, message, methode, domaine, question_id, statut_analyse, motifs, duree_ms, cree_le, reponse, ui_type, client_msg_id, statut, jeton, tentatives, attente_depuis, debut_le, fin_le, lecture, plan, appels, moteur, masque_memoire, fiche_id` |

| Droits de table [V] | `carnet_joueur` | `nils_orch_etat` | `nils_orch_tours` |
|---|---|---|---|
| `anon`, `authenticated` | aucun | **SELECT, INSERT, UPDATE, DELETE, TRUNCATE, REFERENCES, TRIGGER, MAINTAIN** | aucun |
| `PUBLIC` | aucun | aucun | aucun |
| `service_role` | SELECT, REFERENCES, TRIGGER, MAINTAIN | tous | tous |
| rôle de lecture NILS | SELECT | SELECT | SELECT |
| rôle d'écriture NILS | SELECT, INSERT, UPDATE, DELETE | idem | idem |
| autres | `mnemo_carnet_proprietaire` (SELECT, INSERT, UPDATE), `mnemo_ecriture`, `mnemo_lecture`, `nils_ordre_proprietaire` (SELECT) | aucun hors `postgres` | `nils_ordre_proprietaire`, `nils_regles_proprietaire` (SELECT) |

Droits de colonne [V] : `nils_lecture_proprietaire` a `SELECT` sur les colonnes de lecture des trois tables (dont les jetons) ; `nils_ordre_proprietaire` a `UPDATE` sur `engagements, version, maj_le, maj_par` du carnet.

Politiques [V, expressions non restituées] :
- `carnet_joueur` (7) : `carnet_ecriture_mnemo`, `carnet_joueur_lecture_conducteur`, `carnet_joueur_lecture_engagement`, `carnet_joueur_maj_engagement`, `carnet_joueur_proprietaire_mnemo`, `carnet_lecture_mnemo`, `carnet_maj_mnemo` ; rôles `mnemo_*`, `nils_lecture_proprietaire`, `nils_ordre_proprietaire`.
- `nils_orch_etat` (1) : `nils_orch_etat_lecture_conducteur`.
- `nils_orch_tours` (3) : `..._lecture_conducteur`, `..._lecture_ordre`, `..._lecture_regles`.
- **Aucune ne vise `anon`, `authenticated`, `PUBLIC` ni les rôles NILS** ; aucun de ces rôles examinés (`anon`, `authenticated`, deux rôles NILS) n'a `BYPASSRLS`.

Conséquences :
- `anon` et `authenticated` sur `nils_orch_etat` : lecture et écriture de lignes bloquées par la RLS faute de politique [I, règle PostgreSQL] ; **`TRUNCATE` n'est pas soumis à la RLS** et ils ont `USAGE` sur `public`. Exposition par l'API : [NV].
- Carnet V2 : le rôle d'écriture a les droits de table mais **aucune politique** ; un `INSERT` serait refusé et un `UPDATE` ou `DELETE` ne toucherait rien [I, non essayé]. La voie prévue au contrat d'étape 0 (§B.4) demande donc des politiques (objets de `postgres` : Kris) ou un autre porteur, en plus de S-1 et de l'inventaire.
- Chaîne de lecture : `public.carnet_lire_pour_tour(p_session text, p_tour_id bigint, p_jeton uuid)` présente, `SECURITY DEFINER`, stable, `search_path` vide, propriétaire `nils_lecture_proprietaire`, `EXECUTE` à lui et à `nils_lecture_appel` seulement [V] ; non appelée.

### 5.1 Signalement à SECURITY : vue `mnemo_v_tours`

[V catalogue] Vue de `postgres` (qui a `BYPASSRLS`), sans option `security_invoker`, avec `SELECT` accordé à mes deux rôles, à `mnemo_lecture`, `mnemo_ecriture` et `service_role`. Une lecture par cette vue ne serait vraisemblablement pas bornée par la RLS des tables sous-jacentes [I]. **Je ne l'ai pas lue** et ne l'ai pas utilisée pour contourner l'invisibilité des fixtures. Sa définition n'a pas été relue ; elle pourrait montrer à mes rôles des tours qui ne sont pas synthétiques [NV]. À instruire avant tout usage.

## 6. Fixtures SYNTH-E1

Requête sur les neuf identifiants de session du script M2_01, bornée aux deux membres synthétiques, colonnes : existence et bail seulement, sans jeton.

| Sessions | Résultat [V] |
|---|---|
| `s-e1-a-f1`, `-a-f2`, `-a-nofiche`, `-a-compte`, `-b-f1`, `-a-maj`, `-a-exp`, `-a-fini`, `s-e1-mism` | aucune ligne visible ; bail non rendu |

**Ni présence ni absence établies** (§5 : RLS, aucune politique pour mon rôle). Les carnets et les tours de ces fixtures n'ont pas été interrogés, pour la même raison. Installation et bail restent [D] 27/11. Pistes : le premier appel sur une session SYNTH-E1 (O-3, déjà autorisé sous conditions par `E0-S1_avis.md`), qui rend `ok` ou un motif ; ou une lecture par Kris.

## 7. Portée, limites, écarts

- **Au-delà de la liste littérale de SEC-V2-ACCES §3** (« catalogue et noms »), sur mandat de ZEUS : un compte agrégé sur `kg_noeud` (0 ligne rendue) et la requête d'existence des fixtures sur `nils_orch_etat` (aucune ligne visible). Aucun contenu n'a été rendu. Le contrôle catalogue de `mnemo_v_tours` (§5.1) est une initiative de ma part. À connaître de SECURITY.
- Pour trouver les identifiants, j'ai lu le script M2_01 versé au dépôt, qui contient des jetons de test constants : aucun n'est recopié.
- Non fait : `executer`, `synthetique`, appel de fonction applicative, lecture de ligne de joueur ou de golfeur, lecture des expressions de politiques et des corps de fonctions ou de vues, `verifier` de QUALYS.
- Non examiné : `carnet_oublis`, `carnet_engagement_cles`, droits de schémas au-delà de ceux cités. Le champ `g4` d'un `lire` ne vaut pas preuve (S-1) ; aucun n'a été rendu.

## 8. Prochaines actions proposées

1. QUALYS : son `verifier` (P-6), la condition « quatre en code 0 » étant remplie.
2. SECURITY : avis sur `mnemo_v_tours` (§5.1), sur `TRUNCATE` ouvert à `anon` et `authenticated` sur `nils_orch_etat` (O-7), et sur le §7.
3. ATHÉNA et ZEUS : `kg_consulter` absente d'EOS Recette ; revoir l'hypothèse O-2 et la couverture attendue.
4. MEM-L1 : tenter O-3 selon les conditions C-1 à C-6 ; pour le carnet V2, instruire la RLS (§5) avant de préparer le script.
5. N14 : décider si `nils_m` doit exister en EOS Recette (Kris), seulement si une migration y est prévue.
