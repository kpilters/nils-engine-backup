# TABLES_CARTES_FANZONE_v1 - tables de cartes dans les releves de structure FanZone (AC-2)

Mission AC-2, mandant ZEUS, GO 3, 30/11/2026. Responsable : DEVOS. Branche eng/ac2. Noms et types seulement.

## Resume (5 lignes)

1. En recette, une seule table porte des cartes (par trou) : `analytics.cg_trou` (joueur_id, trn_id, tour_num, trou : 4 colonnes, cle sans valeur de score ni de cg) ; `resultats.cartes`, `public.carte_saisie` et les vues de cartes n'existent pas.
2. Pour le reste, la recette ne porte que des squelettes : `resultats.joueurs` (9 colonnes), `resultats.resultats` (6 colonnes, dont licence, index_joueur, trn_id, serie_normalisee), `resultats.epreuves`, `public.carte_trou_cause` (12 colonnes, identique des deux cotes) et `public.carte_trou_cause_histoire` (recette seule, 15 colonnes).
3. Il manque en recette : les colonnes de cartes (coups, total, ecart_par, statut, repere : `resultats.cartes` en production, 22 colonnes), les parcours et index de trous (`resultats.parcours`, `public.ref_parcours_trous`, `public.ref_ordre_trous`), `analytics.parcours_analytics`, et la vue `analytics.cg_trou_joues`.
4. Fonctions : `analytics.carte_du_jour(uuid, date)` et `analytics.habitudes_joueur(uuid, date)` existent en recette ; en production `analytics.analyse_carte_niveau1`, `public.nils_analyse_carte`, `analytics.calcul_carte`, `analytics.carte_valeurs` et d'autres fonctions de calcul de carte sont absentes de la recette (paragraphe 4).
5. Profils de test (PROFILS_TEST_RECETTE_v1 4.1) : de la recette, seuls joueurs/licences/resultats et `analytics.cg_trou` sont directement alimentables ; cartes completes, parcours et index de trous supposent de creer ou d'installer les tables manquantes (decision hors de ce releve).

## 1. Methode

- Entrees : les deux releves `FANZONE_RECETTE.csv` et `FANZONE_PRODUCTION.csv` (format ENG04-SQL-v1), lus hors ligne ; aucune autre entree, aucune connexion.
- Script dedie hors ligne (non livre, non teste, releve ponctuel), execute avec le Node approuve : lecture CSV avec guillemets ; sections `02_relations` (nature), `03_colonnes` (type, non nul) et `07_fonctions` (signature, cle seule). Les attributs de defaut, empreintes, corps, droits et la section `00_contexte` ne sont ni lus pour sortie ni reproduits.
- Schemas : `resultats`, `analytics`, `fanzone`, `public`. Les autres schemas ne sont pas releves.
- Filtre de relation : le nom de la relation correspond a (carte, trou, hole, score, parcours, licence, joueur, resultats, index) ou une colonne de l'une des deux versions correspond a (carte, trou, hole, score, licence, index). Le filtre est large cote noms et peut retenir des relations sans rapport avec les cartes (par exemple `public.sessions`, `public.profiles`) ; il peut aussi omettre une relation sans ces mots. Relations de recette non retenues par le filtre : `resultats.epreuves`, `public.nils_comptes_supprimes`, `public.nils_environnement_recette`, `public.nils_ordre_attribution`, `public.nils_ordre_evenements`, `public.nils_ordre_registre`, `public.skills_message_provenance`, `public.skills_oubli`, `public.skills_ouverture_cle`.
- Notation : `NN` = non nul. Les types sont ceux du releve (`numeric(4,1)` = precision declaree). Aucune valeur n'est reproduite.
- Limite : releve de structure uniquement ; aucune vue n'est analysee au-dela de ses colonnes ; l'existence des droits d'execution n'est pas traitee.

## 2. Constat sur les ecarts

- Differences de colonnes sur les 7 relations presentes des deux cotes : `analytics.cg_trou` (recette sans `cg`, `date_debut`, et 10 autres colonnes : voir 3.2), `public.fanzone_user_linked_players`, `public.profiles`, `resultats.joueurs` (`actif` et `anonyme` non nuls en production seulement), `resultats.resultats` (`index_joueur` numeric sans precision en recette ; `trn_id` non nul en production seulement). `public.carte_trou_cause` et `public.nils_lecture_contexte` : identiques.
- Une relation n'existe qu'en recette : `public.carte_trou_cause_histoire`.

## 3. Relations retenues

112 relations retenues sur 265 dans les 4 schemas : 7 presentes des deux cotes (5 avec difference), 1 en recette seule, 104 en production seule.

### 3.1 Tableau de presence

| relation | recette | production | colonnes R / P | differences |
|---|---|---|---|---|
| analytics._backup_analyse_epreuve | - | table | 0 / 20 | cote unique |
| analytics.analyse_epreuve | - | table | 0 / 20 | cote unique |
| analytics.calendrier_parcours | - | table | 0 / 6 | cote unique |
| analytics.cg_trou | table | table | 4 / 16 | oui |
| analytics.cg_trou_joues | - | vue | 0 / 16 | cote unique |
| analytics.champ_reference | - | table | 0 / 11 | cote unique |
| analytics.champ_repartition | - | table | 0 / 8 | cote unique |
| analytics.champ_tour_stats | - | table | 0 / 11 | cote unique |
| analytics.differentiel_etat | - | table | 0 / 4 | cote unique |
| analytics.etat_tour | - | table | 0 / 5 | cote unique |
| analytics.nils_hole_facts_v1 | - | vue | 0 / 16 | cote unique |
| analytics.nils_round_facts_v1 | - | vue | 0 / 41 | cote unique |
| analytics.niveau_joue_tour | - | table | 0 / 17 | cote unique |
| analytics.parcours_analytics | - | table | 0 / 21 | cote unique |
| analytics.reference_taux_niveau | - | table | 0 / 9 | cote unique |
| analytics.repere_carte_palier | - | table | 0 / 29 | cote unique |
| analytics.tour_differentiel | - | table | 0 / 29 | cote unique |
| analytics.tour_differentiel_histo_repere | - | table | 0 / 14 | cote unique |
| analytics.tours_valides | - | table | 0 / 9 | cote unique |
| analytics.v_calendrier_analyse | - | vue | 0 / 18 | cote unique |
| analytics.v_calendrier_images | - | vue | 0 / 14 | cote unique |
| analytics.v_fiche_parcours | - | vue | 0 / 17 | cote unique |
| analytics.v_garde_fou_repere | - | vue | 0 / 11 | cote unique |
| analytics.v_parcours_ordre | - | vue | 0 / 8 | cote unique |
| analytics.v_parcours_preparation | - | vue | 0 / 22 | cote unique |
| analytics.v_qualite_fiches | - | vue | 0 / 15 | cote unique |
| analytics.v_tour_repere | - | vue | 0 / 17 | cote unique |
| analytics.v_trous_club | - | vue | 0 / 7 | cote unique |
| fanzone.favoris_joueurs | - | table | 0 / 7 | cote unique |
| fanzone.joueurs_exclusion | - | table | 0 / 5 | cote unique |
| fanzone.journal_liaisons | - | table | 0 / 10 | cote unique |
| fanzone.liaisons_signaux_acquittes | - | table | 0 / 6 | cote unique |
| fanzone.nils_cartes_signalees | - | table | 0 / 4 | cote unique |
| fanzone.v_admin_liaisons | - | vue | 0 / 12 | cote unique |
| public.carte_saisie | - | table | 0 / 20 | cote unique |
| public.carte_trou_cause | table | table | 12 / 12 | aucune |
| public.carte_trou_cause_histoire | table | - | 15 / 0 | cote unique |
| public.challenge_scores | - | vue | 0 / 10 | cote unique |
| public.champ_repartition | - | vue | 0 / 6 | cote unique |
| public.chat_banc_resultats | - | table | 0 / 15 | cote unique |
| public.chat_message_templates | - | table | 0 / 9 | cote unique |
| public.club_merit_stats_consolidation | - | table | 0 / 55 | cote unique |
| public.encounters | - | table | 0 / 16 | cote unique |
| public.fanzone_fanboard_epingles | - | table | 0 / 6 | cote unique |
| public.fanzone_favoris_joueurs | - | table | 0 / 8 | cote unique |
| public.fanzone_hole_stats | - | table | 0 / 23 | cote unique |
| public.fanzone_user_linked_players | table | table | 8 / 13 | oui |
| public.game_hole_scores | - | table | 0 / 5 | cote unique |
| public.game_states | - | table | 0 / 8 | cote unique |
| public.games | - | table | 0 / 16 | cote unique |
| public.golf_courses | - | table | 0 / 28 | cote unique |
| public.match_chat_messages | - | table | 0 / 5 | cote unique |
| public.match_event_business_tags | - | table | 0 / 6 | cote unique |
| public.match_event_tags | - | table | 0 / 6 | cote unique |
| public.match_events | - | table | 0 / 16 | cote unique |
| public.match_results | - | table | 0 / 9 | cote unique |
| public.merit_players | - | table | 0 / 7 | cote unique |
| public.mes_joueurs_suivis | - | vue | 0 / 28 | cote unique |
| public.mon_analyse_epreuve | - | vue | 0 / 16 | cote unique |
| public.mv_club_merit_stats_as | - | vue mat. | 0 / 65 | cote unique |
| public.mv_club_merit_stats_ase | - | vue mat. | 0 / 65 | cote unique |
| public.mv_club_merit_stats_clubs | - | vue mat. | 0 / 67 | cote unique |
| public.mv_fanzone_joueurs_index | - | vue mat. | 0 / 9 | cote unique |
| public.mv_fanzone_player_hole_stats | - | table | 0 / 20 | cote unique |
| public.mv_fanzone_player_stats | - | vue mat. | 0 / 12 | cote unique |
| public.mv_fanzone_season_results | - | vue mat. | 0 / 36 | cote unique |
| public.nils_lecture_contexte | table | table | 23 / 23 | aucune |
| public.players | - | table | 0 / 18 | cote unique |
| public.profiles | table | table | 7 / 46 | oui |
| public.public_live_games | - | vue | 0 / 16 | cote unique |
| public.ref_ordre_trous | - | table | 0 / 18 | cote unique |
| public.ref_ordre_trous_club_manuel | - | table | 0 / 4 | cote unique |
| public.ref_parcours_trous | - | table | 0 / 7 | cote unique |
| public.ref_slope_ffgolf | - | table | 0 / 20 | cote unique |
| public.sauv_ref_slope_20261116 | - | table | 0 / 20 | cote unique |
| public.scoring_logs | - | table | 0 / 9 | cote unique |
| public.session_scoreboards | - | table | 0 / 10 | cote unique |
| public.sessions | - | table | 0 / 27 | cote unique |
| public.stat_declaree | - | table | 0 / 14 | cote unique |
| public.suivi_performances | - | vue | 0 / 46 | cote unique |
| public.tag_auto_rules | - | table | 0 / 15 | cote unique |
| public.v_active_players | - | vue | 0 / 18 | cote unique |
| public.v_carte_saisie_stats | - | vue | 0 / 20 | cote unique |
| public.v_fiche_parcours | - | vue | 0 / 17 | cote unique |
| public.v_gp_classement | - | vue | 0 / 44 | cote unique |
| public.v_match_event_business_tags | - | vue | 0 / 16 | cote unique |
| public.v_match_event_core_tags | - | vue | 0 / 22 | cote unique |
| public.v_match_events_timeline_enriched | - | vue | 0 / 13 | cote unique |
| public.v_mes_epreuves | - | vue | 0 / 19 | cote unique |
| public.v_parcours_preparation | - | vue | 0 / 22 | cote unique |
| public.v_parcours_slope | - | vue | 0 / 20 | cote unique |
| public.v_pro_classement_francais | - | vue | 0 / 30 | cote unique |
| resultats.cartes | - | table | 0 / 22 | cote unique |
| resultats.grilles_rapportes | - | table | 0 / 10 | cote unique |
| resultats.joueurs | table | table | 9 / 20 | oui |
| resultats.parcours | - | table | 0 / 12 | cote unique |
| resultats.points_joueur_epreuve | - | table | 0 / 14 | cote unique |
| resultats.resultats | table | table | 6 / 39 | oui |
| resultats.statuts_carte | - | table | 0 / 6 | cote unique |
| resultats.v_anonymes_incoherents | - | vue | 0 / 7 | cote unique |
| resultats.v_cartes_anomalies | - | vue | 0 / 9 | cote unique |
| resultats.v_cartes_publiables | - | vue | 0 / 21 | cote unique |
| resultats.v_gp_classement | - | vue | 0 / 44 | cote unique |
| resultats.v_homonymes | - | vue | 0 / 3 | cote unique |
| resultats.v_joueurs_publics | - | vue | 0 / 9 | cote unique |
| resultats.v_licences_suspectes | - | vue | 0 / 4 | cote unique |
| resultats.v_meilleurs_tours | - | vue | 0 / 8 | cote unique |
| resultats.v_resolution_joueurs | - | vue | 0 / 4 | cote unique |
| resultats.v_resultats_club | - | vue | 0 / 14 | cote unique |
| resultats.v_resultats_joueur | - | vue | 0 / 14 | cote unique |
| resultats.v_statuts_inconnus | - | vue | 0 / 5 | cote unique |
| resultats.v_tours_joueur | - | vue | 0 / 6 | cote unique |

