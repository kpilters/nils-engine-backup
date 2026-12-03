# L-1 : catalogue d'EOS Recette avant le lot A du graphe (GR-L1, D-230, GO GR-A, O-2)

POSÉIDON, 03/12/2026, mandat ZEUS. **Lecture seule**, EOS Recette seule. [V] constaté au catalogue ou sur fichier dans cette mission ; [D] déclaré (source) ; [I] inféré ; [NV] non vérifié.

## 0. À retenir

| Point | Constat |
|---|---|
| `kg_noeud.embedding` | **absente** : 17 colonnes, aucune colonne supprimée [V]. La mention du doc `05` (« avec embedding ») est fausse pour la recette |
| `kg_ontologie` | **une seule colonne**, `version` ; 6 colonnes à ajouter [V]. Contenu non lu (RLS) |
| `conseil_secteurs` | **une seule colonne**, `secteur` (PK) ; aucune autre colonne obligatoire [V]. Contenu non lu ; statistiques : 3 lignes [V statistique, pas une preuve de contenu] |
| Objets à créer | **tous absents**, noms de séquences et d'index compris [V] |
| `kg_noeud` vide | non prouvable par ce rôle (RLS sans politique) ; statistiques : 0 vivante, 16 mortes, 8 insertions, 8 mises à jour, 8 suppressions. Assertion à garder dans le script |
| Écart nouveau | `objectif_cellule` référence `kg_noeud(id)` ; `s_npe.charger_synthetique` et `s_npe.reinitialiser` écrivent dans `kg_noeud` (§3, E-1 et E-2) |
| B-b | `n8n_recette_eos` remplit toutes les conditions [V] ; le rattachement du credential à ce rôle **n'est pas établi par le catalogue seul** (§4) |

## 1. Exécution et preuves

- Outil : `outils\pg_acces.ps1 -Agent POSEIDON -Operation lire -Cible EOS`, **6 appels, tous réussis**, rôle `nils_poseidon_lecture`, `transaction_read_only=on` [V]. Aucun refus d'outil ni de garde.
- Empreintes avant la lecture, identiques à celles de `PG-A1` [V] : `pg_acces.ps1` `50f769fac10f1a0ea74d006a832e87b6e4a4ecf6bcc91265ef23a89396f46afd` ; `pg_acces_commun.ps1` `556704b8e223ed4b088c14ce26d9498486ac5883fbfd4e68aaa0a7fe813d3d22` ; `autorises.json` `c6dfcdec4b17ef90eae468f52b9ea1ad93c0e0df5763efb92d44c88f68fe6719`.
- Aucune ligne de table applicative lue : catalogue, statistiques `pg_stat_user_tables` (compteurs), taille de relation, et les seules lignes de code de trois fonctions qui citent `kg_noeud`. Aucune ligne de `kg_reglage` ni de table de joueur. Aucune écriture.
- Une contrainte de `kg_reglage` contient un identifiant de compte en littéral : **non recopié** ici, à ne pas recopier dans les scripts.
- Deux recherches `Grep` en mode « noms de fichiers » ont porté sur le dossier `depot_cartes\graphrag`, migration bloquée `20261116203031` comprise (son nom est apparu). Elle n'a été ni ouverte ni affichée. L'assembleur doit l'exclure de ses recherches (B-f).

## 2. État initial exact (à reprendre dans les gardes)

Les gardes doivent ne compter que les colonnes **non supprimées** (`NOT attisdropped`) : après `GR_A_retrait`, les colonnes retirées restent au catalogue comme supprimées, et une garde sur `attnum` ou sur le nombre brut refuserait une réinstallation.

### 2.1 Serveur [V]

- PostgreSQL 17.12 (`server_version_num` 170012), UTF8, collation `en_US.UTF-8`.
- `vector` 0.8.2, **schéma `extensions`** (propriétaire du type : `supabase_admin`). Autres : `pg_stat_statements`, `pgcrypto`, `uuid-ossp` (`extensions`), `plpgsql`, `supabase_vault`. Ni `pg_net` ni `pg_cron` listés.
- `search_path` du rôle `postgres` : `"$user", public, extensions`.
- Déclencheurs d'événements : `issue_graphql_placeholder`, `issue_pg_cron_access`, `issue_pg_graphql_access`, `issue_pg_net_access`, `pgrst_ddl_watch`, `pgrst_drop_watch` (tous de `supabase_admin`). Aucun n'active la RLS à la création.

