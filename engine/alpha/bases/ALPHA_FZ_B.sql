-- =====================================================================================================
-- NILS ENGINE — Installation Alpha FanZone, variante B (CONTRAT_ALPHA §1.1)
-- Assemble par engine\alpha\bases\assembler_bases.js. Aucun mot de passe, aucune valeur reelle.
-- Reperes a remplacer dans l editeur seulement : <MON_COMPTE>, <MA_FICHE>.
-- =====================================================================================================
begin;

-- =====================================================================================================
-- NILS — FanZone Production : retrait d'EXECUTE à PUBLIC sur les fonctions SECURITY DEFINER qui écrivent (M1), APRÈS INC-DROITS B
-- Fichier : 20261204_01c_fanzone_definer_sans_public_apres_B_NON_APPLIQUEE.sql
-- Variante de la 01c de CORE (04/12/2026), DEVOS REL-01c (D-494). À jouer SEULEMENT si le geste B du plan INC-DROITS
-- est fait : public.supprimer_competition(text,text) et public.maj_hole_stats_licences(text[],integer) en sont
-- retirées (aucun droit changé, jamais appelées) ; le précontrôle exige leur état après B.
-- STATUT : NON APPLIQUÉE. Indépendante de 01 (consultation) : peut passer avant, après ou sans elle.
-- Relevé : catalogue FanZone Prod du 04/12/2026 (lecture seule) : 44 fonctions SECURITY DEFINER qui écrivent et sont
-- exécutables par PUBLIC ; 36 traitées ici, 2 par le geste B, 6 déclencheurs exclus (voir RELEVE_M1_fanzone_definer_public.md).
-- Pour chacune : 1) EXECUTE accordé nommément à anon, authenticated, service_role (accès actuels conservés) ;
--                2) EXECUTE retiré à PUBLIC. Aucun corps de fonction modifié. Propriétaire (postgres) inchangé.
-- Autres rôles : aucun appel relevé (pg_stat_statements, politiques, vues, tâches cron, fonctions appelantes) hors
-- postgres, propriétaire, qui garde ses droits. Les rôles de lecture (iris_, kaypee_, maat_lecture, partner_api_reader,
-- merite_import) perdent l'accès théorique qu'ils tenaient de PUBLIC : voulu.
-- Retour arrière : 20261204_01c_fanzone_definer_sans_public_apres_B_RETOUR.sql
-- =====================================================================================================