### 3.2 Colonnes (nom type, NN = non nul)

#### analytics._backup_analyse_epreuve

Production seule (20 colonnes) : carte jsonb, cascade jsonb, cg_total numeric, confirmation jsonb, difficulte_jour numeric, ecart_niveau numeric, ecart_plateau numeric, force_plateau numeric, genere_le timestamp with time zone, joueur_id uuid, moments jsonb, n_epreuves_ref integer, n_tours_ref integer, portee text, ref_depuis date, scenario jsonb, score_potentiel jsonb, texte_coach text, titre text, trn_id text.

#### analytics.analyse_epreuve

Production seule (20 colonnes) : carte jsonb, cascade jsonb, cg_total numeric, confirmation jsonb, difficulte_jour numeric, ecart_niveau numeric, ecart_plateau numeric, force_plateau numeric, genere_le timestamp with time zone, joueur_id uuid NN, moments jsonb, n_epreuves_ref integer, n_tours_ref integer, portee text NN, ref_depuis date, scenario jsonb, score_potentiel jsonb, texte_coach text, titre text, trn_id text NN.

#### analytics.calendrier_parcours

Production seule (6 colonnes) : calendrier_id text NN, famille text, lieu_key text, methode text NN, parcours_key text, resolu_le timestamp with time zone NN.

#### analytics.cg_trou

Colonnes communes identiques (4) : joueur_id uuid NN, tour_num smallint NN, trn_id text NN, trou integer NN.

Differences :
- cg : production seule (numeric(6,3), nn=false)
- date_debut : production seule (date, nn=false)
- ecart_par : production seule (smallint, nn=false)
- groupe_cg : production seule (text, nn=false)
- moyenne_champ : production seule (numeric(6,3), nn=false)
- par : production seule (smallint, nn=false)
- quartile_difficulte : production seule (integer, nn=false)
- saison : production seule (integer, nn=false)
- score : production seule (smallint, nn=false)
- serie_normalisee : production seule (text, nn=false)
- type_code : production seule (text, nn=false)
- type_score : production seule (text, nn=false)

#### analytics.cg_trou_joues

Production seule (16 colonnes) : cg numeric(6,3), date_debut date, ecart_par smallint, groupe_cg text, joueur_id uuid, moyenne_champ numeric(6,3), par smallint, quartile_difficulte integer, saison integer, score smallint, serie_normalisee text, tour_num smallint, trn_id text, trou integer, type_code text, type_score text.

#### analytics.champ_reference

Production seule (11 colonnes) : difficulte numeric(6,3), ecart_type_champ numeric(6,3), groupe_cg text, moyenne_champ numeric(6,3), n_champ bigint, par integer, quartile_difficulte integer, serie_normalisee text, tour_num smallint, trn_id text, trou integer.

#### analytics.champ_repartition

Production seule (8 colonnes) : calcule_le timestamp with time zone NN, groupe_cg text, n_joueurs integer NN, n_trous integer NN, par smallint NN, rep integer[] NN, serie_normalisee text NN, trn_id text NN.

#### analytics.champ_tour_stats

Production seule (11 colonnes) : cg_median numeric, cg_p25 numeric, cg_p75 numeric, groupe_cg text, n bigint, score_median double precision, score_moyen numeric, score_moyen_arrondi integer, serie_normalisee text, tour_num integer, trn_id text.

#### analytics.differentiel_etat

Production seule (4 colonnes) : dernier_calcul timestamp with time zone NN, maj_le timestamp with time zone NN, nb_cartes integer NN, trn_id text NN.

#### analytics.etat_tour

Production seule (5 colonnes) : cartes_vues integer, clos_le timestamp with time zone, mode text, tour_num integer NN, trn_id text NN.

#### analytics.nils_hole_facts_v1

Production seule (16 colonnes) : difficulty_quartile integer, field_mean_score numeric(6,3), groupe_cg text, hole_number integer, hole_par smallint, hole_to_par smallint, index_at_round numeric(4,1), joueur_id uuid, result_category text, round_date date, saison integer, serie_normalisee text, strokes smallint, strokes_gained_field numeric(6,3), tour_num smallint, trn_id text.

#### analytics.nils_round_facts_v1

Production seule (41 colonnes) : adjusted_score integer, age_category text, back_nine_to_par integer, birdies integer, bogeys integer, competition_type text, diff_brut numeric(4,1), diff_plafonne numeric(4,1), doubles_exact integer, doubles_or_worse integer, eagles_or_better integer, effective_sex text, front_nine_to_par integer, gross_score smallint, hole_pars smallint[], hole_strokes smallint[], index_at_round numeric(4,1), joueur_id uuid, n_par3 bigint, n_par4 bigint, n_par5 bigint, niveau_joue numeric(4,1), par3_to_par integer, par4_to_par integer, par5_to_par integer, par_total smallint, pars integer, player_gender text, quality_grade text, repere text, round_date date, saison integer, score_to_par smallint, serie_normalisee text, slope integer, sss numeric(4,1), tour_num smallint, triples_or_worse integer, trn_id text, type_code text, volatilite numeric(6,3).

#### analytics.niveau_joue_tour

Production seule (17 colonnes) : b_utilise numeric, ecart_index numeric, eligible boolean NN, groupe_cg text NN, hors_plage boolean, index_date numeric, index_joue numeric, index_moyen_champ numeric, joueur_id uuid NN, n_indexes integer, perf_par3 numeric, perf_par4 numeric, perf_par5 numeric, score smallint, score_moyen_champ numeric, tour_num smallint NN, trn_id text NN.

#### analytics.parcours_analytics

Production seule (21 colonnes) : bandes jsonb, bornes jsonb, champ jsonb, derniere_epreuve date NN, famille text NN, lat numeric, lieu_key text NN, lng numeric, maj_le timestamp with time zone NN, n_cartes integer NN, n_effectif numeric, n_epreuves integer NN, par_total integer NN, parcours text NN, parcours_key text NN, pars text NN, saisons integer[] NN, sexe text NN, sources jsonb NN, statut text NN, types text[].

#### analytics.reference_taux_niveau

Production seule (9 colonnes) : calcule_le timestamp with time zone NN, index_max numeric NN, index_min numeric NN, n_profils integer NN, saisons text NN, taux_median numeric NN, taux_q1 numeric NN, taux_q3 numeric NN, tranche text NN.