### 2.2 Tables existantes touchées ou voisines [V]

Les quatre sont de `postgres`, tables permanentes, RLS **active, non forcée**, aucune publication, aucune vue dépendante.

**`public.kg_noeud`** (ordre ; type ; non nul ; défaut)

| Colonnes | Définition |
|---|---|
| `id`, `type`, `libelle`, `propose_par` | `text`, non nul |
| `secteur`, `description`, `valide_par`, `doublon_de` | `text`, nul admis |
| `attributs` | `jsonb`, non nul, `'{}'::jsonb` |
| `statut` | `text`, non nul, `'propose'::text` |
| `version`, `ontologie_version` | `integer`, non nul, `1` |
| `origine` | `jsonb`, nul admis |
| `valide_le` | `timestamptz`, nul admis |
| `similarite_doublon` | `numeric`, nul admis |
| `cree_le`, `maj_le` | `timestamptz`, non nul, `now()` |

Ordre réel : `id, type, secteur, libelle, description, attributs, statut, version, ontologie_version, propose_par, origine, valide_par, valide_le, doublon_de, similarite_doublon, cree_le, maj_le`. Ni identité, ni colonne générée, ni droit de colonne.

Contraintes (toutes validées) : `kg_noeud_pkey` `PRIMARY KEY (id)` ; `kg_noeud_check` `CHECK (statut <> 'valide'::text OR valide_par IS NOT NULL)` ; `kg_noeud_statut_check` (`propose`, `valide`, `retire`) ; `kg_noeud_type_check` (`symptome`, `cause`, `question`, `levier`, `famille`, `exercice`) ; `kg_noeud_doublon_de_fkey` vers `kg_noeud(id)` ; `kg_noeud_ontologie_version_fkey` vers `kg_ontologie(version)` ; `kg_noeud_secteur_fkey` vers `conseil_secteurs(secteur)`.
Index : `kg_noeud_pkey` ; `kg_noeud_type_secteur` : `btree (type, secteur) WHERE (statut = 'valide'::text)` (**déjà présent**, à ne pas recréer).
Déclencheurs non internes : aucun. Politiques : aucune.

**`public.kg_ontologie`** : `version integer` non nul ; `kg_ontologie_pkey` `PRIMARY KEY (version)`. Aucun déclencheur, aucune politique. Statistiques : 1 ligne, 1 insertion, 0 mise à jour.

**`public.conseil_secteurs`** : `secteur text` non nul ; `conseil_secteurs_pkey` `PRIMARY KEY (secteur)`. Aucun déclencheur, aucune politique. Statistiques : 3 lignes, 3 insertions, 0 suppression.

**`public.kg_reglage`** (à ne pas toucher) : 10 colonnes `id boolean, graphe_secteurs_actifs text[], comptes_test text[], maj_le timestamptz, maj_par text, graphe_secteurs_ouverts text[], etat_session_comptes text[], attente_session_comptes text[], conducteur_comptes text[], jev_q17_comptes text[]` (tous non nuls sauf `maj_par`). Contraintes : `kg_reglage_pkey`, `kg_reglage_id_check`, `kg_reglage_p1_sans_compte_des_bancs`, `kg_reglage_p1_sans_tous`. Déclencheur `kg_reglage_p1_comptes_controle` (actif, `_nils_p1_comptes_controle`). Politique unique `kg_reglage_lecture_n8n` (permissive, `n8n_recette_eos`, `SELECT`, `true`). Droits de colonne `SELECT` à `n8n_recette_eos` sur `id` et `conducteur_comptes`.

**`public.nils_orch_etat`** : 19 colonnes ; les cinq du graphe présentes (`noeud_courant text`, `causes_restantes text[]`, `question_posee text`, `exercice_offert text[]`, `graphe_maj_le timestamptz`). Aucune modification.