-- 0. Contrôle préalable : le relevé est encore exact (sinon on s'arrête, sans rien changer)
do $$
declare s text; ecarts text[] := '{}'; p oid;
begin
  foreach s in array array[
    'analytics.calculer_reference_taux_niveau()',
    'analytics.calculer_repere_carte_palier(text)',
    'analytics.faits_saison(uuid,integer,date)',
    'analytics.importer_epreuve(text,boolean,boolean)',
    'challenge.claim_device_history(text)',
    'challenge.recalc_user_scores(uuid)',
    'fanzone.devenir_encadrant(fanzone.type_encadrant,text)',
    'fanzone.ne_plus_suivre(uuid)',
    'fanzone.suivre(uuid,text)',
    'public.admin_delete_club(uuid)',
    'public.admin_delete_utilisateur(uuid)',
    'public.admin_update_subscription(uuid,text,text,timestamp with time zone,timestamp with time zone,boolean)',
    'public.admin_update_subscription_v2(uuid,text,text,timestamp with time zone,timestamp with time zone,boolean)',
    'public.assign_delegated_admin(text,uuid)',
    'public.claim_captain_rights()',
    'public.declare_match_status(uuid,uuid,integer,text,text)',
    'public.declare_match_status(uuid,uuid,integer,text,text,uuid)',
    'public.delete_fanzone_user()',
    'public.fanzone_add_comment(text,text)',
    'public.fanzone_delete_comment(uuid)',
    'public.fanzone_link_player(text,text,text,text,text)',
    'public.fanzone_ne_plus_suivre_par_slug(text,text)',
    'public.fanzone_remove_linked_player(text)',
    'public.fanzone_save_fan_profile(text,text,text)',
    'public.fanzone_save_simple_player_profile(text,text,text,numeric,uuid,text,text,text,text)',
    'public.fanzone_set_active_linked_player(text)',
    'public.fanzone_set_participation(text,text,text)',
    'public.fanzone_toggle_fanboard_epingle(text,uuid)',
    'public.fanzone_touch_activity()',
    'public.fanzone_unlink_player()',
    'public.fanzone_update_comment(uuid,text)',
    'public.fanzone_update_user_avatar_pseudo(text,text)',
    'public.fanzone_update_user_avatar_pseudo(text,text,text)',
    'public.get_or_create_mon_analyse(text,text)',
    'public.remove_delegated_admin(uuid,uuid)',
    'public.sync_match_draft(uuid,uuid,jsonb,integer,text,uuid,text)']
  loop
    p := to_regprocedure(s);
    if p is null then ecarts := ecarts || ('absente : ' || s);
    elsif not (select prosecdef from pg_proc where oid = p) then ecarts := ecarts || ('plus SECURITY DEFINER : ' || s);
    elsif not has_function_privilege('public', p, 'EXECUTE') then ecarts := ecarts || ('PUBLIC déjà retiré : ' || s);
    end if;
  end loop;
  -- INC-DROITS, geste B : état attendu sur les deux fonctions, que cette migration ne touche pas
  foreach s in array array[
    'public.maj_hole_stats_licences(text[],integer)',
    'public.supprimer_competition(text,text)']
  loop
    p := to_regprocedure(s);
    if p is null then ecarts := ecarts || ('absente : ' || s);
    else
      if has_function_privilege('public', p, 'EXECUTE') then ecarts := ecarts || ('après B attendu, PUBLIC a EXECUTE : ' || s); end if;
      if has_function_privilege('anon', p, 'EXECUTE') then ecarts := ecarts || ('après B attendu, anon a EXECUTE : ' || s); end if;
      if not has_function_privilege('authenticated', p, 'EXECUTE') then ecarts := ecarts || ('après B attendu, authenticated sans EXECUTE : ' || s); end if;
      if not has_function_privilege('service_role', p, 'EXECUTE') then ecarts := ecarts || ('après B attendu, service_role sans EXECUTE : ' || s); end if;
    end if;
  end loop;
  if cardinality(ecarts) > 0 then
    raise exception 'Migration arrêtée, relevé à refaire : %', ecarts;
  end if;
end $$;

-- 1. Accès nommés d'abord, puis retrait à PUBLIC
do $$
declare s text;
begin
  foreach s in array array[
    'analytics.calculer_reference_taux_niveau()',
    'analytics.calculer_repere_carte_palier(text)',
    'analytics.faits_saison(uuid,integer,date)',
    'analytics.importer_epreuve(text,boolean,boolean)',
    'challenge.claim_device_history(text)',
    'challenge.recalc_user_scores(uuid)',
    'fanzone.devenir_encadrant(fanzone.type_encadrant,text)',
    'fanzone.ne_plus_suivre(uuid)',
    'fanzone.suivre(uuid,text)',
    'public.admin_delete_club(uuid)',
    'public.admin_delete_utilisateur(uuid)',
    'public.admin_update_subscription(uuid,text,text,timestamp with time zone,timestamp with time zone,boolean)',
    'public.admin_update_subscription_v2(uuid,text,text,timestamp with time zone,timestamp with time zone,boolean)',
    'public.assign_delegated_admin(text,uuid)',
    'public.claim_captain_rights()',
    'public.declare_match_status(uuid,uuid,integer,text,text)',
    'public.declare_match_status(uuid,uuid,integer,text,text,uuid)',
    'public.delete_fanzone_user()',
    'public.fanzone_add_comment(text,text)',
    'public.fanzone_delete_comment(uuid)',
    'public.fanzone_link_player(text,text,text,text,text)',
    'public.fanzone_ne_plus_suivre_par_slug(text,text)',
    'public.fanzone_remove_linked_player(text)',
    'public.fanzone_save_fan_profile(text,text,text)',
    'public.fanzone_save_simple_player_profile(text,text,text,numeric,uuid,text,text,text,text)',
    'public.fanzone_set_active_linked_player(text)',
    'public.fanzone_set_participation(text,text,text)',
    'public.fanzone_toggle_fanboard_epingle(text,uuid)',
    'public.fanzone_touch_activity()',
    'public.fanzone_unlink_player()',
    'public.fanzone_update_comment(uuid,text)',
    'public.fanzone_update_user_avatar_pseudo(text,text)',
    'public.fanzone_update_user_avatar_pseudo(text,text,text)',
    'public.get_or_create_mon_analyse(text,text)',
    'public.remove_delegated_admin(uuid,uuid)',
    'public.sync_match_draft(uuid,uuid,jsonb,integer,text,uuid,text)']
  loop
    execute format('grant execute on function %s to anon, authenticated, service_role', s);
    execute format('revoke execute on function %s from public', s);
  end loop;
end $$;

-- 2. Contrôle : plus aucune de ces fonctions n'est exécutable par PUBLIC ; les trois rôles la gardent
do $$
declare s text; n int := 0;
begin
  foreach s in array array[
    'analytics.calculer_reference_taux_niveau()',
    'analytics.calculer_repere_carte_palier(text)',
    'analytics.faits_saison(uuid,integer,date)',
    'analytics.importer_epreuve(text,boolean,boolean)',
    'challenge.claim_device_history(text)',
    'challenge.recalc_user_scores(uuid)',
    'fanzone.devenir_encadrant(fanzone.type_encadrant,text)',
    'fanzone.ne_plus_suivre(uuid)',
    'fanzone.suivre(uuid,text)',
    'public.admin_delete_club(uuid)',
    'public.admin_delete_utilisateur(uuid)',
    'public.admin_update_subscription(uuid,text,text,timestamp with time zone,timestamp with time zone,boolean)',
    'public.admin_update_subscription_v2(uuid,text,text,timestamp with time zone,timestamp with time zone,boolean)',
    'public.assign_delegated_admin(text,uuid)',
    'public.claim_captain_rights()',
    'public.declare_match_status(uuid,uuid,integer,text,text)',
    'public.declare_match_status(uuid,uuid,integer,text,text,uuid)',
    'public.delete_fanzone_user()',
    'public.fanzone_add_comment(text,text)',
    'public.fanzone_delete_comment(uuid)',
    'public.fanzone_link_player(text,text,text,text,text)',
    'public.fanzone_ne_plus_suivre_par_slug(text,text)',
    'public.fanzone_remove_linked_player(text)',
    'public.fanzone_save_fan_profile(text,text,text)',
    'public.fanzone_save_simple_player_profile(text,text,text,numeric,uuid,text,text,text,text)',
    'public.fanzone_set_active_linked_player(text)',
    'public.fanzone_set_participation(text,text,text)',
    'public.fanzone_toggle_fanboard_epingle(text,uuid)',
    'public.fanzone_touch_activity()',
    'public.fanzone_unlink_player()',
    'public.fanzone_update_comment(uuid,text)',
    'public.fanzone_update_user_avatar_pseudo(text,text)',
    'public.fanzone_update_user_avatar_pseudo(text,text,text)',
    'public.get_or_create_mon_analyse(text,text)',
    'public.remove_delegated_admin(uuid,uuid)',
    'public.sync_match_draft(uuid,uuid,jsonb,integer,text,uuid,text)']
  loop
    if has_function_privilege('public', to_regprocedure(s), 'EXECUTE')
       or not has_function_privilege('anon', to_regprocedure(s), 'EXECUTE')
       or not has_function_privilege('authenticated', to_regprocedure(s), 'EXECUTE')
       or not has_function_privilege('service_role', to_regprocedure(s), 'EXECUTE') then n := n + 1; end if;
  end loop;
  if n > 0 then raise exception 'Contrôle en échec sur % fonction(s) : annulation', n; end if;
end $$;

-- =====================================================================================================
-- NILS — Consultation maîtrisée de FanZone Production par ENGINE  (CORE, 04/12/2026, v1.1 : corrections ZEUS M2 M3 M4)
-- Fichier : 20261204_01_fanzone_nils_consultation_NON_APPLIQUEE.sql
-- STATUT : NON APPLIQUÉE. À appliquer par Kris seulement, sur FanZone Production, après son accord.
--
-- Ce que fait cette migration (et rien d'autre) :
--   1. schéma nils_consultation, invisible des rôles applicatifs ;
--   2. table comptes_alpha (liste fermée des comptes autorisés) ;
--   3. fonction nils_consultation.consulter(compte, fonction, arguments) : seule porte d'entrée ;
--      catalogue fermé de fonctions EXISTANTES, appelées telles quelles (aucune n'est modifiée) ;
--      mode L = transaction mise en lecture seule avant l'appel ;
--      mode A = écritures de cache / journal / tables temporaires annulées (sous-bloc annulé), puis lecture seule ;
--      identité imposée (request.jwt.claims : sub = compte, role = authenticated) ; tout paramètre
--      d'identité fourni par l'appelant est refusé ou remplacé ;
--   4. rôle de connexion nils_passerelle : seul droit = exécuter consulter. AUCUN mot de passe ici :
--      Kris le fixe lui-même (ALTER ROLE ... PASSWORD) et le saisit directement dans l'identifiant n8n.
-- Aucune donnée métier n'est lue ou modifiée par la migration. Aucune fonction existante n'est modifiée.
-- Retour arrière : 20261204_01b_fanzone_nils_consultation_RETOUR.sql
-- AV-IDENTITE (D-483, D-485 ; DEVOS) : version 1.2, fichier neuf. NON APPLIQUÉE, NON QUALIFIÉE, jamais essayée sur PostgreSQL.
-- Copie de la version 1.1 de CORE ; seul ajout : l'entrée « identite » du catalogue (mode L). Remplace la version 1.1 ; retour 01b inchangé.
-- =====================================================================================================

-- 0a. Contrôle préalable (M4) : rien ne doit exister déjà (ni consultation, ni objets EOS appliqués par erreur ici)
do $$
declare deja text[] := '{}';
begin
  if exists (select 1 from pg_namespace where nspname = 'nils_consultation') then deja := deja || 'schéma nils_consultation'::text; end if;
  if exists (select 1 from pg_namespace where nspname = 'engine')            then deja := deja || 'schéma engine'::text; end if;
  if exists (select 1 from pg_roles where rolname = 'nils_passerelle')       then deja := deja || 'rôle nils_passerelle'::text; end if;
  if exists (select 1 from pg_roles where rolname = 'nils_engine')           then deja := deja || 'rôle nils_engine'::text; end if;
  if cardinality(deja) > 0 then
    raise exception 'Migration arrêtée : objets déjà présents : %. Passer d''abord le retour arrière ou vérifier la base visée.', deja;
  end if;
end $$;

-- 0b. Contrôle préalable : les fonctions ouvertes existent avec les signatures attendues (relevé prod 04/12/2026)
do $$
declare s text; manquantes text[] := '{}';
begin
  foreach s in array array[
    'public.nils_calendrier(jsonb)', 'public.nils_analyse_carte(uuid,date)', 'public.nils_referentiels(jsonb)',
    'public.nils_mes_fiches_liees()', 'public.nils_merite_contexte()', 'public.nils_merite(jsonb,jsonb)',
    'public.nils_dossier(jsonb)', 'public.proto_dossier_epreuve(uuid,text,text)',
    'public.proto_lecture_contexte(uuid)', 'public.proto_dossier_joueur(uuid)',
    'public.chat_index_joue(integer)', 'public.chat_index_par_mois(integer)', 'public.chat_index_par_type()',
    'public.chat_classements(integer)', 'public.chat_points_merite(integer)', 'public.chat_mes_tournois(integer)',
    'public.chat_mes_tournois_bilan(integer)', 'public.chat_evolution(integer,integer)', 'public.chat_evolution_parties(integer)',
    'public.chat_forme_moment()', 'public.chat_analyse_epreuve(text)', 'public.chat_aller_retour_tournoi(text,integer)',
    'public.chat_gros_trous(text,integer)', 'public.chat_cout_gros_trous(text)', 'public.chat_tour1_tour2()',
    'public.chat_ou_je_perds(integer[],uuid)', 'public.chat_repere_nils_index(numeric,text,text)',
    'public.chat_referentiel_carte_score(integer,text,text)', 'public.chat_carte_tour(text,integer)',
    'public.chat_records(integer)', 'public.chat_repartition_scores(date,date,text,uuid)', 'public.chat_zone_score(date,date,text)',
    'public.chat_lecture_index(uuid,date,date,text,numeric,numeric)', 'public.chat_trajet_index(numeric,numeric)',
    'analytics.mon_joueur_id()']
  loop
    if to_regprocedure(s) is null then manquantes := manquantes || s; end if;
  end loop;
  if cardinality(manquantes) > 0 then
    raise exception 'Migration arrêtée : fonctions absentes ou signature changée : %', manquantes;
  end if;
end $$;

-- 1. Schéma
create schema nils_consultation;
revoke all on schema nils_consultation from public, anon, authenticated, service_role;

-- 2. Comptes Alpha
create table nils_consultation.comptes_alpha (
  compte    uuid primary key,                -- uuid du compte FanZone (auth.users.id = profiles.id)
  libelle   text not null,                   -- libellé interne, sans donnée personnelle
  actif     boolean not null default true,
  ajoute_le timestamptz not null default now()
);
alter table nils_consultation.comptes_alpha enable row level security;   -- aucune politique : illisible par les rôles applicatifs
revoke all on nils_consultation.comptes_alpha from public, anon, authenticated, service_role;

-- Premier compte Alpha : le compte de Kris. Remplacer <UUID_COMPTE_KRIS> au moment de l'application
-- (uuid visible dans Supabase > Authentication > Users). Ligne laissée en commentaire volontairement.
-- insert into nils_consultation.comptes_alpha (compte, libelle) values ('<UUID_COMPTE_KRIS>'::uuid, 'kris') on conflict do nothing;

-- 3a. Appel interne : catalogue fermé (aucun SQL dynamique). Non exécutable hors de consulter.
create or replace function nils_consultation._appeler(p_fonction text, a jsonb, p_compte uuid, p_joueur uuid)
returns jsonb
language plpgsql
security definer
set search_path = public, extensions, pg_temp
as $$
declare
  i  int  := nullif(a->>'saison', '')::int;
  t  text := nullif(a->>'trn_id', '');
  tr int  := nullif(a->>'tour', '')::int;
begin
  case p_fonction
  -- ---------- mode L : lecture pure ----------
  when 'calendrier' then         -- membre imposé ; « membre » et « fiche » fournis par l'appelant sont retirés (M3)
    return public.nils_calendrier(jsonb_strip_nulls((a - 'membre' - 'fiche') || jsonb_build_object('membre', p_compte::text)));
  when 'analyse_carte' then
    if p_joueur is null then return jsonb_build_object('statut', 'aucune_fiche_liee'); end if;
    return public.nils_analyse_carte(p_joueur, nullif(a->>'date', '')::date);
  when 'referentiels'       then return public.nils_referentiels(a);
  when 'mes_fiches'         then return public.nils_mes_fiches_liees();
  when 'merite_contexte'    then return public.nils_merite_contexte();
  when 'index_joue'         then return public.chat_index_joue(i);
  when 'index_par_mois'     then return public.chat_index_par_mois(i);
  when 'index_par_type'     then return public.chat_index_par_type();
  when 'classements'        then return public.chat_classements(i);
  when 'points_merite'      then return public.chat_points_merite(i);
  when 'mes_tournois'       then
    return (select coalesce(jsonb_agg(to_jsonb(x)), '[]'::jsonb)
              from public.chat_mes_tournois(coalesce(nullif(a->>'offset', '')::int, 0)) x);
  when 'mes_tournois_bilan' then return public.chat_mes_tournois_bilan(i);
  when 'evolution'          then return public.chat_evolution(nullif(a->>'saison_a', '')::int, nullif(a->>'saison_b', '')::int);
  when 'evolution_parties'  then return public.chat_evolution_parties(coalesce(nullif(a->>'n', '')::int, 10));
  when 'forme_moment'       then return public.chat_forme_moment();
  when 'analyse_epreuve'    then return public.chat_analyse_epreuve(t);
  when 'aller_retour_tournoi' then return public.chat_aller_retour_tournoi(t, tr);
  when 'gros_trous'         then return public.chat_gros_trous(t, tr);
  when 'cout_gros_trous'    then return public.chat_cout_gros_trous(t);
  when 'tour1_tour2'        then return public.chat_tour1_tour2();
  when 'ou_je_perds'        then   -- version à deux paramètres, joueur NULL : le joueur vient de l'identité imposée
    return public.chat_ou_je_perds(
             case when jsonb_typeof(a->'saisons') = 'array'
                  then array(select jsonb_array_elements_text(a->'saisons')::int) end, null::uuid);
  when 'repere_index'       then
    return (select coalesce(jsonb_agg(to_jsonb(x)), '[]'::jsonb)
              from public.chat_repere_nils_index(nullif(a->>'index', '')::numeric, a->>'sexe', a->>'categorie') x);
  when 'referentiel_carte_score' then
    return public.chat_referentiel_carte_score(nullif(a->>'score', '')::int, coalesce(a->>'sexe', 'tous'), coalesce(a->>'categorie', 'toutes'));
  when 'dossier_epreuve'    then return public.proto_dossier_epreuve(p_compte, t, a->>'type');
  when 'lecture_contexte'   then return public.proto_lecture_contexte(p_compte);
  when 'identite'           then return jsonb_build_object('joueur_id', p_joueur, 'est_moi', p_joueur is not null);
  -- ---------- mode A : écritures annulées par consulter ----------
  when 'merite'             then return public.nils_merite(coalesce(a->'fiche', '{}'::jsonb), coalesce(a->'contexte', '{}'::jsonb) - 'joueur_id');
  when 'dossier'            then
    if p_joueur is null then return jsonb_build_object('statut', 'aucune_fiche_liee'); end if;
    return public.nils_dossier((a - 'joueur_id') || jsonb_build_object('joueur_id', p_joueur::text));
  when 'carte_tour'         then return public.chat_carte_tour(t, tr);
  when 'records'            then return public.chat_records(i);
  when 'repartition_scores' then
    return public.chat_repartition_scores(nullif(a->>'debut', '')::date, nullif(a->>'fin', '')::date, coalesce(a->>'portee', 'tout'), null::uuid);
  when 'zone_score'         then
    return public.chat_zone_score(nullif(a->>'debut', '')::date, nullif(a->>'fin', '')::date, coalesce(a->>'portee', 'tout'));
  when 'lecture_index'      then
    return public.chat_lecture_index(null::uuid, nullif(a->>'debut', '')::date, nullif(a->>'fin', '')::date,
             coalesce(a->>'portee', 'tout'), nullif(a->>'index_vise', '')::numeric, nullif(a->>'index_declare', '')::numeric);
  when 'trajet_index'       then
    return public.chat_trajet_index(nullif(a->>'index_vise', '')::numeric, nullif(a->>'index_depart', '')::numeric);
  when 'dossier_joueur'     then return public.proto_dossier_joueur(p_compte);
  else
    return jsonb_build_object('statut', 'fonction_non_ouverte');
  end case;
end $$;

-- 3b. Porte d'entrée
create or replace function nils_consultation.consulter(p_compte uuid, p_fonction text, p_args jsonb default '{}'::jsonb)
returns jsonb
language plpgsql
security definer
set search_path = public, extensions, pg_temp
set lock_timeout = '1s'            -- la durée maximale est portée par le rôle (statement_timeout = 10 s)
as $$
declare
  a      jsonb := coalesce(p_args, '{}'::jsonb);
  v_mode text;
  v_joueur uuid;
  r      jsonb;
  v_err  text;
  v_msg  text;
begin
  -- Catalogue : mode de chaque fonction ouverte. Toute autre valeur est refusée.
  v_mode := case
    when p_fonction in ('calendrier','analyse_carte','referentiels','mes_fiches','merite_contexte','index_joue','index_par_mois',
                        'index_par_type','classements','points_merite','mes_tournois','mes_tournois_bilan','evolution',
                        'evolution_parties','forme_moment','analyse_epreuve','aller_retour_tournoi','gros_trous','cout_gros_trous',
                        'tour1_tour2','ou_je_perds','repere_index','referentiel_carte_score','dossier_epreuve','lecture_contexte','identite') then 'L'
    when p_fonction in ('merite','dossier','carte_tour','records','repartition_scores','zone_score',
                        'lecture_index','trajet_index','dossier_joueur') then 'A'
  end;
  if v_mode is null then
    perform set_config('transaction_read_only', 'on', true);
    return jsonb_build_object('ok', false, 'fonction', p_fonction, 'erreur', 'fonction_non_ouverte');
  end if;
  if jsonb_typeof(a) <> 'object' then
    perform set_config('transaction_read_only', 'on', true);
    return jsonb_build_object('ok', false, 'fonction', p_fonction, 'erreur', 'arguments_invalides');
  end if;
  -- Identité : compte de la liste Alpha seulement ; aucune identité fournie par l'appelant
  if p_compte is null or not exists (select 1 from nils_consultation.comptes_alpha c where c.compte = p_compte and c.actif) then
    perform set_config('transaction_read_only', 'on', true);
    return jsonb_build_object('ok', false, 'fonction', p_fonction, 'erreur', 'compte_non_autorise');
  end if;
  if a ?| array['membre', 'p_membre', 'joueur_id', 'p_joueur_id', 'user_id', 'compte', 'p_user_id'] then
    perform set_config('transaction_read_only', 'on', true);
    return jsonb_build_object('ok', false, 'fonction', p_fonction, 'erreur', 'identite_fournie_refusee');
  end if;
  perform set_config('request.jwt.claims', jsonb_build_object('sub', p_compte::text, 'role', 'authenticated')::text, true);
  perform set_config('request.jwt.claim.sub', p_compte::text, true);
  perform set_config('request.jwt.claim.role', 'authenticated', true);
  v_joueur := analytics.mon_joueur_id();

  -- La lecture seule est posée HORS de tout bloc d'exception : posée dans un sous-bloc, PostgreSQL la limite à ce sous-bloc.
  if v_mode = 'L' then
    perform set_config('transaction_read_only', 'on', true);       -- toute écriture qui suit échoue, même en SECURITY DEFINER
    begin
      r := nils_consultation._appeler(p_fonction, a, p_compte, v_joueur);
    exception when others then
      v_err := sqlstate; v_msg := left(sqlerrm, 300);
    end;
  else
    begin
      r := nils_consultation._appeler(p_fonction, a, p_compte, v_joueur);
      raise exception using errcode = 'P0NIL', message = 'annulation_volontaire';
    exception
      when sqlstate 'P0NIL' then null;                               -- toutes les écritures du calcul sont annulées
      when others then v_err := sqlstate; v_msg := left(sqlerrm, 300);
    end;
    perform set_config('transaction_read_only', 'on', true);
  end if;
  if v_err is not null then
    return jsonb_build_object('ok', false, 'fonction', p_fonction, 'erreur', v_err, 'message', v_msg);
  end if;
  return jsonb_build_object('ok', true, 'fonction', p_fonction, 'mode', v_mode, 'resultat', r);
end $$;

revoke all on function nils_consultation._appeler(text, jsonb, uuid, uuid) from public, anon, authenticated, service_role;
revoke all on function nils_consultation.consulter(uuid, text, jsonb) from public, anon, authenticated, service_role;

-- 4. Rôle de connexion de la Passerelle (sans mot de passe ici)
create role nils_passerelle login noinherit nocreatedb nocreaterole noreplication connection limit 5;
alter role nils_passerelle set statement_timeout = '10s';
alter role nils_passerelle set idle_in_transaction_session_timeout = '15s';
grant usage on schema nils_consultation to nils_passerelle;
grant execute on function nils_consultation.consulter(uuid, text, jsonb) to nils_passerelle;


-- APRÈS application (Kris) :
--   alter role nils_passerelle password '<choisi par Kris, saisi seulement dans n8n>';
--   insert into nils_consultation.comptes_alpha (compte, libelle) values ('<UUID_COMPTE_KRIS>', 'kris');
-- Contrôle immédiat (rôle postgres, transaction annulée) :
--   begin; select nils_consultation.consulter('<UUID_COMPTE_KRIS>', 'index_joue', '{}'); rollback;

-- =====================================================================================================
-- 3. Role de deploiement FanZone et transfert de propriete de la porte (CONTRAT_ALPHA §1.3, O-3, O-9)
-- =====================================================================================================
do $$
begin
  if exists (select 1 from pg_roles where rolname = 'nils_deploiement_fz') then
    raise exception 'Installation arretee : role nils_deploiement_fz deja present';
  end if;
end $$;

create role nils_deploiement_fz login noinherit nocreatedb nocreaterole noreplication connection limit 3;
alter role nils_deploiement_fz set statement_timeout = '30s';
alter role nils_deploiement_fz set lock_timeout = '5s';
alter role nils_deploiement_fz set idle_in_transaction_session_timeout = '30s';
grant nils_deploiement_fz to postgres with set true, inherit true;
alter default privileges for role nils_deploiement_fz revoke execute on functions from public;

-- Propriete limitee aux deux fonctions de la porte (schema et comptes_alpha restent a postgres)
alter function nils_consultation.consulter(uuid, text, jsonb) owner to nils_deploiement_fz;
alter function nils_consultation._appeler(text, jsonb, uuid, uuid) owner to nils_deploiement_fz;
grant usage, create on schema nils_consultation to nils_deploiement_fz;
grant select on nils_consultation.comptes_alpha to nils_deploiement_fz;
create policy comptes_alpha_lecture_deploiement on nils_consultation.comptes_alpha for select to nils_deploiement_fz using (true);

-- Droits hors schema : USAGE sur public et analytics, EXECUTE sur les 25 fonctions mode L + mon_joueur_id()
grant usage on schema public, analytics to nils_deploiement_fz;
do $$
declare
  s text;
  p oid;
  v_secdef boolean;
  v_owner text;
  v_src text;
  accordees text[] := '{}';
begin
  foreach s in array array[
    'public.nils_calendrier(jsonb)',
    'public.nils_analyse_carte(uuid,date)',
    'public.nils_referentiels(jsonb)',
    'public.nils_mes_fiches_liees()',
    'public.nils_merite_contexte()',
    'public.chat_index_joue(integer)',
    'public.chat_index_par_mois(integer)',
    'public.chat_index_par_type()',
    'public.chat_classements(integer)',
    'public.chat_points_merite(integer)',
    'public.chat_mes_tournois(integer)',
    'public.chat_mes_tournois_bilan(integer)',
    'public.chat_evolution(integer,integer)',
    'public.chat_evolution_parties(integer)',
    'public.chat_forme_moment()',
    'public.chat_analyse_epreuve(text)',
    'public.chat_aller_retour_tournoi(text,integer)',
    'public.chat_gros_trous(text,integer)',
    'public.chat_cout_gros_trous(text)',
    'public.chat_tour1_tour2()',
    'public.chat_ou_je_perds(integer[],uuid)',
    'public.chat_repere_nils_index(numeric,text,text)',
    'public.chat_referentiel_carte_score(integer,text,text)',
    'public.proto_dossier_epreuve(uuid,text,text)',
    'public.proto_lecture_contexte(uuid)',
    'analytics.mon_joueur_id()'
  ]
  loop
    p := to_regprocedure(s);
    if p is null then
      raise exception 'Precontrole porte : fonction absente : %', s;
    end if;
    select prosecdef, pg_get_userbyid(proowner), prosrc into v_secdef, v_owner, v_src
      from pg_proc where oid = p;
    if not v_secdef or v_owner <> 'postgres' then
      raise exception 'Precontrole porte : fonction % non SECURITY DEFINER ou proprietaire <> postgres (owner=%)', s, v_owner;
    end if;
    if v_src ~* '\m(insert\s+into|update\s+\S+\s+set|delete\s+from|truncate|merge\s+into)\M' then
      if s in ('public.nils_calendrier(jsonb)', 'analytics.mon_joueur_id()') then
        raise exception 'Precontrole porte : fonction critique % repond au critere ecriture', s;
      end if;
      raise notice 'Fonction mode L non accordee (critere ecriture) : %', s;
      continue;
    end if;
    execute format('grant execute on function %s to nils_deploiement_fz', s);
    accordees := accordees || s;
  end loop;

  if not has_schema_privilege('nils_deploiement_fz', 'public', 'USAGE')
     or not has_schema_privilege('nils_deploiement_fz', 'analytics', 'USAGE') then
    raise exception 'Postcontrole porte : USAGE manquant sur public ou analytics';
  end if;
  foreach s in array accordees loop
    if not has_function_privilege('nils_deploiement_fz', to_regprocedure(s), 'EXECUTE') then
      raise exception 'Postcontrole porte : EXECUTE non effectif sur %', s;
    end if;
  end loop;
end $$;

-- =====================================================================================================
-- 4. Inscription du seul compte Alpha (releve_prod\sql\02_fanzone_inscription.sql)
-- =====================================================================================================
-- NILS — FanZone Production : inscription du seul compte (fiche de saisie §2). Remplacer <MON_COMPTE> dans l'éditeur seulement.
insert into nils_consultation.comptes_alpha (compte, libelle) values ('<MON_COMPTE>'::uuid, 'kris');

-- =====================================================================================================
-- 5. Controles bloquants (CONTRAT_ALPHA §1.5 : nils_passerelle et nils_deploiement_fz)
-- =====================================================================================================
do $$
declare
  r record;
  v_app bigint;
  v_actifs bigint;
  v_ecr bigint;
  v_bad bigint;
begin
  -- 5a. Controle C sur nils_passerelle
  select * into r from pg_roles where rolname = 'nils_passerelle';
  if not found or r.rolsuper or r.rolbypassrls or r.rolcreaterole or r.rolcreatedb or r.rolinherit then
    raise exception 'Controle C nils_passerelle : attributs invalides';
  end if;
  select count(*) into v_app from pg_auth_members m where m.member = r.oid;
  if v_app <> 0 then
    raise exception 'Controle C nils_passerelle : appartenances = % (attendu 0)', v_app;
  end if;
  select count(*) into v_actifs from nils_consultation.comptes_alpha where actif;
  if v_actifs <> 1 then
    raise exception 'Controle C nils_passerelle : comptes_actifs = % (attendu 1)', v_actifs;
  end if;
  select count(*) into v_ecr
    from pg_proc p join pg_namespace n on n.oid = p.pronamespace
   where p.prosecdef and p.prorettype not in ('trigger'::regtype, 'event_trigger'::regtype)
     and n.nspname !~ '^pg_' and n.nspname not in ('information_schema','auth','storage','realtime','supabase_functions','extensions','graphql','graphql_public','pgbouncer','vault','net','cron','pgsodium','pgsodium_masks','supabase_migrations','_realtime','_analytics','pgmq','nils_consultation')
     and p.prosrc ~* '\m(insert\s+into|update\s+\S+\s+set|delete\s+from|truncate|merge\s+into)\M'
     and has_function_privilege(r.oid, p.oid, 'execute');
  if v_ecr <> 0 then
    raise exception 'Controle C nils_passerelle : fonctions ecrivantes executables = % (attendu 0)', v_ecr;
  end if;

  -- 5b. Controle §1.5 sur nils_deploiement_fz (exception nommee : net._http_response, net.http_request_queue)
  select * into r from pg_roles where rolname = 'nils_deploiement_fz';
  if not found or r.rolsuper or r.rolbypassrls or r.rolcreaterole or r.rolcreatedb or r.rolreplication or r.rolinherit then
    raise exception 'Controle §1.5 nils_deploiement_fz : attributs invalides';
  end if;
  select count(*) into v_app from pg_auth_members m where m.member = r.oid;
  if v_app <> 0 then
    raise exception 'Controle §1.5 nils_deploiement_fz : appartenances = % (attendu 0)', v_app;
  end if;
  select count(*) into v_bad
    from pg_class c join pg_namespace n on n.oid = c.relnamespace
   where c.relkind in ('r','p','v','m','f')
     and n.nspname <> 'nils_consultation'
     and not (n.nspname = 'net' and c.relname in ('_http_response', 'http_request_queue'))
     and (has_table_privilege(r.oid, c.oid, 'INSERT,UPDATE,DELETE,TRUNCATE,REFERENCES,TRIGGER')
          or has_any_column_privilege(r.oid, c.oid, 'INSERT,UPDATE,REFERENCES'));
  if v_bad <> 0 then
    raise exception 'Controle §1.5 nils_deploiement_fz : privilege ecriture hors nils_consultation (%)', v_bad;
  end if;
  if exists (
    select 1 from pg_class c join pg_namespace n on n.oid = c.relnamespace
     where n.nspname = 'nils_consultation' and c.relname = 'comptes_alpha'
       and (has_table_privilege(r.oid, c.oid, 'INSERT,UPDATE,DELETE,TRUNCATE,REFERENCES,TRIGGER')
            or has_any_column_privilege(r.oid, c.oid, 'INSERT,UPDATE,REFERENCES'))
  ) then
    raise exception 'Controle §1.5 nils_deploiement_fz : ecriture possible sur comptes_alpha';
  end if;
  select count(*) into v_ecr
    from pg_proc p join pg_namespace n on n.oid = p.pronamespace
   where p.prosecdef and p.prorettype not in ('trigger'::regtype, 'event_trigger'::regtype)
     and n.nspname !~ '^pg_' and n.nspname not in ('information_schema','auth','storage','realtime','supabase_functions','extensions','graphql','graphql_public','pgbouncer','vault','net','cron','pgsodium','pgsodium_masks','supabase_migrations','_realtime','_analytics','pgmq','nils_consultation')
     and p.prosrc ~* '\m(insert\s+into|update\s+\S+\s+set|delete\s+from|truncate|merge\s+into)\M'
     and has_function_privilege(r.oid, p.oid, 'execute');
  if v_ecr <> 0 then
    raise exception 'Controle §1.5 nils_deploiement_fz : fonctions ecrivantes executables hors schema = %', v_ecr;
  end if;
  if exists (
    select 1 from pg_namespace n
     where n.nspname <> 'nils_consultation' and has_schema_privilege(r.oid, n.oid, 'CREATE')
  ) then
    raise exception 'Controle §1.5 nils_deploiement_fz : CREATE hors nils_consultation';
  end if;
  if exists (select 1 from pg_namespace where nspowner = r.oid)
     or exists (select 1 from pg_class c join pg_namespace n on n.oid = c.relnamespace where c.relowner = r.oid)
     or exists (select 1 from pg_proc p join pg_namespace n on n.oid = p.pronamespace where p.proowner = r.oid and n.nspname <> 'nils_consultation') then
    raise exception 'Controle §1.5 nils_deploiement_fz : propriete inattendue';
  end if;
end $$;

-- =====================================================================================================
-- 6. Verification finale de la porte (EN DERNIER : passe la transaction en lecture seule, §1.1)
--    Remplacer <MON_COMPTE> et <MA_FICHE> dans l editeur seulement.
-- =====================================================================================================
do $$
declare
  v_res jsonb;
begin
  v_res := nils_consultation.consulter('<MON_COMPTE>'::uuid, 'identite', '{}'::jsonb);
  if coalesce((v_res->>'ok')::boolean, false) is not true then
    raise exception 'Verification porte identite en echec : %', v_res;
  end if;
  if (v_res->'resultat'->>'joueur_id') is distinct from '<MA_FICHE>' then
    raise exception 'Verification porte identite : joueur_id attendu <MA_FICHE>, recu %', v_res->'resultat'->>'joueur_id';
  end if;
end $$;

commit;