#### analytics.repere_carte_palier

Production seule (29 colonnes) : birdies_moy numeric, bogeys_moy numeric, calcule_le timestamp with time zone NN, categorie text NN, centre numeric NN, doubles_moy numeric, ecart_par3 numeric, ecart_par4 numeric, ecart_par5 numeric, fenetre_debut date, fenetre_fin date, gros_trous_moy numeric, nb_joueurs integer NN, nb_tours integer NN, nb_trous integer NN, p10 numeric, p25 numeric, p75 numeric, p90 numeric, palier_bas integer NN, palier_haut integer NN, pars_moy numeric, ponderation text NN, pool text, version text NN, vs_par_ecart_type numeric, vs_par_mediane numeric, vs_par_moy_joueur numeric, vs_par_moy_tour numeric NN.

#### analytics.tour_differentiel

Production seule (29 colonnes) : calcule_le timestamp with time zone, categorie text, course_handicap integer, date_tour date, diff_brut numeric(4,1), diff_officiel numeric(4,1), diff_plafonne numeric(4,1), ecart_diff_index numeric(4,1), etalonnage_approx boolean NN, glf_cod text, index_date numeric(4,1), joueur_id uuid NN, motif_anomalie text, niveau_joue numeric(4,1), ordre_approx boolean, ordre_source text, par_repere integer, reconstruit boolean NN, repere text, score_ajuste integer, score_brut integer, score_plafonne integer, sexe_serie text, slope integer, sss numeric(4,1), ter_cod text, tour_num integer NN, trn_id text NN, type_code text.

#### analytics.tour_differentiel_histo_repere

Production seule (14 colonnes) : ancien_calcule_le timestamp with time zone, ancien_course_handicap integer, ancien_diff_officiel numeric, ancien_niveau_joue numeric, ancien_par_repere smallint, ancien_repere text, ancien_score_ajuste integer, ancien_slope smallint, ancien_sss numeric, archive_le timestamp with time zone NN, id bigint NN, joueur_id uuid NN, tour_num smallint NN, trn_id text NN.

#### analytics.tours_valides

Production seule (9 colonnes) : coups smallint[], groupe_cg text, joueur_id uuid, par_total smallint, pars smallint[], score_tour smallint, serie_normalisee text, tour_num smallint, trn_id text.

#### analytics.v_calendrier_analyse

Production seule (18 colonnes) : calendrier_id text, categorie_principale text, date_debut date, famille text, genre text, golf_nom text, image_f text, image_m text, n_cartes_f integer, n_cartes_m integer, n_epreuves_f integer, n_epreuves_m integer, nom text, parcours_key text, saisons integer[], statut_f text, statut_m text, u12_ailleurs boolean.

#### analytics.v_calendrier_images

Production seule (14 colonnes) : calendrier_id text, est_repli boolean, famille_epreuve text, identique_autre_image boolean, image text, n_cartes integer, n_effectif numeric, n_epreuves integer, ordre bigint, par_defaut boolean, parcours_key text, saisons integer[], sexe text, statut text.

#### analytics.v_fiche_parcours

Production seule (17 colonnes) : bandes jsonb, bornes jsonb, champ jsonb, famille text, maj_le timestamp with time zone, n_cartes integer, n_effectif numeric, n_epreuves integer, par_total integer, parcours text, parcours_key text, pars text, saisons integer[], sexe text, sources jsonb, statut text, types text[].

#### analytics.v_garde_fou_repere

Production seule (11 colonnes) : attendu_ou_detail text, controle text, lib_typ_cpt text, nb_cartes bigint, nom_epreuve text, num_rep text, num_ser text, repere_ffgolf text, serie_libelle text, trn_id text, type_code text.

#### analytics.v_parcours_ordre

Production seule (8 colonnes) : cle_carte text, glf_cod text, index_trous smallint[], ordre_id integer, pars text, statut text, ter_cod text, trn_id text.

#### analytics.v_parcours_preparation

Production seule (22 colonnes) : bandes jsonb, bornes jsonb, calendrier_id text, champ jsonb, est_repli boolean, famille text, famille_epreuve text, identique_autre_image boolean, maj_le timestamp with time zone, n_cartes integer, n_effectif numeric, n_epreuves integer, ordre bigint, par_defaut boolean, par_total integer, parcours text, pars text, saisons integer[], sexe text, sources jsonb, statut text, types text[].

#### analytics.v_qualite_fiches

Production seule (15 colonnes) : alertes text[], famille text, fiabilite text, inversion boolean, maj_le timestamp with time zone, n_au_moins_10 bigint, n_cartes integer, n_effectif numeric, n_epreuves integer, n_fiables bigint, parcours text, parcours_key text, part_dominante numeric, sexe text, statut text.

#### analytics.v_tour_repere

Production seule (17 colonnes) : categorie text, cle_carte text, date_tour date, etalonnage_approx boolean, glf_cod text, origine text, par_repere smallint, repere text, serie text, sexe_serie text, slope smallint, source_parcours text, sss numeric, statut text, ter_cod text, tour_num smallint, trn_id text.

#### analytics.v_trous_club

Production seule (7 colonnes) : date_epreuve date, joueur_id uuid, par integer, score integer, tour_num integer, trn_id text, trou integer.

#### fanzone.favoris_joueurs

Production seule (7 colonnes) : club_nom text NN, created_at timestamp with time zone NN, id uuid NN, joueur_nom text NN, joueur_prenom text, joueur_slug text NN, user_id uuid NN.

#### fanzone.joueurs_exclusion

Production seule (5 colonnes) : date_demande timestamp with time zone NN, id uuid NN, joueur_slug text NN, raison text, traite_par text.

#### fanzone.journal_liaisons

Production seule (10 colonnes) : action text NN, cree_le timestamp with time zone, id uuid NN, licence text, nom_fiche text, nom_saisi text, origine text NN, relation text, resultat_verification text NN, user_id uuid.

#### fanzone.liaisons_signaux_acquittes

Production seule (6 colonnes) : acquitte_le timestamp with time zone, acquitte_par uuid, id uuid NN, licence text NN, type_signal text NN, user_id uuid.

#### fanzone.nils_cartes_signalees

Production seule (4 colonnes) : maj_le timestamp with time zone NN, statut text NN, trn_id text NN, user_id uuid NN.

#### fanzone.v_admin_liaisons

Production seule (12 colonnes) : compte_cree_le timestamp with time zone, email character varying(255), joueur_nom_complet text, last_sign_in_at timestamp with time zone, licence text, lie_le timestamp with time zone, motif text, niveau text, nom_fiche text, relation text, type_signal text, user_id uuid.

#### public.carte_saisie

Production seule (20 colonnes) : approches text NN, bunkers text NN, coups text NN, cree_le timestamp with time zone NN, date_tour date NN, definition text NN, fairways text NN, golf_code text, id uuid NN, joueur_id uuid, membre_id uuid NN, mode text NN, modifie_le timestamp with time zone NN, nb_trous smallint NN, pars text NN, putts text NN, source text NN, totaux jsonb, tour_num smallint NN, trn_id text NN.

#### public.carte_trou_cause

Identique des deux cotes (12 colonnes) : cause text NN, cree_le timestamp with time zone NN, id bigint NN, joueur_id uuid NN, membre_id uuid NN, modifie_le timestamp with time zone NN, precision text, source text NN, tour smallint NN, trn_id text NN, trou smallint NN, type text NN.

#### public.carte_trou_cause_histoire

Recette seule (15 colonnes) : cause_apres text, cause_avant text, contexte jsonb NN, declare_le timestamp with time zone NN, evenement text NN, id bigint NN, membre_id uuid NN, message_ref text, precision_apres text, provenance text NN, requete_id text NN, tour smallint NN, trn_id text NN, trou smallint NN, type text NN.

#### public.challenge_scores

Production seule (10 colonnes) : club_id uuid, moyenne_ajustee numeric(6,2), nb_manches integer, nb_pronostics integer, nb_reussis integer, points_total integer, saison integer, type text, updated_at timestamp with time zone, user_id uuid.

#### public.champ_repartition

Production seule (6 colonnes) : n_joueurs integer, n_trous integer, par smallint, rep integer[], serie_normalisee text, trn_id text.

#### public.chat_banc_resultats

Production seule (15 colonnes) : acceptes text[], attendu text, cas text NN, contexte jsonb, cree_le timestamp with time zone NN, ia_confiance numeric, ia_params jsonb, ia_question_id text, ia_reformulations text[], id bigint NN, juste boolean, latence_ms integer, lot text NN, texte text NN, valide boolean.

#### public.chat_message_templates

Production seule (9 colonnes) : active boolean NN, created_at timestamp with time zone NN, game_type text NN, id uuid NN, magnitude text NN, phase text NN, score_state text NN, template text NN, trend text NN.

#### public.club_merit_stats_consolidation