### 2.3 Droits existants, à rétablir par le retrait [V]

| Table | `relacl` |
|---|---|
| `kg_noeud`, `kg_ontologie`, `conseil_secteurs` | `{postgres=arwdDxtm/postgres,service_role=arwdDxtm/postgres,nils_poseidon_lecture=r/postgres,nils_poseidon_ecriture=r/postgres}` |
| `kg_reglage` | idem, plus `lab_dev=r/postgres`, `lab_eval_rw=r/postgres` (ordre réel : `postgres, service_role, lab_dev, lab_eval_rw, nils_poseidon_lecture, nils_poseidon_ecriture`) |
| `nils_orch_etat` | `{postgres=arwdDxtm/postgres,anon=arwdDxtm/postgres,authenticated=arwdDxtm/postgres,service_role=arwdDxtm/postgres,nils_poseidon_lecture=r/postgres,nils_poseidon_ecriture=arwd/postgres}` |

`anon`, `authenticated` et `PUBLIC` n'ont **déjà aucun droit** sur les trois tables à compléter : le retrait ne doit rien leur rendre.

Schémas : `public` (`pg_database_owner`) : `USAGE` à `PUBLIC` et aux rôles nommés dont `n8n_recette_eos` et les deux rôles NILS ; `CREATE` au seul propriétaire de la base. `extensions` (`postgres`) : `USAGE` à `anon`, `authenticated`, `service_role`, `postgres`, `dashboard_user` seulement ; **ni `n8n_recette_eos` ni les rôles NILS ni `PUBLIC`**.

**Droits par défaut des objets créés par `postgres` dans `public`** [V] :

| Objet | Droits donnés d'office |
|---|---|
| Tables et vues | `anon`, `authenticated`, `service_role` : tous ; `nils_poseidon_lecture` **et `nils_poseidon_ecriture`** : `SELECT` |
| Séquences | `anon`, `authenticated`, `service_role` : `rwU` |
| Fonctions | `EXECUTE` à `anon`, `authenticated`, `service_role` (et à `PUBLIC` par la règle native [I]) |
| `n8n_recette_eos` | **rien** : tout droit doit être accordé explicitement |

### 2.4 Absences à garder [V]

- Relations : `kg_lien`, `kg_exercice`, `kg_essai`, `kg_declaration`, `kg_poids_version`, `kg_poids`, `kg_historique`, `nils_reglages` ; aussi `kg_usage`, `kg_secteur_branche`, `kg_v_*` (hors lot A) : aucune relation `kg_*` autre que `kg_noeud`, `kg_ontologie`, `kg_reglage` et leurs index.
- Séquences `kg_lien_id_seq`, `kg_historique_id_seq`, `kg_essai_id_seq`, `kg_declaration_id_seq` ; index `kg_lien_unique`, `kg_lien_source`, `kg_lien_cible`, `kg_essai_membre`, `kg_declaration_membre`, `kg_poids_une_seule_active`.
- Fonctions : **aucune** fonction `kg_*` (aucun schéma), ni dont le nom contient `consulter` ou `graphe`. Types : seuls ceux des trois tables `kg_*` existantes ; aucun type `nils_reglages`.

### 2.5 Gardes à porter dans le script (le rôle d'agent ne voit pas les lignes)

1. `count(*) = 0` sur `kg_noeud`.
2. `kg_ontologie` : exactement une ligne, `version = 1`. Comme seule `version` existe, c'est tout son contenu. Les colonnes `types_noeud, types_lien, plafonds, decide_par, decide_le` sont `NOT NULL` dans le socle : ajouter, compléter la ligne, puis poser `NOT NULL` (et `decide_le DEFAULT now()`). La source `kg_ontologie.json` porte `version` 1 [V].
3. `conseil_secteurs` : n'insérer que `putting` et `petit_jeu` s'ils manquent. Les nœuds de `kg_noeud.json` n'utilisent que `putting`, `petit_jeu` ou nul [V]. **Point ouvert pour l'assembleur** : le retrait ne peut pas savoir lesquels ont été insérés. Il faut soit une assertion d'état connu (constat de Kris des 3 codes, sans donnée personnelle), soit un autre moyen revu par SECURITY ; défaut prudent : ne supprimer aucun secteur dont l'insertion n'est pas prouvée.
4. `embedding` : à ajouter en `extensions.vector(1536)`, nom qualifié. Retrait : supprimer la colonne.