Production seule (55 colonnes) : average_sss_club numeric(6,4), best_gainer_name text, best_gainer_value integer, club_churn_rate numeric(6,2), club_market_share numeric(8,4), club_momentum_score numeric(6,2), club_name text NN, count_adultes_dames integer NN, count_adultes_messieurs integer NN, count_femme_total integer NN, count_homme_total integer NN, count_jeunes_filles integer NN, count_jeunes_garcons integer NN, count_mid_am_dames integer NN, count_mid_am_messieurs integer NN, count_new_ranked_players integer, count_seniors_dames integer NN, count_seniors_messieurs integer NN, count_top_100_national integer, count_top_10_national integer, created_at timestamp with time zone NN, delta_rank_ipm_ligue integer, delta_rank_ipm_national integer, delta_rank_ligue_total integer, delta_rank_national_total integer, golf_course_id uuid, id integer NN, ipm_brut numeric(10,4), ipm_score numeric(12,4), ligue_name text NN, percentage_youth_players numeric(5,2), player_count_distinct integer NN, player_count_total integer NN, rank_ipm integer, rank_ligue_adultes_dames integer, rank_ligue_adultes_messieurs integer, rank_ligue_ipm integer, rank_ligue_jeunes_filles integer, rank_ligue_jeunes_garcons integer, rank_ligue_mid_am_dames integer, rank_ligue_mid_am_messieurs integer, rank_ligue_seniors_dames integer, rank_ligue_seniors_messieurs integer, rank_ligue_total integer, rank_national_adultes_dames integer, rank_national_adultes_messieurs integer, rank_national_jeunes_filles integer, rank_national_jeunes_garcons integer, rank_national_mid_am_dames integer, rank_national_mid_am_messieurs integer, rank_national_seniors_dames integer, rank_national_seniors_messieurs integer, rank_national_total integer, snapshot_date date NN, updated_at timestamp with time zone NN.

#### public.encounters

Production seule (16 colonnes) : captain_note text, club_id uuid, competition_type competition_type_enum NN, created_at timestamp with time zone NN, date date NN, encounter_root_session_id uuid, id uuid NN, name text, opponent_club_name text NN, player_category player_category_enum NN, result match_result_enum NN, score_away numeric NN, score_home numeric NN, season_year integer, session_id uuid, venue text.

#### public.fanzone_fanboard_epingles

Production seule (6 colonnes) : created_at timestamp with time zone, id uuid NN, joueur_id uuid, joueur_slug text, licence text, user_id uuid NN.

#### public.fanzone_favoris_joueurs

Production seule (8 colonnes) : club_nom text NN, created_at timestamp with time zone NN, id uuid NN, joueur_nom text NN, joueur_prenom text, joueur_slug text NN, licence text, user_id uuid NN.

#### public.fanzone_hole_stats

Production seule (23 colonnes) : club_code text, club_texte text, derniere_maj timestamp with time zone, licence text NN, moy_birdies_plus numeric, moy_bogeys numeric, moy_doubles numeric, moy_pars numeric, moy_triples_plus numeric, nb_birdies_plus integer, nb_bogeys integer, nb_doubles integer, nb_pars integer, nb_tours_cartes integer, nb_triples_plus integer, pct_birdies_plus numeric, pct_bogeys numeric, pct_doubles numeric, pct_pars numeric, pct_triples_plus numeric, player_key text NN, saison integer NN, total_trous integer.

#### public.fanzone_user_linked_players

Colonnes communes identiques (8) : created_at timestamp with time zone, id uuid NN, player_club text, player_licence text, player_name text, player_slug text NN, relation text, user_id uuid NN.

Differences :
- historique_club_le : production seule (timestamp with time zone, nn=false)
- verification : production seule (text, nn=true)
- verification_essai_le : production seule (timestamp with time zone, nn=false)
- verification_essais : production seule (integer, nn=true)
- verification_le : production seule (timestamp with time zone, nn=false)

#### public.game_hole_scores

Production seule (5 colonnes) : game_id uuid NN, hole_number integer NN, id uuid NN, result game_result_t NN, updated_at timestamp with time zone.

#### public.game_states

Production seule (8 colonnes) : game_id uuid NN, hole_current integer, is_dormie boolean NN, is_final boolean, lead_side side_t, lead_value integer, status_text text, updated_at timestamp with time zone.

#### public.games

Production seule (16 colonnes) : ended_hole integer, game_type game_type_t NN, holes_total integer, id uuid NN, margin integer, points_half numeric(6,2), points_loss numeric(6,2), points_win numeric(6,2), result game_result_t, result_label text, session_id uuid, slot_order integer NN, status game_status_t, tee_time time without time zone, time_block time_block_t NN, updated_at timestamp with time zone.

#### public.golf_courses

Production seule (28 colonnes) : acces_competitions text, adresse text, archived boolean, category text, code_ffg text, contacts_avant jsonb, created_at timestamp with time zone, datagolf_id integer, datagolf_region text, email text, enriched_at timestamp with time zone, facebook text, fermeture text, guide_vu_le timestamp with time zone, holes integer, id uuid NN, id_nils integer, lat numeric(10,6), lng numeric(10,6), name text NN, nb_courses integer, ouverture text, parcours_ffgolf jsonb, part_key text, phone text, region text, url_guide text, website text.

#### public.match_chat_messages

Production seule (5 colonnes) : created_at timestamp with time zone NN, game_id uuid NN, hole_number integer, id uuid NN, template_id uuid NN.

#### public.match_event_business_tags

Production seule (6 colonnes) : applied_by tag_applied_by_enum NN, business_tag_id uuid NN, confidence_score numeric(4,3), created_at timestamp with time zone NN, id uuid NN, match_event_id uuid NN.

#### public.match_event_tags

Production seule (6 colonnes) : applied_by tag_applied_by_enum NN, confidence_score numeric(4,3), created_at timestamp with time zone NN, id uuid NN, match_event_id uuid NN, tag_id uuid NN.

#### public.match_events

Production seule (16 colonnes) : content text NN, created_at timestamp with time zone NN, event_type text NN, game_id uuid, hole_number integer, id uuid NN, is_highlight boolean NN, metadata jsonb, player_id uuid, score_impact jsonb, session_id uuid NN, source text, tag_context text[], tag_impact text, tag_intensity text, tag_principal text.

#### public.match_results

Production seule (9 colonnes) : created_at timestamp with time zone NN, encounter_id uuid NN, format match_format_enum NN, id uuid NN, opponent_names text[] NN, player_ids uuid[], player_names text[], result match_result_enum NN, score_label text NN.

#### public.merit_players

Production seule (7 colonnes) : created_at timestamp with time zone NN, gender text, id uuid NN, last_course_id uuid, licence_no character varying(20), nom text NN, prenom text NN.

#### public.mes_joueurs_suivis

Production seule (28 colonnes) : acces_analyses boolean, acces_coach boolean, acces_saison boolean, avatar_url text, categorie text, club_nom text, date_debut date, date_fin date, ecart_niveau numeric, golf_nom text, groupe text, index_actuel numeric(4,1), joueur_id uuid, levier_principal jsonb, licence text, nom text, nom_epreuve text, place text, prenom text, score_total integer, statut fanzone.statut_suivi, suivi_depuis timestamp with time zone, suivi_id uuid, tour_1 integer, tour_2 integer, trn_id text, type_gp text, verdict text.

#### public.mon_analyse_epreuve

Production seule (16 colonnes) : carte jsonb, cascade jsonb, cg_total numeric, confirmation jsonb, difficulte_jour numeric, ecart_niveau numeric, ecart_plateau numeric, force_plateau numeric, genere_le timestamp with time zone, joueur_id uuid, moments jsonb, portee text, scenario jsonb, score_potentiel jsonb, titre text, trn_id text.

#### public.mv_club_merit_stats_as

Production seule (65 colonnes) : average_sss_club numeric(6,4), best_gainer_name text, best_gainer_value integer, club_churn_rate numeric(6,2), club_market_share numeric(8,4), club_momentum_score numeric(6,2), club_name text, count_adultes_dames integer, count_adultes_messieurs integer, count_femme_total integer, count_homme_total integer, count_jeunes_filles integer, count_jeunes_garcons integer, count_mid_am_dames integer, count_mid_am_messieurs integer, count_new_ranked_players integer, count_seniors_dames integer, count_seniors_messieurs integer, count_top_100_national integer, count_top_10_national integer, created_at timestamp with time zone, delta_ipm_as bigint, delta_ligue_ipm_as bigint, delta_ligue_total_as bigint, delta_rank_ipm_ligue integer, delta_rank_ipm_national integer, delta_rank_ligue_total integer, delta_rank_national_total integer, delta_total_as bigint, golf_course_id uuid, id integer, ipm_brut numeric(10,4), ipm_score numeric(12,4), ligue_name text, percentage_youth_players numeric(5,2), player_count_distinct integer, player_count_total integer, rank_ipm integer, rank_ipm_as bigint, rank_ligue_adultes_dames integer, rank_ligue_adultes_messieurs integer, rank_ligue_ipm integer, rank_ligue_ipm_as bigint, rank_ligue_jeunes_filles integer, rank_ligue_jeunes_garcons integer, rank_ligue_mid_am_dames integer, rank_ligue_mid_am_messieurs integer, rank_ligue_seniors_dames integer, rank_ligue_seniors_messieurs integer, rank_ligue_total integer, rank_ligue_total_as bigint, rank_national_adultes_dames integer, rank_national_adultes_messieurs integer, rank_national_jeunes_filles integer, rank_national_jeunes_garcons integer, rank_national_mid_am_dames integer, rank_national_mid_am_messieurs integer, rank_national_seniors_dames integer, rank_national_seniors_messieurs integer, rank_national_total integer, rank_total_as bigint, snapshot_date date, total_as_merit_ligue bigint, total_as_merit_national bigint, updated_at timestamp with time zone.

#### public.mv_club_merit_stats_ase

Production seule (65 colonnes) : average_sss_club numeric(6,4), best_gainer_name text, best_gainer_value integer, club_churn_rate numeric(6,2), club_market_share numeric(8,4), club_momentum_score numeric(6,2), club_name text, count_adultes_dames integer, count_adultes_messieurs integer, count_femme_total integer, count_homme_total integer, count_jeunes_filles integer, count_jeunes_garcons integer, count_mid_am_dames integer, count_mid_am_messieurs integer, count_new_ranked_players integer, count_seniors_dames integer, count_seniors_messieurs integer, count_top_100_national integer, count_top_10_national integer, created_at timestamp with time zone, delta_ipm_ase bigint, delta_ligue_ipm_ase bigint, delta_ligue_total_ase bigint, delta_rank_ipm_ligue integer, delta_rank_ipm_national integer, delta_rank_ligue_total integer, delta_rank_national_total integer, delta_total_ase bigint, golf_course_id uuid, id integer, ipm_brut numeric(10,4), ipm_score numeric(12,4), ligue_name text, percentage_youth_players numeric(5,2), player_count_distinct integer, player_count_total integer, rank_ipm integer, rank_ipm_ase bigint, rank_ligue_adultes_dames integer, rank_ligue_adultes_messieurs integer, rank_ligue_ipm integer, rank_ligue_ipm_ase bigint, rank_ligue_jeunes_filles integer, rank_ligue_jeunes_garcons integer, rank_ligue_mid_am_dames integer, rank_ligue_mid_am_messieurs integer, rank_ligue_seniors_dames integer, rank_ligue_seniors_messieurs integer, rank_ligue_total integer, rank_ligue_total_ase bigint, rank_national_adultes_dames integer, rank_national_adultes_messieurs integer, rank_national_jeunes_filles integer, rank_national_jeunes_garcons integer, rank_national_mid_am_dames integer, rank_national_mid_am_messieurs integer, rank_national_seniors_dames integer, rank_national_seniors_messieurs integer, rank_national_total integer, rank_total_ase bigint, snapshot_date date, total_ase_merit_ligue bigint, total_ase_merit_national bigint, updated_at timestamp with time zone.

#### public.mv_club_merit_stats_clubs

Production seule (67 colonnes) : average_sss_club numeric(6,4), best_gainer_name text, best_gainer_value integer, club_churn_rate numeric(6,2), club_market_share numeric(8,4), club_momentum_score numeric(6,2), club_name text, count_adultes_dames integer, count_adultes_messieurs integer, count_femme_total integer, count_homme_total integer, count_jeunes_filles integer, count_jeunes_garcons integer, count_mid_am_dames integer, count_mid_am_messieurs integer, count_new_ranked_players integer, count_seniors_dames integer, count_seniors_messieurs integer, count_top_100_national integer, count_top_10_national integer, created_at timestamp with time zone, delta_ipm_clubs bigint, delta_ipm_score numeric, delta_ligue_ipm_clubs bigint, delta_ligue_ipm_score numeric, delta_ligue_total_clubs bigint, delta_rank_ipm_ligue integer, delta_rank_ipm_national integer, delta_rank_ligue_total integer, delta_rank_national_total integer, delta_total_clubs bigint, golf_course_id uuid, id integer, ipm_brut numeric(10,4), ipm_score numeric(12,4), ligue_name text, percentage_youth_players numeric(5,2), player_count_distinct integer, player_count_total integer, rank_ipm integer, rank_ipm_clubs bigint, rank_ligue_adultes_dames integer, rank_ligue_adultes_messieurs integer, rank_ligue_ipm integer, rank_ligue_ipm_clubs bigint, rank_ligue_jeunes_filles integer, rank_ligue_jeunes_garcons integer, rank_ligue_mid_am_dames integer, rank_ligue_mid_am_messieurs integer, rank_ligue_seniors_dames integer, rank_ligue_seniors_messieurs integer, rank_ligue_total integer, rank_ligue_total_clubs bigint, rank_national_adultes_dames integer, rank_national_adultes_messieurs integer, rank_national_jeunes_filles integer, rank_national_jeunes_garcons integer, rank_national_mid_am_dames integer, rank_national_mid_am_messieurs integer, rank_national_seniors_dames integer, rank_national_seniors_messieurs integer, rank_national_total integer, rank_total_clubs bigint, snapshot_date date, total_clubs_merit_ligue bigint, total_clubs_merit_national bigint, updated_at timestamp with time zone.

#### public.mv_fanzone_joueurs_index

Production seule (9 colonnes) : club_nom text, date_dernier_index date, dernier_index numeric(4,1), dernier_tournoi text, derniere_maj timestamp with time zone, nb_competitions_total integer, nom text, player_key text, prenom text.

#### public.mv_fanzone_player_hole_stats

Production seule (20 colonnes) : derniere_maj timestamp with time zone, moy_birdies_plus numeric, moy_bogeys numeric, moy_doubles numeric, moy_pars numeric, moy_triples_plus numeric, nb_birdies_plus integer, nb_bogeys integer, nb_doubles integer, nb_pars integer, nb_tours_cartes integer, nb_triples_plus integer, pct_birdies_plus numeric, pct_bogeys numeric, pct_doubles numeric, pct_pars numeric, pct_triples_plus numeric, player_key text NN, saison integer NN, total_trous integer.

#### public.mv_fanzone_player_stats

Production seule (12 colonnes) : club_nom text, derniere_maj timestamp with time zone, meilleur_classement integer, moy_score_tour numeric, nb_grands_prix integer, nb_podiums integer, nb_top10 integer, nb_tours_total integer, nom text, player_key text, prenom text, saison integer.

#### public.mv_fanzone_season_results

Production seule (36 colonnes) : calendrier_id text, categorie text, championnat_id text, club_nom text, date_debut date, date_effective date, date_fin date, gain_merite integer, golf_course_id uuid, golf_hote text, has_live_updates boolean, id uuid, index_joueur numeric(4,1), joueur_id uuid, joueur_slug text, licence text, nb_femmes integer, nb_hommes integer, nb_incomplets integer, nb_tours_joues integer, nom text, nom_tournoi text, prenom text, publication text, rang integer, status text, statut text, total_brut text, total_participants integer, tour_1 integer, tour_2 integer, tour_3 integer, tour_4 integer, tours_totaux integer, trn_id text, type_gp text.

#### public.nils_lecture_contexte

Identique des deux cotes (23 colonnes) : carte jsonb, code_question text, contributions jsonb, cree_le timestamp with time zone NN, date_tour date, habitude jsonb, id bigint NN, index_du_jour numeric, joueur_id uuid NN, levier_conclu text, levier_principal text, membre_id uuid NN, mot text, nb_tours integer, origine text NN, ou_principal text, par_partie jsonb, par_type jsonb, portee text NN, question_id text, question_texte text, reference jsonb NN, symptome text.

#### public.players

Production seule (18 colonnes) : active boolean, active_until date, age_category text, auth_user_id uuid, avatar_value text, can_be_session_scorer boolean NN, club_id uuid, created_at timestamp with time zone, display_name text, external_ref text, first_name text NN, gender text, handicap numeric(4,1), id uuid NN, is_active boolean NN, last_name text NN, left_reason text, merit_player_id uuid.

#### public.profiles

Colonnes communes identiques (7) : id uuid NN, index_declare numeric, index_declare_le timestamp with time zone, linked_player_index numeric, linked_player_licence text, linked_player_name text, linked_player_slug text.

Differences :
- avatar_url : production seule (text, nn=false)
- club_id : production seule (uuid, nn=false)
- club_name : production seule (text, nn=false)
- club_region : production seule (text, nn=false)
- coach_acces : production seule (text, nn=true)
- coach_avis_ok : production seule (boolean, nn=true)
- coach_demande_le : production seule (timestamp with time zone, nn=false)
- coach_expire_le : production seule (timestamp with time zone, nn=false)
- coach_inscrit_le : production seule (timestamp with time zone, nn=false)
- coach_motif : production seule (text, nn=false)
- coach_note : production seule (text, nn=false)
- coach_prevenu_le : production seule (timestamp with time zone, nn=false)
- coach_source : production seule (text, nn=false)
- coach_vague : production seule (smallint, nn=false)
- created_at : production seule (timestamp with time zone, nn=true)
- demo_expires_at : production seule (timestamp with time zone, nn=false)
- early_adopter : production seule (boolean, nn=true)
- fanzone_status : production seule (text, nn=false)
- full_name : production seule (text, nn=false)
- invoice_email : production seule (text, nn=false)
- invoice_name : production seule (text, nn=false)
- is_demo : production seule (boolean, nn=true)
- last_seen_at : production seule (timestamp with time zone, nn=false)
- linked_at : production seule (timestamp with time zone, nn=false)
- linked_player_category : production seule (text, nn=false)
- linked_player_club : production seule (text, nn=false)
- nils_role : production seule (text, nn=true)
- optin_service : production seule (boolean, nn=true)
- optin_service_at : production seule (timestamp with time zone, nn=true)
- optin_service_source : production seule (text, nn=true)
- phone : production seule (text, nn=false)
- plan_type : production seule (text, nn=true)
- pseudo : production seule (text, nn=false)
- role_label : production seule (text, nn=false)
- stripe_customer_id : production seule (text, nn=false)
- subscription_end : production seule (timestamp with time zone, nn=false)
- subscription_start : production seule (timestamp with time zone, nn=false)
- subscription_status : production seule (text, nn=true)
- updated_at : production seule (timestamp with time zone, nn=true)

#### public.public_live_games

Production seule (16 colonnes) : ended_hole integer, game_id uuid, game_status game_status_t, game_type game_type_t, hole_current integer, is_final boolean, lead_side side_t, lead_value integer, margin integer, public_slug text, result game_result_t, slot_order integer, state_updated_at timestamp with time zone, status_text text, tee_time time without time zone, time_block time_block_t.

#### public.ref_ordre_trous

Production seule (18 colonnes) : club text NN, extrait_le date NN, format_index text NN, glf_cod text, id integer NN, index_trous smallint[] NN, nb_trous smallint NN, parcours text NN, pars text, rattachement text, repere_lu text, slug text NN, source text NN, statut text NN, ter_cod text, valide_au date, valide_du date NN, ville text.

#### public.ref_ordre_trous_club_manuel

Production seule (4 colonnes) : club_source text NN, glf_cod text NN, motif text NN, saisi_le timestamp with time zone NN.

#### public.ref_parcours_trous

Production seule (7 colonnes) : extrait_le date NN, glf_cod text NN, nb_trous smallint NN, pars smallint[] NN, si smallint[] NN, source text NN, ter_cod text NN.