## 3. Écarts avec le plan `GR-02`

| N° | Écart | Conséquence proposée |
|---|---|---|
| E-1 | **`public.objectif_cellule`** (de `postgres`, RLS) : FK `objectif_cellule_question_noeud_fkey` `(question_noeud)` vers `kg_noeud(id)`, colonne nullable ; déclencheur `objectif_cellule_controle_t` qui exige un nœud `question` `valide`. Statistiques : 0 ligne, 13 insertions, 13 suppressions [V]. Non vu par le plan | le retrait doit refuser si une ligne référence un nœud du graphe ; jamais `CASCADE`, aucune modification de cette table. Son seul compte dans une garde est à admettre par SECURITY |
| E-2 | **`s_npe.charger_synthetique`** insère dans `kg_noeud` (dont au moins une insertion avec `valide_par`) ; **`s_npe.reinitialiser`** y met à jour et supprime les identifiants `SYNTH-NPE-%` [V lignes de code citant `kg_noeud`]. `EXECUTE` : `postgres` seul. Les compteurs de `kg_noeud` sont compatibles avec ces essais [I] | un chargement NPE pendant GR-A ferait échouer la garde « vide » ou les comptes de L-2, et laisserait ensuite des lignes de `kg_historique`. ZEUS : s'assurer qu'aucun chargement n'a lieu pendant le chantier et prévenir le propriétaire (non identifié ici) |
| E-3 | Autres fonctions citant les tables : `public.nils_compte_actif`, `s_core.reinitialiser`, `supervision._nils_compte_test_retrait_controle` (`SECURITY DEFINER`) citent `kg_reglage` [V] | sans effet sur le lot A, qui ne touche pas `kg_reglage` |
| E-4 | `kg_reglage` porte **déjà 10 colonnes**, dont celles de l'interrupteur | `GR-02` §3 et §4.1 (« lot B : ajout de colonnes ») à actualiser ; lot A inchangé |
| E-5 | `kg_noeud` : à compléter de la **seule** colonne `embedding` (puis déclencheurs) ; contraintes et les deux index déjà conformes au socle [V comparaison au fichier `20261116115723`] | ne rien recréer |
| E-6 | `extensions` sans `USAGE` pour `n8n_recette_eos` et les rôles NILS | les trois fonctions de service ne citent aucun objet `vector` [V fichiers] ; lecture réputée possible [I], à constater en L-2 et au banc. **Ne pas accorder** ce droit (non listé). `kg_marquer_doublon` emploie `<=>` sans `search_path` propre : tout écrivain futur d'un `embedding` devra avoir `extensions` dans son chemin |
| E-7 | Droits par défaut : `nils_poseidon_ecriture` recevra `SELECT` sur les tables neuves (sans politique : aucune ligne visible [I]) | non prévu par `GR-02` §4.2 ; à déclarer dans les contrôles de droits (état attendu), `REVOKE` seulement si SECURITY le demande |
| E-8 | `service_role` recevra tous les droits sur tables, séquences et fonctions neuves | confirme la réserve non bloquante de SECURITY ; non modifié |
| E-9 | La requête santé (`kg_v_sante`, `GR-02` §4.5) lit `kg_usage`, non installée au lot A [V fichier socle] | retirer la branche `inutilise_90j` du contrôle, ou l'écrire autrement ; à figer par QUALYS |

Fermeture à écrire (déduite des fichiers de fonctions [V]) : les trois fonctions lisent `kg_noeud`, `kg_lien`, `kg_exercice`, `kg_essai`, `kg_declaration`, `kg_poids`, `kg_poids_version`, `nils_reglages` ; elles sont `invoker`. Le rôle de `C8…` et `nils_poseidon_lecture` ont donc besoin, sur ces huit tables, de `SELECT` et d'une politique (RLS), et d'`EXECUTE` sur les trois fonctions. `kg_ontologie`, `conseil_secteurs`, `kg_historique` ne sont pas lues par ce chemin.