#### public.ref_slope_ffgolf

Production seule (20 colonnes) : club text, couleur_hex text NN, etalonne text, extrait_le date NN, glf_cod text NN, maj_le timestamp with time zone NN, nb_trous smallint, ordre smallint NN, par smallint, parcours text, region_cod text, repere text NN, sexe character(1) NN, slope smallint, source text NN, sss numeric(4,1), ter_cod text NN, valide_au date, valide_du date NN, ville text.

#### public.sauv_ref_slope_20261116

Production seule (20 colonnes) : club text, couleur_hex text, etalonne text, extrait_le date, glf_cod text, maj_le timestamp with time zone, nb_trous smallint, ordre smallint, par smallint, parcours text, region_cod text, repere text, sexe character(1), slope smallint, source text, sss numeric(4,1), ter_cod text, valide_au date, valide_du date, ville text.

#### public.scoring_logs

Production seule (9 colonnes) : declared_at timestamp with time zone NN, declared_by text, game_id uuid NN, hole_number integer NN, id uuid NN, score_raw text NN, score_state text NN, score_value text NN, superseded boolean NN.

#### public.session_scoreboards

Production seule (10 colonnes) : last_calc_at timestamp with time zone, local_points_actual numeric(7,2), local_points_projected numeric(7,2), local_win_probability numeric(5,2), matches_finished integer, matches_live integer, matches_total integer, opp_points_actual numeric(7,2), opp_points_projected numeric(7,2), session_id uuid NN.

#### public.sessions

Production seule (27 colonnes) : acquired_score_away numeric(5,1) NN, acquired_score_home numeric(5,1) NN, cache_score_away numeric, cache_score_home numeric, cache_score_updated_at timestamp with time zone, club_id uuid, competition_format text, created_at timestamp with time zone, date date NN, encounter_root_id uuid, id uuid NN, is_continuation boolean NN, is_public boolean NN, name text NN, opponent_color text, opponent_logo_url text, opponent_name text, public_slug text, public_token text, round_label text, rules_config jsonb, ruleset_id uuid, session_label text, start_time time without time zone, status session_status_t, team_id uuid, venue text.

#### public.stat_declaree

Production seule (14 colonnes) : carte_saisie_id uuid, code text NN, cree_le timestamp with time zone NN, date_tour date, definition text, id bigint NN, joueur_id uuid NN, lecture_id bigint, membre_id uuid NN, origine text NN, precision text, sur integer, valeur numeric, valeur_texte text.

#### public.suivi_performances

Production seule (46 colonnes) : acces_report boolean, categorie text, cg_par3 numeric, cg_par4 numeric, cg_par5 numeric, cg_tour numeric, club_nom text, date_debut date, date_fin date, ecart_niveau numeric, ecart_par integer, effectif_serie integer, en_cours boolean, golf_nom text, groupe_cg text, index_actuel numeric(4,1), joueur_id uuid, libelle_serie text, meme_club boolean, n_champ integer, n_par3 integer, n_par4 integer, n_par5 integer, n_tours_analyses integer, n_tours_ref integer, nb_tours integer, nb_tours_joues integer, nom text, nom_epreuve text, origine text, place text, place_brut_num integer, position_serie text, prenom text, rep_par3 integer[], rep_par4 integer[], rep_par5 integer[], rep_tout integer[], score integer, sens text, serie_normalisee text, statut_suivi text, suivi_id uuid, trn_id text, type_code text, type_gp text.

#### public.tag_auto_rules

Production seule (15 colonnes) : assign_business_tag_ids uuid[], assign_core_tag_ids uuid[], code text NN, confidence_score numeric(4,3), created_at timestamp with time zone NN, description text, event_type_filter text, id uuid NN, is_active boolean NN, label text NN, match_type tag_rule_match_type_enum NN, match_value text NN, priority integer NN, stop_processing boolean NN, updated_at timestamp with time zone NN.

#### public.v_active_players

Production seule (18 colonnes) : active boolean, active_until date, age_category text, auth_user_id uuid, avatar_value text, can_be_session_scorer boolean, club_id uuid, created_at timestamp with time zone, display_name text, external_ref text, first_name text, gender text, handicap numeric(4,1), id uuid, is_active boolean, last_name text, left_reason text, merit_player_id uuid.

#### public.v_carte_saisie_stats

Production seule (20 colonnes) : approches_putt bigint, bunkers bigint, date_tour date, fairways bigint, gir bigint, greens_manques bigint, id uuid, joueur_id uuid, membre_id uuid, nb_trous smallint, pars_sauves bigint, pars_sauves_approche bigint, putts_total bigint, sauves_bunker bigint, trois_putts bigint, trous_approche_saisis bigint, trous_bunker_saisis bigint, trous_fairway bigint, trous_gir bigint, trous_putts bigint.

#### public.v_fiche_parcours

Production seule (17 colonnes) : bandes jsonb, bornes jsonb, champ jsonb, famille text, maj_le timestamp with time zone, n_cartes integer, n_effectif numeric, n_epreuves integer, par_total integer, parcours text, parcours_key text, pars text, saisons integer[], sexe text, sources jsonb, statut text, types text[].

#### public.v_gp_classement

Production seule (44 colonnes) : categorie_calculee text, categorie_pre text, club_id uuid, club_texte text, coefficient_bonus numeric(4,1), coefficient_principal numeric(4,1), date_debut date, date_fin date, epreuve_nom text, ex_aequo boolean, golf_nom text, index_joueur numeric(4,1), joueur_id uuid, joueur_texte text, merite_bonus text, nb_ex_aequo integer, nb_incomplets integer, nb_joueurs_partage integer, nb_joueurs_pris integer, nb_tours integer, par integer, partage_egalite boolean, place integer, place_libelle text, pts_merite_bonus numeric(10,2), pts_merite_bruts numeric(10,2), pts_merite_principal numeric(10,2), publication text, resultat_id uuid, score_total integer, serie text, sexe_categorie text, sexe_gp text, statut_categorie text, statut_gp text, statut_joueur text, total_brut text, total_par integer, tour_1 integer, tour_2 integer, tour_3 integer, tour_4 integer, trn_id text, type_gp text.

#### public.v_match_event_business_tags

Production seule (16 colonnes) : applied_by tag_applied_by_enum, business_tag_id uuid, code text, confidence_score numeric(4,3), content text, description text, event_created_at timestamp with time zone, event_type text, family business_tag_family_enum, game_id uuid, hole_number integer, label text, match_event_business_tag_id uuid, match_event_id uuid, player_id uuid, session_id uuid.

#### public.v_match_event_core_tags

Production seule (22 colonnes) : applied_by tag_applied_by_enum, code text, color_token text, confidence_score numeric(4,3), content text, default_intensity tag_intensity_enum, description text, display_order integer, event_created_at timestamp with time zone, event_type text, family tag_family_enum, game_id uuid, hole_number integer, icon text, label text, match_event_id uuid, match_event_tag_id uuid, notify_candidate boolean, player_id uuid, session_id uuid, tag_id uuid, usage_type tag_usage_type_enum.

#### public.v_match_events_timeline_enriched

Production seule (13 colonnes) : business_tags jsonb, content text, core_tags jsonb, created_at timestamp with time zone, event_type text, game_id uuid, hole_number integer, id uuid, is_highlight boolean, metadata jsonb, player_id uuid, session_id uuid, source text.

#### public.v_mes_epreuves

Production seule (19 colonnes) : calendrier_id text, categorie_principale text, date_debut date, epinglee_le timestamp with time zone, famille text, genre text, golf_nom text, image_f text, image_m text, n_cartes_f integer, n_cartes_m integer, n_epreuves_f integer, n_epreuves_m integer, nom text, parcours_key text, saisons integer[], statut_f text, statut_m text, u12_ailleurs boolean.

#### public.v_parcours_preparation

Production seule (22 colonnes) : bandes jsonb, bornes jsonb, calendrier_id text, champ jsonb, est_repli boolean, famille text, famille_epreuve text, identique_autre_image boolean, maj_le timestamp with time zone, n_cartes integer, n_effectif numeric, n_epreuves integer, ordre bigint, par_defaut boolean, par_total integer, parcours text, pars text, saisons integer[], sexe text, sources jsonb, statut text, types text[].

#### public.v_parcours_slope

Production seule (20 colonnes) : cle_carte text, club text, couleur_hex text, etalonne text, extrait_le date, glf_cod text, golf_parcours text, lieu_key text, nb_trous smallint, ordre smallint, par_repere smallint, parcours_ffgolf text, parcours_key text, repere text, sexe character(1), slope smallint, source text, sss numeric(4,1), ter_cod text, valide_du date.

#### public.v_pro_classement_francais

Production seule (30 colonnes) : circuits text[], coups_total smallint, depart_le timestamp with time zone, depart_local text, depart_paris text, depart_trou_10 boolean, etat_tour text, ex_aequo boolean, fuseau text, genre character(1), joueur_id bigint, maj_source timestamp with time zone, nb_tours smallint, nom text, par_total smallint, par_tour_courant smallint, position_affichee text, prenom text, rang smallint, releve_le timestamp with time zone, score_total_affiche text, score_tour_affiche text, statut text, statut_source text, thru_affiche text, tour_courant_tournoi smallint, tournoi text, tournoi_id bigint, tours jsonb, trous_joues smallint.

#### resultats.cartes

Production seule (22 colonnes) : cle_carte text, club_code text, club_texte text, coherent boolean, coups text, ecart_par text, joueur_id uuid, joueur_texte text, licence text NN, nb_trous_joues smallint, num_ser text, repere_code text, repere_couleur text, scrape_le timestamp with time zone NN, serie_id text, serie_libelle text, sex_jou text, statut_code text, statut_joueur text, total smallint, tour_num smallint NN, trn_id text NN.