## 4. B-b : rôle du credential de `C8GrPyxjt2ZQcyGs`

### 4.1 Côté base [V]

| Contrôle | `n8n_recette_eos` |
|---|---|
| Attributs | `LOGIN`, `INHERIT` ; ni superutilisateur, ni `BYPASSRLS`, ni `CREATEROLE`, ni `CREATEDB`, ni réplication ; limite 5 connexions ; sans échéance |
| Appartenances | **aucune** (ni `postgres`, ni `service_role`) |
| Propriété | 0 relation, 0 fonction, 0 schéma |
| `CREATE` sur `public` | non |
| Réglages | `statement_timeout=60s`, `lock_timeout=10s`, `idle_in_transaction_session_timeout=120s` |
| Droits directs | `USAGE` sur `public`, `supervision` ; `SELECT` sur `supervision.comptes_test`, `supervision.ia_tarifs`, `kg_reglage(id, conducteur_comptes)` ; `EXECUTE` sur `recette_fiches_lire`, `nils_hash_champs`, `regles_mettre_en_attente`, `regles_question_effective` |
| Politiques à son nom | `kg_reglage_lecture_n8n`, `comptes_test_lecture_n8n`, `lecture_n8n_recette` (`ia_tarifs`) |
| Graphe | aucun droit sur `kg_noeud`, `kg_ontologie`, `conseil_secteurs` ; lit les deux colonnes de `kg_reglage`, n'y écrit pas |

`public.recette_fiches_lire(p_codes text[])` (`postgres`, `SECURITY DEFINER`) : `proacl` = `postgres`, `service_role`, `n8n_recette_eos`. Rôles ayant `EXECUTE` effectif (hors `pg_*`) : `n8n_recette_eos`, `postgres`, `supabase_admin` (connectables) et `service_role` (non connectable).

### 4.2 Rattachement du credential

| Maillon | Nature |
|---|---|
| `C8…` et `ahNoCB9QJL9cEMRG` portent le **même** credential `RnVmtAcnLn3TDf0f` | [V SECURITY sur copies du 03/12, `SEC-APPELS_constat` §1] ; état actuel de `C8…` non relu ici |
| `ahN…` n'appelle que `recette_fiches_lire`, et des tours ont reçu 15 fiches (exécutions 252891, 252979) | [D HÉPHAÏSTOS, D-187, D-207] |
| Donc le rôle de ce credential est l'un de `n8n_recette_eos`, `postgres`, `supabase_admin`, si les deux maillons précédents tiennent et si la base est celle-ci | [I] |
| Rôle de connexion d'EOS Recette : `n8n_recette_eos` | [D Kris, D-088] |
| Kris a ajouté droit et politique sur `ia_tarifs` à `n8n_recette_eos` pour la lecture faite avec ce credential | [D Kris, D-096] ; droit et politique présents [V] |

**Conclusion : B-b n'est pas établi par le seul catalogue.** Le catalogue qualifie le rôle candidat et restreint le champ à trois rôles connectables ; l'exclusion de `postgres` et `supabase_admin` repose sur des déclarations (D-088, D-096). Le faisceau est fort et concordant. L'avis SECURITY exige l'établissement « sur pièce (même identifiant de credential que celui constaté par PG-A1) » : `PG-A1` ne contient aucun identifiant de credential ; il se trouve dans `SEC-APPELS_constat`. Sauf si SECURITY accepte le faisceau, **le geste K-b** (nom d'utilisateur lu par Kris à l'écran, sans mot de passe ni capture) reste nécessaire avant le gel.

## 5. Non vérifié

Contenu de toute table (dont `kg_ontologie`, `conseil_secteurs`, `kg_noeud`) ; corps complets des fonctions citées en E-1 à E-3 ; accès réel du rôle de `C8…` à des objets non encore créés ; syntaxe et effet de tout script du lot A (aucun script lu ni exécuté).