#### resultats.grilles_rapportes

Production seule (10 colonnes) : id uuid NN, index_arrondi integer, index_operateur text, merite text NN, points numeric(6,2) NN, rang_max integer, rang_min integer, saison integer NN, sexe text NN, source text NN.

#### resultats.joueurs

Colonnes communes identiques (6) : id uuid NN, licence text, nom text, nom_norm text, prenom text, sexe text.

Differences :
- actif : recette boolean/nn=false ; production boolean/nn=true
- anonyme : recette boolean/nn=false ; production boolean/nn=true
- index_actuel : recette numeric/nn=false ; production numeric(4,1)/nn=false
- categorie : production seule (text, nn=false)
- club_id : production seule (uuid, nn=false)
- created_at : production seule (timestamp with time zone, nn=false)
- derniere_vue : production seule (date, nn=false)
- ligue : production seule (text, nn=false)
- maj_le : production seule (timestamp with time zone, nn=true)
- nb_participations : production seule (integer, nn=true)
- nom_ffgolf : production seule (text, nn=false)
- origine : production seule (text, nn=true)
- premiere_vue : production seule (date, nn=false)
- user_id : production seule (uuid, nn=false)

#### resultats.parcours

Production seule (12 colonnes) : cle_carte text NN, est_pitch_putt boolean, glf_cod_lieu text, golf_code text, golf_parcours text, lieu_key text, maj_le timestamp with time zone NN, nb_trous smallint NN, par_total smallint, parcours_key text, pars text, trn_id text NN.

#### resultats.points_joueur_epreuve

Production seule (14 colonnes) : bareme_saison smallint, calcule_le timestamp with time zone, categorie text NN, coefficient numeric(4,1), id uuid NN, merite text NN, nb_joueurs_partage integer, partage_egalite boolean, place_utilisee integer NN, points_bruts numeric(10,2) NN, points_finaux numeric(10,2) NN, resultat_id uuid NN, serie text, trn_id text NN.

#### resultats.resultats

Colonnes communes identiques (4) : joueur_id uuid, licence text, nb_tours_joues integer, serie_normalisee text.

Differences :
- index_joueur : recette numeric/nn=false ; production numeric(4,1)/nn=false
- trn_id : recette text/nn=false ; production text/nn=true
- anonyme : production seule (boolean, nn=false)
- club_id : production seule (uuid, nn=false)
- club_texte : production seule (text, nn=false)
- coherent : production seule (boolean, nn=false)
- confiance : production seule (text, nn=false)
- ex_aequo : production seule (boolean, nn=false)
- id : production seule (uuid, nn=true)
- joueur_texte : production seule (text, nn=true)
- ligne_brute : production seule (jsonb, nn=false)
- nb_ex_aequo : production seule (integer, nn=false)
- nb_serie : production seule (integer, nn=false)
- nb_tours_serie : production seule (integer, nn=false)
- place_brut : production seule (text, nn=false)
- place_brut_num : production seule (integer, nn=false)
- place_net : production seule (text, nn=false)
- place_net_num : production seule (integer, nn=false)
- scrape_le : production seule (timestamp with time zone, nn=false)
- serie : production seule (text, nn=false)
- serie_id : production seule (text, nn=false)
- somme_tours : production seule (integer, nn=false)
- statut : production seule (text, nn=false)
- statut_texte : production seule (text, nn=false)
- total_brut : production seule (text, nn=false)
- total_net : production seule (text, nn=false)
- total_par : production seule (integer, nn=false)
- tour_1 : production seule (integer, nn=false)
- tour_1_par : production seule (integer, nn=false)
- tour_2 : production seule (integer, nn=false)
- tour_2_par : production seule (integer, nn=false)
- tour_3 : production seule (integer, nn=false)
- tour_3_par : production seule (integer, nn=false)
- tour_4 : production seule (integer, nn=false)
- tour_4_par : production seule (integer, nn=false)

#### resultats.statuts_carte

Production seule (6 colonnes) : abrege text, classe boolean NN, code text NN, compte_moyenne boolean NN, joue boolean NN, libelle text NN.

#### resultats.v_anonymes_incoherents

Production seule (7 colonnes) : created_at timestamp with time zone, id uuid, licence text, nom text, nom_ffgolf text, nom_norm text, prenom text.

#### resultats.v_cartes_anomalies

Production seule (9 colonnes) : anomalie text, epreuve text, joueur_texte text, licence text, nb_trous smallint, nb_trous_joues smallint, total smallint, tour_num smallint, trn_id text.

#### resultats.v_cartes_publiables

Production seule (21 colonnes) : carte_absente boolean, club_code text, club_texte text, coherent boolean, coups smallint[], date_debut date, ecart_par text, epreuve text, golf_parcours text, joueur_id uuid, joueur_texte text, par_total smallint, pars smallint[], reste_classe boolean, statut_code text, statut_joueur text, statut_tour text, statut_tour_libelle text, total smallint, tour_num smallint, trn_id text.

#### resultats.v_gp_classement

Production seule (44 colonnes) : categorie_calculee text, categorie_pre text, club_id uuid, club_texte text, coefficient_bonus numeric(4,1), coefficient_principal numeric(4,1), date_debut date, date_fin date, epreuve_nom text, ex_aequo boolean, golf_nom text, index_joueur numeric(4,1), joueur_id uuid, joueur_texte text, merite_bonus text, nb_ex_aequo integer, nb_incomplets integer, nb_joueurs_partage integer, nb_joueurs_pris integer, nb_tours integer, par integer, partage_egalite boolean, place integer, place_libelle text, pts_merite_bonus numeric(10,2), pts_merite_bruts numeric(10,2), pts_merite_principal numeric(10,2), publication text, resultat_id uuid, score_total integer, serie text, sexe_categorie text, sexe_gp text, statut_categorie text, statut_gp text, statut_joueur text, total_brut text, total_par integer, tour_1 integer, tour_2 integer, tour_3 integer, tour_4 integer, trn_id text, type_gp text.

#### resultats.v_homonymes

Production seule (3 colonnes) : clubs text[], nb_licences bigint, nom_ffgolf text.

#### resultats.v_joueurs_publics

Production seule (9 colonnes) : anonyme boolean, categorie text, club text, club_id uuid, id uuid, index_actuel numeric(4,1), ligue text, nb_participations integer, nom_affiche text.

#### resultats.v_licences_suspectes

Production seule (4 colonnes) : club_id uuid, created_at timestamp with time zone, licence text, nom_ffgolf text.

#### resultats.v_meilleurs_tours

Production seule (8 colonnes) : club_texte text, date_debut date, epreuve text, joueur_texte text, par integer, score integer, tour integer, vs_par integer.

#### resultats.v_resolution_joueurs

Production seule (4 colonnes) : avec_licence bigint, lignes bigint, pct numeric, resolues bigint.

#### resultats.v_resultats_club

Production seule (14 colonnes) : club text, club_id uuid, date_debut date, epreuve text, index_joueur numeric(4,1), joueur_texte text, ligue text, nb_participants integer, place_brut_num integer, resultat text, serie text, total_brut text, trn_id text, type text.

#### resultats.v_resultats_joueur

Production seule (14 colonnes) : categorie text, date_debut date, epreuve text, ligue text, nom_ffgolf text, place_brut text, place_brut_num integer, saison integer, serie text, statut text, total_brut text, trn_id text, type text, user_id uuid.

#### resultats.v_statuts_inconnus

Production seule (5 colonnes) : avec_carte bigint, cartes bigint, exemple_joueur text, exemple_trn text, statut_code text.

#### resultats.v_tours_joueur

Production seule (6 colonnes) : club_texte text, date_debut date, epreuve text, joueur_texte text, score integer, tour integer.

## 4. Fonctions (signature seule) presentes d'un seul cote

Fonctions des 4 schemas : recette 18, production 657. Recette seule : 12. Production seule : 651. Sont listees celles dont le nom (hors arguments) correspond au filtre de nom du paragraphe 2.

### 4.1 Recette seule

- `analytics.carte_du_jour(uuid, date)`
- `analytics.habitudes_joueur(uuid, date)`

### 4.2 Production seule

- `analytics.analyse_carte_niveau1(p_joueur_id uuid, p_date date)`
- `analytics.calcul_carte(p_joueur uuid, p_trn_id text, p_tour integer)`
- `analytics.calculer_carte(p_parcours_key text, p_famille text, p_sexe text, p_saison integer, p_min_tranche numeric, p_fiable numeric, p_tres_fiable numeric, p_min_champ numeric, p_k numeric, p_poids_n2 numeric, p_cap integer)`
- `analytics.calculer_coups_recus_trou(p_ch integer, p_si integer)`
- `analytics.calculer_repere_carte_palier(p_version text)`
- `analytics.calculer_score_ajuste(p_pars text, p_coups text, p_index_trous smallint[], p_ch integer)`
- `analytics.calculer_score_plafonne(p_pars text, p_coups text)`
- `analytics.carte_du_jour(p_joueur_id uuid, p_date date)`
- `analytics.carte_tour_de_portee(p_portee text)`
- `analytics.carte_valeurs(p_joueur uuid, p_trn text, p_portee text)`
- `analytics.cartes_classees(p_joueur uuid, p_saison integer)`
- `analytics.chat_analyse_gros_trous(p_joueur_id uuid, p_trn_id text, p_tour integer, p_annee integer)`
- `analytics.chat_carte_rang(p_joueur_id uuid, p_trn_id text, p_tour integer)`
- `analytics.chat_carte_tour(p_joueur_id uuid, p_trn_id text, p_tour integer)`
- `analytics.chat_cartes_classees(p_joueur_id uuid, p_debut date, p_fin date, p_portee text)`
- `analytics.chat_cout_gros_trous(p_joueur_id uuid, p_trn_id text)`
- `analytics.chat_cout_gros_trous_saison(p_joueur_id uuid, p_annee integer)`
- `analytics.chat_gros_trous(p_joueur uuid, p_trn text, p_tour integer)`
- `analytics.chat_index_joue(p_joueur_id uuid, p_saison integer)`
- `analytics.chat_index_par_mois(p_joueur uuid, p_saison integer)`
- `analytics.chat_index_par_type(p_joueur uuid)`
- `analytics.chat_lecture_index(p_joueur_id uuid, p_debut date, p_fin date, p_portee text, p_index_vise numeric, p_index_declare numeric)`
- `analytics.chat_meilleure_carte_saison(p_joueur uuid, p_saison integer, p_trn_id text)`
- `analytics.chat_mes_cartes_parcours(p_joueur_id uuid, p_golf text, p_cle text)`
- `analytics.chat_record_parcours(p_joueur_id uuid, p_trn_id text)`
- `analytics.chat_repartition_scores(p_joueur_id uuid, p_debut date, p_fin date, p_portee text)`
- `analytics.chat_score_par_type_trou(p_joueur_id uuid, p_trn_id text, p_tour integer)`
- `analytics.chat_suivi_gros_trous(p_joueur_id uuid)`
- `analytics.chat_trajet_index(p_index_depart numeric, p_index_vise numeric, p_sexe text, p_joueur_id uuid)`
- `analytics.chat_trous_durs(p_joueur uuid, p_trn_id text, p_tour integer)`
- `analytics.chat_zone_score(p_joueur_id uuid, p_debut date, p_fin date, p_portee text)`
- `analytics.gros_trous_partie(p_contexte bigint)`
- `analytics.habitude_joueur(p_joueur uuid, p_avant date)`
- `analytics.habitudes_joueur(p_joueur_id uuid, p_sauf_date date, p_sauf_trn text)`
- `analytics.joueur_est_lie(p_joueur_id uuid, p_user_id uuid)`
- `analytics.leviers_joueur(p_joueur uuid, p_n_epreuves integer)`
- `analytics.ma_ligne_parcours(p_parcours_key text, p_famille text, p_sexe text)`
- `analytics.maj_cg_trou(p_trn text)`
- `analytics.mes_joueurs_ids(p_user_id uuid)`
- `analytics.mon_joueur_id()`
- `analytics.ordre_trous_partie(p_type text, p_trn_id text, p_tour_num integer, p_cle_carte text, p_glf_cod text, p_ter_cod text, p_pars smallint[], p_nom_parcours text, p_date_tour date, p_forcer_estime boolean, OUT ordre smallint[], OUT source text, OUT valide_du date)`
- `analytics.rafraichir_parcours(p_parcours_key text, p_famille text, p_sexe text)`
- `analytics.records_joueur(p_joueur uuid)`
- `analytics.repere_index_categorie(p_index numeric, p_sexe text, p_categorie text)`
- `analytics.repere_index_interpole(p_indicateur text, p_index numeric, p_sexe text, p_interpoler boolean)`
- `analytics.score_potentiel(p_joueur uuid, p_trn_id text)`
- `analytics.sens_index(p_ecart numeric, p_se double precision)`
- `analytics.sens_index(p_ecart numeric, p_se numeric)`
- `analytics.stats_joueur(p_joueur uuid, p_n_epreuves integer)`
- `analytics.trous_connus(p_joueur uuid)`
- `analytics.trous_unifies(p_joueur uuid, p_trn text)`
- `analytics.u12_autres_parcours(p_calendrier_id text, p_sexe text, p_limite integer)`
- `fanzone.est_joueur_mineur(p_joueur_id uuid)`
- `fanzone.search_joueurs(p_query text)`
- `fanzone.trg_journaliser_profile_licence()`
- `public._nils_joueur_lie_au_compte(p_user_id uuid, p_joueur_id uuid)`
- `public.admin_delier_compte_licence(p_user_id uuid, p_licence text)`
- `public.admin_get_carte_workflows(p_jours integer)`
- `public.cartes_classees(p_saison integer)`
- `public.chat_analyse_gros_trous(p_trn_id text, p_tour integer, p_annee integer)`
- `public.chat_carte_a_regarder()`
- `public.chat_carte_rang(p_trn_id text, p_tour integer)`
- `public.chat_carte_tour(p_trn_id text, p_tour integer)`
- `public.chat_cartes_classees(p_debut date, p_fin date, p_portee text)`
- `public.chat_cc_carte(p_trn_id text)`
- `public.chat_chercher_joueur(p_texte text)`
- `public.chat_cout_gros_trous(p_trn_id text)`
- `public.chat_cout_gros_trous_saison(p_annee integer)`
- `public.chat_gros_trous(p_trn_id text, p_tour integer)`
- `public.chat_index_joue(p_saison integer)`
- `public.chat_index_par_mois(p_saison integer)`
- `public.chat_index_par_type()`
- `public.chat_lecture_index(p_joueur_id uuid, p_debut date, p_fin date, p_portee text, p_index_vise numeric, p_index_declare numeric)`
- `public.chat_meilleure_carte_saison(p_saison integer, p_trn_id text)`
- `public.chat_mes_cartes_parcours(p_golf text, p_cle text)`
- `public.chat_record_parcours(p_trn_id text)`
- `public.chat_referentiel_carte_score(p_score integer, p_sexe text, p_categorie text)`
- `public.chat_repartition_scores(p_debut date, p_fin date, p_portee text)`
- `public.chat_repartition_scores(p_debut date, p_fin date, p_portee text, p_joueur_id uuid)`
- `public.chat_repere_nils_index(p_index numeric, p_sexe text, p_cat text)`
- `public.chat_repere_nils_score(p_tranche text, p_sexe text, p_cat text)`
- `public.chat_score_par_type_trou(p_trn_id text, p_tour integer)`
- `public.chat_signaler_carte(p_trn_id text, p_statut text)`
- `public.chat_suivi_gros_trous()`
- `public.chat_trajet_index(p_index_vise numeric, p_index_depart numeric)`
- `public.chat_trous_durs(p_trn_id text, p_tour integer)`
- `public.chat_zone_score(p_debut date, p_fin date, p_portee text)`
- `public.check_epreuve_has_cartes(p_trn_id text)`
- `public.club_analyse_carte(p_trn text)`
- `public.club_garder_carte(p_trn text)`
- `public.enregistrer_carte_saisie(p jsonb)`
- `public.fanzone_get_player_competition_hole_stats(p_joueur_slug text, p_nom text, p_prenom text, p_saison integer, p_licence text)`
- `public.fanzone_get_player_hole_stats(p_joueur_slug text, p_nom text, p_prenom text, p_saison integer, p_licence text)`
- `public.fanzone_get_player_latest_index(p_joueur_slug text, p_nom text, p_prenom text, p_licence text)`
- `public.fanzone_get_player_licence_hint(p_player_slug text)`
- `public.fanzone_get_player_scores_ajustes(p_licence text)`
- `public.fanzone_get_players_hole_stats(p_player_keys text[], p_saison integer)`
- `public.fanzone_get_players_latest_index(p_slugs text[])`
- `public.fanzone_lier_compte_licence_nom(p_licence text, p_nom text, p_glf_cod text)`
- `public.fanzone_verifier_licence_nom(p_licence text, p_nom text)`
- `public.get_cartes_joueur(p_trn_id text, p_nom text, p_prenom text)`
- `public.lier_joueurs_par_licence_lots(p_saison integer, p_types text[], p_taille_lot integer, p_trn_ids text[])`
- `public.maj_hole_stats_epreuve(p_trn_ids text[])`
- `public.maj_hole_stats_licences(p_licences text[], p_saison integer)`
- `public.maj_hole_stats_saison(p_saison integer)`
- `public.nils_analyse_carte(p_joueur_id uuid, p_date date)`
- `public.nils_memoriser_index(p_membre uuid, p_index numeric)`
- `public.proto_dossier_joueur(p_membre uuid)`
- `public.rafraichir_parcours_analytics(p_trn_ids text[])`
- `public.records_joueur()`
- `public.refresh_fanzone_player_hole_stats()`
- `public.repere_index_categorie(p_index numeric, p_sexe text, p_categorie text, p_cat text)`
- `public.revert_hole_score(p_game_id uuid, p_session_id uuid, p_hole_number integer)`
- `public.search_joueurs(p_query text)`
- `public.supervision_carte_avis(p_id bigint, p_avis text, p_par text)`
- `public.supervision_carte_derniere_date()`
- `public.supervision_carte_enregistrer(p jsonb)`
- `public.supervision_carte_lire(p_jours integer)`
- `public.u12_autres_parcours(p_calendrier_id text, p_sexe text, p_limite integer)`
- `public.update_session_live_score()`
- `resultats.decoder_carte(p_coups text)`
- `resultats.famille_carte(p_type_code text, p_nom text, p_serie text)`
- `resultats.get_cartes_joueur(p_trn_id text, p_nom text, p_prenom text)`
- `resultats.lier_joueurs_par_licence_lots(p_saison integer, p_types text[], p_taille_lot integer, p_trn_ids text[])`
- `resultats.lier_licences(p_lignes jsonb)`
- `resultats.normaliser_licence(p_licence text)`
- `resultats.resoudre_joueurs(p_trn_ids text[])`
- `resultats.score_carte_18(p_coups text)`
- `resultats.score_carte_retenu(p_coups text, p_pars smallint[], p_index_trous smallint[], p_coups_recus integer, OUT score integer, OUT reconstruit boolean, OUT coups_completes smallint[])`
- `resultats.tranche_index(p_index numeric)`
- `resultats.trg_fn_normaliser_licence_joueur()`
- `resultats.trouver_ou_creer_joueur(p_licence text, p_nom text, p_prenom text, p_sexe text, p_club_id uuid, p_index numeric)`
- `resultats.upsert_joueurs(p_lignes jsonb)`
